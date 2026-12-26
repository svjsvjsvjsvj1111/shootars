/* Visual effects: particle pools, tracers, muzzle flashes, elimination bursts */
class Pool{constructor(n,add){this.n=n;this.i=0;this.p=new Float32Array(n*3);this.c=new Float32Array(n*4);this.s=new Float32Array(n*3);this.q=Array.from({length:n},()=>({l:0,t:1,v:V(),g:0,d:0,s:1,a:1,gr:0}));
  const g=this.g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(this.p,3));g.setAttribute('col',new THREE.BufferAttribute(this.c,4));g.setAttribute('dat',new THREE.BufferAttribute(this.s,3));
  this.m=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,uniforms:{h:{value:500}},
   vertexShader:'attribute vec4 col;attribute vec3 dat;varying vec4 k;varying vec2 q;uniform float h;void main(){k=col;q=dat.yz;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(dat.x*h*projectionMatrix[1][1]/max(.1,-m.z),220.);if(dat.x<=0.)gl_Position=vec4(2.);}',
   fragmentShader:`varying vec4 k;varying vec2 q;void main(){vec2 u=gl_PointCoord*2.-1.;float c=cos(q.y),s=sin(q.y);u=mat2(c,-s,s,c)*u;float a;
    if(q.x<.5)a=pow(max(0.,1.-length(u)),1.6);else if(q.x<1.5)a=step(max(abs(u.x),abs(u.y)),.62);else if(q.x<2.5){float r=length(u);a=max(0.,1.-r)*(smoothstep(.16,0.,abs(u.x))+smoothstep(.16,0.,abs(u.y))+max(0.,.6-r)*1.5);}
    else if(q.x<3.5)a=step(abs(u.x)*1.9+abs(u.y),.9)*(.6+.4*u.y);else a=smoothstep(.75,.6,length(u*vec2(1.7,1.)+vec2(u.y*u.y*.4,0.)));
    if(a*k.a<.01)discard;gl_FragColor=vec4(k.rgb,a*k.a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`}));this.m.frustumCulled=false}
 add(x,y,z,vx,vy,vz,col,o={}){const i=this.i;this.i=(i+1)%this.n;const q=this.q[i];q.l=q.t=o.t||.8;q.v.set(vx,vy,vz);q.g=o.g||0;q.d=o.d||0;q.s=o.s||.08;q.a=o.a??1;q.gr=o.gr||0;q.pt=o.pt;this.p[i*3]=x;this.p[i*3+1]=y;this.p[i*3+2]=z;C1.set(col);const b=o.b||1;this.c[i*4]=C1.r*b;this.c[i*4+1]=C1.g*b;this.c[i*4+2]=C1.b*b;this.s[i*3+1]=SH[o.k]||0;this.s[i*3+2]=R()*6;q.w=o.k&&o.k!='star'?rnd(-4,4):0}
 step(dt){for(let i=0;i<this.n;i++){const q=this.q[i];if(q.l<=0){this.s[i*3]=0;continue}q.l-=dt;const k=Math.max(0,q.l/q.t);q.v.y-=q.g*dt;if(q.d)q.v.multiplyScalar(Math.exp(-q.d*dt));
   if(q.pt){const x=q.pt.x-this.p[i*3],y=q.pt.y-this.p[i*3+1],z=q.pt.z-this.p[i*3+2];q.v.x+=(x*9-z*7)*dt;q.v.y+=y*9*dt;q.v.z+=(z*9+x*7)*dt}
   this.p[i*3]+=q.v.x*dt;this.p[i*3+1]+=q.v.y*dt;this.p[i*3+2]+=q.v.z*dt;this.s[i*3]=q.s*(q.gr?1+(1-k)*q.gr:Math.min(1,k*2.2));this.s[i*3+2]+=q.w*dt;this.c[i*4+3]=q.a*Math.min(1,k*2)}
  for(const a of['position','col','dat'])this.g.attributes[a].needsUpdate=true}
 clear(){this.q.forEach(q=>q.l=0);this.s.fill(0);this.g.attributes.dat.needsUpdate=true}}
