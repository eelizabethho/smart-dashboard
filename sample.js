// Made-up data, loaded only when the address ends in ?sample. It stands in for window.claude, which the page gets when it
// runs as a Claude artifact. Nothing here is real, and every change is forgotten on reload.
{
const now=new Date(),two=n=>String(n).padStart(2,'0'),add=(n,d=now)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n)
const key=d=>`${d.getFullYear()}-${two(d.getMonth()+1)}-${two(d.getDate())}`,day=n=>key(add(n)),on=(n,h,m=0)=>{const d=add(n);return new Date(d.getFullYear(),d.getMonth(),d.getDate(),h,m)}
const wave=(n,k=1)=>{const x=Math.sin(n*12.9898*k+78.233)*43758.5453;return x-Math.floor(x)} // the same "random" number every time
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i)

// calendar: title, start and end hour for each weekday, Sunday first
const week=[
 [['Long walk',9.5,11],['Brunch with Robin',11.5,13],['Side project',15,17]],
 [['Yoga',7.5,8.5],['Biology lecture',10,11.25],['Lunch',12.25,13],['Project prep',14,15.5],['Dinner',18.5,19.25]],
 [['Morning run',7.5,8.25],['Statistics lecture',9.5,10.75],['Lunch',12,12.75],['Interview with Northstar Labs',14,15],['Reading',19.5,20.5]],
 [['Yoga',7.5,8.5],['Biology lecture',10,11.25],['Lunch with Sky',12.25,13.25],['Study group',15,16.5],['Dinner',18.5,19.25]],
 [['Morning run',7.5,8.25],['Statistics lecture',9.5,10.75],['Lunch',12,12.75],['Choir practice',17,18],['Side project',19,20.5]],
 [['Biology lab',9,11],['Lunch',12.25,13],['Project prep',13.5,15],['Coffee with Ash',15.5,16.25],['Free time',18,20]],
 [['Swim',9,10],['Supermarket',11,12],['Side project',14,16],['Dinner at home',18.5,20]]]
const time=(n,h)=>on(n,Math.floor(h),h%1*60).toISOString(),mine={organizer:{self:true}}
let made=0,events=range(-40,70).flatMap(n=>week[add(n).getDay()].filter(([t])=>!/Interview/.test(t)||n>=0&&n<7).map(([t,a,b],i)=>({id:`e${n}-${i}`,summary:t,start:{dateTime:time(n,a)},end:{dateTime:time(n,b)},...mine})))
events.push({id:'trip',summary:'Weekend by the lake',start:{date:day(12)},end:{date:day(15)},...mine})
// Canvas ids hold their kind in base32hex, as the real feed does
const enc=s=>'_'+[...s].map(c=>c.charCodeAt(0).toString(2).padStart(8,'0')).join('').match(/.{1,5}/g).map(b=>parseInt(b.padEnd(5,'0'),2).toString(32)).join('')
const sun=-now.getDay()
const canvas=[['Reading quiz 1','BIOL_1000',1],['Problem set 1','STAT_2000',2],['Lab report 1','BIOL_1000',4],['Discussion post','HIST_1000',5],['Problem set 2','STAT_2000',9],['Lab report 2','BIOL_1000',11],['Essay draft','HIST_1000',13]]
 .map(([t,c,n],i)=>({id:enc('event-assignment-'+(i+1)),summary:`${t} [${c}_00000_000000]`,start:{date:day(sun+n)},end:{date:day(sun+n+1)}}))
const calendar={
 list_calendars:()=>({calendars:[{id:'personal',summary:'Personal'},{id:'canvas',summary:'Canvas'}]}),
 list_events:({calendarId,startTime,endTime})=>({accessRole:calendarId=='canvas'?'reader':'owner',events:(calendarId=='canvas'?canvas:events).filter(e=>{const at=x=>x.dateTime?new Date(x.dateTime):new Date(x.date+'T00:00');return at(e.start)<new Date(endTime)&&at(e.end)>new Date(startTime)})}),
 create_event:x=>{events.push(put({id:'new'+ ++made,...mine},x));return{}},
 update_event:x=>{events=events.map(e=>e.id==x.eventId?put({...e},x):e);return{}},
 delete_event:x=>{events=events.filter(e=>e.id!=x.eventId);return{}}}
