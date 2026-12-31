// Run: node test/finance.mjs
import assert from 'node:assert'
import {readFileSync} from 'node:fs'
const src=readFileSync(new URL('../index.html',import.meta.url),'utf8').match(/function budget[\s\S]*?\n(?=const money)/)[0]
const budget=new Function(src+'return budget')()
const plan={income:300000,save:50000,start:100000,goal:500000},now=new Date(2026,1,19)
const items=[{kind:'bill',amount:120000,day:1},{kind:'spend',amount:30050,date:'2026-02-03'},{kind:'spend',amount:99999,date:'2026-01-31'},{kind:'save',amount:20000,date:'2026-02-10'},{kind:'save',amount:10000,date:'2026-01-10'}]
let b=budget(plan,items,now)
assert.equal(b.left,99950);assert.equal(b.days,10);assert.equal(b.daily,9900);assert.equal(b.saved,130000)
b=budget(plan,[...items,{kind:'save',amount:60000,date:'2026-02-11'}],now)
assert.equal(b.left,69950) // saving more than planned lowers what is left
b=budget(plan,[...items,{kind:'spend',amount:200000,date:'2026-02-28'}],new Date(2026,1,28))
assert.equal(b.left,-100050);assert.equal(b.daily,0);assert.equal(b.days,1)
console.log('ok')
