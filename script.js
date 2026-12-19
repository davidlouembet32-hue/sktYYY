const C=window.SKT_CONFIG||{},app=document.getElementById('app'),$=s=>document.querySelector(s),SB=C.SUPABASE_URL&&C.SUPABASE_ANON_KEY;
const T=['products','events','orders','tickets','users','logs'];let loadErr=false,D={},cart=[],me=null,tab='orders',chk={};
const H=SB?{apikey:C.SUPABASE_ANON_KEY,Authorization:'Bearer '+C.SUPABASE_ANON_KEY,'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=minimal'}:{};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Number(n||0).toLocaleString('fr-FR')+' FCFA',uid=p=>p+'-'+Math.random().toString(36).slice(2,8).toUpperCase();
const sha=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('');
const LB={pending:'EN COURS DE CONFIRMATION',confirmed:'CONFIRMÉE',refused:'REFUSÉE'};
const LAB={orders:'COMMANDES',products:'PRODUITS',events:'EVENTS',revenue:'RECETTES',scan:'SCAN',users:'COMPTES',logs:'HISTORIQUE'};
const ls=t=>{try{return JSON.parse(localStorage['sk_'+t]||'[]')}catch{return[]}};
const persist=t=>{try{localStorage['sk_'+t]=JSON.stringify(D[t])}catch{}};
const API=t=>`${C.SUPABASE_URL}/rest/v1/${t}`;
async function load(){loadErr=false;for(const t of T){D[t]=ls(t);if(SB)try{const r=await fetch(API(t)+'?select=data',{headers:H});if(r.ok)D[t]=(await r.json()).map(x=>x.data);else loadErr=true}catch{loadErr=true}}}
async function save(t,o){const i=D[t].findIndex(x=>x.id==o.id);i<0?D[t].push(o):D[t][i]=o;persist(t);if(SB)try{await fetch(API(t),{method:'POST',headers:H,body:JSON.stringify({id:o.id,data:o})})}catch{}}
async function rm(t,id){D[t]=D[t].filter(x=>x.id!=id);persist(t);if(SB)try{await fetch(API(t)+'?id=eq.'+encodeURIComponent(id),{method:'DELETE',headers:H})}catch{}}
const log=m=>save('logs',{id:uid('L'),ts:Date.now(),who:me?.name||'client',msg:m});
const toImg=f=>new Promise(r=>{const i=new Image();i.onload=()=>{const k=Math.min(1,700/i.width),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);r(c.toDataURL('image/jpeg',.72))};i.src=URL.createObjectURL(f)});
const val=i=>($('#'+i)?.value||'').trim();
const mine=()=>{try{return JSON.parse(localStorage.sk_mine||'[]')}catch{return[]}};
const sold=e=>D.tickets.filter(t=>t.ev==e).length;

/* ---------- CLIENT ---------- */
function entry(){app.innerHTML=`<div class=en><small>Welcom to SKTYYY</small><img src=assets/logo.jpg class=lg alt=SKTYYY><button onclick=store()>ENTRER</button></div>`}
async function store(){await load();
 const ev=D.events.filter(e=>e.on),n=cart.reduce((a,b)=>a+b.qty,0);
 app.innerHTML=`<img src=assets/logo.jpg class=lg alt=SKTYYY><h2>STORE</h2><div class=grid>${D.products.map(card).join('')}</div>
 ${ev.length?`<h2>SKTYYY EVENTS</h2>${ev.map(evc).join('')}`:''}${minesH()}
 <p class=n>${C.WA.map(w=>`<a href="https://wa.me/${w}">WhatsApp +${w}</a>`).join(' · ')}<br>Problème de paiement ou de livraison : écrivez-nous.</p>
 <button onclick=store()>ACTUALISER</button>${n?`<button class=bar onclick="co('store')">PANIER (${n})</button>`:''}`}
