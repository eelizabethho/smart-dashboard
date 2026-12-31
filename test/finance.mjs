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
const page=readFileSync(new URL('../index.html',import.meta.url),'utf8'),{recurring,bankItems}=new Function(page.match(/function recurring[\s\S]*?\n(?=const asDay)/)[0]+'return{recurring,bankItems}')()
const out=(name,cat,amount,...dates)=>dates.map(date=>({name,cat,amount,date,kind:'out'}))
const moves=[...out('Music','Subscriptions',1000,'2025-12-05','2026-01-05','2026-02-05'),...out('Rent','Rent',90000,'2025-11-28','2025-12-28','2026-01-28'),...out('Cafe','Food',500,'2026-02-01','2026-02-03','2026-02-10'),{name:'To savings',cat:'Transfer',kind:'move',amount:20000,date:'2026-02-02'},{name:'Pay',cat:'Income',kind:'in',amount:150000,date:'2026-02-01'}]
assert.deepEqual(recurring(moves,now).map(x=>[x.name,x.next,x.bill]),[['Music','2026-03-05',false],['Rent','2026-02-28',true]])
const typed=[{kind:'bill',name:'rent',amount:90000,day:28},{kind:'bill',name:'Gym',amount:3000,day:25},{kind:'spend',name:'typed',amount:777,date:'2026-02-03'}]
b=budget(plan,bankItems({moves},typed,now).items,now)
assert.equal(b.spent,2500);assert.equal(b.bills,93000) // rent counted once, music already paid, transfers and typed spending ignored
assert.equal(recurring(out('Old','Subscriptions',900,'2025-09-01','2025-10-01','2025-11-01'),now).length,0)
console.log('ok')