function put(e,x){
 if(x.summary)e.summary=x.summary
 if(x.location!=null)e.location=x.location
 if(x.startTime){const t=v=>x.allDay?{date:v.slice(0,10)}:{dateTime:new Date(v).toISOString()};e.start=t(x.startTime);e.end=t(x.endTime)}
 return e}

// work
const companies=['Northstar Labs','Bluebird Software','Maple Analytics','Harbor Robotics','Juniper Studio','Cobalt Maps','Pinecone Games','Lantern Health'],roles=['Software intern','Data intern','Product intern']
const jobs=range(0,23).map(i=>[add(-Math.floor(i/2.4)).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}),companies[i%8],roles[i%3],i==9?'Interviewing':i%7==5?'Rejected':'Applied'])

// health, as the shortcut sends it
const last=f=>range(-13,0).map(n=>`${day(n)}=${f(n)}`).join(';'),part=(now.getHours()+now.getMinutes()/60)/22,cut=(n,v)=>Math.round(n?v:v*Math.min(1,part))
const csv=[['steps',last(n=>cut(n,6200+wave(n)*5200))],['energy',last(n=>cut(n,360+wave(n,2)*260))],['exercise',last(n=>cut(n,18+wave(n,3)*34))],
 ['stand',range(-13,0).flatMap(n=>range(8,n?18+Math.floor(wave(n)*3):Math.min(20,now.getHours())).map(h=>`${day(n)} ${two(h)}=Stood`)).join(';')]].map(([n,d])=>`${n},${now.toISOString()},"${d}"`).join('\r\n')

// money: [name, category, detail, amount, day of the month]
const monthly=[['Hilltop Apartments','RENT_AND_UTILITIES','RENT_AND_UTILITIES_RENT',820,1],['City Power','RENT_AND_UTILITIES','RENT_AND_UTILITIES_GAS_AND_ELECTRICITY',64,5],['Sample Music','ENTERTAINMENT','',9,8],['Sample Cloud Storage','GENERAL_SERVICES','',4,11],['Sample Gym','PERSONAL_CARE','',25,18]]
const shops=[['Corner Market','FOOD_AND_DRINK',38],['Green Bowl','FOOD_AND_DRINK',13],['Page One Books','GENERAL_MERCHANDISE',19],['Metro Transit','TRANSPORTATION',12],['Daily Roast','FOOD_AND_DRINK',6],['Garden Cinema','ENTERTAINMENT',15]]
let moved=0;const txn=(n,name,category,amount,category_detail='')=>({transaction_id:'t'+ ++moved,date:n,merchant_name:name,description:name.toUpperCase(),category,category_detail,amount,currency:'USD',account_name:'Sample Card',account_mask:'0000',account_type:'credit',pending:false})
const moves=range(0,5).flatMap(m=>{const d=x=>new Date(now.getFullYear(),now.getMonth()-m,x),l=[]
 for(const [n,c,t,a,x] of monthly)l.push([d(x),n,c,a,t])
 l.push([d(1),'Sample Payroll','INCOME',-2400,'INCOME_WAGES'])
 for(let x=1;x<=28;x++){const s=shops[Math.floor(wave(x+m*31)*6)];if(wave(x+m*31,3)<.62)l.push([d(x),s[0],s[1],Math.round(s[2]*(.7+wave(x+m,5)*.8)*100)/100,''])}
 return l.filter(x=>x[0]<=now).map(([t,...x])=>txn(key(t),x[0],x[1],x[2],x[3]))}).sort((a,b)=>b.date.localeCompare(a.date))
const accounts=[{account_id:'a',name:'Sample Checking',type:'depository',subtype:'checking',balances:{current:2150}},{account_id:'b',name:'Sample Savings',type:'depository',subtype:'savings',balances:{current:4200}},{account_id:'c',name:'Sample Card',type:'credit',subtype:'credit card',balances:{current:310}}]
const bank={list_accounts:()=>({accounts,institutions:[]}),
 search_transactions:({limit,offset=0})=>({transactions:moves.slice(offset,offset+limit),has_more:offset+limit<moves.length}),
 get_liabilities:()=>({liabilities:[{account_id:'c',last_statement_balance:240,last_statement_issue_date:day(-6),minimum_payment_amount:25,next_payment_due_date:day(17),is_overdue:false}]})}

