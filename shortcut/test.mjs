// node shortcut/test.mjs: posts sample data through the Google script, then reads it as the Health page does
import {readFileSync} from 'node:fs'
import assert from 'node:assert'
const page=readFileSync(new URL('../index.html',import.meta.url),'utf8')
const grab=(from,to)=>page.slice(page.indexOf(from),page.indexOf(to,page.indexOf(from)))
const {receiver,readHealth}=new Function(`const add=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n),two=n=>String(n).padStart(2,'0'),key=d=>d.getFullYear()+'-'+two(d.getMonth()+1)+'-'+two(d.getDate())
${grab('const receiver=','let hdays')}${grab('function readHealth','function fileText')}return{receiver,readHealth}`)()
const cells=[],saved={}
const book={getId:()=>'x',getSheets:()=>[{getRange:row=>({setNumberFormat(){return this},setValues(v){cells[row-1]=v[0]}})}]}
const {doGet,doPost}=new Function('PropertiesService','SpreadsheetApp','ContentService',receiver+'return{doGet,doPost}')(
 {getScriptProperties:()=>({getProperty:k=>saved[k]??null,setProperty:(k,v)=>saved[k]=v})},{create:()=>book,openById:()=>book},{createTextOutput:t=>t})
const send=(name,data)=>doPost({postData:{contents:JSON.stringify({name,data})}})
assert.equal(doGet(),'Ready.')
assert.equal(send('steps','2026-12-30=8,500;2026-12-31=1200.4'),'Saved.')
send('resting','2026-12-30=58;2026-12-31=57')
send('sleep',['2612302300-2612302345=Core','2612302345-2612310200=Deep','2612310100-2612310230=Asleep','2612310230-2612310300=Awake','2612310300-2612310600=REM','2612302250-2612310630=In Bed'].join(';'))
send('stand','2026-12-31 08=Stood;2026-12-31 09=Idle;2026-12-31 10=Stood')
assert.equal(send('other','=1+1'),'Ignored.')
const csv=Array.from(cells,r=>(r||['','','']).map(c=>/,/.test(c)?`"${c}"`:c).join(',')).join('\r\n')
const {days,at}=readHealth(csv)
assert.deepEqual(days,{'2026-12-30':{steps:8500,resting:58},'2026-12-31':{steps:1200.4,resting:57,sleep:6.5,stand:2}})
assert(Date.now()-at<5000);assert.deepEqual(readHealth('').days,{})
console.log('ok')
