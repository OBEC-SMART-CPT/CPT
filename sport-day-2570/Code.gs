const groups=[
['⚽ กีฬาประเภททีม','ฟุตบอล 7 คน|ฟุตซอล|วอลเลย์บอล|เซปักตะกร้อ|บาสเกตบอล|แชร์บอล|แฮนด์บอล|ดอดจ์บอล|คริกเก็ต|ชักเย่อ|เปตอง'],
['🏃 กรีฑาประเภทลู่','วิ่ง 30 เมตร|วิ่ง 50 เมตร|วิ่ง 60 เมตร|วิ่ง 80 เมตร|วิ่ง 100 เมตร|วิ่ง 200 เมตร|วิ่ง 400 เมตร|วิ่ง 800 เมตร|วิ่งผลัด 4 × 50 เมตร|วิ่งผลัด 4 × 100 เมตร'],
['🏅 กรีฑาประเภทลาน','กระโดดไกล|กระโดดสูง|ทุ่มน้ำหนัก|ขว้างลูกบอล'],
['🎉 กีฬาพื้นบ้านและกีฬามหาสนุก','วิ่งกระสอบ|วิ่งสามขา|วิ่งเปี้ยว|วิ่งเก็บของ|วิ่งซิกแซ็ก|วิ่งส่งลูกบอล|วิ่งหนีบลูกโป่ง|เดินกะลา|ตักน้ำใส่ขวด|ส่งแป้ง|โยนบอลลงตะกร้า|เก้าอี้ดนตรี|แข่งฮูลาฮูป'],
['🏸 กีฬาประเภทบุคคล','แบดมินตัน|เทเบิลเทนนิส|หมากรุกไทย|หมากฮอส|ต่อคำศัพท์ (Crossword)|เอแม็ท (A-Math)']
],sports=groups.flatMap(g=>g[1].split('|')),levels=['อนุบาล','ประถม','มัธยม'],ids=[0,1,2,3],defaults=['สีแดง','สีเหลือง','สีฟ้า','สีเขียว'],palette=['#ea4055','#f6b51e','#169ee9','#16b781']
function fresh_(){return {v:0,n:defaults,c:palette,p:[5,3,2,1],events:{}}}
function pairs_(e){
 let [a,b,c,d]=e.draw
 let pair=(i,x,y)=>{let s=e.s[i];return !s||x==null||y==null?[null,null]:s[0]>s[1]?[x,y]:[y,x]}
 let [w,l]=pair(0,a,b),[u,v]=pair(1,c,d)
 return [[a,b],[c,d],[l,v],[w,u], [...pair(3,w,u),...pair(2,l,v)]]
}
function order_(e){return e.ko?pairs_(e)[4]:e.r}
function done_(e){return order_(e).every(x=>x!=null)}
function check_(ok,msg){if(!ok)throw Error(msg||'ข้อมูลไม่ถูกต้อง')}
function apply_(d,a){
 if(a.type==='เพิ่มกีฬา'){
  check_(Array.isArray(a.keys)&&a.keys.length>0&&a.keys.length<=132)
  a.keys.forEach(key=>{
   check_(/^\d{1,2}-[012]$/.test(key)&&!d.events[key])
   let [i,j]=key.split('-').map(Number)
   check_(sports[i]&&key===i+'-'+j)
   d.events[key]={i,j,ko:i<11||i>=38,draw:[ids,[0,2,3,1],[0,3,1,2]][(i+j)%3],s:[null,null,null,null],r:[null,null,null,null],time:'',place:''}
  })
  d.v++;return d
 }
 const perm=x=>Array.isArray(x)&&x.length===4&&ids.every(i=>x.includes(i))
 const num=x=>Number.isInteger(x)&&x>=0&&x<=9999
 if(a.type==='ตั้งค่า'){
  check_([a.n,a.p,a.c].every(x=>Array.isArray(x)&&x.length===4))
  const n=a.n.map((v,i)=>v.trim()||defaults[i])
  check_(new Set(n).size===4&&n.every(v=>v.length<=30),'ชื่อสีต้องไม่ซ้ำกัน')
  check_(a.p.every((x,i)=>num(x)&&(!i||x<=a.p[i-1])),'กรอกคะแนนเป็นจำนวนเต็มเรียงจากมากไปน้อย')
  check_(a.c.every(v=>/^#[0-9a-f]{6}$/i.test(v)))
  Object.assign(d,{n,c:a.c,p:a.p})
 }else{
  check_(Number.isInteger(a.i)&&sports[a.i]&&Number.isInteger(a.j)&&levels[a.j],'กรุณาเลือกกีฬาและระดับ')
  let k=a.i+'-'+a.j,e=d.events[k]
  if(a.type==='ยกเลิกรายการ'){check_(e);delete d.events[k]}
  else{
   check_(a.type==='บันทึกรายการ'&&perm(a.draw)&&typeof a.ko==='boolean')
   check_(typeof a.place==='string'&&a.place.length<=80&&(!a.time||/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(a.time)))
   check_(Array.isArray(a.s)&&a.s.length===4&&a.s.every(s=>s===null||Array.isArray(s)&&s.length===2&&s.every(num)&&s[0]!==s[1]),'กรอกผลทั้งสองฝ่ายและตัดสินผู้ชนะให้เรียบร้อย')
   check_(perm(a.r)||Array.isArray(a.r)&&a.r.length===4&&a.r.every(v=>v===null),'ต้องระบุอันดับทั้ง 4 สีโดยไม่ซ้ำกัน')
   if(a.ko&&(a.s[2]||a.s[3]))check_(a.s[0]&&a.s[1],'กรุณากรอกผลรอบรองทั้งสองคู่')
   const {i,j,ko,draw,place,time,s,r}=a
   d.events[k]={i,j,ko,draw,place,time,s,r}
  }
 }
 d.v++;return d
}
const props=PropertiesService.getScriptProperties()
function onOpen(){SpreadsheetApp.getUi().createMenu("CPT SPORT DAY").addItem("ติดตั้งระบบ","setup_").addItem("เปลี่ยนรหัสผ่าน","resetPassword_").addToUi()}
function setup_(){
 const book=SpreadsheetApp.getActiveSpreadsheet()
 check_(book&&book.getSheetByName('log'),'เปิด Apps Script จากชีตที่มีแท็บ log')
 props.setProperty('book',book.getId())
 if(!props.getProperty('hash')){
  resetPassword_()
 }
}
function resetPassword_(){
 const ui=SpreadsheetApp.getUi(),r=ui.prompt('ตั้งรหัสผ่านใหม่สำหรับ admin',ui.ButtonSet.OK_CANCEL)
 if(r.getSelectedButton()!==ui.Button.OK)return
 const p=r.getResponseText()
 check_(p.length>=5,'อย่างน้อย 5 ตัวอักษร')
 const salt=Utilities.getUuid()
 props.setProperties({salt,hash:digest_(salt+p)})
}
function digest_(s){return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,s,Utilities.Charset.UTF_8))}
function doGet(){
 const out=HtmlService.createHtmlOutputFromFile('Index').setTitle('CPT SPORT DAY 2570').addMetaTag('viewport','width=device-width, initial-scale=1')
 const icon=props.getProperty('favicon')||'https://raw.githubusercontent.com/OBEC-SMART-CPT/CPT/main/sport-day-2570/icon.png'
 try { out.setFaviconUrl(icon) } catch (err) { console.warn('Favicon unavailable') }
 return out
}
function lock_(fn){
 const l=LockService.getScriptLock();l.waitLock(10000)
 try{return fn()}finally{l.releaseLock()}
}
function login(u,p){return lock_(()=>{
 const c=CacheService.getScriptCache(),fails=Number(c.get('fails')||0)
 check_(fails<10,'กรุณารอ 5 นาทีแล้วลองใหม่')
 if(u!=='admin'||!p||digest_(props.getProperty('salt')+p)!==props.getProperty('hash')){
 c.put('fails',String(fails+1),300);throw Error('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง')}
 c.remove('fails')
 const token=Utilities.getUuid()+Utilities.getUuid()
 c.put('session'+token,props.getProperty('salt'),14400)
 return token
})}
function logout(t){CacheService.getScriptCache().remove('session'+t)}
function sheet_(){return SpreadsheetApp.openById(props.getProperty('book')).getSheetByName('log')}
function read_ (sh){
 const last=sh.getLastRow(),d=fresh_()
 check_(last>=1&&sh.getRange('G1').getValue()==='ข้อมูล JSON','ตรวจหัวตาราง log')
 if(last>1)sh.getRange(2,7,last-1,1).getValues().forEach(row=>apply_(d,JSON.parse(row[0])))
 return d
}
function load(){return read_(sheet_())}
function save(t,v,a){return lock_(()=>{
 check_(t&&props.getProperty('salt')&&CacheService.getScriptCache().get('session'+t)===props.getProperty('salt'),'กรุณาเข้าสู่ระบบอีกครั้ง')
 const sh=sheet_(),d=read_(sh)
 check_(v===d.v,'ข้อมูลเปลี่ยนแล้ว โปรดรีเฟรชก่อนบันทึก')
 const json=JSON.stringify(a);check_(json.length<2500)
 apply_(d,a)
 sh.appendRow([new Date(),d.v,'admin',a.type,sports[a.i]||'',levels[a.j]||'',json])
 SpreadsheetApp.flush()
 return d
})}
