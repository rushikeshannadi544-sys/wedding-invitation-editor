import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js';
import {getFirestore,doc,getDoc} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js';
import {firebaseConfig} from './firebase-config.js';
const id=new URLSearchParams(location.search).get('invite');
if(id){
 const error=document.createElement('div');error.style.cssText='position:sticky;top:0;z-index:999;background:#fbf5e6;padding:10px;text-align:center;font:16px Georgia';error.textContent='Loading invitation…';document.body.prepend(error);
 try{
  const db=getFirestore(initializeApp(firebaseConfig));const snap=await getDoc(doc(db,'invitations',id));
  if(!snap.exists()||!snap.data().published)throw Error('Invitation not found or not published');
  const d=snap.data(); const put=(sel,value)=>{let e=document.querySelector(sel);if(e&&value!==undefined&&value!==null)e.textContent=value};
  const link=(sel,value)=>{let e=document.querySelector(sel);if(e&&/^https:\/\//.test(value||''))e.href=value};
  
  // Use explicit h2 order, independent of paragraph placement.
  const names=document.querySelectorAll('#s2 h2.nm');if(names[0])names[0].textContent=d.groom||'';if(names[1])names[1].textContent=d.bride||'';
  const initials = document.getElementById('coupleInitials');
if (initials) {
 initials.textContent =
   (d.groom || '').trim().charAt(0).toUpperCase() + ' ' +
   (d.bride || '').trim().charAt(0).toUpperCase();
}
  const bless=document.querySelectorAll('.blessing .bl-nm');if(bless[0])bless[0].textContent=d.blessing1||'';if(bless[1])bless[1].textContent=d.blessing2||'';
  put('#datepill .d',d.dateLabel);put('#datepill .t',d.timeLabel);
  put('#s2 .venue b',d.venue);put('#s2 .venue span',d.address);link('#s2 .venue',d.map);
  const rows=document.querySelectorAll('#s8 .vn');(d.events||[]).forEach((ev,i)=>{let r=rows[i];if(!r)return;const set=(sel,val)=>{let e=r.querySelector(sel);if(e&&val!=null)e.textContent=val};set('.dtile em',ev.month);set('.dtile b',ev.day);set('.dtile span',ev.weekday);set('.tx h3',ev.title);set('.tx .tm',ev.time);set('.tx .pl',ev.place);let a=r.querySelector('a.map');if(a&&/^https:\/\//.test(ev.map||''))a.href=ev.map});
  put('#calSheet h3',`Wedding of ${d.groom} & ${d.bride}`);put('#calSheet .rw:first-child span',d.dateLabel+' · '+d.timeLabel);put('#calSheet .rw:nth-child(2) span',d.venue+' · '+d.address);
  put('.credit .thanks',`Special Thanks to ${d.groom} & ${d.bride}`);
  document.title=`${d.groom} & ${d.bride} · Wedding Invitation`;
  if(typeof CONFIG!=='undefined'&&d.startLocal){const start=new Date(d.startLocal);if(!isNaN(start)){const end=new Date(start.getTime()+4*3600000);const fmt=x=>x.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');CONFIG.event={title:`Wedding of ${d.groom} & ${d.bride}`,where:`${d.venue}, ${d.address}`,map:d.map||'',startLocal:fmt(start).replace('Z',''),endLocal:fmt(end).replace('Z',''),tz:'Asia/Kolkata',startUTC:fmt(start),endUTC:fmt(end)};}}
  if(d.photos?.length){const row=document.querySelector('#photoRow');if(row){row.innerHTML='';d.photos.forEach((url,i)=>{if(!/^https:\/\//.test(url))return;let f=document.createElement('div');f.className='frame';let im=document.createElement('img');im.src=url;im.alt=`Engagement photo ${i+1}`;f.append(im);row.append(f)});document.querySelector('#photoCount').textContent=`1 / ${row.children.length}`;}}
  error.remove();setTimeout(()=>{if(typeof layout==='function')layout()},100);
 }catch(e){error.textContent=e.message||'Could not load invitation';}
}