const C1=new THREE.Color(),SH={dot:0,square:1,star:2,shard:3,petal:4};
const glow=new Pool(2600,true),smoke=new Pool(700,false);
const fxScene=s=>{s.add(glow.m,smoke.m);for(const t of tracers)s.add(t.m);s.add(ringM)};
const tracers=Array.from({length:14},()=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,6,1,true).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));m.visible=false;m.frustumCulled=false;return{m,l:0,t:1}});let trI=0;
const ringM=new THREE.Mesh(new THREE.TorusGeometry(1,.06,8,48),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));ringM.visible=false;let ringL=0;
const FX={
 step(dt){GX.step(dt);glow.m.material.uniforms.h.value=smoke.m.material.uniforms.h.value=vh()*ratio*.5;glow.step(dt);smoke.step(dt);
  for(const t of tracers)if(t.l>0){t.l-=dt;const k=Math.max(0,t.l/t.t);t.m.material.opacity=k;t.m.scale.x=t.m.scale.y=t.w*(.3+k);if(t.l<=0)t.m.visible=false}
  if(ringL>0){ringL-=dt;const k=1-ringL/.45;ringM.scale.setScalar(.2+k*1.8);ringM.material.opacity=1-k;if(ringL<=0)ringM.visible=false}},
 line(a,b,c,w=.02,t=.35){const q=tracers[trI];trI=(trI+1)%tracers.length;q.m.position.lerpVectors(a,b,.5);q.m.lookAt(b);q.m.scale.set(w,w,a.distanceTo(b));q.m.material.color.set(c).multiplyScalar(1.6);q.l=q.t=t;q.w=w;q.m.visible=true},
 /* dust, sparks and grit thrown up along a slide */
 slide(f,dt){const ice=iceAt(f.p.x,f.p.z),c=ice?'#e8f8ff':MAP.dust||'#cbbfa6',bx=-f.v.x*.18,bz=-f.v.z*.18;for(let i=(dt*46+R())|0;i--;)smoke.add(f.p.x+rnd(-.28,.28),f.p.y+.05,f.p.z+rnd(-.28,.28),bx+rnd(-.7,.7),rnd(.3,1.5),bz+rnd(-.7,.7),c,{t:rnd(.4,.9),s:rnd(.1,.24),a:.32,gr:2,g:.8});if(R()<dt*30)glow.add(f.p.x+rnd(-.2,.2),f.p.y+.05,f.p.z+rnd(-.2,.2),bx*2+rnd(-1,1),rnd(.8,2.2),bz*2+rnd(-1,1),ice?'#bff3ff':'#ffc46a',{t:.3,s:.03,g:6,b:2})},
 /* bullet trail for one flight segment */
 trail(sk,a,b){if(sk.gift)return GIFTFX[sk.id].trail(a,b);this.line(a,b,sk.g,sk.tr=='line'?.012:.02,sk.tr=='line'?.22:.5);if(sk.tr=='line')return;const n=Math.min(26,a.distanceTo(b)*3|0),d=b.clone().sub(a);for(let i=0;i<n;i++){const k=(i+R())/n,x=a.x+d.x*k,y=a.y+d.y*k,z=a.z+d.z*k,an=k*22;
   if(sk.tr=='void')glow.add(x+Math.cos(an)*.1,y+Math.sin(an)*.1,z,-Math.sin(an)*.3,Math.cos(an)*.3,0,sk.g,{t:.7,s:.07,b:1.5});
   else if(sk.tr=='pixel'||sk.tr=='glitch')glow.add(x+rnd(-.05,.05),y+rnd(-.05,.05),z+rnd(-.05,.05),rnd(-.3,.3),rnd(-.3,.3),rnd(-.3,.3),sk.tr=='glitch'&&R()<.5?'#00f0ff':sk.g,{t:rnd(.3,.8),s:.05,k:'square',b:1.4});
   else if(sk.tr=='ember')glow.add(x,y,z,rnd(-.3,.3),rnd(.1,.9),rnd(-.3,.3),R()<.4?'#ffd060':sk.g,{t:rnd(.4,1),s:.06,b:2});
   else if(sk.tr=='volt'){const j=.12*Math.sin(i*2.1);glow.add(x+j,y+rnd(-.1,.1),z+j,0,0,0,i%3?sk.g:'#ffffff',{t:rnd(.15,.45),s:.06,b:2.4})}
   else if(sk.tr=='soul')glow.add(x+Math.cos(an*.5)*.06,y+Math.sin(an*.5)*.06,z,rnd(-.1,.1),rnd(.2,.8),rnd(-.1,.1),sk.g,{t:rnd(.5,1.1),s:.09,b:1.2,a:.7})
   else if(sk.tr=='bubble')glow.add(x+rnd(-.08,.08),y,z+rnd(-.08,.08),0,rnd(.3,1),0,sk.g,{t:rnd(.5,1.2),s:rnd(.03,.1),b:1});
   else if(sk.tr=='leaf')smoke.add(x,y,z,rnd(-.4,.4),rnd(-.2,.4),rnd(-.4,.4),i%3?sk.g:'#d98a3a',{t:1.2,s:.06,g:.6,k:'petal'});
   else if(sk.tr=='petal')smoke.add(x,y,z,rnd(-.4,.4),rnd(-.2,.4),rnd(-.4,.4),sk.g,{t:1.2,s:.06,g:.6,k:'petal'});
   else glow.add(x,y,z,rnd(-.2,.2),rnd(-.3,.1),rnd(-.2,.2),sk.g,{t:rnd(.4,1),s:.09,k:sk.tr=='star'?'star':'shard',b:1.3})}},
 muzzle(sk,p,d){const k={square:'square',star:'star'}[sk.fl]||'dot',n=sk.fl=='flame'?34:18;for(let i=0;i<n;i++){const s=rnd(1,sk.fl=='flame'?7:5);glow.add(p.x,p.y,p.z,d.x*s+rnd(-1,1),d.y*s+rnd(-1,1),d.z*s+rnd(-1,1),R()<.3?'#fff4d8':sk.g,{t:rnd(.08,.3),s:rnd(.05,.12),d:5,k,b:2})}glow.add(p.x,p.y,p.z,0,0,0,sk.g,{t:.09,s:.5,b:2});for(let i=0;i<5;i++)smoke.add(p.x,p.y,p.z,d.x*rnd(.3,1.6)+rnd(-.2,.2),rnd(.1,.5),d.z*rnd(.3,1.6)+rnd(-.2,.2),'#9aa3a4',{t:.9,s:.1,a:.22,gr:2});
  if(sk.fl=='ring'){ringM.position.copy(p);ringM.lookAt(p.clone().add(d));ringM.material.color.set(sk.g);ringL=.45;ringM.visible=true}},
 impact(p,c,n=10){for(let i=0;i<n;i++)glow.add(p.x,p.y,p.z,rnd(-2,2),rnd(0,3),rnd(-2,2),c,{t:rnd(.2,.5),s:.05,g:8,b:1.6});for(let i=0;i<6;i++)smoke.add(p.x,p.y,p.z,rnd(-.6,.6),rnd(.2,1),rnd(-.6,.6),'#b9aea0',{t:.8,s:.16,a:.35,gr:1.6})},
 /* particles that go with the dissolve in the avatar's material */
 elim(sk,c,head){if(sk.mst&&RKX[sk.id]){RKX[sk.id](V(c.x,c.y,c.z),head);return}if(sk.gift){GIFTFX[sk.id].kill(c);if(head)setTimeout(()=>this.extra('ring',V(c.x,c.y+1.55,c.z),sk.kill.c),200);return}const k=sk.kill,m=k.mode;if(k.x)this.extra(k.x,c,k.c);if(!k.lite&&head){const h=V(c.x,c.y+1.65,c.z);this.extra('ring',V(c.x,c.y+1.55,c.z),k.c);if(k.x&&k.x!='ring')setTimeout(()=>this.extra(k.x,c,k.c),160);for(let i=0;i<70;i++){const a=i/70*TAU;glow.add(h.x,h.y,h.z,Math.cos(a)*rnd(3,6),rnd(-.6,2.4),Math.sin(a)*rnd(3,6),i%3?k.c:'#ffffff',{t:rnd(.4,.9),s:rnd(.06,.15),k:k.p,d:3,b:2.4})}glow.add(h.x,h.y,h.z,0,0,0,k.c,{t:.4,s:3.6,b:1.6})}for(let i=0;i<(k.lite?34:head?190:130);i++){const y=R()*1.8,a=R()*TAU,r=rnd(.05,.3),x=c.x+Math.cos(a)*r,z=c.z+Math.sin(a)*r,Y=c.y+y,o={t:rnd(.6,1.7),s:rnd(.05,.12),k:k.p,b:1.7},pl=k.p=='petal'?smoke:glow;
   if(m==1)glow.add(c.x+Math.cos(a)*rnd(.8,1.7),Y,c.z+Math.sin(a)*rnd(.8,1.7),0,0,0,i%5?k.c:'#ffffff',{...o,t:rnd(.5,1.2),pt:V(c.x,c.y+1.1,c.z)});
   else if(m==2)glow.add(x,Y,z,Math.cos(a)*rnd(.5,3),rnd(0,3),Math.sin(a)*rnd(.5,3),k.c,{...o,g:7,s:rnd(.06,.16)});
   else if(m==3)glow.add(x,Y,z,rnd(-.3,.3),rnd(.4,2.6),rnd(-.3,.3),k.c,{...o,s:rnd(.04,.1)});
   else if(m==5)glow.add(x+rnd(-.5,.5),Y,z,rnd(-3,3),0,rnd(-1,1),i%2?k.c:'#00f0ff',{...o,d:4,t:rnd(.2,1)});
   else if(m==6)glow.add(x,Y,z,rnd(-.6,.6),rnd(.8,3.2),rnd(-.6,.6),i%3?k.c:'#ffd060',{...o,b:2.4});
   else pl.add(x,Y,z,Math.cos(a)*.6,rnd(.4,2.2),Math.sin(a)*.6,i%4?k.c:'#ffffff',{...o,d:.6,g:k.p=='petal'?.4:-.3,s:rnd(.06,.15)})}
  if(m==1||m==6)for(let i=0;i<24;i++)smoke.add(c.x+rnd(-.3,.3),c.y+R()*1.6,c.z+rnd(-.3,.3),rnd(-.3,.3),rnd(.3,1),rnd(-.3,.3),m==1?'#0a0510':'#241a18',{t:1.5,s:.4,a:.5,gr:1.5});
  glow.add(c.x,c.y+1.1,c.z,0,0,0,k.c,{t:.35,s:2.6,b:1.2})}};
