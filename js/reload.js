/* Reload animations. The hand made ones for the best snipers. Everything else is in reload2.js.
   r runs from 0 to 1. Each style says how the gun moves (p place, q turn), what the magazine does (m place, w turn, s size),
   if the gun leaves your hands (free) and if the magazine flies by itself (tele). */
const rS=(r,a,b)=>{const k=clamp((r-a)/(b-a),0,1);return k*k*(3-2*k)},rH=(r,a,b)=>r>a&&r<b?Math.sin((r-a)/(b-a)*PI):0,rT=(r,a,b,c,d)=>rS(r,a,b)-rS(r,c,d),rJ=n=>{const x=Math.sin(n*127.1)*43758.5453;return(x-Math.floor(x))*2-1};
const RL={
 /* the sun is swallowed, goes dark, and comes back as a ring */
 eclipse(r){const o=rT(r,.06,.28,.52,.7);return{p:[0,-.02*o,-.05*o],q:[.22*o,0,.85*o+TAU*rS(r,.72,.98)],m:[0,-.17*o,0],w:[0,r*9*o,0],s:1-rS(r,.2,.38)+rS(r,.44,.6),tele:1}},
 /* burns to ash, tumbles through the fire, is born again */
 phoenix(r){const o=rH(r,.1,.66);return{p:[0,.09*o,-.3*o],q:[-TAU*rS(r,.14,.6),0,.15*o],m:[0,-.3*(r>.5?1-rS(r,.58,.78):0),0],w:[0,0,0],s:r<.5?1-rS(r,.05,.16):rS(r,.52,.66),free:r>.12&&r<.62,tele:1}},
 /* the gun turns once while the magazine circles it */
 prism(r){const o=rH(r,.05,.82),a=TAU*1.5*rS(r,.08,.8);return{p:[0,-.01,-.26*o],q:[.08*o,TAU*rS(r,.18,.76),.2*o],m:[Math.sin(a)*.2*o,-.12*o,Math.cos(a)*.14*o],w:[0,a,0],s:1+.35*o,free:r>.12&&r<.8,tele:1}},
 /* swims away in a wave and swims back */
 leviathan(r){const o=rH(r,.06,.72);return{p:[-.03*o,-.03*o,0],q:[.3*o,-.35*o,.42*Math.sin(r*TAU)*rH(r,0,1)],m:[Math.sin(r*24)*.09*o,-.34*o,.1*o],w:[.6*o,0,Math.sin(r*24)*.6*o],s:1,tele:1}},
 /* folded flat, turned over twice, unfolded */
 origami(r){return{p:[0,.03*rH(r,.08,.8),-.05*rH(r,.08,.8)],q:[.12*rH(r,0,1),0,PI*rS(r,.1,.3)+PI*rS(r,.56,.78)],m:[0,-.13*rH(r,.08,.7),0],w:[0,PI*2*rS(r,.12,.66),0],s:Math.max(.02,1-rS(r,.12,.3)+rS(r,.42,.6)),tele:1}},
 /* broken time: it jumps from place to place */
 fracture(r){const k=Math.floor(r*12),o=r>.06&&r<.76?1:0;return{p:[rJ(k)*.05*o,rJ(k+9)*.045*o,rJ(k+5)*.07*o],q:[rJ(k+2)*.22*o,rJ(k+7)*.28*o,rJ(k+3)*.5*o],m:[rJ(k+11)*.2*o,-.16*o+rJ(k+4)*.08*o,rJ(k+6)*.12*o],w:[rJ(k)*2*o,rJ(k+1)*2*o,0],s:o&&k%3==1?.05:1,tele:1}},
 /* two fast turns, the magazine rises by itself */
 nightshade(r){const o=rH(r,.08,.66),u=rH(r,.05,.8);return{p:[0,.03*o,-.34*o],q:[-TAU*2*rS(r,.1,.64),0,.12*u],m:[Math.sin(r*15)*.15*u,-.26*u,0],w:[0,r*14*u,.4*u],s:1,free:r>.1&&r<.66,tele:1}},
 /* held up to the sky until lightning hits it */
 storm(r){const o=rT(r,.06,.24,.6,.76),z=r>.5&&r<.72?Math.sin(r*260)*.018:0;return{p:[z,.09*o+z,-.03*o],q:[.62*o,0,.12*o+z*3],m:[0,r<.42?-.55*rS(r,.08,.26):-.4*(1-rS(r,.46,.58)),0],w:[.8*rH(r,.08,.6),0,0],s:1}},
 /* two orbits */
 celest(r){const o=rT(r,.05,.2,.62,.78),a=TAU*2*rS(r,.05,.78);return{p:[0,-.02*o,-.06*o],q:[.16*o,.18*Math.sin(a*.5)*o,.35*o],m:[Math.sin(a)*.21*o,-.11*o+Math.sin(a*2)*.03*o,(Math.cos(a)-1)*.16*o],w:[a,a*.5,0],s:1,tele:1}},
 /* pulled into a point in front of you, and back out of it */
 void(r){const o=rH(r,.05,.74);return{p:[0,-.03*o,-.09*o],q:[.12*o,0,.65*o],m:[Math.sin(r*30)*.13*o,-.1*o+Math.cos(r*30)*.09*o,-.5*o],w:[r*20*o,0,r*16*o],s:1-.96*rH(r,.14,.66),tele:1}},
 /* tapped loose, then slammed in */
 ice(r){const o=rH(r,.08,.64),z=r>.06&&r<.2?Math.sin(r*150)*.012:0;return{p:[z,-.03*o-.09*rH(r,.62,.8),0],q:[.34*o-.2*rH(r,.62,.8),0,.55*o],m:[0,-.24*o,.03*o],w:[.5*o,0,z*8],s:1}},
 /* missing frames */
 glitch(r){const k=Math.floor(r*9),o=r>.05&&r<.78?1:0;return{p:[(k%2?.05:-.05)*o,(k%3-1)*.03*o,-.04*o],q:[0,(k%4)*PI/12*o,[0,PI/2,PI,PI/2,0,-PI/2,0,0,0][k]*o],m:[(k%2?.14:-.1)*o,-.14*o,(k%3-1)*.09*o],w:[k*o,0,0],s:o&&k%2?.6:1,tele:1}},
 /* shakes with heat, molten magazine punched in */
 infern(r){const o=rH(r,.07,.66),z=Math.sin(r*190)*.007*rT(r,.05,.15,.6,.75);return{p:[z,-.02*o+.05*rH(r,.64,.8),z],q:[.42*o-.22*rH(r,.64,.8),0,-.6*o],m:[0,-.33*o,.05*o],w:[.9*o,0,0],s:1}},
 /* the gun snakes, the magazine bites */
 dragon(r){const o=rH(r,.02,.94);return{p:[.05*Math.sin(r*TAU*1.5)*o,.02*Math.sin(r*TAU*2)*o,-.05*o],q:[.2*Math.sin(r*TAU*2)*o,.36*Math.sin(r*TAU*1.5)*o,.45*Math.sin(r*TAU)*o],m:[.08*Math.sin(r*20)*rH(r,.06,.7),-.22*rT(r,.06,.2,.6,.68),-.3*rT(r,.1,.3,.6,.68)],w:[1.2*rH(r,.06,.68),0,0],s:1,tele:1}},
 /* rolled on its side and loaded like a breaker */
 rail(r){const o=rT(r,.05,.18,.78,.92),e=rT(r,.14,.32,.48,.6);return{p:[.02*o,-.01*o,0],q:[.05*o,0,PI/2*o+Math.sin(r*220)*.012*rT(r,.56,.6,.72,.78)],m:[0,-.27*e,0],w:[0,0,0],s:1}},
 /* cast out like a line and reeled back in */
 reel(r){const e=rS(r,.1,.32)*(1-rS(r,.46,.68));return{p:[0,.03*rH(r,.05,.4),.05*rH(r,.05,.3)],q:[.75*rH(r,.02,.34)-.32*rH(r,.3,.66),0,.16*rH(r,0,1)],m:[Math.sin(r*22)*.05*e,-.1*e-.12*rH(r,.1,.66),-.95*e],w:[r*16*e,0,0],s:1,tele:1}},
 /* turned upside down, waits for the sand, turned back */
 sand(r){const o=rT(r,.06,.26,.7,.92);return{p:[0,.03*o,-.06*o],q:[.06*o,0,PI*o],m:[0,-.23*rT(r,.2,.36,.5,.64),0],w:[0,0,0],s:1,free:r>.08&&r<.9,tele:1}},
 /* let go, and it comes down from above */
 seraph(r){const o=rT(r,.06,.24,.72,.9),a=rT(r,.06,.22,.24,.3),b=rT(r,.3,.36,.5,.72);return{p:[0,.07*o,-.13*o],q:[-.2*o,0,.1*Math.sin(r*TAU)*o],m:[-.17*b,-.3*a+.3*b,0],w:[0,r*8*b,0],s:1-rS(r,.18,.26)+rS(r,.3,.38),free:r>.1&&r<.86,tele:1}},
 /* swings like a lantern on a string */
 lantern(r){const o=rH(r,.02,.9);return{p:[.04*Math.sin(r*TAU*2)*o,-.02*o,0],q:[.2*o,0,.5*Math.sin(r*TAU*2)*o],m:[.06*Math.sin(r*TAU*2)*rH(r,.06,.7),-.3*rH(r,.06,.7),0],w:[0,r*7*rH(r,.06,.7),.4*Math.sin(r*TAU*2)*rH(r,.06,.7)],s:1,tele:1}},
 /* four machine steps, each one locked */
 mecha(r){const n=[.08,.28,.5,.7].reduce((a,t)=>a+rS(r,t,t+.055),0),o=rT(r,.08,.13,.72,.78);return{p:[0,-.02*o,-.05*o],q:[.1*o,0,PI/2*n],m:[0,-.09*rS(r,.28,.33)*(1-rS(r,.62,.68))-.11*rT(r,.34,.39,.5,.55),0],w:[0,PI/2*rT(r,.34,.39,.5,.55),0],s:1}}};
