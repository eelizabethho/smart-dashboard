// node test/health.mjs: the exercise plan by week and month, and the food totals
import {readFileSync} from 'node:fs'
import assert from 'node:assert'
const page=readFileSync(new URL('../index.html',import.meta.url),'utf8'),src=page.slice(page.indexOf('// plan:start'),page.indexOf('// plan:end'))
const {hdaysOf,foodSum,weightPace}=new Function(`const add=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n),two=n=>String(n).padStart(2,'0'),key=d=>d.getFullYear()+'-'+two(d.getMonth()+1)+'-'+two(d.getDate())
${src}return{hdaysOf,foodSum,weightPace}`)()
const {week,month}=hdaysOf({'2026-12-28':{done:'Old walk'},'2026-12-31':{done:''}},['','Run','','Swim','Lift','','Hike'],new Date(2026,11,31,15))
assert.deepEqual(week.map(x=>x.d.getDate()),[27,28,29,30,31,1,2])
assert.deepEqual(week.map(x=>x.text),['','Old walk','','Swim','Lift','','Hike']) // a finished day keeps its own workout
assert.deepEqual(week.map(x=>x.planned),[false,false,false,false,true,false,true]) // a missed day is not still planned
assert(week[4].now&&!week[4].next&&week[5].next)
assert.equal(month.length,31);assert.equal(month.filter(x=>x.done).length,1)
const jan=hdaysOf({'2027-01-04':{workout:'Yoga'},'2027-01-06':{workout:''}},['','Run','','Swim'],new Date(2026,11,31),new Date(2027,0,1)).month
assert.equal(jan.length,31);assert.deepEqual([3,5,10].map(i=>jan[i].text),['Yoga','','Run']) // one day's own workout or rest wins
assert.deepEqual(foodSum({plan:{Lunch:{kcal:500,protein:30.1},Dinner:null},food:[{kcal:300,protein:.1},{protein:.2},{text:'Tea'}]}),
 {plan:{kcal:500,protein:30.1,carbs:null,fat:null},ate:{kcal:300,protein:.3,carbs:null,fat:null}}) // unknown stays unknown, not zero
assert.equal(foodSum(undefined).ate.kcal,null)
// made-up weights: the first day a lower weight fits at 1 lb a week
const on=(m,d)=>new Date(2027,m-1,d),day=x=>[x.getMonth()+1,x.getDate()]
assert.deepEqual(day(weightPace(176,on(1,9),180,on(1,1)).from),[1,29])
assert(weightPace(176,on(1,29),180,on(1,1)).ok);assert(weightPace(176,on(1,28),180,on(1,1)).from)
assert(weightPace(185,on(1,2),180,on(1,1)).ok);assert(weightPace(99.9,on(12,31),180,on(1,1)).low);assert(weightPace(170,on(12,31),undefined,on(1,1)).unknown)
console.log('ok')
