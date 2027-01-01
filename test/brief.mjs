// Checks how Home and Work read Claude's answer and the job tracker. Run: node test/brief.mjs
import {readFileSync} from 'node:fs'
import assert from 'node:assert'
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8')
const {readBrief,readFeed,interviews,plainBrief}=new Function(html.split('// brief:start')[1].split('// brief:end')[0]+'return{readBrief,readFeed,interviews,plainBrief}')()
const src={e1:{from:'Acme',url:'https://mail.google.com/x'},c1:{from:'Calendar',url:'#calendar'}}
const b=readBrief({attention:[{text:'Join call',why:'3 PM',src:'c1'},{text:'Invented',src:'e9'},{text:'Proto',src:'constructor'},{src:'e1'},null,{text:'Reply',src:'e1',url:'https://evil.example'}],attention2:7,interviews:'no'},src)
assert.deepEqual(b.attention.slice(0,1),[{text:'Join call',why:'3 PM',from:'Calendar',url:'#calendar'}],'items need a real source and text')
assert.equal(b.attention.length,2);assert.equal(b.attention[1].url,'https://mail.google.com/x','links never come from the answer')
assert.deepEqual([b.today,b.interviews],['',[]],'wrong types become empty')
assert.deepEqual(readBrief({attention:['It is due Friday.','Call at 3 p.m.','Sign it. Then reply.'].map(why=>({text:'x',why,src:'e1'}))},src).attention.map(i=>i.why),['It is due Friday','Call at 3 p.m.','Sign it. Then reply.'],'tile text drops its closing period')
assert.deepEqual(readBrief(null,src).attention,[])
assert.deepEqual(readBrief({due:[{date:'2027-01-03',text:'Assessment',src:'e1'},{date:'soon',text:'Vague',src:'e1'},{date:'2027-01-03',text:'Invented',src:'e9'}]},src).due.map(d=>d.text),['Assessment'],'deadlines need a date and a real source')
const readTracker=new Function(html.match(/const stage=[\s\S]*?\n(?=const whyIn)/)[0]+'return readTracker')()
const rows=['📤 Applied','Applied','💻 OA / Assessment','🗣️ Interviewing','🎉 Offer','❌ Rejected','👻 Ghosted','Role closed','📝 Applying'].map(s=>['Nov 9, 2026','Acme','Intern',s])
assert.deepEqual(readTracker([['Job Tracker'],[],['Date Applied','Company','Role','Status'],...rows]).map(j=>j.s),['Waiting','Waiting','In progress','In progress','Offer','Rejected','Closed','Closed'])
assert.deepEqual(readTracker([['Date Found','Company']]),[],'other tabs are skipped')
const now=new Date(2027,0,4,12),at=(h,m=0)=>new Date(2027,0,4,h,m),ev=(s,e,all)=>({s,e,all,t:'Event',where:''})
const talk=(t,s,e,all=false)=>({...ev(s,e,all),t})
const found=readBrief({interviews:[{date:'2027-01-04',time:'14:30',text:'Same as calendar',src:'e1'},{date:'2027-01-04',time:'17:00',text:'Second one',src:'e1'},{date:'2027-01-06',time:'late',text:'No time',src:'e1'},{date:'2027-01-03',time:'10:00',text:'Past',src:'e1'},{date:'2027-01-07',text:'Invented',src:'e9'}]},src).interviews
assert.deepEqual(interviews([talk('Interview with Acme',at(14),at(15)),talk('Interview prep',at(16),at(17)),talk('Interview over',at(9),at(10)),talk('Dentist',at(13),at(14))],found,now).map(x=>x.text),['Interview with Acme','Second one','No time'],'only real interviews ahead, each listed once')
assert.match(plainBrief([],at(19)),/clear for the rest of the evening.*Tomorrow is open/)
assert.match(plainBrief([ev(at(15),at(16))],now),/^Next is Event at 3/)
const readNews=new Function(html.split('// news:start')[1].split('// news:end')[0]+'return readNews')()
const story=(title,date,url)=>({about:'AI',title,text:'It shipped.',date,url}),from=[{url:'https://www.example.com/a/'},{url:'https://example.com/old'},{url:'https://example.com/next'},{url:'javascript:alert(1)'}]
const read=readNews('Here: '+JSON.stringify({items:[story('Older','2026-12-28','https://example.com/a'),story('New','2027-01-03','https://example.com/a?ref=x'),story('Invented','2027-01-03','https://example.com/made-up'),story('Old','2026-11-01','https://example.com/old'),story('Future','2027-02-01','https://example.com/next'),story('No date','','https://example.com/a'),story('Script','2027-01-03','javascript:alert(1)'),null]}),from,now)
assert.deepEqual(read.map(x=>x.title),['Older','New'],'news needs a real source and a recent date; the top story leads')
assert.equal(read[0].text,'It shipped');assert.equal(read[0].url,from[0].url,'links come from the search, never from the answer');assert.equal(readNews('no json',from,now),null)
const isRead=new Function(html.split('// news:start')[1].split('// news:end')[0]+'return isRead')(),off=[{k:'example.com/a',d:'2027-01-03'}]
assert.ok(isRead(story('Reworded','2027-01-02','https://www.example.com/a/?ref=x'),off),'a removed story stays gone when it is found again')
assert.ok(!isRead(story('Later','2027-01-09','https://example.com/a'),off)&&!isRead(story('Other','2027-01-03','https://example.com/b'),off))
const post=(text,date,url)=>({text,why:'Closes Friday.',kind:'Event',date,url}),li='https://www.linkedin.com/feed/update/1'
const posts=readFeed({items:[post('Older','2026-12-28',li),post('Newer','2027-01-03','https://evil.example'),post('Stale','2026-12-01',li),post('Future','2027-01-09',li),post('No date',''),null]},now)
assert.deepEqual(posts.map(p=>[p.text,p.url,p.key]),[['Newer','','li Newer'],['Older',li,'li '+li]],'only recent posts, and only links to LinkedIn')
assert.equal(posts[0].why,'Closes Friday');assert.deepEqual(readFeed(undefined,now),[])
console.log('ok')
