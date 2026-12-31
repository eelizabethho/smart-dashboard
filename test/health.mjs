// node test/health.mjs: the exercise plan by week and month
import {readFileSync} from 'node:fs'
import assert from 'node:assert'
const page=readFileSync(new URL('../index.html',import.meta.url),'utf8'),src=page.slice(page.indexOf('// plan:start'),page.indexOf('// plan:end'))
const hdaysOf=new Function(`const add=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n),two=n=>String(n).padStart(2,'0'),key=d=>d.getFullYear()+'-'+two(d.getMonth()+1)+'-'+two(d.getDate())
${src}return hdaysOf`)()
const {week,month}=hdaysOf({'2026-12-28':{done:'Old walk'},'2026-12-31':{done:''}},['','Run','','Swim','Lift','','Hike'],new Date(2026,11,31,15))
assert.deepEqual(week.map(x=>x.d.getDate()),[27,28,29,30,31,1,2])
assert.deepEqual(week.map(x=>x.text),['','Old walk','','Swim','Lift','','Hike']) // a finished day keeps its own workout
assert.deepEqual(week.map(x=>x.planned),[false,false,false,false,true,false,true]) // a missed day is not still planned
assert(week[4].now&&!week[4].next&&week[5].next)
assert.equal(month.length,31);assert.equal(month.filter(x=>x.done).length,1)
console.log('ok')