const servers={'Google Calendar':calendar,'Personal Finance':bank,
 'Google Drive':{search_files:({query})=>({files:[{id:/Job Tracker/.test(query)?'jobs':'health'}]}),download_file_content:()=>({content:btoa(csv)})},
 'Google Sheets':{get_spreadsheet:()=>({sheets:[{properties:{title:'Applications'}}]}),get_values:()=>({values:[['Date Applied','Company','Role','Status'],...jobs]})},
 Gmail:{search_threads:()=>({threads:[]})}}

// saved pages
const habits=[['water','Drink water',6],['guitar','Practice guitar',1],['outside','Time outside',1],['journal','Write a journal page',1,true]],trips=[['race','Run a 10K',45,['Run 3K without a break','Run 5K','Run 8K','Race day'],1],['garden','Build a balcony garden',80,['Choose the plants','Buy pots and soil','Plant the seeds'],0],['photo','Make a photo book',120,['Pick 40 photos','Order the print'],0]]
const docs={}
habits.forEach(([id,name,daily,once],i)=>docs['goals/'+id]={name,daily,once:!!once,start:0,order:i})
trips.forEach(([id,name,n,l,at],i)=>docs['goals/'+id]={name,daily:0,start:6+i*3,order:10+i,due:day(n),steps:l.map(t=>({t})),at})
for(const n of range(-364,0))if(!n||wave(n,7)<.45+.5*(n+364)/364){const r={};habits.forEach(([id,,d],i)=>{if(wave(n,i+2)<.72)r[id]=n?d:Math.ceil(d/2)});if(wave(n,9)<.15)r.race=1;if(!n)delete r.journal;docs['goaldays/'+day(n)]=r}
for(const [id,x] of Object.entries({read:{name:'Return library books',date:day(0),course:''},plan:{name:'Plan the group poster',date:day(2),course:'BIOL 1000'}}))docs['school/'+id]={kind:'task',done:false,...x}
docs['school/tick-'+canvas[0].id.replace(/[^\w-]/g,'-')]={kind:'tick'}
docs['finance/plan']={mode:'month',income:240000,save:30000,start:0,goal:600000,from:day(0).slice(0,7),since:'2000-01',sections:[['food','Food',450],['fun','Going out',160],['travel','Getting around',90],['gifts','Gifts',60]].map(([id,name,a])=>({id,name,amount:a*100}))}
for(const t of moves){const to={'Metro Transit':'travel','Garden Cinema':'fun'}[t.merchant_name];if(to)docs['finance/tag-'+t.transaction_id]={kind:'tag',tx:t.transaction_id,key:'',to}}
docs['finance/jar']={kind:'have',name:'Coin jar',amount:8500,save:true,at:1}
const dishes={Breakfast:[['Oatmeal with banana',420,16,62,12],['Eggs and toast',450,22,40,22]],Lunch:[['Rice bowl with tofu',580,28,74,18],['Turkey sandwich and fruit',560,34,66,16]],Dinner:[['Pasta with vegetables',640,24,90,18],['Chicken, potatoes and salad',650,42,58,24]],Snacks:[['Yogurt and berries',220,14,26,6],['Hummus and carrots',210,7,24,9]]}
const dish=(m,i)=>{const [text,kcal,protein,carbs,fat]=dishes[m][Math.abs(i)%2];return{text,kcal,protein,carbs,fat}}
const moving=['Long walk','Yoga','Morning run','Yoga','Morning run','','Swim']
docs['health/plan']={days:moving};docs['health/goals']={water:8,sleep:8,move:500}
for(const n of range(-30,6)){const d=docs['health/'+day(n)]={plan:Object.fromEntries(Object.keys(dishes).map(m=>[m,dish(m,n)]))};if(n>0)continue
 d.sleep=Math.round((6.5+wave(n,4)*2)*4)/4;d.water=n?4+Math.floor(wave(n,6)*5):4;d.done=n&&wave(n,8)<.8?moving[add(n).getDay()]:''
 if(n%3==0)d.weight=Math.round((180+Math.sin(n/6)*1.2+wave(n)*.8)*10)/10
 d.food=Object.keys(dishes).slice(0,n?4:1).map((m,i)=>({id:'f'+i,meal:m,planned:true,...dish(m,n+(wave(n,i+3)<.3?1:0))}))}