const card=p=>{const o=p.stock>0;return `<div class=c>${p.img?`<img loading=lazy src="${p.img}" alt="">`:''}<b>${esc(p.name)}</b><span>${fmt(p.price)}</span><small>${(p.sizes||[]).map(esc).join(' / ')}${p.colors?.length?' · '+p.colors.map(esc).join(' / '):''}</small><em class="${o?'':'no'}">${o?'AVAILABLE IN STOCK':'SOLD OUT'}</em>${o?`<select id="s${p.id}">${(p.sizes?.length?p.sizes:['U']).map(s=>`<option>${esc(s)}</option>`).join('')}</select><button onclick="add('${p.id}')">AJOUTER</button>`:''}</div>`};
const evc=e=>{const left=e.qty-sold(e.id);return `<div class=c><img loading=lazy src="${e.img}" alt=""><b>${esc(e.name)}</b><small>${esc(e.date)} · ${esc(e.place)}</small><span>${fmt(e.price)}</span><em class="${left>0?'':'no'}">${left>0?left+' billets restants':'SOLD OUT'}</em>${left>0?`<button onclick="co('ticket','${e.id}')">ACHETER UN BILLET</button>`:''}</div>`};
function add(id){const p=D.products.find(x=>x.id==id),size=$('#s'+id).value;if(cart.filter(i=>i.id==id).reduce((a,i)=>a+i.qty,0)>=p.stock)return alert('Stock maximum atteint');
 const l=cart.find(i=>i.id==id&&i.size==size);l?l.qty++:cart.push({id,name:p.name,size,price:p.price,qty:1});store()}
function co(kind,evId){chk={kind,evId};const e=D.events.find(x=>x.id==evId);
 const lines=kind=='store'?cart.map((i,k)=>`<p>${esc(i.name)} ${esc(i.size)} x${i.qty} <a href="#" onclick="cart.splice(${k},1);cart.length?co('store'):store();return false">retirer</a></p>`):[`<p>${esc(e.name)}</p>`];
 app.innerHTML=`<h2>${kind=='store'?'PANIER':'BILLET'}</h2>${lines.join('')}
 ${kind=='ticket'?'<input id=qty type=number min=1 max=10 value=1 oninput=fee()>':`<select id=city onchange=fee()><option value=l>Libreville (J+1)</option><option value=a>Autre ville (délai variable)</option><option value=h>Hors province (WhatsApp)</option></select>`}
 <p>Articles : <b id=sub></b></p>${kind=='store'?'<p>Livraison : <b id=fee></b></p>':''}<p>TOTAL : <b id=tot></b></p>
 ${kind=='store'?'<p class=n>Le colis est livré un jour après l\'achat, cela dépend de la ville. Pour hors province, conclure directement sur WhatsApp.</p>':''}
 <p class=n>1. Payez le TOTAL par Moov Money (${esc(C.MOOV)}) ou Airtel Money (${esc(C.AIRTEL)}).<br>2. Remplissez les infos ci-dessous.</p>
 <input id=nm placeholder="Nom complet"><input id=ph type=tel placeholder="Téléphone"><select id=op><option>Moov Money</option><option>Airtel Money</option></select><input id=tx placeholder="Numéro de transaction"><input id=am type=number placeholder="Montant payé">
 ${kind=='store'?'<input id=ad placeholder="Lieu de livraison (adresse)"><button onclick=gps()>MA POSITION GPS</button>':''}
 <button id=go onclick=pay()>J'AI PAYÉ</button><button onclick=store()>RETOUR</button>
 <p class=n id=wh style="display:none">Hors province : <a href="https://wa.me/${C.WA[0]}">contactez-nous sur WhatsApp</a>.</p>`;fee()}
function fee(){const k=chk.kind;let sub,f=0;if(k=='store'){sub=cart.reduce((a,i)=>a+i.price*i.qty,0);const c=val('city');f=C.FEES[c]||0;$('#wh').style.display=c=='h'?'block':'none';$('#go').disabled=c=='h';$('#fee').textContent=c=='h'?'à convenir':fmt(f)}
 else{const e=D.events.find(x=>x.id==chk.evId);sub=e.price*(+val('qty')||1)}
 chk.total=sub+f;chk.fee=f;$('#sub').textContent=fmt(sub);$('#tot').textContent=fmt(chk.total);if(!val('am'))$('#am').value=chk.total}