/* the voice of each one: wave, base note, and a little run of notes in the middle */
const RLS={eclipse:['sine',196,[1,.75,.5,1.5]],phoenix:['sawtooth',220,[1,1.25,1.5,2]],prism:['triangle',660,[1,1.25,1.5,1.875,2]],leviathan:['sine',110,[1,1.33,1.12,1.5]],origami:['triangle',520,[1,1.12,1.33,1.5]],fracture:['square',300,[1,2.1,.6,1.7,.9]],nightshade:['sine',277,[1,1.2,1.5,1.8]],storm:['sawtooth',90,[1,2,4,1]],celest:['triangle',392,[1,1.5,2,2.5,3]],void:['sine',130,[2,1.5,1,.5]],ice:['triangle',880,[1,1.33,1.6]],glitch:['square',440,[1,1,2,.5,1.5]],infern:['sawtooth',120,[1,.8,1.2]],dragon:['sawtooth',165,[1,1.2,1.5,1.2]],rail:['square',150,[1,1.5,2.2,3.3]],reel:['triangle',700,[1,1,1,1,1.3]],sand:['triangle',330,[1,.9,.8,.7]],seraph:['sine',523,[1,1.25,1.5,2]],lantern:['triangle',440,[1,1.2,1.5,1.2]],mecha:['square',200,[1,1,1.33,1.33]]};
const rlOf=(sk,p)=>sk&&RLP[(p?'p:':'')+sk.id]?(p?'p:':'')+sk.id:'';
SND.reload=(st,D,v=1)=>{const[w,f,l]=rlVoice(st);tone(f*1.6,f*.9,.08,.09*v,w,D*.07,'gun');hiss(.06,.16*v,3200,900,D*.07);l.forEach((m,i)=>tone(f*m,f*m*(/void/.test(st)?.7:1.02),.16,.07*v,w=='sawtooth'?'triangle':w,D*(.2+i*.4/l.length),'gun'));hiss(D*.35,.06*v,1800,500,D*.2);tone(150,70,.08,.2*v,'triangle',D*.66,'gun');hiss(.05,.3*v,4200,1200,D*.66);tone(f*2,f*3,.18,.08*v,w=='square'?'square':'sine',D*.86,'gun');tone(1400,700,.03,.08*v,'square',D*.86,'gun')};
/* teach a finished gun its own magazine moves */
function rlRig(g,sk){const u=g.userData,st=rlOf(sk,u.pistol);if(!st||!u.mag)return g;const base=u.pose,M=u.mag,at=u.mag0=M.position.clone(),far=u.pistol?.75:1,z0=u.pistol?.13:.2;u.rl=st;u.hi=sk.gift||RANK.indexOf(sk.rar)>=3;
 u.pose=(c,r)=>{const on=r>0&&r<1;base(c,on&&r>.8?.72+(r-.8)*1.4:0);if(!on){if(u.rlOn){u.rlOn=0;M.position.copy(at);M.rotation.set(0,0,0);M.scale.setScalar(1);if(u.load)u.load.visible=false;base(c,0)}return}
  u.rlOn=1;const q=rlFrame(st,r),o=q.o;M.position.set(at.x+q.m[0]*far,at.y+q.m[1]*far,at.z+q.m[2]*far);M.rotation.set(...q.w);M.scale.setScalar(Math.max(.001,q.s));
  /* its own thing to load, made the first time it is needed */if(!u.load&&r>.2){u.load=buildLoad(sk.id);g.add(u.load)}if(u.load){const L=u.load;L.visible=q.os>.01;L.position.set(at.x+o[0]*far,at.y+o[1]*far,at.z+o[2]*far);L.rotation.set(o[3],o[4],o[5]);L.scale.setScalar(Math.max(.001,q.os*z0))}};return g}
