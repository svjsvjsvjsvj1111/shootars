/* Keeping progress safe.
   1. In this browser, always (profile.js).
   2. Online. People in the owner's organisation save straight to their own private space. Invited friends may not write
      to the database, so they hand their save, locked with the owner's public key, to the owner's page, which files it
      under the id the platform vouches for. They read it back themselves on any device.
   3. A backup code anybody can copy and paste. It never holds the player ID, so one of one sets cannot be copied with it. */
const b64=u=>{let s='';for(const x of u)s+=String.fromCharCode(x);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},unb=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const pump=async(u,S)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(S)).arrayBuffer());
async function pack(o){const u=enc.encode(JSON.stringify(o));if(window.CompressionStream){const z=await pump(u,new CompressionStream('deflate-raw'));return Uint8Array.of(1,...z)}return Uint8Array.of(0,...u)}
async function unpack(u){if(u.length>60000)throw 0;const b=u.slice(1);return JSON.parse(new TextDecoder().decode(u[0]?await pump(b,new DecompressionStream('deflate-raw')):b))}
const TOP=['xp','k','d','a','h','w','m','far','q'],isO=o=>!!o&&typeof o=='object'&&!Array.isArray(o),
 /* only known fields with sane values get in */
 cleanSave=c=>{if(!isO(c))throw 0;const o={};for(const k of[...TOP,'coins','gems','rev'])o[k]=num(c[k],0,1e9);o.xp=Math.round(o.xp);o.v=2;o.named=c.named?1:0;o.name=str(c.name,14)||'Player';
  o.own=[...new Set((Array.isArray(c.own)?c.own:[]).filter(i=>typeof i=='string'&&findItem(i)))];o.got=[...new Set((Array.isArray(c.got)?c.got:[]).filter(l=>Number.isInteger(l)&&l>1&&l<=MAXLV))];
  o.outfit=cleanOutfit(isO(c.outfit)?c.outfit:DEFAULT_OUTFIT);o.kit=cleanKit(isO(c.kit)?c.kit:{});o.day={at:num(c.day?.at,0,Date.now()+864e5),n:num(c.day?.n,0,6)|0};o.free={};for(const q of CASES){const n=num(c.free?.[q.id],0,999)|0;if(n)o.free[q.id]=n}
  o.gv=c.gv>1?2:c.gv?1:0;o.tt=num(c.tt,0,2)|0;if(isO(c.tk)&&isO(c.tk.o)&&isO(c.tk.k))o.tk={o:cleanOutfit(c.tk.o),k:cleanKit(c.tk.k)};{const d=deal.clean(c.deal);if(d)o.deal=d;o.dend=num(c.dend,0,Date.now());o.dtry=num(c.dtry,0,Date.now())}{const q=mis.clean(c.mis);if(q)o.mis=q}o.kg=evo.clean(c.kg);o.fnd=arc.clean(c.fnd);for(const e of SAVX)if(c[e.k])o[e.k]=e.clean(c[e.k]);{const b=bpass.clean(c.bp);if(b)o.bp=b}o.at=arc.cleanAt(c.at);if(isO(c.ev)){o.ev={};for(const k in EVO)if(Number.isInteger(c.ev[k]))o.ev[k]=evoStage(k,c.ev[k])}o.dup={};if(isO(c.dup))for(const k in c.dup){const i=findItem(k),n=num(c.dup[k],0,9999)|0;if(i&&!i.gift&&n)o.dup[k]=n}o.rack=(Array.isArray(c.rack)?c.rack:[]).filter(i=>typeof i=='string'&&skinById[i]).slice(0,8);if(Array.isArray(c.mel))o.mel=c.mel.filter(i=>typeof i=='string'&&Object.hasOwn(knifeById,i)).slice(0,6);if(Array.isArray(c.bk))o.bk=bkClean(c.bk);o.slots=[0,1,2,3].map(i=>isO(c.slots?.[i])?c.slots[i]:null);
  if(typeof c.code=='string'&&/^[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(c.code)){o.code=c.code;o.friends=(Array.isArray(c.friends)?c.friends:[]).filter(f=>okPid(f?.pid)).slice(0,100)}return o},
 played=p=>p.xp>0||p.m>0||p.own.length>0;
/* Two saves become one and nothing that was earned gets lost. id: also take over the player ID */
function mergeSave(raw,id){const c=cleanSave(raw),same=!!c.code&&c.code==PRO.code,A=same?c.rev>PRO.rev:c.xp>PRO.xp||!played(PRO);
 if(same&&c.rev==PRO.rev)return false;const max=(a,b)=>Math.max(num(a,0,1e9),num(b,0,1e9)),old={...PRO};
 for(const k of TOP)PRO[k]=max(old[k],c[k]);PRO.own=[...new Set([...old.own,...c.own])];PRO.got=[...new Set([...old.got,...c.got])];{const b=bpass.merge(old.bp,c.bp);if(b)PRO.bp=b}PRO.fnd=arc.clean([...(old.fnd||[]),...c.fnd]);for(const e of SAVX)PRO[e.k]=e.merge(e.clean(old[e.k]||{}),e.clean(c[e.k]||{}));PRO.at={...c.at,...arc.cleanAt(old.at)};PRO.kg=evo.clean(old.kg);for(const k in c.kg)PRO.kg[k]=max(PRO.kg[k],c.kg[k]);if(A&&c.ev)PRO.ev=c.ev;PRO.coins=same?(A?c:old).coins:max(old.coins,c.coins);PRO.gems=same&&c.gv?(A?c:old).gems:max(old.gems,c.gems);if(same&&c.gv)PRO.dup=(A?c:old).dup||{};else{PRO.dup={...old.dup};for(const k in c.dup)PRO.dup[k]=max(PRO.dup[k],c.dup[k])}
 if(same)PRO.free=(A?c:old).free;else{PRO.free={...old.free};for(const k in c.free)PRO.free[k]=max(PRO.free[k],c.free[k])}if(c.day.at>(old.day?.at||0))PRO.day=c.day;
 /* missions: the same day keeps the furthest state of both, so nothing is paid twice */
 {const a=mis.clean(old.mis),b=c.mis;if(b)PRO.mis=!a||b.d>a.d?b:a.d>b.d?a:{d:a.d,p:a.p.map((v,i)=>Math.max(v,b.p[i])),c:a.c.map((v,i)=>v|b.c[i]),b:a.b|b.b}}
 PRO.tt=Math.max(old.tt|0,c.tt|0);if(same){PRO.tk=(A?c:old).tk||null;PRO.deal=(A?c:old).deal||null;PRO.dend=max(old.dend,c.dend);PRO.dtry=max(old.dtry,c.dtry)}
 if(A){PRO.outfit=c.outfit;PRO.kit=c.kit;if(Array.isArray(raw.rack))PRO.rack=c.rack;if(c.mel)PRO.mel=c.mel;if(c.bk)PRO.bk=c.bk;if(c.slots.some(Boolean))PRO.slots=c.slots;if(c.named||!old.named){PRO.name=c.name;PRO.named=c.named}}
 if(id&&c.code){const l=new Map([...(c.friends||[]),...(old.friends||[])].map(f=>[f.pid,f]));if(!same){PRO.code=c.code}PRO.friends=[...l.values()].filter(f=>f.pid!=pidOf(PRO.code))}
 PRO.rev=max(old.rev,c.rev)+(same?0:1);fixPro();store.set('pro',PRO);return true}
const vault={rev:-1,ok:false,room:null,st:'',
 slim(){const{inbox,sent,wait,hold,...o}=PRO;return{...o,friends:PRO.friends.map(f=>({pid:f.pid,n:f.n,lv:f.lv,ok:f.ok}))}},
 took(){giftSync();if(ui.phase=='menu'){stage.dress(PRO.outfit);stage.kit(PRO.kit);ui.draw();ui.purse()}social.tell()},
 /* the text for the backup code: no player ID, no friends, no one of one sets */
 async copy(){const{code,friends,rev,claims,...o}=this.slim();o.own=o.own.filter(i=>giftOf(i)<0);o.rack=(o.rack||[]).filter(i=>giftOf(i)<0);if(o.mel)o.mel=o.mel.filter(i=>giftOf(i)<0);o.kit={...o.kit};for(const k in o.kit)if(giftOf(o.kit[k])>=0)o.kit[k]=DEFAULT_KIT[k];return'SHOOTARS.'+b64(await pack(o))},
 async paste(t){const m=String(t).replace(/\s+/g,'').match(/SHOOTARS\.([A-Za-z0-9_-]{20,40000})/);if(!m)throw 0;const c=await unpack(unb(m[1]));delete c.code;c.own=(c.own||[]).filter(i=>giftOf(i)<0);c.rev=0;mergeSave(c);this.took();saveP();social.flush()},
 /* ----- online ----- */
 async start(){const S=social;if(!S.db||!S.uid)return;try{if(S.owner)return await this.serve();
   const s=await S.db.doc('saves/'+S.uid).get();if(s.metadata?.fromCache)return;if(s.exists){this.rev=num(s.data().rev,0,1e9);if(!M.on&&mergeSave(JSON.parse(s.data().j),1))this.took()}
   const k=await S.db.doc('keys/owner').get();if(!k.exists||!S.api)return;this.pub=await crypto.subtle.importKey('jwk',k.data().k,{name:'ECDH',namedCurve:'P-256'},false,[]);this.ok=true;
   S.db.doc('saves/'+S.uid).onSnapshot(s=>{if(s.exists){this.rev=num(s.data().rev,0,1e9);this.note()}},()=>{});this.send()}catch{}},
 note(){const e=$('cloudT');if(e)e.textContent=this.text()},
 text(){return social.kept?'Saved online with your Claude account.':this.ok?this.rev>=PRO.rev?'Saved online. You get it back on any device where you sign in with the same Claude account.':this.rev>=0?'Newest progress not saved online yet. That happens when the owner of the game is online too.':'Not saved online yet. That happens as soon as the owner of the game is online too.':'Saved in this browser only. Copy a backup code so you can never lose it.'},
 async lock(o){const e=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveKey']),k=await crypto.subtle.deriveKey({name:'ECDH',public:this.pub},e.privateKey,{name:'AES-GCM',length:256},false,['encrypt']),iv=crypto.getRandomValues(new Uint8Array(12)),p=new Uint8Array(await crypto.subtle.exportKey('raw',e.publicKey));return b64(Uint8Array.of(...p,...iv,...new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,await pack(o)))))},
 async open(z){const u=unb(z),p=await crypto.subtle.importKey('raw',u.slice(0,65),{name:'ECDH',namedCurve:'P-256'},false,[]),k=await crypto.subtle.deriveKey({name:'ECDH',public:p},this.key,{name:'AES-GCM',length:256},false,['decrypt']);return unpack(new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(65,77)},k,u.slice(77))))},
 /* a friend's side: show the locked save for as long as it is newer than the filed one */
 async send(){if(!this.ok||this.busy||social.cloud||this.rev>=PRO.rev||this.out==PRO.rev)return;this.busy=1;try{const rev=PRO.rev,o=this.slim();let z=await this.lock(o);if(z.length>3700){o.friends=o.friends.slice(0,20);o.slots=[null,null,null,null];z=await this.lock(o)}if(z.length>3700)return;this.room=this.room||await social.api.join('vault');await this.room.presence({z,r:rev});this.out=rev}catch{this.room=null}finally{this.busy=0}},
 /* the owner's side */
 async serve(){const S=social,me=S.db.doc(`data/users/${S.uid}/key`),pub=S.db.doc('keys/owner'),[a,b]=await Promise.all([me.get(),pub.get()]);if(a.metadata?.fromCache||b.metadata?.fromCache)return;const C={name:'ECDH',namedCurve:'P-256'};let j;
  if(a.exists&&b.exists)j=JSON.parse(a.data().k);else{const k=await crypto.subtle.generateKey(C,true,['deriveKey']);j=await crypto.subtle.exportKey('jwk',k.privateKey);const{kty,crv,x,y}=j;await me.set({k:JSON.stringify(j)});await pub.set({k:{kty,crv,x,y}})}
  this.key=await crypto.subtle.importKey('jwk',j,C,false,['deriveKey']);this.has={};this.room=await S.api?.join('vault');this.room?.onPeers(()=>this.file(),()=>{this.room=null})},
 async file(){if(!this.key||!this.room||this.busy)return;this.busy=1;try{for(const p of this.room.peers()){const d=p.presence,id=p.by,r=num(d?.r,0,1e9);if(p.sameTab||p.kind=='agent'||typeof id!='string'||!/^[\w-]{3,80}$/.test(id)||typeof d?.z!='string')continue;const h=this.has[id]=this.has[id]||{at:0,rev:-1};if(r<=h.rev||Date.now()-h.at<12000)continue;h.at=Date.now();
   try{const c=await this.open(d.z),doc=social.db.doc('saves/'+id),s=await doc.get();if(s.metadata?.fromCache)continue;const was=s.exists?num(s.data().rev,0,1e9):-1;if(!isO(c)||num(c.rev,0,1e9)!=r||r<=was){h.rev=Math.max(was,r);continue}const q=cleanSave(c);q.rev=r;await doc.set({j:JSON.stringify(q),rev:r});h.rev=r}catch{}}}finally{this.busy=0}},
 beat(){if(!this.ok&&!this.key&&Date.now()-(this.at||0)>20000){this.at=Date.now();this.start()}social.owner?this.file():this.send();this.note()}};
/* the same browser in two tabs: the newer save always wins, an old tab can never write over it */
addEventListener('storage',e=>{if(e.key!='longglass-pro'||!e.newValue||M.on)return;try{if(mergeSave(JSON.parse(e.newValue),1))vault.took()}catch{}});