function gps(){navigator.geolocation?.getCurrentPosition(p=>{chk.gps=p.coords.latitude.toFixed(5)+','+p.coords.longitude.toFixed(5);alert('Position enregistrée')},()=>alert('Position refusée'))}
async function pay(){const name=val('nm'),phone=val('ph'),tx=val('tx'),addr=val('ad');
 if(!name||!phone||!tx||(chk.kind=='store'&&!addr))return alert('Remplissez tous les champs');
 await load();if(D.orders.some(o=>o.tx==tx&&o.status!='refused'))return alert('Ce numéro de transaction est déjà utilisé');
 const o={id:uid('CMD'),type:chk.kind,name,phone,tx,op:val('op'),amount:+val('am')||0,addr,gps:chk.gps||'',city:val('city'),fee:chk.fee,total:chk.total,status:'pending',ts:Date.now()};
 if(chk.kind=='store'){for(const i of cart){const p=D.products.find(x=>x.id==i.id);if(!p||p.stock<i.qty)return alert('Stock insuffisant : '+i.name)}o.items=cart}
 else{const e=D.events.find(x=>x.id==chk.evId),q=Math.max(1,Math.min(10,+val('qty')||1));if(e.qty-sold(e.id)<q)return alert('Plus assez de billets');Object.assign(o,{ev:e.id,evName:e.name,qty:q})}
 await save('orders',o);localStorage.sk_mine=JSON.stringify([...mine(),o.id]);cart=[];
 app.innerHTML=`<h2>EN COURS DE CONFIRMATION</h2><p class=n style=text-align:center>Commande ${o.id}<br>Votre paiement est vérifié. Revenez sur le STORE (MES COMMANDES) pour suivre l'état${o.type=='ticket'?' et récupérer votre billet':''}.</p><button onclick=store()>STORE</button>`}
function minesH(){const m=D.orders.filter(o=>mine().includes(o.id));if(!m.length)return'';
 return `<h2>MES COMMANDES</h2>`+m.map(o=>`<div class=c><b>${o.id}</b><span class=${o.status}>${LB[o.status]}</span><small>${fmt(o.total)}</small>${o.status=='confirmed'?D.tickets.filter(t=>t.order==o.id).map(t=>`<button onclick="showTk('${t.id}')">BILLET ${t.id}</button>`).join(''):''}</div>`).join('')}
function showTk(id){const t=D.tickets.find(x=>x.id==id),e=D.events.find(x=>x.id==t.ev);if(!e)return;const im=new Image();im.onload=()=>draw(im);im.onerror=()=>draw();im.src=e.img;
 function draw(im){const c=document.createElement('canvas');c.width=600;c.height=900;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,600,900);x.strokeStyle='#fff';x.lineWidth=2;x.strokeRect(2,2,596,896);
  if(im){const r=Math.max(600/im.width,480/im.height),w=im.width*r,h=im.height*r;x.save();x.beginPath();x.rect(0,0,600,480);x.clip();x.drawImage(im,(600-w)/2,(480-h)/2,w,h);x.restore()}
  x.fillStyle='#fff';x.font='bold 30px sans-serif';x.fillText(e.name.slice(0,26),24,535);x.font='20px sans-serif';
  ['Date : '+e.date,'Lieu : '+e.place,'Acheteur : '+t.buyer,'Billet : STANDARD - '+fmt(e.price)].forEach((l,i)=>x.fillText(l.slice(0,44),24,575+i*32));
  x.font='16px sans-serif';x.fillText(t.id,24,850);
  const q=qrcode(0,'M');q.addData(t.id);q.make();const n=q.getModuleCount(),s=Math.max(2,Math.floor(110/n));x.fillStyle='#fff';x.fillRect(460,740,130,130);x.fillStyle='#000';
  for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k))x.fillRect(470+k*s,750+r*s,s,s);
  const d=document.createElement('div');d.className='ov';d.appendChild(c);d.insertAdjacentHTML('beforeend',`<a download="billet-${t.id}.png" href="${c.toDataURL('image/png')}"><button>Télécharger l'image</button></a><button onclick="this.closest('.ov').remove()">FERMER</button>`);document.body.appendChild(d)}}

/* ---------- ADMIN ---------- */
async function admin(){await load();const s=sessionStorage.sk_me;me=s?JSON.parse(s):null;
 if(me&&!D.users.find(u=>u.id==me.id)){sessionStorage.removeItem('sk_me');me=null}
 if(!me)return login();
 const tabs=me.role=='patron'?['orders','products','events','revenue','scan','users','logs']:me.role=='gest'?['orders','products']:['scan'];
 if(!tabs.includes(tab))tab=tabs[0];
 app.innerHTML=`<img src=assets/logo.jpg class=lg alt=SKTYYY><p class=n>${esc(me.name)} · ${me.role}</p><nav>${tabs.map(t=>`<button class="${t==tab?'on':''}" onclick="tab='${t}';admin()">${LAB[t]}</button>`).join('')}<button onclick=out()>QUITTER</button></nav><div id=v></div>`;V[tab]()}
