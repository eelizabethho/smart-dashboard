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
const page=readFileSync(new URL('../index.html',import.meta.url),'utf8'),{recurring,bankItems,readBank,payee,asBills,repeats,runway,spare,fit,mark,sorted}=new Function(page.match(/function readBank[\s\S]*?\n(?=const asDay)/)[0]+'return{recurring,bankItems,readBank,payee,asBills,repeats,runway,spare,fit,mark,sorted}')()
const out=(name,cat,amount,...dates)=>dates.map(date=>({name,cat,amount,date,kind:'out'}))
const moves=[...out('Music','Subscriptions',1000,'2025-12-05','2026-01-05','2026-02-05'),...out('Rent','Rent',90000,'2025-11-28','2025-12-28','2026-01-28'),...out('Cafe','Food',500,'2026-02-01','2026-02-03','2026-02-10'),{name:'To savings',cat:'Transfer',kind:'move',amount:20000,date:'2026-02-02'},{name:'Pay',cat:'Income',kind:'in',amount:150000,date:'2026-02-01'}]
assert.deepEqual(recurring(moves,now).map(x=>[x.name,x.next,x.bill]),[['Music','2026-03-05',false],['Rent','2026-02-28',true]])
const typed=[{kind:'bill',name:'rent',amount:90000,day:28},{kind:'bill',name:'Gym',amount:3000,day:25},{kind:'spend',name:'typed',amount:777,date:'2026-02-03'}]
b=budget(plan,bankItems({moves},typed,now).items,now)
assert.equal(b.spent,2500);assert.equal(b.bills,93000) // rent counted once, music already paid, transfers and typed spending ignored
assert.equal(recurring(out('Old','Subscriptions',900,'2025-09-01','2025-10-01','2025-11-01'),now).length,0)
const T=(amount,category,category_detail='',o={})=>({amount,category,category_detail,date:'2026-02-03',merchant_name:null,description:'x',currency:'USD',...o})
const read=readBank([{name:'C',type:'depository',subtype:'checking',balances:{current:10.1}},{name:'S',type:'depository',subtype:'savings',balances:{current:null,available:5}},{name:'V',type:'credit',subtype:'credit card',balances:{current:20,available:900}},{name:'L',type:'loan',balances:{}},{name:'E',type:'depository',currency:'EUR',balances:{current:1}}],
 [T(12.34,'FOOD_AND_DRINK'),T(-5,'Food and drink'),T(-900,'INCOME','INCOME_WAGES'),T(50,'TRANSFER_OUT'),T(70,'LOAN_PAYMENTS','LOAN_PAYMENTS_CREDIT_CARD_PAYMENT'),T(80,'LOAN_PAYMENTS','LOAN_PAYMENTS_CAR_PAYMENT'),T(-9,null),T(NaN,'OTHER'),T(3,'OTHER','',{date:null})])