/* Epic and better snipers and blades: particles on draw (in) and holster (out) */
FX.equip=(sk,p,out)=>{if(RANK.indexOf(sk.rar)<2)return;const k=sk.kill,pl=k.p=='petal'?smoke:glow,n=sk.rar=='Epic'?26:sk.rar=='Legendary'?44:70;for(let i=0;i<n;i++){const a=R()*TAU,b=rnd(-1,1),r=out?.05:rnd(.2,.42),x=Math.cos(a)*r,y=b*r*.7,z=Math.sin(a)*r,q=out?3:-1.6;pl.add(p.x+x,p.y+y,p.z+z,x*q*(out?6:1),y*q*(out?6:1)+.3,z*q*(out?6:1),i%5?sk.g:'#ffffff',{t:rnd(.25,.7),s:rnd(.012,.035),k:k.p,b:2,d:out?3:0})}};
FX.extra=(x,c,col)=>{const p=c.clone();if(x=='ring'||x=='hole'){ringM.position.set(p.x,p.y+(x=='hole'?1.1:.1),p.z);ringM.rotation.set(Math.PI/2,0,0);ringM.material.color.set(col).multiplyScalar(2);ringL=.45;ringM.visible=true}
 if(x=='hole')for(let i=0;i<90;i++){const a=R()*TAU,r=rnd(1.5,3.2);glow.add(p.x+Math.cos(a)*r,p.y+1.1+rnd(-.2,.2),p.z+Math.sin(a)*r,-Math.sin(a)*3,0,Math.cos(a)*3,i%4?col:'#ffb0ff',{t:1,s:.07,pt:V(p.x,p.y+1.1,p.z),b:2})}
 if(x=='bolt')for(let n=0;n<3;n++){let q=V(p.x+rnd(-3,3),p.y+17,p.z+rnd(-3,3));for(let i=1;i<=4;i++){const e=i==4?V(p.x,p.y+.1,p.z):V(p.x+rnd(-1.4,1.4)*(4-i)*.6,p.y+17-i*4.2,p.z+rnd(-1.4,1.4)*(4-i)*.6);FX.line(q,e,n?col:'#ffffff',.06,.4);q=e}}
 if(x=='pillar'){FX.line(p,V(p.x,p.y+40,p.z),col,.5,1);FX.line(p,V(p.x,p.y+40,p.z),'#ffffff',.14,.8)}
 if(x=='helix')for(let i=0;i<150;i++){const k=i/150,a=k*18,r=.75-.35*k;glow.add(p.x+Math.cos(a)*r,p.y+k*3.6,p.z+Math.sin(a)*r,Math.cos(a)*.2,.7,Math.sin(a)*.2,i%6?col:'#ffe7a8',{t:.5+k*1.1,s:.12,b:1.8})}
 if(x=='soul')for(let n=0;n<4;n++){const a=n/4*TAU;for(let i=0;i<22;i++)glow.add(p.x+Math.cos(a+i*.12)*(.3+i*.03),p.y+.6+i*.07,p.z+Math.sin(a+i*.12)*(.3+i*.03),0,1.5,0,col,{t:.4+i*.04,s:.16-i*.004,b:1.3,a:.8})}
 if(x=='bubble')for(let i=0;i<70;i++)glow.add(p.x+rnd(-.6,.6),p.y+R()*1.4,p.z+rnd(-.6,.6),rnd(-.2,.2),rnd(.5,1.9),rnd(-.2,.2),col,{t:rnd(.8,1.8),s:rnd(.06,.22),a:.6,b:.9});
 if(x=='sprout')for(let i=0;i<80;i++){const a=i*2.4,r=i/80*1.3;smoke.add(p.x+Math.cos(a)*r,p.y+.03,p.z+Math.sin(a)*r,0,rnd(.6,2.4)*(1-i/110),0,i%4?col:'#ffd23f',{t:rnd(.9,1.7),s:.13,d:2.2,k:'petal'})}};