function login(){const L='<img src=assets/logo.jpg class=lg alt=SKTYYY><h2>ADMIN</h2>';
 if(SB&&loadErr)return app.innerHTML=L+'<p class=n style=text-align:center>Connexion à la base impossible. Vérifiez Supabase (tables créées ?) puis rechargez.</p>';
 const first=!D.users.length;app.innerHTML=L+`<input id=cd placeholder="Code d'administration" autocomplete=off><input id=pw type=password placeholder="Mot de passe">${first?'<input id=pw2 type=password placeholder="Confirmer le mot de passe">':''}<button onclick=doLogin()>${first?'CRÉER MON MOT DE PASSE':'CONNEXION'}</button>`}
async function doLogin(){const cd=val('cd'),raw=$('#pw').value,pw=await sha(raw);
 if(!D.users.length){if(cd!=C.ADMIN_SETUP_CODE)return alert("Code d'administration incorrect");if(raw.length<6)return alert('Mot de passe trop court (6 min)');if(raw!=$('#pw2').value)return alert('Les mots de passe ne correspondent pas');me={id:uid('U'),code:cd,name:'Patron',role:'patron',pw};await save('users',me)}
 else{const u=D.users.find(x=>x.code==cd&&x.pw==pw);if(!u)return alert('Identifiants invalides');me=u}
 sessionStorage.sk_me=JSON.stringify({id:me.id,name:me.name,role:me.role});log('Connexion');admin()}
async function out(){await log('Déconnexion');sessionStorage.removeItem('sk_me');location.href='/'}
const odesc=o=>o.type=='store'?o.items.map(i=>esc(i.name)+' '+esc(i.size)+' x'+i.qty).join(', '):'BILLET '+esc(o.evName)+' x'+o.qty;
function wa(id){const o=D.orders.find(x=>x.id==id);window.open(`https://wa.me/${C.WA[0]}?text=`+encodeURIComponent(`SKTYYY - PAIEMENT CONFIRMÉ ${o.id}\nClient: ${o.name} (${o.phone})\nArticles: ${o.type=='store'?o.items.map(i=>i.name+' '+i.size+' x'+i.qty).join(', '):'Billet '+o.evName+' x'+o.qty}\nLivraison: ${o.addr||'-'} ${o.gps?'GPS '+o.gps:''}\nMontant: ${o.total} FCFA`))}
function conf(id){const o=D.orders.find(x=>x.id==id);if(o.status!='pending')return;const up=[],tk=[];
 if(o.type=='store'){const need={};o.items.forEach(i=>need[i.id]=(need[i.id]||0)+i.qty);for(const k in need){const p=D.products.find(x=>x.id==k);if(!p||p.stock<need[k])return alert('Stock insuffisant')}for(const k in need){const p=D.products.find(x=>x.id==k);p.stock-=need[k];up.push(p)}}
 else{const e=D.events.find(x=>x.id==o.ev);if(!e||e.qty-sold(e.id)<o.qty)return alert('Plus assez de billets');for(let i=0;i<o.qty;i++)tk.push({id:uid('TK'),ev:e.id,order:o.id,buyer:o.name,used:false})}
 o.status='confirmed';o.cts=Date.now();o.by=me.name;wa(id);
 (async()=>{for(const p of up)await save('products',p);for(const t of tk)await save('tickets',t);await save('orders',o);await log('Paiement confirmé '+id);admin()})()}
