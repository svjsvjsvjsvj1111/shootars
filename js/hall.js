/* Eclipse Hall: black monoliths on a broken plate over nothing. Light and dark trade places, always announced. */
Object.defineProperty(TIMES,'eclipse',{value:{n:'Eclipse',sun:[-.5,.62,-.42],A:'#5a3f86',B:'#231a3e',C:'#0a0814',D:'#1a1330',G:'#c98aff',sc:'#e4d4ff',si:2.5,hs:'#a99ad8',hg:'#4a4058',hi:1.75,fog:'#2c2144',st:1,cl:'#4a3a70',ex:1.18}});
Object.defineProperty(TIMES,'corona',{value:{n:'Corona',sun:[-.5,.62,-.42],A:'#f2d8c4',B:'#c7b4c6',C:'#77688f',D:'#e4cfc4',G:'#ffcf9a',sc:'#fff0dc',si:3.3,hs:'#ece2f0',hg:'#a89690',hi:1.5,fog:'#dcc6c4',st:0,cl:'#fff2e6',ex:1}});
MAPS.push({id:'hall',n:'Eclipse Hall',r:'Nowhere',t:'Light and dark trade places every 30 seconds.',time:'eclipse'});
SPOT.hall=[-22,-25,-8,-6];DRESS.hall={dust:'#b8aec8',g:['#3a3448','#4a4058'],n:0,p:'#4a4654'};
GSTY.hall={base:[.92,.92,.95],c:[1,.99,1],e:[.5,.44,.62],w:5.2,k:'slab'};
BUILDMAP.hall=()=>{const FL=fxMat({c:'#8d8798',r:.62}),K1=fxMat({c:'#37333f',r:.72}),K2=fxMat({c:'#4b4654',r:.66}),BO=fxMat({c:'#d8d0c4',r:.5}),Vi=fxMat({c:'#000',g:'#9a5cff',s:2.4}),Co=fxMat({c:'#000',g:'#ff4a38',s:2.2}),AU=fxMat({c:'#c9a468',me:1,r:.24});
 cloud.visible=false;bx(0,-1.2,0,HX*2+2,1.2,HZ*2+2,FL,{hit:false});bx(0,-3.4,0,HX*2-4,2.2,HZ*2-4,K1,{hit:false});two(0,0,HZ+.5,HX*2+2,1.05,1,K2);two(HX+.5,0,0,1,1.05,HZ*2,K2);
 const slit=(x,y,z,w,h,d,m)=>{for(const s of[1,-1]){const o=mesh(BOX,m,[x*s,y,z*s],[w,h,d]);o.castShadow=o.receiveShadow=false}},
 /* a monolith with one glowing cut on each long side, and a pale cap so that you can read its height */
 mono=(x,z,w,h,d,m,g,cap=1)=>{two(x,0,z,w,h,d,m);if(cap)two(x,h,z,w+.12,.14,d+.12,BO);const L=w>d;for(const s of[-1,1])slit(x+(L?w*.18:s*(w/2+.01)),h*.52,z+(L?s*(d/2+.01):d*.18),L?.09:.04,h*.72,L?.04:.09,g)};
 mono(-14,-10,2,7,5.4,K1,Vi);mono(-14,9.5,2,5.6,4.6,K2,Co);mono(-22.5,0,5.4,3.2,1.5,K1,Co);mono(-7.5,-20,6.4,4.3,1.6,K1,Co);mono(-27,-15,1.7,6.2,6,K2,Vi);mono(-28,13,6,5,1.7,K1,Vi);mono(-5,17,1.7,3.4,6,K2,Vi);mono(-35.5,-3,1.6,3,5,K2,Co);mono(-20,-24.5,1.7,3.4,5,K1,Vi);mono(-19,20,5,3.2,1.5,K1,Co);
 for(const[x,z,w,d]of[[-9,3.2,3.4,1],[-24,-7.5,1,3.4],[-31,5.5,3.2,1],[-13,-27.5,4,1],[-3,-12,1,3.4],[-9.5,24.5,1,3.6],[-33,-13,3.4,1],[2,24,3.6,1],[-17.5,-2.5,1,3]]){two(x,0,z,w,1.12,d,K2);two(x,1.12,z,w+.1,.1,d+.1,BO)}
 two(-36,0,24,8,2.5,8,K1);steps(-32,24,5,K2);two(-39.5,2.5,21,.9,1.1,2,K2);two(-34,2.5,27.6,3,1.1,.8,K2);slit(-36,1.3,19.98,6,.08,.04,Vi);
 mono(-37,-25,4.4,8.4,4.4,K1,Co);
 /* the centre: two low steps, and over them the ring that holds the dark sun */
 bx(0,0,0,9.5,.5,9.5,K2);bx(0,.5,0,5.4,.5,5.4,K1);for(const s of[-1,1])bx(0,1,s*2.2,2.6,1.1,.7,K2);
 const sunG=new THREE.Group();sunG.userData.dyn=1;sunG.position.set(0,9.2,0);WG.add(sunG);const a=(ge,m,p,s,r)=>{const o=mesh(ge,m,p,s,r,sunG);o.receiveShadow=false;return o};a(SPH,fxMat({c:'#050308',r:1}),[0,0,0],2.5);const halo=a(torG(.03,72),fxMat({c:'#000',g:'#d8b0ff',s:3}),[0,0,0],2.72),r1=a(torG(.028,110),AU,[0,0,0],5.4),r2=a(torG(.009,110),Vi,[0,0,0],4.5),r3=a(torG(.012,110),AU,[0,0,0],6.6);
 /* everything out there stopped falling a long time ago */
 {const n=CFG.q=='low'?46:90,ims=[K1,K2,BO].map((m,k)=>{const im=new THREE.InstancedMesh(shardG(k),m,Math.ceil(n/3));im.frustumCulled=false;im.count=0;WG.add(im);return im}),o=new THREE.Object3D();ringOf(n,56,150,(x,z,i)=>{const q=ims[i%7==0?2:i%2];if(q.count>=q.instanceMatrix.count)return;const s=3+((i*7)%9)*1.3;o.position.set(x,-16+((i*.618)%1)*62,z);o.rotation.set(i,i*2.1,i*.7);o.scale.set(s*.8,s*1.5,s);o.updateMatrix();q.setMatrixAt(q.count++,o.matrix)})}
 for(let i=0;i<9;i++){const g=i/9*TAU+.3,x=Math.cos(g)*78,z=Math.sin(g)*70,h=34+((i*5)%4)*13;mesh(BOX,K1,[x,h/2-20,z],[11,h,11],[0,g,.05*((i%3)-1)]);mesh(BOX,i%2?Co:Vi,[x*.93,h/2-14,z*.93],[.7,h*.5,.7],[0,g,.05*((i%3)-1)])}
 flush();let k0=-1;const mix=(k)=>{if(CFG.time!='map')return;const E=TIMES.eclipse,C=TIMES.corona,c=(a,b)=>C1.set(a).lerp(hC.set(b),k);for(const q of['A','B','C','D','G'])SK[q].value.copy(c(E[q],C[q]));SK.L.value.copy(c(E.cl,C.cl));SK.st.value=1-k;sun.color.copy(c(E.sc,C.sc));sun.intensity=lerp(E.si,C.si,k);hemi.color.copy(c(E.hs,C.hs));hemi.groundColor.copy(c(E.hg,C.hg));hemi.intensity=lerp(E.hi,C.hi,k);scene.fog.color.copy(c(E.fog,C.fog));MAP.ex=lerp(E.ex,C.ex,k)};let said=0;
 mapTick=(t,dt)=>{const T=M.on?M.clock:0,ph=T%60,k=ph<28?0:ph<30?(ph-28)/2:ph<58?1:1-(ph-58)/2,e=k*k*(3-2*k);if(Math.abs(e-k0)>.004){k0=e;mix(e)}const w=ph>25&&ph<28?1:ph>55&&ph<58?2:0;if(w!=said){said=w;if(w&&M.on&&M.wait<=0&&!M.over){hud.banner(w==1?'The light returns':'The eclipse begins','');tone(w==1?330:220,w==1?660:110,1.2,.12,'sine')}}
  sunG.position.y=9.2+Math.sin(t*.4)*.25;r1.rotation.set(Math.sin(t*.21)*.5,t*.18,0);r2.rotation.set(1.2+Math.sin(t*.3)*.3,-t*.26,0);r3.rotation.set(.6,t*.11,Math.sin(t*.17)*.4);halo.lookAt(camera.position);halo.material.userData.own.uG.value.set(k0>.5?'#ffd8a0':'#c99aff');if(R()<dt*8){const c=camera.position;glow.add(c.x+rnd(-18,18),rnd(.3,8),c.z+rnd(-18,18),0,rnd(-.02,.05),0,k0>.5?'#fff0d8':'#b98aff',{t:4,s:rnd(.03,.07),k:'shard',b:1.1})}}};
const hC=new THREE.Color();
SIGNS.push({id:'hall',n:'The black sign',lore:'“You are standing where the other eight point.”',at:'Eclipse Hall'});
