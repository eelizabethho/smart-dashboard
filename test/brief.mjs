// Checks how Home and Work read Claude's answer and the job tracker. Run: node test/brief.mjs
import {readFileSync} from 'node:fs'
import assert from 'node:assert'
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8')
const {readBrief,dayPlan,interviews,suggest,freeSlot}=new Function(html.split('// brief:start')[1].split('// brief:end')[0]+'return{readBrief,dayPlan,interviews,suggest,freeSlot}')()
const src={e1:{from:'Acme',url:'https://mail.google.com/x'},c1:{from:'Calendar',url:'#calendar'}}
const b=readBrief({have:[{text:'Join call',why:'3 PM',src:'c1'},{text:'Invented',src:'e9'},{text:'Proto',src:'constructor'},{src:'e1'},null],attention:[{text:'Reply',src:'e1',url:'https://evil.example'}],attention2:7,should:'no'},src)
assert.deepEqual(b.have,[{text:'Join call',why:'3 PM',from:'Calendar',url:'#calendar'}],'items need a real source and text')
assert.equal(b.attention[0].url,'https://mail.google.com/x','links never come from the answer')
assert.deepEqual([b.today,b.should],['',[]],'wrong types become empty')
assert.deepEqual(readBrief({have:['It is due Friday.','Call at 3 p.m.','Sign it. Then reply.'].map(why=>({text:'x',why,src:'e1'}))},src).have.map(i=>i.why),['It is due Friday','Call at 3 p.m.','Sign it. Then reply.'],'tile text drops its closing period')
assert.deepEqual(readBrief(null,src).have,[])
assert.deepEqual(readBrief({due:[{date:'2027-01-03',text:'Assessment',src:'e1'},{date:'soon',text:'Vague',src:'e1'},{date:'2027-01-03',text:'Invented',src:'e9'}]},src).due.map(d=>d.text),['Assessment'],'deadlines need a date and a real source')
const readTracker=new Function(html.match(/const stage=[\s\S]*?\n(?=const whyIn)/)[0]+'return readTracker')()
const rows=['📤 Applied','Applied','💻 OA / Assessment','🗣️ Interviewing','🎉 Offer','❌ Rejected','👻 Ghosted','Role closed','📝 Applying'].map(s=>['Nov 9, 2026','Acme','Intern',s])
assert.deepEqual(readTracker([['Job Tracker'],[],['Date Applied','Company','Role','Status'],...rows]).map(j=>j.s),['Waiting','Waiting','In progress','In progress','Offer','Rejected','Closed','Closed'])
assert.deepEqual(readTracker([['Date Found','Company']]),[],'other tabs are skipped')
const readLeads=new Function(html.match(/function readLeads[\s\S]*?\n(?=const whyIn)/)[0]+'return readLeads')()
const lead=(co,role,notes,pri='normal',posted='Nov 9, 2026')=>['Nov 9, 2026',co,role,posted,'https://jobs.example/x',pri,notes]
assert.deepEqual(readLeads([['New Leads'],['Date Found','Company','Role','Date Posted','Apply Link','Priority','Notes'],lead('Old','Intern',''),lead('New','Intern','','normal','Nov 12, 2026'),lead('Star','Intern','BLOCKED: needs a password','⭐ top choice'),lead('Soon','Intern','posting open (closes Jan 31, 2027), form left'),lead('Late','Intern','Deadline Nov 20, 2026'),lead('Sent','Intern','note | APPLIED 11/09/2026'),lead('Shut','Intern','SKIPPED: posting closed'),lead('Acme','Intern','')],[{co:'ACME',role:'Intern'}],new Date(2027,0,4)).map(x=>x.co),['Soon','Star','New','Old'],'closing date, then top choice, then newest; handled and past ones are left out')
const now=new Date(2027,0,4,12),at=(h,m=0)=>new Date(2027,0,4,h,m),ev=(s,e,all)=>({s,e,all,t:'Event',where:''})
const plan=readBrief({plan:[{start:'13:00',minutes:60,text:'Fits',src:'c1'},{start:'14:30',minutes:60,text:'Hits event',src:'c1'},{start:'13:30',minutes:30,text:'Hits block',src:'c1'},{start:'09:00',minutes:30,text:'Past',src:'c1'},{start:'25:00',text:'Bad time',src:'c1'},{start:'16:00',minutes:9999,text:'Long',src:'c1'}]},src).plan
assert.deepEqual(plan.map(b=>b.minutes),[60,60,30,30,180],'bad times are dropped, lengths are capped')
assert.deepEqual(dayPlan(plan,[ev(at(15),at(16)),ev(at(9),at(10)),ev(at(0),at(24),true)],now).map(x=>x.text),['Fits','Event','Long'],'events win, past items are hidden')
assert.deepEqual(dayPlan(plan.slice(0,1),[ev(at(13),at(13))],now).map(x=>x.text),['Event'],'an event with no length still blocks its start')
const talk=(t,s,e,all=false)=>({...ev(s,e,all),t})
const found=readBrief({interviews:[{date:'2027-01-04',time:'14:30',text:'Same as calendar',src:'e1'},{date:'2027-01-04',time:'17:00',text:'Second one',src:'e1'},{date:'2027-01-06',time:'late',text:'No time',src:'e1'},{date:'2027-01-03',time:'10:00',text:'Past',src:'e1'},{date:'2027-01-07',text:'Invented',src:'e9'}]},src).interviews
assert.deepEqual(interviews([talk('Interview with Acme',at(14),at(15)),talk('Interview prep',at(16),at(17)),talk('Interview over',at(9),at(10)),talk('Dentist',at(13),at(14))],found,now).map(x=>x.text),['Interview with Acme','Second one','No time'],'only real interviews ahead, each listed once')
const ideas=suggest({skip:['Long'],plan:[...plan,{start:'19:30',minutes:30,text:'Read'}],interviews:found,should:[{text:'READ'},{text:'Extra'}]},[ev(at(15),at(16))],now).map(x=>x.text)
assert.deepEqual(ideas,['Interview: Same as calendar','Interview: Second one','Interview: No time'],'interviews missing from the calendar come first, three at most')
assert.deepEqual(suggest({skip:['Long'],plan:[...plan,{start:'19:30',minutes:30,text:'Read'}],should:[{text:'READ'},{text:'Extra'}]},[ev(at(15),at(16))],now).map(x=>x.text),['Fits','Read','Extra'],'dismissed ideas stay away, repeats are dropped')
assert.deepEqual(suggest({plan:plan.slice(0,1)},[],now,'Brisk walk').map(x=>x.text),['Brisk walk','Fits'],'the planned workout is offered')
assert.equal(+freeSlot([ev(at(12),at(13,30))],now),+at(13,30),'next free hour')
assert.equal(+freeSlot([],at(20,45)),+new Date(2027,0,5,9),'late evening moves to the next morning')
console.log('ok')
