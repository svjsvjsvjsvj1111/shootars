/* The last kill of a round, shown again: first over the shoulder of the player who made it, then slowly from beside
   the one who fell. Every device keeps the last seconds of everybody's movement itself, so nothing extra is sent. */
const RP={F:[],n:0,ev:[],k:null,at:0,on:false,LEN:120,STEP:1/30,
 clear(){this.stop();this.n=0;this.ev.length=0;this.k=null;this.at=this.want=0},
 /* thirty small notes a second about everybody who is alive, written over the oldest ones */
 rec(){if(M.mode.dummies||this.on||M.clock-(this.lt??-1)<this.STEP&&M.clock>=(this.lt??-1))return;this.lt=M.clock;const fr=this.F[this.n%this.LEN]||(this.F[this.n%this.LEN]={t:0,r:[]});this.n++;fr.t=M.clock;let i=0;
  for(const f of fighters){if(!f.alive)continue;const r=fr.r[i]||(fr.r[i]={s:{}});i++;r.f=f;const p=f.av.root.position;r.x=p.x;r.y=p.y;r.z=p.z;r.w=f.yaw;r.h=f.slot;const s=f.av.st;for(const k in s)if(typeof s[k]!='object')r.s[k]=s[k]}fr.c=i;
  while(this.ev.length&&this.ev[0].t<M.clock-5)this.ev.shift()},
 shot(f,o,d,mel){if(!M.mode.dummies&&!this.on)this.ev.push({t:M.clock,f,d:d?.clone(),mel,sk:f.cur,ps:f.slot=='pistol'})},
 kill(f,by,head,dist){if(M.mode.dummies||by===f)return;this.k={t:M.clock,f,by,head,dist,sk:by.cur,h:by.slot,p:f.p.clone()};if(this.want&&M.clock-this.want<1.5)this.plan()},
 /* called when a round ends. Returns true when there is something worth showing */
 plan(){const k=this.k;this.want=M.clock;if(!CFG.rp||!k||this.on||this.at||M.clock-k.t>1.5||this.n<12)return false;this.want=0;this.at=M.clock+.95;return true},
 step(dt){if(!this.on){if(this.at&&M.clock>=this.at)this.start();if(!this.on)return false}
  const k=this.k,slow=this.t<this.ts-.3?1:this.t>=this.ts&&this.t<k.t&&k.h!='knife'?Math.max(.06,Math.min(.3,(k.t-this.ts)/.6)):this.t<k.t+.2?.3:.6,d=dt*slow;this.t+=d;this.now=dt;
  if(this.t>=this.end){this.stop();return false}
  this.pose(d);
  if(!this.fired&&this.t>=this.ts){this.fired=1;const e=this.e,a=k.by.av,g=k.h=='pistol'?a.pi:a.gun;if(e&&!e.mel&&g){a.root.updateMatrixWorld(true);const m=g.localToWorld(g.userData.muzzle.clone()),b=V(k.p.x,k.p.y+(k.head?1.62:1.2),k.p.z),v=b.clone().sub(m).normalize();FX.muzzle(k.sk,m,v);FX.trail(k.sk,m,b);SND.shot(k.sk,.9,k.h=='pistol');g.userData.k=1.3}else if(k.h=='knife'){SND.swing(k.sk,1,MCLASS[knifeById[k.by.kit.knife]?.shape]);if(a.kn)a.kn.userData.k=1}}
  if(!this.fell&&this.t>=k.t){this.fell=1;k.f.av.dissolve(k.sk);FX.elim(k.sk,k.p,k.head);SND.kill(k.sk)}
  if(this.fell)k.f.av.U.uDis.value=Math.max(.001,Math.min(1.02,(this.t-k.t)/.62));
  return true},
 /* everybody where they were at time t, smoothly between two notes */
 pose(d){const t=this.t;let a=null,b=null;for(let i=Math.max(0,this.n-this.LEN);i<this.n;i++){const f=this.F[i%this.LEN];if(f.t<=t)a=f;else{b=f;break}}if(!a){a=b;b=null}if(!a)return;const q=b?clamp((t-a.t)/(b.t-a.t||1),0,1):0,k=this.k,seen=new Set();
  for(let i=0;i<a.c;i++){const r=a.r[i],f=r.f;if(!fighters.includes(f))continue;let o=null;if(b)for(let j=0;j<b.c;j++)if(b.r[j].f===f){o=b.r[j];break}const v=f.av,m=(x,y)=>o?x+(y-x)*q:x;v.root.position.set(m(r.x,o?.x),m(r.y,o?.y),m(r.z,o?.z));v.root.rotation.y=o?r.w+wrap(o.w-r.w)*q:r.w;
   for(const n in r.s)v.st[n]=o&&typeof r.s[n]=='number'&&n!='cb'&&Math.abs(o.s[n]-r.s[n])<.6?m(r.s[n],o.s[n]):r.s[n];if(v.hold!=r.h){v.hold=r.h;v.show()}v.root.visible=true;v.pose(d);v.fx(d,false);seen.add(f)}
  for(const f of fighters)if(!seen.has(f)){if(f===k.f&&this.t>=k.t-.05){f.av.root.visible=true;f.av.pose(d)}else f.av.root.visible=false}},
 start(){this.at=0;const k=this.k;if(!M.on||!k||!fighters.includes(k.f)||!fighters.includes(k.by))return;let e=null;for(const x of this.ev)if(x.f===k.by&&x.t<=k.t+.02&&k.t-x.t<1.3)e=x;this.e=e;this.ts=e?e.t:k.t-.1;const first=this.F[Math.max(0,this.n-this.LEN)%this.LEN].t;this.t=Math.max(first,this.ts-1.9);this.end=k.t+.72;this.on=true;this.fired=this.fell=0;this.side=0;this.cut=0;k.f.av.reset();
  document.documentElement.classList.add('rp');const E=$('replay'),bl=ours(k.by),cv=el('canvas',{width:112,height:112}),w=k.h=='knife'?knifeById[k.by.kit.knife]:k.h=='pistol'?pistolById[k.by.kit.pistol]:k.by.sk;face(cv,k.by.outfit,bl?'#1d5a94':'#8c2a33');
  const nm=f=>f===me?'You':f.name;E.className=bl?'us':'them';E.replaceChildren(el('div',{className:'rt'},el('b',{textContent:'Final kill'})),el('div',{className:'rb'},cv,el('div',{},el('strong',{textContent:nm(k.by)}),el('span',{textContent:`eliminated ${k.f===me?'you':k.f.name} with ${w.n}`}),el('small',{textContent:[k.head&&'Headshot',k.h=='knife'?'Up close':`${Math.max(1,Math.round(k.dist))} m`].filter(Boolean).join(' · ')})),el('button',{textContent:isTouch?'Skip':'Skip (F)',on:()=>this.stop()})));E.hidden=false},
 stop(){this.at=0;if(!this.on)return;this.on=false;this.k=null;document.documentElement.classList.remove('rp');$('replay').hidden=true;for(const f of fighters){f.av.reset();f.av.hold=f.slot;f.av.show();f.av.root.visible=f.alive}if(M.on&&!M.over&&M.wait>1)hud.banner($('banT').textContent,$('banS').textContent)},
 cam(){const k=this.k,a=k.by.av,y=a.root.rotation.y,pt=a.st.pitch||0,c=Math.cos(y),s=Math.sin(y),far=k.dist>7&&k.h!='knife';rig.visible=false;view.sc=0;let fov=CFG.fov;
  if(this.t<this.ts+.03||!far){/* over the shoulder, closing in as the shot comes */const z=clamp(1-(this.ts-this.t)/1.6,0,1),e=z*z*(3-2*z),q=V(a.root.position.x,a.root.position.y+1.62-(a.st.cr||0)*.42,a.root.position.z),o=far?.34:.95,d=V(s+c*o,.13,c-s*o).normalize(),want=calm?2.1:2.5-e*.75,l=Math.max(.75,Math.min(want,ray(q,d,want+.3)-.2));camera.position.copy(q).addScaledVector(d,l);camera.rotation.set(pt*.75-.03,y+(far?0:.42),0);fov=CFG.fov-(calm?0:e*(far?22:6))}
  else{/* beside the one who falls, on whichever side has room */const v=V(k.p.x,k.p.y+1.15,k.p.z),b=a.root.position,dx=v.x-b.x,dz=v.z-b.z,n=Math.hypot(dx,dz)||1;if(!this.side){let best=-1;for(const g of[.9,-.9,1.7,-1.7,2.4,-2.4,.3,-.3]){const h=Math.atan2(-dx/n,-dz/n)+g,d=V(Math.sin(h),.16,Math.cos(h)).normalize(),l=Math.min(3.1,ray(v,d,3.4)-.25);if(l>best+.35){best=l;this.side={h,l:Math.max(.9,l)}}}this.cut=this.t}
   const q=this.t-this.cut,h=this.side.h+(calm?0:q*.22),d=V(Math.sin(h),.16,Math.cos(h)).normalize();camera.position.copy(v).addScaledVector(d,Math.max(.9,Math.min(this.side.l,ray(v,d,this.side.l+.3)-.2)));camera.lookAt(v);fov=Math.min(CFG.fov,58)}
  if(Math.abs(camera.fov-fov)>.05){camera.fov=fov;camera.updateProjectionMatrix()}}};
{const F=Fighter.prototype,a=F.fire,b=F.slash;F.fire=function(o,d,q){RP.shot(this,o,d);return a.call(this,o,d,q)};F.slash=function(q){const r=b.call(this,q);if(r)RP.shot(this,null,null,1);return r}}
addEventListener('keydown',e=>{if(e.code=='KeyF'&&RP.on&&!e.repeat){e.stopImmediatePropagation();RP.stop()}},true);
