// Checks how Home and Work read Claude's answer and the job tracker. Run: node test/brief.mjs
import {readFileSync} from 'node:fs'
import assert from 'node:assert'
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8')
const {readBrief,dayPlan}=new Function(html.split('// brief:start')[1].split('// brief:end')[0]+'return{readBrief,dayPlan}')()
const src={e1:{from:'Acme',url:'https://mail.google.com/x'},c1:{from:'Calendar',url:'#calendar'}}
const b=readBrief({have:[{text:'Join call',why:'3 PM',src:'c1'},{text:'Invented',src:'e9'},{text:'Proto',src:'constructor'},{src:'e1'},null],attention:[{text:'Reply',src:'e1',url:'https://evil.example'}],mail:7,jobs:'no'},src)
assert.deepEqual(b.have,[{text:'Join call',why:'3 PM',from:'Calendar',url:'#calendar'}],'items need a real source and text')
assert.equal(b.attention[0].url,'https://mail.google.com/x','links never come from the answer')
assert.deepEqual([b.mail,b.jobs,b.should],['',[],[]],'wrong types become empty')
assert.deepEqual(readBrief(null,src).have,[])
assert.deepEqual(readBrief({due:[{date:'2027-01-03',text:'Assessment',src:'e1'},{date:'soon',text:'Vague',src:'e1'},{date:'2027-01-03',text:'Invented',src:'e9'}]},src).due.map(d=>d.text),['Assessment'],'deadlines need a date and a real source')
const readTracker=new Function(html.match(/const stage=[\s\S]*?\n(?=const whyIn)/)[0]+'return readTracker')()
const rows=['📤 Applied','Applied','💻 OA / Assessment','🗣️ Interviewing','🎉 Offer','❌ Rejected','👻 Ghosted','Role closed','📝 Applying'].map(s=>['Nov 9, 2026','Acme','Intern',s])
assert.deepEqual(readTracker([['Job Tracker'],[],['Date Applied','Company','Role','Status'],...rows]).map(j=>j.s),['Waiting','Waiting','In progress','In progress','Offer','Rejected','Closed','Closed'])
assert.deepEqual(readTracker([['Date Found','Company']]),[],'other tabs are skipped')
const now=new Date(2027,0,4,12),at=(h,m=0)=>new Date(2027,0,4,h,m),ev=(s,e,all)=>({s,e,all,t:'Event',where:''})
const plan=readBrief({plan:[{start:'13:00',minutes:60,text:'Fits',src:'c1'},{start:'14:30',minutes:60,text:'Hits event',src:'c1'},{start:'13:30',minutes:30,text:'Hits block',src:'c1'},{start:'09:00',minutes:30,text:'Past',src:'c1'},{start:'25:00',text:'Bad time',src:'c1'},{start:'16:00',minutes:9999,text:'Long',src:'c1'}]},src).plan
assert.deepEqual(plan.map(b=>b.minutes),[60,60,30,30,180],'bad times are dropped, lengths are capped')
assert.deepEqual(dayPlan(plan,[ev(at(15),at(16)),ev(at(9),at(10)),ev(at(0),at(24),true)],now).map(x=>x.text),['Fits','Event','Long'],'events win, past items are hidden')
assert.deepEqual(dayPlan(plan.slice(0,1),[ev(at(13),at(13))],now).map(x=>x.text),['Event'],'an event with no length still blocks its start')
console.log('ok')
