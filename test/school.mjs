// Checks how School sorts Canvas items and tasks into a week. Run: node test/school.mjs
import {readFileSync} from 'node:fs'
import assert from 'node:assert'
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8'),asDay=html.match(/asDay=(s=>\{.*?\})(?=,fsay)/)[1]
const {uid,tickId,schoolWeek}=new Function(`const add=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n),asDay=${asDay};${html.split('// school:start')[1].split('// school:end')[0]};return{uid,tickId,schoolWeek}`)()
const enc=s=>'_'+([...s].map(c=>c.charCodeAt(0).toString(2).padStart(8,'0')).join('').match(/.{1,5}/g)).map(b=>parseInt(b.padEnd(5,'0'),2).toString(32)).join('')
const at=(d,h=0)=>new Date(2027,0,d,h),ev=(id,t,s,all=false,e=s)=>({id:enc(id),t,s,e,all}),now=at(20,12),wk=at(17)
assert.equal(uid(enc('event-assignment-101')),'event-assignment-101');assert.equal(uid('abc'),'')
const feed=[ev('event-assignment-1','Essay 2 [HIST_1010_00001_202701]',at(19),true,at(20)),ev('event-assignment-2','Lab [part 1] [CHEM_2040_00002_202701]',at(20,17)),
 ev('event-calendar-event-3','Midterm review [CHEM_2040_00002_202701]',at(21),true,at(22)),ev('event-assignment-4','Project [CHEM_2040_00002_202701]',at(28),true,at(29)),ev('event-assignment-5','Old [CHEM_2040_00002_202701]',at(12),true,at(13)),ev('event-assignment-6','Last night [CHEM_2040_00002_202701]',at(23),true,at(24))]
const docs={[tickId(feed[1].id)]:{kind:'tick'},a:{kind:'task',name:'Email advisor',date:'2027-01-13',course:''},b:{kind:'task',name:'Finished',date:'2027-01-13',done:true}}
const w=schoolWeek(feed,docs,wk,now)
assert.deepEqual(w.work.map(x=>[x.t,x.c,x.done,x.late]),[['Email advisor','',false,true],['Essay 2','HIST 1010',false,true],['Lab [part 1]','CHEM 2040',true,false],['Last night','CHEM 2040',false,false]],'an unfinished task moves on, an old Canvas item does not')
assert.deepEqual(w.events.map(x=>x.t),['Midterm review'],'events stay out of the count');assert.equal(w.done,1);assert.equal(w.next.t,'Project')
assert.deepEqual(w.courses.map(x=>[x.c,x.done,x.n]),[['CHEM 2040',1,2],['HIST 1010',0,1],['',0,1]])
assert.deepEqual(schoolWeek(feed,docs,at(10),now).work.map(x=>x.t),['Old','Email advisor','Finished'],'past weeks keep their own items')
assert.equal(schoolWeek([],{},wk,now).work.length,0)
console.log('ok')