async function refuse(id){const o=D.orders.find(x=>x.id==id);o.status='refused';o.cts=Date.now();o.by=me.name;await save('orders',o);await log('Paiement refusé '+id);admin()}
const V={
orders(){$('#v').innerHTML=[...D.orders].sort((a,b)=>b.ts-a.ts).map(o=>`<div class=c><b>${o.id}</b><span class=${o.status}>${LB[o.status]}</span><small>${odesc(o)}</small><small>${esc(o.name)} · ${esc(o.phone)} · ${esc(o.op)} TX ${esc(o.tx)}</small><small>${esc(o.addr)} ${o.gps?`<a href="https://maps.google.com/?q=${esc(o.gps)}">GPS</a>`:''}</small><small>Total ${fmt(o.total)} · déclaré ${fmt(o.amount)}</small>${o.status=='pending'&&me.role=='patron'?`<button onclick="conf('${o.id}')">CONFIRMER LE PAIEMENT</button><button onclick="refuse('${o.id}')">REFUSER / FAUX PAIEMENT</button>`:''}${o.status=='confirmed'&&me.role=='patron'?`<button onclick="wa('${o.id}')">RENVOYER SUR WHATSAPP</button>`:''}</div>`).join('')||'<p class=n>Aucune commande</p>'},
products(){$('#v').innerHTML=`<div class=c><input id=pn placeholder=Nom><input id=pp type=number placeholder="Prix FCFA"><input id=ps placeholder="Tailles (S,M,L)"><input id=pc placeholder="Couleurs (Noir,Blanc)"><input id=pst type=number placeholder=Stock><input id=pf type=file accept=image/*><input id=pid type=hidden><button onclick=saveP()>ENREGISTRER</button></div>`+D.products.map(p=>`<div class=c><b>${esc(p.name)}</b><small>${fmt(p.price)} · stock ${p.stock}</small><button onclick="editP('${p.id}')">MODIFIER</button><button onclick="delP('${p.id}')">SUPPRIMER</button></div>`).join('')},
events(){$('#v').innerHTML=`<div class=c><input id=en placeholder="Nom événement"><input id=ed placeholder="Date"><input id=epl placeholder=Lieu><input id=epr type=number placeholder="Prix"><input id=eq type=number placeholder="Nombre de billets"><input id=ef type=file accept=image/*><button onclick=saveE()>PUBLIER L'ÉVÉNEMENT (photo obligatoire)</button></div>`+D.events.map(e=>{const t=D.tickets.filter(x=>x.ev==e.id),u=t.filter(x=>x.used).length;return `<div class=c><b>${esc(e.name)}</b><small>Vendus ${t.length} · scannés ${u} · restants ${e.qty-t.length} · recettes ${fmt(t.length*e.price)}</small><small>${t.map(x=>esc(x.buyer)+' '+x.id+(x.used?' ✔':'')).join('<br>')}</small><button onclick="togE('${e.id}')">${e.on?'DÉSACTIVER (masquer)':'ACTIVER'}</button><button onclick="delE('${e.id}')">SUPPRIMER</button></div>`}).join('')},
revenue(){const cf=D.orders.filter(o=>o.status=='confirmed'),n=new Date(),d0=new Date(n.getFullYear(),n.getMonth(),n.getDate()).getTime(),w0=Date.now()-7*864e5,m0=new Date(n.getFullYear(),n.getMonth(),1).getTime();
 const S=(t,f)=>fmt(cf.filter(o=>(!t||o.type==t)&&o.cts>=f).reduce((s,o)=>s+o.total,0)),row=(l,f)=>`<tr><td>${l}</td><td>${S('store',f)}</td><td>${S('ticket',f)}</td><td>${S('',f)}</td></tr>`;
 $('#v').innerHTML=`<table><tr><th></th><th>STORE</th><th>BILLETS</th><th>TOTAL</th></tr>${row('Total',0)}${row('Jour',d0)}${row('7 jours',w0)}${row('Mois',m0)}</table><p class=n>En attente : ${fmt(D.orders.filter(o=>o.status=='pending').reduce((s,o)=>s+o.total,0))}<br>Refusées / faux paiements : ${D.orders.filter(o=>o.status=='refused').length}</p>`},
scan(){$('#v').innerHTML=`<input id=tid placeholder="ID du billet (TK-XXXXXX)"><button onclick=scanT()>VÉRIFIER</button><button onclick=cam()>SCANNER (CAMÉRA)</button><div id=res></div>`},
users(){$('#v').innerHTML=`<div class=c><input id=uc placeholder="Code (identifiant)"><input id=un placeholder=Nom><input id=up type=password placeholder="Mot de passe (6 min)"><select id=ur><option value=gest>GESTIONNAIRE STORE</option><option value=scan>SCANNER BILLETTERIE</option></select><button onclick=addU()>CRÉER LE COMPTE</button></div>`+D.users.map(u=>`<div class=c><b>${esc(u.name)}</b><small>${u.role} · ${esc(u.code)}</small>${u.id!=me.id?`<button onclick="delU('${u.id}')">SUPPRIMER</button>`:''}</div>`).join('')},
logs(){$('#v').innerHTML=`<table>${[...D.logs].sort((a,b)=>b.ts-a.ts).slice(0,100).map(l=>`<tr><td>${new Date(l.ts).toLocaleString('fr-FR')}</td><td>${esc(l.who)}</td><td>${esc(l.msg)}</td></tr>`).join('')}</table>`}};
async function saveP(){const name=val('pn'),price=+val('pp');if(!name||!price)return alert('Nom et prix requis');const old=D.products.find(x=>x.id==val('pid'))||{};const f=$('#pf').files[0];
 const p={id:old.id||uid('P'),name,price,sizes:val('ps').split(',').map(s=>s.trim()).filter(Boolean),colors:val('pc').split(',').map(s=>s.trim()).filter(Boolean),stock:Math.max(0,+val('pst')||0),img:f?await toImg(f):old.img||''};
 await save('products',p);await log((old.id?'Produit modifié ':'Produit ajouté ')+name);admin()}