/* Auras: called per avatar per frame. e = reaction strength after an elimination */
function emitAura(kind,col,p,dt,spd,e){const q=1+e*4,n=x=>{x*=dt*q*(CFG.q=='low'?.5:1);return(x|0)+(R()<x%1?1:0)},ring=(r)=>{const a=R()*TAU;return[p.x+Math.cos(a)*r,p.z+Math.sin(a)*r,a]};
 if(kind=='fire')for(let i=n(60);i--;){const[x,z]=ring(rnd(.12,.34)),y=R()*1.5;glow.add(x,p.y+y,z,rnd(-.15,.15),rnd(.7,1.7),rnd(-.15,.15),R()<.35?'#ffc040':col,{t:rnd(.3,.7),s:rnd(.08,.2),a:.6})}
 else if(kind=='frost'){for(let i=n(22);i--;){const[x,z]=ring(rnd(.2,.6));glow.add(x,p.y+R()*1.9,z,rnd(-.1,.1),-.25,rnd(-.1,.1),col,{t:1.3,s:.05,k:'star'})}for(let i=n(8);i--;){const[x,z]=ring(.4);smoke.add(x,p.y+.08,z,rnd(-.2,.2),.03,rnd(-.2,.2),'#dff6ff',{t:1.6,s:.4,a:.16,gr:1})}}
 else if(kind=='smoke')for(let i=n(20);i--;){const[x,z]=ring(rnd(.1,.35));smoke.add(x,p.y+R()*1.2,z,rnd(-.12,.12),rnd(.2,.6),rnd(-.12,.12),col,{t:1.7,s:.26,a:.3,gr:1.6})}
 else if(kind=='volt'){for(let i=n(7);i--;){let[x,z]=ring(.34),y=p.y+rnd(.1,1.7);for(let j=0;j<7;j++){const X=x+rnd(-.14,.14),Y=y+rnd(-.16,.16),Z=z+rnd(-.14,.14);for(let k=0;k<4;k++)glow.add(x+(X-x)*k/4,y+(Y-y)*k/4,z+(Z-z)*k/4,0,0,0,k%2?'#fff':col,{t:.13,s:.035,b:2.5});x=X;y=Y;z=Z}}}
 else if(kind=='void'){const c=V(p.x,p.y+1,p.z);for(let i=n(34);i--;){const[x,z]=ring(rnd(.7,1.1));glow.add(x,p.y+rnd(.1,1.9),z,0,0,0,col,{t:.75,s:.06,pt:c,b:1.5})}}
 else if(kind=='star')for(let i=n(20);i--;){const[x,z]=ring(rnd(.25,.75));glow.add(x,p.y+R()*2,z,0,.12,0,col,{t:1.2,s:rnd(.06,.16),k:'star',b:1.4})}
 else if(kind=='petal')for(let i=n(12);i--;){const[x,z]=ring(rnd(.2,.8));smoke.add(x,p.y+2.1,z,rnd(-.3,.3),-.5,rnd(-.3,.3),col,{t:2.3,s:.08,k:'petal'})}}
