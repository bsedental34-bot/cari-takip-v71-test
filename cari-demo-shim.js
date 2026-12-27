(() => {
'use strict'

const STORAGE_KEY = 'cariTakipV71Demo.rows.v1'
const META_KEY = 'cariTakipV71Demo.meta.v1'
const SIGN = [1,-1,-1,1,-1,0,1,-1,-1,1,0]
const KINDS = ['Satış','Alış','Tahsilat','Tediye','Resmiye gelen','Teslim aldım','Devir alacağı','Devir borcu','Satış iadesi','Alış iadesi','Cari kart']

function mulberry32(seed){
 return function(){
  seed|=0;seed=seed+0x6D2B79F5|0
  let t=Math.imul(seed^seed>>>15,1|seed)
  t=t+Math.imul(t^t>>>7,61|t)^t
  return((t^t>>>14)>>>0)/4294967296
 }
}
function iso(add){
 const d=new Date(Date.UTC(2026,6,1)+add*86400000)
 return d.toISOString().slice(0,10)
}
function rateFor(cur,day){
 const month=Math.max(0,Math.min(5,Number(day.slice(5,7))-7))
 const wave=(Number(day.slice(8,10))%9)/100
 if(cur==='USD')return Number((42.15+month*0.58+wave).toFixed(2))
 if(cur==='EUR')return Number((45.8+month*0.62+wave).toFixed(2))
 return 1
}
function curRate(day){return {USD:rateFor('USD',day),EUR:rateFor('EUR',day),date:day+' 09:30',stored:true,demo:true}}
function clone(x){return JSON.parse(JSON.stringify(x))}
function norm(s){return String(s??'').trim().toLocaleLowerCase('tr')}
function moneyText(v,cur){return (v/100).toLocaleString('tr-TR',{style:'currency',currency:cur||'TRY'})}
function sum(x){return x.reduce((a,b)=>a+b,0)}

const customerNames=[
'Nova Dent Klinik','Marmara Dental Center','Atlas Ağız Sağlığı','Pera Diş Polikliniği','Luna Dental Studio','Ege Smile Klinik','Kuzey Dent Merkezi','Vera Ağız ve Diş','Sedef Dental Klinik','Nile Dent Polikliniği','Meva Oral Care','Ahenk Diş Kliniği','Çınar Dental Studio','Orion Ağız Sağlığı','Lotus Dent Klinik','Zeus Dental Center','Riva Diş Polikliniği','Karya Dent Merkezi','Ekin Oral Studio','Mina Dental Klinik'
]
const supplierNames=[
'DentaDepo Tedarik','Anadolu Dental Market','Medident Ticaret','EuroDent Supply','ProDental Lojistik','KlinikPlus Tedarik','İnova Dental Ürünler','Global Cerrahi Depo'
]
const products=[
['AI-FX25 Bond Fırçası SF',42000],['AI-FX26 Bond Fırçası F',43500],['AI-FX27 Bond Fırçası R',44500],
['Escon Kompozit A1',118000],['Escon Kompozit A2',118500],['Escon Kompozit A3',119000],['Escon Kompozit B2',121000],
['Rodyum Ayna No 4',39000],['Rodyum Ayna No 5',40500],['Rodyum Ayna Saplı Set',156000],
['XM-R80 Açılı Cerrahi Başlık',450000],['XM-L065 Cerrahi Başlık',222500],['XM-C20 Cerrahi Frez',98000],['XM-C21 Cerrahi Frez Uzun',104000],
['Endo Eğe 21mm 15 No',72000],['Endo Eğe 21mm 20 No',72000],['Endo Eğe 25mm 25 No',76000],['Endo Eğe 25mm 30 No',76000],['Endo Eğe 31mm 35 No',81000],
['Rubberdam Klemp W12',88000],['Rubberdam Klemp 12',88000],['Rubberdam Klemp W8A',91000],['Rubberdam Starter Set',520000],
['Mikro Aplikatör İnce 100lü',34000],['Mikro Aplikatör Regular 100lü',33500],['Mikro Aplikatör Süper İnce',36500],
['IPR Strip Seti 0.10',145000],['IPR Strip Seti 0.15',149000],['IPR Metal Testere Seti',178000],
['Kanal İçi Uç EDTA',128000],['Kanal İçi Uç Çalışma Ucu',136000],['Kanal Ölçü Adaptörü',96000],
['Ultrasonik Temizleyici Ucu G1',112000],['Ultrasonik Temizleyici Ucu P1',119000],['Ultrasonik Perio Ucu',132000],
['Polisaj Diski Kalın',28000],['Polisaj Diski İnce',28500],['Polisaj Diski Mandrenli',31000],
['Gutta Cutter Ucu',152000],['Gutta Cutter Yedek Batarya',64000],['Gutta Percha 15-40 Assorted',89000],
['Silikon Ekartör Küçük',47000],['Silikon Ekartör Orta',47500],['Silikon Ekartör Büyük',48500],
['Matris Bandı 50li',42000],['Matris Bandı Delikli 50li',45500],['Matris Tension Ring',138000],
['Ahşap Kama Küçük 100lü',26500],['Ahşap Kama Orta 100lü',27000],['Ahşap Kama Büyük 100lü',27500],
['Kompozit Şekillendirme Aleti 1',98000],['Kompozit Şekillendirme Aleti 2',99000],['Optrasculpt Ped',450000],
['Gode 1/2 Amalgam',87000],['Gode 3/4 Amalgam',89000],['Gode Endo Mini',93000],
['İrrigasyon İğnesi 27G',39000],['İrrigasyon İğnesi 30G',40500],['İrrigasyon İğnesi Yan Delikli',44000],
['Bonding Tek Doz A1',112000],['Bonding Tek Doz A2',112500],['Bonding Tek Doz A3',113000],
['Cerrahi Maske 50li',29000],['Steril Eldiven M 100lü',76000],['Steril Eldiven L 100lü',77000],
['Fluorid Vernik Tek Doz',94000],['Desensitizer Mini Şişe',126000],['Etidroid Kofe 2li',62000]
].map((x,i)=>({id:'prd'+String(i+1).padStart(3,'0'),n:x[0],base:x[1]}))

function tryToCurrency(tryCents,cur){
 if(cur==='TRY')return Math.max(100,Math.round(tryCents))
 const rate=cur==='USD'?44.5:48
 return Math.max(25,Math.round(tryCents/rate))
}
function pickCurrency(rnd,foreign=false){
 if(!foreign)return 'TRY'
 const x=rnd()
 return x<.55?'USD':'EUR'
}
function makeItems(seedIndex,count,kind,cur,day){
 const rnd=mulberry32(seedIndex)
 const used=new Set(),items=[]
 for(let i=0;i<count;i++){
  let ix=Math.floor(rnd()*products.length)
  if(used.has(ix))ix=(ix+7)%products.length
  used.add(ix)
  const p=products[ix]
  const q=1+Math.floor(rnd()*(kind===1?5:3))
  const spread=kind===1?0.86+rnd()*0.18:1.08+rnd()*0.34
  const seasonal=1+((Number(day.slice(5,7))-7)*0.008)
  const u=tryToCurrency(p.base*spread*seasonal,cur)
  items.push({n:p.n,q,u,pid:p.id})
 }
 return items
}
function movement(id,n,k,t,items,cur,extra={}){
 const v=sum(items.map(i=>i.q*i.u))
 const rate=cur==='TRY'?1:rateFor(cur,t)
 const tryv=cur==='TRY'?v:Math.round(v*rate)
 return Object.assign({id,n,k,t,v,p:items.map(i=>i.n+' × '+i.q+' ('+moneyText(i.u,cur)+')').join(' · '),items,cur,rate,tryv},extra)
}
function cashMovement(id,n,k,t,v,cur,extra={}){
 const rate=cur==='TRY'?1:rateFor(cur,t)
 const tryv=cur==='TRY'?v:Math.round(v*rate)
 return Object.assign({id,n,k,t,v,p:'',cur,rate,tryv},extra)
}
function generateSeed(){
 const rows=[]
 let seq=1
 const id=p=>p+String(seq++).padStart(5,'0')
 const startDate='2026-07-01'
 customerNames.concat(supplierNames).forEach((n,i)=>{
  rows.push({id:'card'+String(i+1).padStart(3,'0'),n,k:10,t:startDate,p:'',v:0,phone:'9053'+String(1000000+i*137).slice(0,7),clinic:n,city:['İstanbul','Ankara','İzmir','Bursa','Antalya'][i%5],address:'Sentetik test adresi '+(i+1),owner:'Sentetik Yetkili '+(i+1),whatsapp:'9053'+String(1000000+i*137).slice(0,7),taxOffice:'Demo Vergi Dairesi',taxNo:String(1000000000+i),defCur:'TRY',activeState:i===3?'pasif':'aktif',cariNote:i===3?'Pasif örnek cari':'Sentetik kart notu',cur:'TRY',rate:1,tryv:0})
 })
 const sales=[]
 customerNames.forEach((name,ci)=>{
  for(let j=0;j<6;j++){
   const dayIndex=(ci*3+j*29+Math.floor(mulberry32(ci*31+j)()*5))%178
   const t=iso(dayIndex)
   const cur=j===2?'USD':j===4?'EUR':'TRY'
   const items=makeItems(1000+ci*53+j*17,1+(j%3===0?1:0)+(j%5===0?1:0),0,cur,t)
   const sale=movement(id('sale'),name,0,t,items,cur,{inv:j===5,ref:'SF-'+(260100+ci*10+j),docNo:'SF-'+(260100+ci*10+j)})
   rows.push(sale);sales.push(sale)
   if(j!==5){
    const ratio=j%3===0?.82:j%3===1?.46:.63
    const payDate=iso(Math.min(178,dayIndex+2+j))
    rows.push(cashMovement(id('pay'),name,2,payDate,Math.max(100,Math.round(sale.v*ratio)),cur,{p:'Sentetik kısmi tahsilat',method:j%2?'Kredi kartı':'Havale / EFT'}))
   }
   if(j===3){
    rows.push(cashMovement(id('ret'),name,8,iso(Math.min(178,dayIndex+7)),Math.max(100,Math.round(sale.v*.12)),cur,{p:'Sentetik kısmi satış iadesi',link:sale.id}))
   }
  }
 })
 supplierNames.forEach((name,si)=>{
  for(let j=0;j<5;j++){
   const dayIndex=(si*5+j*31+Math.floor(mulberry32(si*41+j)()*7))%176
   const t=iso(dayIndex)
   const cur=j===1?'USD':j===3?'EUR':'TRY'
   const items=makeItems(4000+si*61+j*19,1+(j%2)+(j===4?1:0),1,cur,t)
   const purchase=movement(id('buy'),name,1,t,items,cur,{ref:'AF-'+(880100+si*10+j),docNo:'AF-'+(880100+si*10+j)})
   rows.push(purchase)
   if(j!==4){
    rows.push(cashMovement(id('supay'),name,3,iso(Math.min(178,dayIndex+3+j)),Math.max(100,Math.round(purchase.v*(.42+j*.09))),cur,{p:'Sentetik tedarikçi ödemesi',method:'Havale / EFT'}))
   }
   if(j===2){
    rows.push(cashMovement(id('bret'),name,9,iso(Math.min(178,dayIndex+9)),Math.max(100,Math.round(purchase.v*.08)),cur,{p:'Sentetik alış iadesi'}))
   }
  }
 })
 const officialNames=['Nova Dent Klinik','Pera Diş Polikliniği','Atlas Ağız Sağlığı','Ege Smile Klinik']
 officialNames.forEach((n,i)=>{
  rows.push(cashMovement(id('offin'),n,4,iso(42+i*7),250000+i*75000,'TRY',{p:'Sentetik resmî gelen ödeme',method:'Resmî havale'}))
 })
 for(let i=0;i<3;i++)rows.push(cashMovement(id('offout'),'Resmî Kasa',5,iso(112+i*18),180000+i*45000,'TRY',{p:'Sentetik teslim alma',method:'Elden'}))
 for(let i=0;i<12;i++){
  const t=iso(25+i*11),items=makeItems(8000+i*29,1+(i%2),0,'TRY',t)
  const sale=movement(id('igsale'),'Instagram Müşteri '+(i+1),0,t,items,'TRY',{ig:true,phone:'90555'+String(100000+i*73).slice(0,6),city:['İstanbul','Ankara','İzmir'][i%3],address:'Instagram sentetik adres '+(i+1),p:items.map(x=>x.n+' × '+x.q+' ('+moneyText(x.u,'TRY')+')').join(' · ')})
  rows.push(sale)
  if(i%3!==2)rows.push(cashMovement(id('igpay'),sale.n,2,iso(Math.min(178,25+i*11+4)),Math.round(sale.v*.65),'TRY',{p:'Instagram sentetik tahsilat',link:sale.id,method:'Havale / EFT'}))
 }
 const saleA=movement(id('casea'),'Nova Dent Klinik',0,'2026-12-10',[{n:'Escon Kompozit A2',q:4,u:500000}],'TRY',{ref:'CASE-A-SALE',docNo:'CASE-A-SALE'})
 rows.push(saleA)
 rows.push(cashMovement(id('caseapay'),'Nova Dent Klinik',2,'2026-12-12',600000,'TRY',{p:'Kontrol senaryosu tahsilat',link:saleA.id,method:'Havale / EFT'}))
 rows.push(cashMovement(id('casearet'),'Nova Dent Klinik',8,'2026-12-13',300000,'TRY',{p:'Kontrol senaryosu iade',link:saleA.id}))
 const overSale=movement(id('casec'),'Marmara Dental Center',0,'2026-12-11',[{n:'Rodyum Ayna No 5',q:2,u:500000}],'TRY',{ref:'CASE-C-SALE',docNo:'CASE-C-SALE'})
 rows.push(overSale)
 rows.push(cashMovement(id('casecpay'),'Marmara Dental Center',2,'2026-12-14',1200000,'TRY',{p:'Kontrol senaryosu fazla tahsilat',method:'Havale / EFT'}))
 const crossSale=movement(id('casex'),'Atlas Ağız Sağlığı',0,'2026-12-12',[{n:'XM-R80 Açılı Cerrahi Başlık',q:1,u:100000,cur:'USD'}],'USD',{ref:'CASE-X-SALE',docNo:'CASE-X-SALE'})
 rows.push(crossSale)
 rows.push(cashMovement(id('casexpay'),'Atlas Ağız Sağlığı',2,'2026-12-15',2300000,'TRY',{p:'Çapraz döviz kontrol tahsilatı',link:crossSale.id,alloc:50000,allocCur:'USD',method:'Havale / EFT'}))
 const draftSeeds=[]
 for(let i=0;i<7;i++){
  const cur=i===2?'USD':i===5?'EUR':'TRY',t='2026-12-26'
  const items=makeItems(11000+i*37,1+(i%2),i%3===0?1:0,cur,t)
  const rec=movement(id('draft'),i%3===0?supplierNames[i%supplierNames.length]:customerNames[i%customerNames.length],i%3===0?1:0,t,items,cur,{pending:true,source:i<4?'chatgpt-test':'excel-test',ref:'DRAFT-TEST-'+(i+1),docNo:'DRAFT-TEST-'+(i+1),importId:i>=4?'demo-import-001':undefined})
  draftSeeds.push(rec)
 }
 rows.push(...draftSeeds)
 rows.sort((a,b)=>a.t.localeCompare(b.t)||String(a.id).localeCompare(String(b.id)))
 return rows
}
function validDate(t){return /^\d{4}-\d{2}-\d{2}$/.test(String(t||''))&&!isNaN(Date.parse(t))&&new Date(t+'T00:00:00Z').toISOString().slice(0,10)===t}
function validateShape(r){
 if(!r||!r.n||!r.id||!/^[-a-zA-Z0-9_]+$/.test(r.id)||!KINDS[r.k]||!Number.isSafeInteger(r.v)||r.v<(r.k===10?0:1)||!validDate(r.t))throw Error('Kayıt biçimi eksik veya hatalı.')
 const cur=String(r.cur||'TRY').toUpperCase()
 if(!['TRY','USD','EUR'].includes(cur))throw Error('Desteklenmeyen para birimi: '+cur)
 if(r.rate!==undefined&&!(Number.isFinite(Number(r.rate))&&Number(r.rate)>0&&Number(r.rate)<100000))throw Error('İşlem kuru geçersiz.')
 if(r.tryv!==undefined&&!(Number.isSafeInteger(Number(r.tryv))&&Number(r.tryv)>=0))throw Error('TL karşılığı geçersiz.')
 if(r.alloc!==undefined&&!(Number.isSafeInteger(Number(r.alloc))&&Number(r.alloc)>0))throw Error('Kapatılan döviz tutarı geçersiz.')
}
function validateRows(rows){
 const nm=s=>String(s??'').trim().toLocaleLowerCase('tr')
 const cur=r=>String(r.cur||'TRY').toUpperCase()
 const byId=new Map(rows.map(r=>[r.id,r])),unpaid=new Map(),queues=new Map()
 for(const r of rows){
  try{validateShape(r)}catch(e){return e.message}
  if(!['TRY','USD','EUR'].includes(cur(r)))return 'Desteklenmeyen para birimi: '+cur(r)
  if(cur(r)!=='TRY'&&!(Number(r.rate)>0&&Number(r.rate)<100000&&Number.isSafeInteger(Number(r.tryv))&&Number(r.tryv)>0))return r.n+' • Dövizli işlemin kuru veya TL karşılığı eksik.'
  if([4,5].includes(r.k)&&cur(r)!=='TRY')return 'Resmî kasa işlemleri yalnızca TRY olabilir.'
  if(r.items?.length){
   let total=0,tolerant=false
   for(const i of r.items){
    if(!i.n||![i.q,i.u].every(v=>Number.isSafeInteger(v)&&v>0))return 'Ürün adını, miktarı ve fiyatı kontrol et.'
    if(String(i.cur||cur(r)).toUpperCase()!==cur(r))return 'Ürün satırı para birimi fiş para birimiyle uyuşmuyor.'
    const discount=Number(i.discount||0),vat=Number(i.vat||0)
    if(![discount,vat].every(v=>Number.isSafeInteger(v)&&v>=0))return 'Ürün iskonto veya KDV değeri geçersiz.'
    const gross=i.q*i.u
    if(!Number.isSafeInteger(gross))return 'Ürün satırı güvenli sayı sınırını aşıyor.'
    const expected=gross-discount+vat
    if(!Number.isSafeInteger(expected)||expected<0)return 'Ürün satırı iskonto/KDV sonrası geçersiz.'
    const lineC=i.lineTotal===undefined?expected:Number(i.lineTotal)
    if(!Number.isSafeInteger(lineC)||lineC<0)return 'Ürün satırı toplamı geçersiz.'
    if(i.lineTotal!==undefined){tolerant=true;if(Math.abs(lineC-expected)>1)return 'Ürün satırı matematiksel olarak tutarsız: '+i.n}
    total+=lineC
    if(!Number.isSafeInteger(total))return 'Ürün toplamı güvenli sayı sınırını aşıyor.'
   }
   if(tolerant?Math.abs(total-r.v)>1:total!==r.v)return 'Ürün toplamı ile fiş tutarı farklı.'
  }
 }
 for(const r of rows)if(r.k===0)unpaid.set(r.id,r.v)
 for(const r of [...rows].sort((a,b)=>a.t.localeCompare(b.t)||Number(b.k===0)-Number(a.k===0))){
  const nk=nm(r.n),qk=nk+'|'+cur(r)
  if(r.k===0&&!r.inv&&!r.ig&&unpaid.get(r.id)>0){if(!queues.has(qk))queues.set(qk,[]);queues.get(qk).push(r.id)}
  if(r.link){
   const sale=byId.get(r.link)
   if(!sale||nm(sale.n)!==nm(r.n)||sale.k!==0||![2,4,8].includes(r.k)||sale.t>r.t)return 'Bağlı satışı, tarihi ve cariyi kontrol et.'
   if(sale.inv&&r.k!==8)return 'Önce faturayı kesip işareti kaldır.'
   if(r.allocCur&&String(r.allocCur).toUpperCase()!==cur(sale))return 'Kapatılan tutarın para birimi satışla uyuşmuyor.'
   const same=cur(r)===cur(sale)
   if(same&&r.alloc!==undefined&&Number(r.alloc)!==r.v)return r.n+' • Aynı para biriminde kapatılan tutar ödeme tutarıyla uyuşmuyor.'
   const cover=same?r.v:Number(r.alloc)
   if(!same&&(String(r.allocCur||'').toUpperCase()!==cur(sale)||!Number.isSafeInteger(cover)||cover<1))return r.n+' • Farklı para biriminde ödeme için kapatılan tutar açıkça girilmeli.'
   const left=unpaid.get(r.link)
   if(left===undefined||left<cover)return r.n+' • Satışın kalan tutarını aştın.'
   unpaid.set(r.link,left-cover)
   continue
  }
  if(![2,4,8].includes(r.k))continue
  let rest=r.v,q=queues.get(qk)||[]
  while(rest>0&&q.length){
   const sid=q[0],before=unpaid.get(sid)
   if(before<=0){q.shift();continue}
   const used=Math.min(rest,before)
   unpaid.set(sid,before-used);rest-=used
   if(before===used)q.shift()
  }
 }
 let pool=0
 for(const r of rows.filter(x=>x.k===4||x.k===5).sort((a,b)=>a.t.localeCompare(b.t)||a.k-b.k)){
  pool+=r.k===4?r.v:-r.v
  if(pool<0)return r.t+' tarihinde resmî kasada yeterli bakiye yok.'
 }
}
function revision(rows){
 const s=JSON.stringify(rows)
 let h=2166136261
 for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}
 return 'demo-'+(h>>>0).toString(36)+'-'+rows.length
}
function normalizeRows(rows){
 return rows.map(r=>{
  const out=clone(r),cur=String(out.cur||'TRY').toUpperCase()
  out.cur=cur
  out.rate=cur==='TRY'?1:Number(out.rate||rateFor(cur,out.t))
  out.tryv=cur==='TRY'?out.v:Number(out.tryv||Math.round(out.v*out.rate))
  return out
 })
}
function initialRows(){return normalizeRows(generateSeed())}
function loadRows(){
 try{
  const raw=localStorage.getItem(STORAGE_KEY)
  if(raw){
   const rows=JSON.parse(raw)
   if(Array.isArray(rows)&&rows.length>100)return rows
  }
 }catch(e){}
 const rows=initialRows()
 localStorage.setItem(STORAGE_KEY,JSON.stringify(rows))
 return rows
}
function saveRows(rows){localStorage.setItem(STORAGE_KEY,JSON.stringify(rows))}
function loadMeta(){
 try{return JSON.parse(localStorage.getItem(META_KEY)||'{}')}catch(e){return{}}
}
function saveMeta(meta){localStorage.setItem(META_KEY,JSON.stringify(meta))}
function ledger(body){
 let rows=loadRows()
 if(body){
  if(body.rev!==revision(rows))throw Error('Demo verisi değişti. Yenileyip tekrar dene.')
  if(!Array.isArray(body.rows))throw Error('Demo kayıt listesi eksik.')
  if(new Set(body.rows.map(x=>x&&x.id)).size!==body.rows.length)throw Error('Aynı kayıt iki kez girilmiş.')
  const normalized=normalizeRows(body.rows)
  const error=validateRows(normalized.filter(r=>!r.pending))
  if(error)throw Error(error)
  rows=normalized
  saveRows(rows)
 }
 return {rev:revision(rows),rows:clone(rows)}
}
function backupState(){
 const meta=loadMeta(),rows=loadRows()
 return {auto:!!meta.auto,mail:'demo-yerel@example.invalid',last:meta.last||'',triggers:false,log:meta.log||[],rows:rows.length,demo:true}
}
function backupNow(){
 const rows=loadRows(),meta=loadMeta(),t=new Date().toISOString().slice(0,16).replace('T',' ')
 meta.last=t;meta.log=[{t,type:'demo',ok:true,rows:rows.length}].concat(meta.log||[]).slice(0,20)
 saveMeta(meta)
 return {rows:rows.length,demo:true,localOnly:true}
}
function backupSet(on){
 const meta=loadMeta();meta.auto=!!on;saveMeta(meta)
 return {auto:meta.auto,demo:true}
}
function restoreBackup(){
 throw Error('Online demo içinde yedek geri yükleme kapalıdır. Örnek Verileri Sıfırla düğmesini kullanın.')
}
function prices(day){
 return curRate(day||'2026-12-26')
}
const handlers={ledger,prices,backupState,backupNow,backupSet,restoreBackup}
function invoke(name,args,onSuccess,onFailure){
 setTimeout(()=>{
  try{
   if(!handlers[name])throw Error('Demo ortamı bu sunucu işlevini desteklemiyor: '+name)
   const result=handlers[name](...args)
   if(onSuccess)onSuccess(result)
  }catch(e){
   const err=e instanceof Error?e:new Error(String(e))
   if(onFailure)onFailure(err)
   else console.error(err)
  }
 },25)
}
function runner(success){
 return {withFailureHandler(failure){
  return new Proxy({}, {get(target,prop){
   if(prop==='withSuccessHandler')return fn=>runner(fn)
   return (...args)=>invoke(prop,args,success,failure)
  }})
 }}
}
window.google={script:{run:{withSuccessHandler(fn){return runner(fn)}}}}
window.cariDemoReset=()=>{
 localStorage.removeItem(STORAGE_KEY)
 localStorage.removeItem(META_KEY)
 location.reload()
}
window.cariDemoInfo=()=>{
 const rows=loadRows()
 return {rows:rows.length,pending:rows.filter(r=>r.pending).length,cards:rows.filter(r=>r.k===10).length,products:products.length,customers:customerNames.length,suppliers:supplierNames.length,rev:revision(rows)}
}
window.CARI_DEMO_PRODUCTS=products
function placeDemoBanner(){
 const banner=document.getElementById('demoBanner')
 if(banner&&document.body&&document.body.firstElementChild!==banner)document.body.prepend(banner)
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',placeDemoBanner,{once:true})
else placeDemoBanner()
setTimeout(placeDemoBanner,0)
})();
