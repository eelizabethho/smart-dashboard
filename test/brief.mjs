// Checks how Home and Work read Claude's answer and the job tracker. Run: node test/brief.mjs
import {readFileSync} from 'node:fs'
import assert from 'node:assert'
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8')
const {readBrief,dayPlan,interviews,suggest,freeSlot,dayList,freeNote,plainBrief}=new Function(html.split('// brief:start')[1].split('// brief:end')[0]+'return{readBrief,dayPlan,interviews,suggest,freeSlot,dayList,freeNote,plainBrief}')()
const src={e1:{from:'Acme',url:'https://mail.google.com/x'},c1:{from:'Calendar',url:'#calendar'}}
const b=readBrief({have:[{text:'Join call',why:'3 PM',src:'c1'},{text:'Invented',src:'e9'},{text:'Proto',src:'constructor'},{src:'e1'},null],attention:[{text:'Reply',src:'e1',url:'https://evil.example'}],attention2:7,should:'no'},src)
assert.deepEqual(b.have,[{text:'Join call',why:'3 PM',from:'Calendar',url:'#calendar'}],'items need a real source and text')
assert.equal(b.attention[0].url,'https://mail.google.com/x','links never come from the answer')
assert.deepEqual([b.today,b.plan],['',[]],'wrong types become empty')
assert.deepEqual(readBrief({have:['It is due Friday.','Call at 3 p.m.','Sign it. Then reply.'].map(why=>({text:'x',why,src:'e1'}))},src).have.map(i=>i.why),['It is due Friday','Call at 3 p.m.','Sign it. Then reply.'],'tile text drops its closing period')
assert.deepEqual(readBrief(null,src).have,[])
assert.deepEqual(readBrief({due:[{date:'2027-01-03',text:'Assessment',src:'e1'},{date:'soon',text:'Vague',src:'e1'},{date:'2027-01-03',text:'Invented',src:'e9'}]},src).due.map(d=>d.text),['Assessment'],'deadlines need a date and a real source')
const readTracker=new Function(html.match(/const stage=[\s\S]*?\n(?=const whyIn)/)[0]+'return readTracker')()
const rows=['📤 Applied','Applied','💻 OA / Assessment','🗣️ Interviewing','🎉 Offer','❌ Rejected','👻 Ghosted','Role closed','📝 Applying'].map(s=>['Nov 9, 2026','Acme','Intern',s])
assert.deepEqual(readTracker([['Job Tracker'],[],['Date Applied','Company','Role','Status'],...rows]).map(j=>j.s),['Waiting','Waiting','In progress','In progress','Offer','Rejected','Closed','Closed'])
assert.deepEqual(readTracker([['Date Found','Company']]),[],'other tabs are skipped')
const now=new Date(2027,0,4,12),at=(h,m=0)=>new Date(2027,0,4,h,m),ev=(s,e,all)=>({s,e,all,t:'Event',where:''})
const plan=readBrief({plan:[{start:'13:00',minutes:60,text:'Fits',src:'c1'},{start:'14:30',minutes:60,text:'Hits event',src:'c1'},{start:'13:30',minutes:30,text:'Hits block',src:'c1'},{start:'09:00',minutes:30,text:'Past',src:'c1'},{start:'25:00',text:'Bad time',src:'c1'},{start:'16:00',minutes:9999,text:'Long',src:'c1'}]},src).plan
assert.deepEqual(plan.map(b=>b.minutes),[60,60,30,30,180],'bad times are dropped, lengths are capped')
assert.deepEqual(dayPlan(plan,[ev(at(15),at(16)),ev(at(9),at(10)),ev(at(0),at(24),true)],now).map(x=>x.text),['Fits','Long'],'events win, past items are hidden')
assert.deepEqual(dayPlan(plan.slice(0,1),[ev(at(13),at(13))],now).map(x=>x.text),[],'an event with no length still blocks its start')
const talk=(t,s,e,all=false)=>({...ev(s,e,all),t})
const found=readBrief({interviews:[{date:'2027-01-04',time:'14:30',text:'Same as calendar',src:'e1'},{date:'2027-01-04',time:'17:00',text:'Second one',src:'e1'},{date:'2027-01-06',time:'late',text:'No time',src:'e1'},{date:'2027-01-03',time:'10:00',text:'Past',src:'e1'},{date:'2027-01-07',text:'Invented',src:'e9'}]},src).interviews
assert.deepEqual(interviews([talk('Interview with Acme',at(14),at(15)),talk('Interview prep',at(16),at(17)),talk('Interview over',at(9),at(10)),talk('Dentist',at(13),at(14))],found,now).map(x=>x.text),['Interview with Acme','Second one','No time'],'only real interviews ahead, each listed once')
const more=[...plan,{start:'19:30',minutes:30,text:'Read'}]
assert.deepEqual(suggest({skip:['Long'],plan:more,have:[{text:'READ'},{text:'Sign'}]},[ev(at(15),at(16))],now).map(x=>x.text),['Fits','Read','Sign'],'dismissed ideas stay away, repeats are dropped')
assert.deepEqual(suggest({plan:more},[],now,'Brisk walk').map(x=>x.text),['Brisk walk','Fits','Hits event'],'the planned workout is offered, three ideas at most')
assert.deepEqual(dayPlan([{start:'09:00',minutes:30,tomorrow:true}],[],at(21)).map(x=>+x.s),[+new Date(2027,0,5,9)],'late in the day a block can be for tomorrow')
assert.deepEqual(dayList([ev(at(18),at(19)),ev(at(0),at(24),true)],[{text:'Any'},{text:'At 5',s:at(17)}]).map(x=>x.sug?.text||(x.ev.all?'all day':'event')),['all day','At 5','event','Any'],'all day, then by time, then any time')
assert.equal(freeNote([ev(at(21),at(22))],at(19)).replace(/\s/g,' '),'You are free until 9 PM')
assert.match(plainBrief([],2,at(19)),/clear for the rest of the evening.*2 goals left.*Tomorrow is open/)
assert.equal(+freeSlot([ev(at(12),at(13,30))],now),+at(13,30),'next free hour')
assert.equal(+freeSlot([],at(20,45)),+new Date(2027,0,5,9),'late evening moves to the next morning')
const readNews=new Function(html.split('// news:start')[1].split('// news:end')[0]+'return readNews')()
const story=(title,date,url)=>({about:'AI',title,text:'It shipped.',date,url}),from=[{url:'https://www.example.com/a/'},{url:'https://example.com/old'},{url:'https://example.com/next'},{url:'javascript:alert(1)'}]
const read=readNews('Here: '+JSON.stringify({items:[story('Older','2026-12-28','https://example.com/a'),story('New','2027-01-03','https://example.com/a?ref=x'),story('Invented','2027-01-03','https://example.com/made-up'),story('Old','2026-11-01','https://example.com/old'),story('Future','2027-02-01','https://example.com/next'),story('No date','','https://example.com/a'),story('Script','2027-01-03','javascript:alert(1)'),null]}),from,now)
assert.deepEqual(read.map(x=>x.title),['New','Older'],'news needs a real source and a recent date, newest first')
assert.equal(read[0].text,'It shipped');assert.equal(read[0].url,from[0].url,'links come from the search, never from the answer');assert.equal(readNews('no json',from,now),null)
console.log('ok')