/* move the whole gun, turning around its middle. Returns the style's frame, or null */
const rlQ=new THREE.Quaternion(),rlE=new THREE.Euler();
function rlMove(g,r,amp=1.01){const u=g.userData;if(!u.rl||!(r>0&&r<1))return null;const q=rlFrame(u.rl,r),s=g.scale.x,c=V(0,0,u.pistol?-.06:-.36);rlQ.setFromEuler(rlE.set(...q.q));const d=c.clone().sub(c.clone().applyQuaternion(rlQ)).multiplyScalar(s).applyQuaternion(g.quaternion);g.position.add(d).add(V(...q.p).multiplyScalar(amp*(u.pistol?.8:1)));if(amp==1){/* in your own hands: a little higher and further away, so you see what goes in */const o=rT(r,.02,.16,.72,.9);g.position.y+=.075*o;g.position.z-=.13*o;g.position.x-=.05*o}g.quaternion.multiply(rlQ);return q}
/* light around the magazine while it moves, and a flash when it locks */
function rlSpark(g,r,dt,k=1){const u=g.userData;if(!u.rl||!(r>0&&r<1)){u.rlL=0;return}const sk=u.sk,hi=u.hi?1:.3,kn=sk.fl=='square'?'square':sk.fl=='star'?'star':'dot',at=(u.load&&u.load.visible?u.load:u.mag).getWorldPosition(V());if(r>.05&&r<.74)for(let i=(dt*46*hi+R()*hi)|0;i--;)glow.add(at.x+rnd(-.03,.03)*k,at.y+rnd(-.05,.02)*k,at.z+rnd(-.03,.03)*k,rnd(-.25,.25)*k,rnd(-.1,.45)*k,rnd(-.25,.25)*k,R()<.25?'#fff':sk.g,{t:rnd(.18,.42),s:rnd(.006,.017)*k,k:kn,b:2});if(r>.68&&!u.rlL){u.rlL=1;u.k=1.4;for(let i=0;i<(u.hi?22:9);i++){const a=R()*TAU;glow.add(at.x,at.y,at.z,Math.cos(a)*rnd(.3,1.1)*k,rnd(-.2,.9)*k,Math.sin(a)*rnd(.3,1.1)*k,i%4?sk.g:'#fff',{t:rnd(.2,.5),s:rnd(.008,.02)*k,k:kn,b:2.4,d:2})}}if(r<.6)u.rlL=0}
{const a=buildRifle,b=buildPistol;buildRifle=function(sk,...x){return rlRig(a(sk,...x),sk)};buildPistol=function(it,...x){const g=b(it,...x);g.userData.pistol=1;return rlRig(g,g.userData.sk)}}
