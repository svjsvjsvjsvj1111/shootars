/* The first five minutes. Dot, the little crosshair from the logo, shows a new player how to move, aim, shoot and switch
   weapons on the practice range, and then where things are in the lobby. Every step waits until the player really did it,
   every step can be skipped, and it can be played again from Settings. */
const tutor={on:0,i:0,t:0,dot:null,at:null,rot:0,
 /* somebody who has never finished a match and never said no */
 fresh(){return!store.get('tut',0)&&!PRO.m&&!PRO.k&&!PRO.tk},
 done(v){store.set('tut',v||1)},
 S(){const T=isTouch,k=(a,b)=>T?b:a,B=()=>me.slot;return[
  {n:'Hi, I am Dot!',s:'I will show you how to play. It takes about two minutes, and there is a gift at the end.',ok:'Let’s go'},
  {n:'Look around',s:k('Move your mouse to look around.','Drag on the right side of the screen to look around.'),set(){this.y=me.yaw;this.a=0},f(){this.a+=Math.abs(wrap(me.yaw-this.y));this.y=me.yaw;return this.a/1.6}},
  {n:'Walk',s:k('Walk with W, A, S and D.','Push the stick on the left to walk. Push it far up to run.'),h:'#stick',set(){this.p=me.p.clone();this.a=0},f(){this.a+=Math.hypot(me.p.x-this.p.x,me.p.z-this.p.z);this.p.copy(me.p);return this.a/7}},
  {n:'Jump, and jump again',s:k('Press Space. Press it again in the air for a second jump.','Tap the jump button. Tap it again in the air for a second jump.'),h:'#tJ',f(){return agile.dj&&!me.onG?1:me.onG?0:.5}},
  {n:'Slide',s:k('Hold W to run, then press C to slide.','Run with the stick, then tap the crouch button to slide.'),h:'#tC',f(){return me.slide>0?1:0}},
  {n:'Aim',s:k('Hold Q or the right mouse button to look through the scope.','Tap the scope button to look through the scope.'),h:'#tS',aim:1,f(){this.a=view.sc>.6?(this.a||0)+tutor.dt:0;return this.a/.7}},
  {n:'Hit a target',s:k('Put the cross on the target next to me and click the left mouse button. Heads count the most.','Put the cross on the target next to me and tap the fire button. Heads count the most.'),h:'#tF',aim:1,set(){tutor.k=0},f(){return tutor.k?1:0}},
  {n:'Reload',s:k('Press R to reload.','Tap the reload button.'),h:'#tR',set(){if(me.mag>=gunOf(me).mag)me.mag--;this.r=0},f(){if(me.rel>0)this.r=1;return this.r?1-me.rel*.999:0}},
  {n:'Your Deagle',s:k('Press 2 for your Deagle. It is faster, but weaker.','Tap the pistol button for your Deagle. It is faster, but weaker.'),h:'#w3',f(){return B()=='pistol'?1:0}},
  {n:'Your blade',s:k('Press 3 and click to swing. You also run faster with it.','Tap the blade button, then tap fire to swing. You also run faster with it.'),h:'#w2,#tF',f(){return B()=='knife'?me.swing>0?1:.5:0}},
  {n:'You are ready to play',s:'Now I will show you the lobby.',ok:'Go to the lobby',go(){intro.wipe(()=>{ui.open()})}},
  {m:1,n:'Your weapons',s:'Open Weapons. Choose your sniper, your Deagle and your blade here, and put wraps on them.',h:['snip'],f(){return ui.tab=='snip'?1:0}},
  {m:1,n:'Your look',s:'Open the Wardrobe. Everything your player wears is in here, and you can change the colours too.',h:['ward'],f(){return ui.tab=='ward'?1:0}},
  {m:1,n:'New things',s:'Open the Shop. Win matches and finish missions to earn coins, then open crates here.',h:['shop'],f(){return ui.tab=='shop'?1:0}},
  {m:1,n:'That is everything!',s:'Here are 1,000 coins from me. Press Play, pick a game, and have fun.',ok:'Take the coins',go(){tutor.end(1)}}]},
 /* ----- start, next, stop ----- */
 play(){if(M.on||ui.phase!='menu')return;$('dlg').hidden=true;this.L=this.S();this.on=1;audio();ui.start({mode:'range',map:'sky',seed:newSeed()});view.fp=true;this.go(0)},
 go(i){const s=this.L[i];if(!s)return this.end(1);this.i=i;this.t=0;this.p=0;this.won=0;this.clear();s.set?.();this.card(s);this.say(s.s)},
 next(){const s=this.L[this.i];if(s.go){s.go();if(!this.on)return}this.go(this.i+1)},
 end(win){this.on=0;this.clear();this.box.className='';this.done(win?2:1);if(this.dot){this.dot.parent?.remove(this.dot);freeTree(this.dot);this.dot=null}if(win&&!store.get('tutG',0)){store.set('tutG',1);earn(1000);SND.reveal(4);ui.toast('1,000 coins from Dot');if(ui.phase=='menu')ui.go('play')}else if(M.on&&M.mode?.dummies)intro.wipe(()=>ui.open());else if(ui.phase=='menu')ui.go('play')},
 clear(){for(const e of document.querySelectorAll('.tutH'))e.classList.remove('tutH')},
 /* ----- what you see: a card with Dot in it ----- */
 face:'<svg viewBox="-60 -60 120 120" aria-hidden="true"><g class="df"><circle r="40" fill="#17131a" stroke="#ff5a2a" stroke-width="12"/><g stroke="#ff5a2a" stroke-width="12"><path d="M0-56V-38M0 38V56M-56 0H-38M38 0H56"/></g><g class="de" fill="#fff4dc"><rect x="-19" y="-13" width="10" height="20" rx="5"/><rect x="9" y="-13" width="10" height="20" rx="5"/></g><path class="dm" d="M-9 14Q0 23 9 14" fill="none" stroke="#fff4dc" stroke-width="5" stroke-linecap="round"/></g></svg>',
 card(s){const B=this.box,n=this.L.length,ok=s.ok?el('button',{className:'go',textContent:s.ok+(isTouch||s.m?'':' (Enter)'),on:()=>{SND.ui();this.next()}}):null,sk=el('button',{className:'tsk',textContent:s.ok?'Skip tutorial':isTouch||s.m?'Skip this':'Skip this (Enter)',on:()=>{SND.ui();s.ok?this.end(0):this.next()}}),q=el('button',{className:'tsk',textContent:'Skip tutorial',on:()=>{SND.ui();this.end(0)}}),d=el('div',{className:'tdt'});d.innerHTML=this.face;
  this.bar=el('i');B.replaceChildren(d,el('div',{className:'ttx'},el('small',{textContent:`${this.i+1} of ${n}`}),el('b',{textContent:s.n}),el('p',{textContent:s.s}),s.ok?null:el('div',{className:'tpb'},this.bar),el('div',{className:'tbt'},ok,this.i==n-1?null:sk,s.ok?null:q)));B.className='on'+(s.m?' m':'')},
 offer(){this.asked=1;const B=this.box,d=el('div',{className:'tdt'});d.innerHTML=this.face;B.replaceChildren(d,el('div',{className:'ttx'},el('b',{textContent:'New here? I am Dot!'}),el('p',{textContent:'I can show you how to play. It takes two minutes and you get 1,000 coins.'}),el('div',{className:'tbt'},el('button',{className:'go',textContent:'Show me',on:()=>{SND.ui();this.play()}}),el('button',{className:'tsk',textContent:'No thanks',on:()=>{SND.ui();this.done(1);B.className=''}}))));B.className='on m';this.say('New here')},
 /* Dot's voice: a few happy blips */
 say(t){for(let i=0;i<Math.min(9,t.length/9);i++){const f=[660,784,880,988,1174][(t.charCodeAt(i*3)||7)%5];tone(f,f*1.12,.07,.07,'triangle',i*.075)}},
 /* a target that can be seen from where the player stands: if walls are in the way, one is moved into the open */
 near(){const e=me.eye(V()),l=fighters.filter(q=>q.kind=='dummy'&&q.alive),see=p=>{const c=V(p.x,p.y+1.3,p.z),d=c.distanceTo(e);return d>6&&d<20&&clearLine(e,c)&&clearLine(e,V(p.x,p.y+.5,p.z))};if(this.tg?.alive&&see(this.tg.p))return this.tg;const o=l.filter(q=>see(q.p)).sort((a,b)=>a.p.distanceTo(e)-b.p.distanceTo(e))[0];if(o)return this.tg=o;const q=l[0];if(!q)return null;
  for(const d of[12,9,15,18])for(let i=0;i<16;i++){const a=me.yaw+(i%2?1:-1)*Math.ceil(i/2)*.39,p=snap(me.p.x-Math.sin(a)*d,me.p.z-Math.cos(a)*d);if(!see(p))continue;q.home=p.clone();q.amp=0;q.spawn(p,Math.atan2(me.p.x-p.x,me.p.z-p.z)+PI);q.safe=0;return this.tg=q}return this.tg=q},
 /* ----- Dot in the world ----- */
 mk(){const g=new THREE.Group(),A=(ge,m,p,s,r=[0,0,0],to=g)=>{const o=new THREE.Mesh(ge,m);o.position.set(...p);Array.isArray(s)?o.scale.set(...s):o.scale.setScalar(s);o.rotation.set(...r);to.add(o);return o},O=fxMat({c:'#ff5a2a',r:.35,g:'#ff5a2a',s:.6}),D=fxMat({c:'#17131a',r:.25}),W=fxMat({c:'#000',g:'#fff0d0',s:3});A(torG(.3,48),O,[0,0,0],.15);A(SPH,D,[0,0,0],[.145,.145,.06]);for(let i=0;i<4;i++){const a=i*PI/2;A(BOX,O,[Math.cos(a)*.185,Math.sin(a)*.185,0],[i%2?.045:.08,i%2?.08:.045,.045])}const e=[-1,1].map(s=>A(SPH,W,[s*.05,.02,-.055],[.017,.033,.012]));A(torG(.25,20,PI),W,[0,-.035,-.052],[.03,.024,.02],[0,0,PI]);
  const ar=new THREE.Group();ar.position.y=-.34;g.add(ar);A(cylG(.02,1,4),O,[0,0,0],[.07,.14,.07],[PI,0,0],ar);g.userData={e,ar};return g},
 step(dt){this.dt=dt;const B=this.box;if(!this.on){if(!this.asked&&ui.phase=='menu'&&!M.on&&!intro.on&&$('load').hidden&&$('dlg').hidden&&$('intro').hidden&&this.rdy&&PRO.named!==undefined&&this.fresh())(this.wt=(this.wt||0)+dt)>1.2&&this.offer();else if(this.asked&&(M.on||ui.phase!='menu')&&B.className)B.className='';return}
  const s=this.L[this.i],inM=!s.m;if(inM&&(!M.on||!me)){if(!intro.wi&&this.t>1)this.end(0);else this.t+=dt;return}if(s.m&&(M.on||ui.phase!='menu')){if(!intro.wi)B.className='';this.away=1;return}if(this.away){this.away=0;B.className='on m'}
  /* dialogs of the lobby go first */B.classList.toggle('hid',!$('dlg').hidden);if(!$('dlg').hidden)return;this.t+=dt;
  if(s.f&&!this.won){const v=clamp(s.f()||0,0,1);this.p=Math.max(this.p-dt*.25,v);if(this.bar)this.bar.style.transform=`scaleX(${this.p})`;if(v>=1&&this.t>.6){this.won=1;this.t=0;this.box.classList.add('yes');tone(880,880,.08,.12,'triangle');tone(1320,1320,.16,.12,'triangle',.09)}}
  if(this.won&&this.t>.75)return this.next();
  if(s.h&&!this.won){if(Array.isArray(s.h)){const n=TABS.findIndex(t=>t[0]==s.h[0]),b=$('dock').children[n];b&&!b.classList.contains('tutH')&&b.classList.add('tutH')}else if(isTouch)for(const q of s.h.split(','))$(q.slice(1))?.classList.add('tutH')}
  this.float(dt,s)},
 float(dt,s){if(!this.dot)this.dot=this.mk();const g=this.dot,u=g.userData,par=M.on?scene:stage.sc;if(g.parent!==par)par.add(g);const t=TIME.value;let p;u.ar.visible=false;
  if(M.on){const f=V(-Math.sin(me.yaw),0,-Math.cos(me.yaw)),r=V(-f.z,0,f.x);p=me.p.clone().addScaledVector(f,3).addScaledVector(r,1.35);p.y+=1.75;if(s.aim){if((this.nt=(this.nt||0)-dt)<0||!this.tg?.alive){this.nt=.6;this.near()}const b=this.tg;if(b){p=b.p.clone();p.y+=2.75;u.ar.visible=true;u.ar.position.y=-.34+.05*Math.sin(t*6)}}g.lookAt(camera.position)}
  else{p=V(-1.05,1.75,-.5);g.lookAt(stage.cam.position)}
  g.rotateY(PI);const sc=M.on&&s.aim?clamp(p.distanceTo(camera.position)*.06,1,2.6):1;g.scale.setScalar(sc);p.y+=.06*Math.sin(t*2.2);if(!this.at||this.at.distanceTo(p)>40)this.at=p.clone();this.at.lerp(p,1-Math.exp(-dt*5));g.position.copy(this.at);if(this.won)g.rotateZ(Math.sin(Math.min(1,this.t/.6)*PI)*.5);const bl=t%3.4<.12?.15:1;for(const e of u.e)e.scale.y=.033*bl}};
{tutor.box=el('div',{id:'tut'});document.body.append(tutor.box);const s=step;step=function(dt){s(dt);tutor.step(dt)};
 const e=eliminate;eliminate=function(f,by,...x){e(f,by,...x);if(by===me&&f!==me)tutor.k=1};
 social.ready?.then(()=>setTimeout(()=>tutor.rdy=1,600));
 addEventListener('keydown',ev=>{if(tutor.on&&ev.code=='Enter'&&!tutor.L[tutor.i].m&&M.on&&$('dlg').hidden&&!/^(INPUT|BUTTON)$/.test(ev.target.tagName)&&!ev.repeat){SND.ui();tutor.next()}});
 /* again, from the settings */const st=ui.settings;ui.settings=function(Q,re){if(!M.on)Q.append(el('div',{className:'row'},this.btn('Play the tutorial again',()=>{$('dlg').hidden=true;tutor.play()})));return st.call(this,Q,re)}}