function editP(id){const p=D.products.find(x=>x.id==id);$('#pn').value=p.name;$('#pp').value=p.price;$('#ps').value=(p.sizes||[]).join(',');$('#pc').value=(p.colors||[]).join(',');$('#pst').value=p.stock;$('#pid').value=id;scrollTo(0,0)}
async function delP(id){if(!confirm('Supprimer ?'))return;await rm('products',id);await log('Produit supprimé '+id);admin()}
async function saveE(){const f=$('#ef').files[0];if(!val('en')||!f||!+val('epr')||!+val('eq'))return alert('Nom, prix, nombre de billets et PHOTO obligatoires');
 await save('events',{id:uid('E'),name:val('en'),date:val('ed'),place:val('epl'),price:+val('epr'),qty:+val('eq'),img:await toImg(f),on:true});await log('Événement publié '+val('en'));admin()}
async function togE(id){const e=D.events.find(x=>x.id==id);e.on=!e.on;await save('events',e);await log('Billetterie '+(e.on?'activée ':'désactivée ')+e.name);admin()}
async function delE(id){if(!confirm('Supprimer ?'))return;await rm('events',id);await log('Événement supprimé '+id);admin()}
async function addU(){const code=val('uc'),pw=$('#up').value;if(!code||!val('un')||pw.length<6||D.users.some(u=>u.code==code))return alert('Code unique, nom et mot de passe (6 min) requis');
 await save('users',{id:uid('U'),code,name:val('un'),role:val('ur'),pw:await sha(pw)});await log('Compte créé '+code);admin()}
async function delU(id){if(!confirm('Supprimer ce compte ? Sa session sera coupée.'))return;await rm('users',id);await log('Compte supprimé '+id);admin()}
async function scanT(){await load();const id=val('tid').toUpperCase(),t=D.tickets.find(x=>x.id==id),r=$('#res');
 if(!t){r.className='res';r.textContent='BILLET INVALIDE';return}
 if(t.used){r.className='res refused';r.textContent='DÉJÀ UTILISÉ';return}
 t.used=true;t.by=me.name;t.uts=Date.now();await save('tickets',t);await log('Billet scanné '+id);r.className='res confirmed';r.textContent='VALIDE · '+t.buyer}
async function cam(){if(!('BarcodeDetector'in window))return alert('Caméra non supportée : saisissez l\'ID');
 const v=document.createElement('video');v.setAttribute('playsinline','');$('#res').before(v);const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});v.srcObject=s;v.play();
 const bd=new BarcodeDetector({formats:['qr_code']}),iv=setInterval(async()=>{const r=await bd.detect(v).catch(()=>[]);if(r[0]){clearInterval(iv);s.getTracks().forEach(k=>k.stop());v.remove();$('#tid').value=r[0].rawValue;scanT()}},400)}

/* ---------- ACCÈS ADMIN (bonhomme) ---------- */
function usr(){const b=document.createElement('button');b.className='usr';b.setAttribute('aria-label','Accès');b.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#fff" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/></svg>';b.onclick=gate;document.body.appendChild(b)}
function gate(){if($('#gt'))return;const d=document.createElement('div');d.id='gt';d.className='ov';d.innerHTML='<div class=gb><input id=gp type=password placeholder="Mot de passe" autocomplete=off><button onclick=gok()>OK</button><p id=gm class=n></p><button onclick="this.closest(\'.ov\').remove()">FERMER</button></div>';document.body.appendChild(d);$('#gp').focus()}
function gok(){if(val('gp')=='2029')location.href='/admin';else $('#gm').textContent='Mot de passe incorrect'}

/* ---------- DÉMARRAGE ---------- */
(async()=>{await load();
 if(!SB&&!localStorage.sk_seed){localStorage.sk_seed=1;await save('products',{id:'P1',name:'T-SHIRT SKTYYY',price:10000,sizes:['S','M','L','XL'],colors:['Noir'],stock:10,img:''})}
 location.pathname.replace(/\/$/,'')=='/admin'||location.hash=='#admin'?admin():(entry(),usr())})();
