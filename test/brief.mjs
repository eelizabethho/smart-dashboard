// Checks how Home and Work read Claude's answer and the job tracker. Run: node test/brief.mjs
import {readFileSync} from 'node:fs'
import assert from 'node:assert'
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8')
const readBrief=new Function(html.split('// brief:start')[1].split('// brief:end')[0]+'return readBrief')()
const src={e1:{from:'Acme',url:'https://mail.google.com/x'},c1:{from:'Calendar',url:'#calendar'}}
const b=readBrief({have:[{text:'Join call',why:'3 PM',src:'c1'},{text:'Invented',src:'e9'},{text:'Proto',src:'constructor'},{src:'e1'},null],attention:[{text:'Reply',src:'e1',url:'https://evil.example'}],mail:7,jobs:'no'},src)
assert.deepEqual(b.have,[{text:'Join call',why:'3 PM',from:'Calendar',url:'#calendar'}],'items need a real source and text')
assert.equal(b.attention[0].url,'https://mail.google.com/x','links never come from the answer')
assert.deepEqual([b.mail,b.jobs,b.should],['',[],[]],'wrong types become empty')
assert.deepEqual(readBrief(null,src).have,[])
const readTracker=new Function(html.match(/const stage=[\s\S]*?\n(?=const whyIn)/)[0]+'return readTracker')()
const rows=['📤 Applied','Applied','💻 OA / Assessment','🗣️ Interviewing','🎉 Offer','❌ Rejected','👻 Ghosted','Role closed','📝 Applying'].map(s=>['Nov 9, 2026','Acme','Intern',s])
assert.deepEqual(readTracker([['Job Tracker'],[],['Date Applied','Company','Role','Status'],...rows]).map(j=>j.s),['Waiting','Waiting','In progress','In progress','Offer','Rejected','Closed','Closed'])
assert.deepEqual(readTracker([['Date Found','Company']]),[],'other tabs are skipped')
console.log('ok')
