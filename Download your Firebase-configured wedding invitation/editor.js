import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js';
import {getAuth, signInAnonymously, onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js';
import {getFirestore,doc,getDoc,setDoc,serverTimestamp} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js';
import {getStorage,ref,uploadBytes,getDownloadURL} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-storage.js';
import {firebaseConfig} from './firebase-config.js';
const app=initializeApp(firebaseConfig),auth=getAuth(app),db=getFirestore(app),storage=getStorage(app);
const $=id=>document.getElementById(id),status=s=>$('status').textContent=s;
const params=new URLSearchParams(location.search);let id=params.get('id'),user=null,old={};
const fields=['month','day','weekday','title','time','place','map'];
for(let i=0;i<3;i++){const fs=document.createElement('fieldset');const lg=document.createElement('legend');lg.textContent=['Haldi & Sangeet','Wedding','Reception'][i];fs.append(lg);fields.forEach(k=>{const l=document.createElement('label');l.textContent=k[0].toUpperCase()+k.slice(1);const input=document.createElement('input');input.name=`event${i}_${k}`;input.maxLength= k==='map'?500:180;if(k==='map')input.type='url';l.append(input);fs.append(l)});$('events').append(fs)}
function values(){const f=$('form');let d={};['groom','bride','blessing1','blessing2','dateLabel','timeLabel','startLocal','venue','address','map'].forEach(k=>d[k]=f.elements[k].value.trim());d.events=[0,1,2].map(i=>Object.fromEntries(fields.map(k=>[k,f.elements[`event${i}_${k}`].value.trim()])));return d}
function fill(d){const f=$('form');['groom','bride','blessing1','blessing2','dateLabel','timeLabel','startLocal','venue','address','map'].forEach(k=>{f.elements[k].value=d[k]||''});(d.events||[]).forEach((e,i)=>fields.forEach(k=>{f.elements[`event${i}_${k}`].value=e[k]||''}))}
const defaults={groom:'Nithish Charan',bride:'Akhila',blessing1:'SATYANARAYANA',blessing2:'Late VENKATALAXMI',dateLabel:'24th December 2026, Thursday',timeLabel:'3:33 AM',startLocal:'2026-12-24T03:33',venue:'KSL Convention',address:'Ujwala Park Road, Karimnagar',map:'https://maps.app.goo.gl/Lvm4ZAsymDcGCxqa9?g_st=ac',events:[{month:'DEC',day:'20',weekday:'SUN',title:'HALDI & SANGEET',time:'Haldi · 11:00 am onwards; Sangeet · 7:00 pm onwards',place:'Anha FarmStay, Bonthukuntapalli',map:'https://maps.app.goo.gl/9Uj4NdNS1DxH2fhu6'},{month:'DEC',day:'24',weekday:'THU',title:'WEDDING',time:'3:33 AM',place:'KSL Convention, Ujwala Park Road, Karimnagar',map:'https://maps.app.goo.gl/Lvm4ZAsymDcGCxqa9?g_st=ac'},{month:'DEC',day:'25',weekday:'FRI',title:'RECEPTION',time:'7:00 PM',place:'V.V.R Gardens, Jagtial Road, Kothapalli, Karimnagar',map:'https://maps.app.goo.gl/dDEFR3wp4dDiLMht5'}]};
function showLinks(){if(!id)return;const url=new URL('index.html',location.href);url.searchParams.set('invite',id);$('links').replaceChildren();const a=document.createElement('a');a.className='action';a.href=url.href;a.target='_blank';a.rel='noopener';a.textContent='Open guest invitation';$('links').append(a);const b=document.createElement('button');b.type='button';b.textContent='Copy guest link';b.onclick=async()=>{await navigator.clipboard.writeText(url.href);status('Guest link copied')};$('links').append(b)}
onAuthStateChanged(auth, async u => {
 user = u;
 $('form').hidden = true;
 if (!u) {
   try {
     await signInAnonymously(auth);
   } catch (e) {
     status('Sign-in failed: ' + e.message);
   }
   return;
 }
 try {
   if (id) {
     const snap = await getDoc(doc(db, 'invitations', id));
     if (snap.exists() && snap.data().ownerUid !== u.uid) {
       status('This invitation belongs to another editor.');
       return;
     }
     old = snap.exists() ? snap.data() : {};
     fill(snap.exists() ? old : defaults);
   } else {
     id = crypto.randomUUID();
     history.replaceState({}, '', `editor.html?id=${id}`);
     old = {};
     fill(defaults);
   }
   $('form').hidden = false;
   showLinks();
   status('New invitation ready. Save to create it.');
 } catch (e) {
   status(e.message);
 }
});
async function save(published){if(!user||!$('form').reportValidity())return;const btns=[$('save'),$('publish')];btns.forEach(b=>b.disabled=true);try{const data=values(),files=[...$('photos').files];if(files.length>6)throw Error('Maximum 6 photos');if(files.some(f=>f.size>5*1024*1024||!['image/jpeg','image/png','image/webp'].includes(f.type)))throw Error('Photos must be JPG, PNG or WebP under 5 MB');const existing=old.photos||[];let photos=existing;if(files.length){photos=[];for(let i=0;i<files.length;i++){const f=files[i];const path=`invitations/${id}/${i}-${Date.now()}.${f.type.split('/')[1]}`;const r=ref(storage,path);await uploadBytes(r,f,{contentType:f.type});photos.push(await getDownloadURL(r))}}await setDoc(doc(db,'invitations',id),{...data,photos,ownerUid:user.uid,published,updatedAt:serverTimestamp()});old={...data,photos,published};status(published?'Published! Share the guest link below.':'Draft saved. Guests cannot view it until published.');showLinks()}catch(e){status('Save failed: '+e.message)}finally{btns.forEach(b=>b.disabled=false)}}
$('save').onclick=()=>save(false);$('publish').onclick=()=>save(true);