assert.deepEqual(read.accounts.map(x=>[x.type,x.amount]),[['cash',1010],['savings',500],['card',-2000],['loan',null]]);assert.equal(read.skipped,true)
assert.deepEqual(read.moves.map(x=>[x.kind,x.amount]),[['out',1234],['out',-500],['in',90000],['move',5000],['move',7000],['out',8000],['in',900]]);assert.equal(read.moves[0].cat,'Food and drink')
// typed subscriptions: counted once when the bank shows them, and matched by whole words and price
const sub=(name,amount)=>({kind:'sub',name,amount})
assert.ok(payee(sub('Amazon',900),{name:'PRIME VIDEO SUBSCRIPTION',amount:900}));assert.ok(!payee(sub('Apple',700),{name:"Applebee's",amount:700}));assert.ok(!payee(sub('Apple',700),{name:'Apple Store',amount:90000}))
b=budget(plan,asBills([sub('Tool',700),{kind:'have',name:'Jar',amount:40000},{kind:'owe',name:'A friend',amount:60000}]),now);assert.equal(b.bills,700);assert.equal(b.left,249300) // outside money and debts leave the plan alone
b=budget(plan,bankItems({moves},[sub('Music',1000),sub('Tool',700)],now).items,now);assert.equal(b.bills,90700)
const shop=[...out('Store','Shopping',300,'2025-12-09','2026-01-09','2026-02-09'),...out('Store','Shopping',1100,'2026-01-15','2026-02-15')]
assert.deepEqual(recurring(shop,now).map(x=>[x.amount,x.maybe]),[[300,false],[1100,true]])
// cards: the statement is what is due, not the balance, and paying one is not spending or income
const card=(o,pay=[])=>readBank([{account_id:'v',name:'V',type:'credit',balances:{current:900}}],pay,[{account_id:'v',last_statement_balance:400,last_statement_issue_date:'2026-02-05',minimum_payment_amount:35,next_payment_due_date:'2026-03-02',is_overdue:false,...o}])
assert.deepEqual(card({}).cards[0],{name:'V',owes:true,due:'2026-03-02',amount:40000,min:3500,part:false,late:false})
assert.equal(card({last_payment_date:'2026-02-10',last_payment_amount:150}).cards[0].amount,25000);assert.equal(card({last_payment_date:'2026-02-01',last_payment_amount:150}).cards[0].amount,40000)
assert.equal(card({next_payment_due_date:null}).cards[0].due,null);assert.equal(readBank([{name:'V',type:'credit',balances:{current:900}}],[]).cards[0].amount,null)
assert.deepEqual(card({},[T(-150,'LOAN_PAYMENTS','',{account_type:'credit'}),T(-20,'GENERAL_MERCHANDISE','',{account_type:'credit'})]).moves.map(x=>x.kind),['move','out'])
// what the charge view shows comes straight from the bank, and a prediction keeps the charges behind it
let one=readBank([],[T(12,'OTHER','',{description:'SHOP 0042',account_name:'Card',account_mask:'0000',pending:true})]).moves[0];assert.deepEqual([one.text,one.acct,one.pending],['SHOP 0042','Card, ending 0000',true])
assert.deepEqual(recurring(shop,now).map(x=>x.seen.length),[3,2])
// later starts, yearly fees, dismissed charges and the bank's own price
assert.equal(budget(plan,asBills([{...sub('Gym',1500),from:'2026-03-24'},{kind:'year',name:'Fee',amount:4900,date:'2026-03-07'}],now),now).bills,0)
assert.equal(budget(plan,asBills([{...sub('Gym',1500),from:'2026-02-24'},{kind:'year',name:'Fee',amount:4900,date:'2025-02-27'}],now),now).bills,6400)
const wash=out('Corner Shop','Shopping',900,'2026-01-09','2026-02-09');assert.equal(bankItems({moves:wash},[],now).all.length,1);assert.equal(bankItems({moves:wash},[{kind:'hide',name:'Corner Shop'}],now).all.length,0)
assert.equal(bankItems({moves:out('Tool Co','Shopping',800,'2025-12-20','2026-01-20')},[sub('Tool',700)],now).items.find(x=>x.kind=='bill').amount,800)
assert.ok(payee(sub('Apple',300),{name:'iCloud Subscription',amount:300}))
// a plan without income: bills come out first, and money that has not arrived yet cannot be spent early
const d=(m,x)=>new Date(2026,m,x),from=d(1,1),lasts=(w,cash,out,pay,end)=>{for(let t=from,c=cash;t<=end;t=new Date(t.getFullYear(),t.getMonth(),t.getDate()+1)){c-=w/7;for(const x of out)if(+x.date==+t)c-=x.amount;if(c<-1)return false;for(const x of pay)if(+x.date==+t)c+=x.amount}return true}
assert.deepEqual(repeats(d(0,31),100,d(3,1)).map(x=>x.date.getDate()),[31,28,31]);assert.equal(repeats(d(1,7),100,d(11,31),true).length,1)
let way=runway(70000,[],[],d(1,28),from);assert.equal(way.weeks,4);assert.equal(way.week,17500)
way=runway(70000,repeats(d(1,10),10000,d(1,28)),[],d(1,28),from);assert.equal(way.week,15000)
assert.equal(runway(5000,repeats(d(1,10),10000,d(1,28)),[],d(1,28),from).short,5000)
for(const pay of[[],repeats(d(2,15),80000,d(4,31)),repeats(d(1,20),5000,d(4,31))]){const out=[...repeats(d(1,24),1500,d(4,31)),...repeats(d(1,3),12000,d(4,31)),{date:d(1,7),amount:4900}],w=runway(180000,out,pay,d(4,31),from).week;assert.ok(lasts(w,180000,out,pay,d(4,31)));assert.ok(!lasts(w+200,180000,out,pay,d(4,31)))}
// sections: what is free, spread over the months, is exactly what can be promised
{const end=d(4,31),now=d(1,1),near=(a,b)=>assert.ok(Math.abs(a-b)<1,`${a} ${b}`),sec=n=>[{id:'a',amount:n}]
 near(spare(40000,[],{},end,now,true),10000);near(spare(40000,sec(10000),{},end,now),0);near(spare(40000,sec(12000),{},end,now),-2000)
 near(spare(35000,sec(10000),{a:5000},end,now),0) // what was spent already left the bank, so it is not set aside twice
 near(spare(28000,sec(10000),{a:12000},end,now),-500);near(spare(10000,sec(10000),{},d(1,28),now),0)
 assert.ok(Number.isFinite(spare(100,sec(50),{},now,now)))}
{const secs=[{id:'f',name:'Food',amount:1},{id:'me',name:'Me',amount:1}],mv=(id,name,amount,cat='General merchandise',kind='out')=>({id,name,amount,cat,kind,date:'2026-02-03'}),to=(m,tags=[])=>sorted(m,tags,secs,[{kind:'sub',name:'Tune Stream',amount:1000}],[{kind:'bill',name:'Sample Rent'}]).map(x=>x.to)
 const l=[mv('1','Green Grocer',500,'Food and drink'),mv('2','Tune Stream',1000),mv('3','Sample Rent Apartments',9),mv('4','Gift Shop',700),mv('5','Card payment',900,'Loan payments','move')]
 assert.deepEqual(to(l),['f','subs','bills',''])
 assert.deepEqual(to(l,[{tx:'1',key:'x',to:'me'},{tx:'4',key:'x',to:'gone'}]),['me','subs','bills',''])
 assert.deepEqual(to(l,[{tx:'pending-4',key:mark(l[3]),to:'me'}]),['f','subs','bills','me']) // posted under a new id
 assert.deepEqual(to([...l,mv('6','Gift Shop',700)],[{tx:'4',key:mark(l[3]),to:'me'}]),['f','subs','bills','me',''])}
assert.deepEqual(fit([{amount:5000},{amount:2000},{amount:0}],3600).map(x=>x.amount),[2500,1000,0]);assert.deepEqual(fit([{amount:5000}],-900).map(x=>x.amount),[0])
console.log('ok')