const mail='https://mail.google.com/',item=(text,why,from,i)=>({text,why,from,url:mail,key:'m'+i})
docs['brief/now']={v:6,at:+now,miss:'',today:'Your interview with Northstar Labs is the main thing this week. Start by reading over your project notes, then finish the problem set.',due:[],interviews:[],
 attention:[item('Confirm your interview time','Northstar Labs asked for a reply today','Northstar Labs',1),item('Send the signed form','The housing office needs it by Friday','Housing office',2),item('Choose a coding test date','Maple Analytics gave three options','Maple Analytics',3)]}
docs['brief/done']={list:[]};docs['brief/read']={list:[]}
docs['brief/linkedin']={at:+now,items:[{text:'Student career fair opens sign-ups',why:'Places are limited and close next week',kind:'Event',date:day(-1),url:''},{text:'Harbor Robotics is hiring interns',why:'A sample post about an open role',kind:'Job',date:day(-2),url:''}]}
// news: invented stories that name no real event, all linked to example.com
docs['brief/news']={at:+now,items:[['Claude','model','Sample story: a new model is easier to steer','This is where a one-sentence summary of the top story appears',0],['Claude','feature','Sample story: a feature for longer projects','Each card says what the change lets a person do',1],['Anthropic','policy','Sample story: a company answers its critics','Claims and answers are kept apart in the summary',2],['Tech','chips','Sample story: a faster chip for phones','Every story links to the page it came from',1],['Tech','business','Sample story: two companies join forces','Stories older than two weeks drop off the page',3],['AI','research','Sample story: AI helps map coral reefs','Good news gets a place beside the problems',2],['AI','security','Sample story: a security flaw is fixed','Check a story off and it stays away',4]]
 .map(([about,topic,title,text,n],i)=>({about,topic,title,text,top:!i,date:day(-n),url:'https://example.com/story-'+(i+1)}))}

// the parts of the Claude artifact API that the page uses
const heard=[],copy=x=>x===undefined?x:JSON.parse(JSON.stringify(x)),snap=p=>({exists:p in docs,id:p.split('/')[1],data:()=>copy(docs[p]),metadata:{fromCache:false}})
const list=c=>({docs:Object.keys(docs).filter(p=>p.startsWith(c+'/')).map(snap),metadata:{fromCache:false}})
const tell=p=>heard.forEach(h=>{if(h.p==p||h.p==p.split('/')[0])h.f(h.get())}),listen=(p,get)=>f=>{heard.push({p,get,f});setTimeout(()=>f(get()))}
const doc=p=>({id:p.split('/')[1],get:async()=>snap(p),set:async v=>{docs[p]=copy(v);tell(p)},update:async v=>{docs[p]={...docs[p],...copy(v)};tell(p)},delete:async()=>{delete docs[p];tell(p)},onSnapshot:listen(p,()=>snap(p))})
const db={doc,collection:c=>({doc:()=>doc(c+'/n'+ ++made),add:async v=>doc(c+'/n'+ ++made).set(v),onSnapshot:listen(c,()=>list(c))})}
const mcp={callTool:async(server,tool,input)=>{const f=servers[server]?.[tool];if(!f)throw{code:'server_not_connected'};return{payload:copy(f(input)),cache:{storedAt:Date.now()}}}}
const sample=Object.assign(async()=>{throw{code:'not_granted'}},{limits:async()=>({webSearch:false}),json:async()=>{throw{code:'sampling_disabled'}}})
window.claude={use:async n=>({db,mcp,sample})[n]||null}
}
