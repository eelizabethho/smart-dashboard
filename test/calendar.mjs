// Checks the calendar layout code in index.html. Run: node test/calendar.mjs
import {readFileSync} from 'node:fs'
import assert from 'node:assert'
const src=readFileSync(new URL('../index.html',import.meta.url),'utf8').split('// layout:start')[1].split('// layout:end')[0]
const {lanes,pack}=new Function(`const day0=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate()),add=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);${src};return{lanes,pack}`)()
const at=(d,h=0,m=0)=>new Date(2027,0,d,h,m),ev=(s,e,all=false)=>({s,e,all}),d=at(4)
const view=l=>l.map(x=>[x.a,x.z,x.c,x.w])
assert.deepEqual(view(pack([ev(at(4,9),at(4,10)),ev(at(4,10),at(4,11))],d)),[[540,600,0,1],[600,660,0,1]],'back to back: full width')
assert.deepEqual(view(pack([ev(at(4,9),at(4,11)),ev(at(4,10),at(4,12)),ev(at(4,11),at(4,12))],d)),[[540,660,0,2],[600,720,1,2],[660,720,0,2]],'overlap: share width, reuse a free column')
assert.deepEqual(view(pack([ev(at(3,23),at(4,1))],d)),[[0,60,0,1]],'past midnight: rest of it on the next day')
assert.equal(pack([ev(at(3,23),at(4))],d).length,0,'ends at midnight: not on the next day')
assert.deepEqual(view(pack([ev(at(4,23,59),at(5))],d)),[[1416,1440,0,1]],'last minute stays inside the day')
assert.equal(pack([ev(at(4),at(5),true)],d).length,0,'all day: not in the hours')
assert.deepEqual(view(pack([ev(at(4,14,15),at(4,14,30)),ev(at(4,14,30),at(4,16))],d)),[[855,870,0,1],[870,960,0,1]],'a 15-minute break does not narrow the next event')
const l=lanes([ev(at(1),at(6),true),ev(at(4),at(5),true),ev(at(7,9),at(7,10)),ev(at(10),at(11),true)],at(3),7).map(x=>[x.a,x.n,x.l])
assert.deepEqual(l,[[0,3,0],[1,1,1],[4,1,0]],'bars: clipped to the week, stacked, next week left out')
assert.deepEqual(lanes([ev(at(3,23),at(4,1)),ev(at(2,23),at(3,1))],at(3),7).map(x=>[x.a,x.n]),[[0,1]],'past midnight: first day only')
const topic=new Function(readFileSync(new URL('../index.html',import.meta.url),'utf8').split('// topic:start')[1].split('// topic:end')[0]+'return topic')()
for(const [t,k] of Object.entries({'Gym':'gym','Coding practice':'focus','Acme prep':'focus','Mock interview':'focus','Acme technical interview':'talk','Speech practice':'speech','Supermarket':'food','Breakfast':'food','Lunch break':'food','Side project':'make','Free time':'rest','Shower':'calm','Essay draft [HIST 1010]':'school','Dentist':'other'}))assert.equal(topic({t,cal:'Personal'}),k,t)
assert.equal(topic({t:'Essay',cal:'Canvas'}),'school')
assert.equal(topic({t:'Morning session',cal:'Personal',color:'2'}),'gym','an unknown title uses its Google color')
console.log('ok')
