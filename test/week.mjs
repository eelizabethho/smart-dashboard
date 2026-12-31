// Checks the week view on Home. Run: node test/week.mjs
import {readFileSync} from 'node:fs'
import assert from 'node:assert'
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8'),line=n=>html.match(new RegExp(`^const ${n}=[\\s\\S]*?\\n(?=\\S)`,'m'))[0]
const agenda=new Function(`const day0=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate()),add=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n),same=(a,b)=>+day0(a)==+day0(b);${line('on')}${line('due')}${line('asDay')}${html.split('// agenda:start')[1].split('// agenda:end')[0]}return agenda`)()
const at=(d,h=0)=>new Date(2026,11,d,h),ev=(t,s,e,all=false)=>({t,s,e,all}),now=at(31,12)
const week=agenda([ev('Over',at(31,9),at(31,10)),ev('Later',at(31,15),at(31,16)),ev('Trip',at(32),at(34),true),ev('Next week',at(38,9),at(38,10))],[{name:'Rent',day:1},{name:'Phone',day:31},{name:'Far',day:20}],[{date:'2027-01-02',text:'Assessment'},{date:'2027-02-02',text:'Too far'}],now)
assert.deepEqual(week.map(x=>x.items.map(i=>i.e?.t||i.bill?.name||i.todo.text)),[['Phone','Later'],['Rent','Trip'],['Assessment','Trip'],[],[],[],[]],'finished and later items are left out, bills cross into the new year')
assert.equal(+week[6].d,+at(37),'seven days from today')
console.log('ok')
