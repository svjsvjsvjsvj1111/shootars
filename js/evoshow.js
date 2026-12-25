/* What a player sees of evolution: the level list with a picture of every form, the clip that plays all of them,
   the small level bar in a match and the line on the results screen. The rules live in evolve.js. */
Object.assign(evo,{cl:null,
 /* level now, kills, and the next goal */
 info(id){const e=EVO[id],k=this.kills(id),i=e.need.findIndex(n=>k<n),lv=(i<0?e.need.length:i)+1,next=i<0?0:e.need[i],from=lv>1?e.need[lv-2]:0;return{k,lv,all:e.st.length,next,p:next?(k-from)/(next-from):1}},
 bar(p){const b=el('div',{className:'xp'},el('i'));b.firstChild.style.width=Math.round(p*100)+'%';return b},
 pic(sk,s){const cv=el('canvas',{width:320,height:160});thumb(sk,cv,s?'ev'+s:0);return cv},
 panel(Q,sk){if(!evoTop(sk.id))return;const id=sk.id,e=EVO[id],own=owned(sk),m=own?this.max(id):0,c=this.cur(id),v=this.see?.id==id?this.see.s:own?c:-1,I=this.info(id);
  const go=s=>{SND.ui();const ok=own&&s<=m;this.see=ok?null:{id,s};if(ok){this.pickStage(id,s);saveP();stage.kit(PRO.kit);SND.draw(sk)}ui.stageFor();ui.draw()};
  Q.append(el('div',{className:'evo'},el('div',{className:'evs'},el('em',{textContent:'⬆'}),el('h3',{textContent:'Upgrade'}),el('small',{textContent:'Grows with your kills'})),el('div',{className:'evh'},el('b',{textContent:own?`Level ${I.lv} of ${I.all}`:`${I.all} levels`}),el('small',{textContent:I.next?`${fmt(I.k)} of ${fmt(I.next)} kills`:`${fmt(I.k)} kills, top level`})),this.bar(I.p),
   this.phaseOk()?(()=>{const b=ib(el('button',{className:'evw',on:()=>{SND.ui();this.clip(id)}}),'play');b.append(el('span',{textContent:'Watch every level'}));return b})():null,
   el('div',{className:'evl'},...e.st.map(([n,t],s)=>{const lock=!own||s>m,on=own&&!lock&&c==s,b=el('button',{on:()=>go(s)},this.pic(sk,s),el('span',{},el('b',{textContent:`${s+1}. ${n}`}),el('small',{textContent:on?'Using':!lock?'Tap to use':s?`${fmt(e.need[s-1])} kills`:'First level'})));b.setAttribute('aria-pressed',v==s);if(lock)b.className='lk';b.setAttribute('aria-label',`Level ${s+1}, ${n}. ${t} ${on?'In use':lock?'Locked, tap to preview':'Tap to use'}`);return b})),
   v>0||this.see?el('p',{className:'dim',textContent:(v?e.st[v][1]:'')+(this.see&&v>0&&own?` You are looking at a preview. It is yours after ${fmt(e.need[v-1])} kills with this gun.`:'')}):null))},
 phaseOk:()=>ui.phase=='menu',
 /* ----- the clip: one level after the other, then in your hands, then the kill ----- */
 clip(id){if(this.cl||ui.phase!='menu')return;audio();const sk=skinById[id],e=EVO[id],top=evoTop(id),own=owned(sk),lv=own?this.max(id):-1,T=el('div',{className:'evT'}),P=el('div',{className:'evP'},...e.st.map((_,i)=>el('i',{className:i==lv?'me':''},el('b',{textContent:i+1}),i==lv?el('small',{textContent:'You'}):null)));
  const E=$('evc');E.replaceChildren(el('div',{className:'bar t'},el('b',{textContent:sk.n})),el('div',{className:'bar b'}),T,P,el('div',{className:'fl'}),el('button',{className:'skip',textContent:'Skip',on:()=>this.clipEnd()}));E.hidden=false;$('menu').classList.add('evoc');this.cl={id,sk,e,top,t:0,i:-1,x:0,T,P,f:E.querySelector('.fl')};this.see=null},
 say(a,b,c){this.cl.T.replaceChildren(el('small',{textContent:a}),el('h2',{textContent:b}),el('p',{textContent:c}))},
 pop(n){const c=this.cl,g=c.sk.g;c.f.className='fl';void c.f.offsetWidth;c.f.className='fl on';c.f.style.background=`radial-gradient(circle,#fff,${g})`;for(let i=0;i<70+n*45;i++){const a=R()*TAU,s=rnd(.8,2.6+n*.6);glow.add(0,1.03,-.1,Math.cos(a)*s,rnd(-1.4,2.4),Math.sin(a)*s,i%4?g:'#ffffff',{t:rnd(.4,1.3),s:rnd(.03,.09),d:1.7,b:2,k:'star'})}},
 clipStep(dt){const c=this.cl;if(!c)return;if(ui.phase!='menu'){this.clipEnd(1);return}c.t+=dt;const D=2.9,n=c.top+1,i=Math.min(n+1,Math.floor(c.t/D)),u=c.t-i*D,sk=c.sk;
  if(c.t>=D*(n+2)-1.1){this.clipEnd();return}
  if(i!=c.i){c.i=i;c.x=0;[...c.P.children].forEach((b,q)=>b.classList.toggle('on',q==Math.min(i,c.top)));
   if(i<n){stage.show('gun',sk,{charm:PRO.kit.charm,stage:i});const[a,t]=c.e.st[i];this.say(i?`Level ${i+1}, ${fmt(c.e.need[i-1])} kills`:'Level 1',a,i?t:'This is how it starts.');if(i){this.pop(i);SND.reveal(Math.min(4,i+1))}else SND.draw(sk);stage.z=1.12;stage.zt=.84}
   else if(i==n){stage.av.setKit({...PRO.kit,skin:c.id,stage:c.top});stage.show('av');stage.ty=1.12;stage.td=5.9;stage.rot=-.25;this.pop(2);SND.draw(sk);this.say('Top level',c.e.pose?'You float':'Your aura',c.e.pose?'A pose of its own, and a soft glow around you.':'A soft glow around you while you stand still.')}
   else{stage.elim(sk);const p=stage.av.root.position;evoBurst(sk,c.top,V(p.x,p.y,p.z));this.say('Top level','Kill effect','It grows with every level.')}}
  if(i<n){stage.vr=0;stage.rot=-.75+u*.42;if(i&&!c.x&&u>1.35&&stage.prop){c.x=1;const g=stage.prop;g.updateMatrixWorld();const p=g.localToWorld(g.userData.muzzle.clone()),d=V(0,0,-1).transformDirection(g.matrixWorld);FX.muzzle(sk,p,d);ringL=0;ringM.visible=false;FX.trail(sk,p,p.clone().addScaledVector(d,6));SND.shot(sk,.6);g.userData.k=1.2;stage.insp=1}
   /* light runs into the gun just before it changes */
   if(i<c.top&&u>D-.75){const k=(u-D+.75)/.75;if(c.x<2){c.x=2;hiss(.75,.12,500,7000,0,'ui');tone(120,520,.74,.12,'sawtooth')}for(let q=0;q<4;q++){const a=R()*TAU,b=rnd(-1,1),r=rnd(.9,1.6);glow.add(Math.cos(a)*r,1.03+b,-.1+Math.sin(a)*r,0,0,0,q%3?sk.g:'#ffffff',{t:.45,s:rnd(.03,.07),pt:V(0,1.03,-.1),b:2})}if(stage.prop&&!calm){stage.prop.position.x+=rnd(-.012,.012)*k;stage.prop.position.y+=rnd(-.012,.012)*k}}}
  else stage.vr=.16},
 clipEnd(gone){if(!this.cl)return;this.cl=null;$('evc').hidden=true;$('evc').replaceChildren();$('menu').classList.remove('evoc');stage.demo=0;stage.av.reset();stage.zt=1;stage.rot=.45;stage.vr=0;if(!gone){stage.kit(PRO.kit);ui.stageFor();if(ui.tab=='arc'&&arc.sel)arc.pick(arc.sel,arc.st);ui.draw()}},
 /* ----- in a match, under the name of the gun ----- */
 hud(){const H=$('evoH'),id=me.kit.skin,on=me.slot=='gun'&&evoTop(id)>0;H.hidden=!on;if(!on)return;const I=this.info(id);H.replaceChildren(el('small',{textContent:`Level ${I.lv}${I.next?`, ${fmt(I.k)}/${fmt(I.next)}`:''}`}),this.bar(I.p))},
 /* ----- on the results screen ----- */
 result(){const id=PRO.kit.skin;if(!evoTop(id))return null;const I=this.info(id);return el('div',{className:'evr'},el('small',{textContent:`${skinById[id].n}, level ${I.lv} of ${I.all}. ${I.next?`${fmt(I.next-I.k)} more kill${I.next-I.k==1?'':'s'} to level ${I.lv+1}`:'Top level'}`}),this.bar(I.p))}});
{const S=stage.step;stage.step=(dt,n)=>{S(dt,n);evo.clipStep(dt)}}
addEventListener('keydown',e=>{if(evo.cl&&(e.code=='Escape'||e.code=='Space'||e.code=='Enter')){e.preventDefault();e.stopImmediatePropagation();evo.clipEnd()}},true);
