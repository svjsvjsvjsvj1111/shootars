/* Speed. A dressed player is up to 190 thousand triangles, and used to be drawn in full twice a frame, once for the
   picture and once for the shadow, even as a dot on the other side of the map. Now every big shape carries three simpler
   versions of itself inside the same index list. Which part of the list is drawn is picked for each draw: by distance for
   the picture, always a simple one for the shadow. It costs no extra draw calls and no extra vertices. */
const LOD=(()=>{const CELL=[.006,.015,.034],todo_=[],V3=[0,0,0];
 function make(g,sx,sy,sz){const p=g.attributes.position,nr=g.attributes.normal,va=g.attributes.va,ix=g.index?g.index.array:null,n=p.count,full=ix?ix.length:n,P=p.array,N=nr.array,A=va?.array,parts=[],T=[];let at=full;
  for(const c0 of CELL){const cx=c0/sx,cy=c0/sy,cz=c0/sz,H=new Map(),rp=new Uint32Array(n);
   for(let i=0;i<n;i++){const j=i*3,a=A?((A[i*4]*7|0)+(A[i*4+1]*7|0)*8+(A[i*4+2]*7|0)*64):0,o=(N[j]>0?1:0)+(N[j+1]>0?2:0)+(N[j+2]>0?4:0),k=(Math.floor(P[j]/cx)&1023)+(Math.floor(P[j+1]/cy)&1023)*1024+(Math.floor(P[j+2]/cz)&1023)*1048576+(o+a*8)*1073741824,h=H.get(k);if(h===undefined){H.set(k,i);rp[i]=i}else rp[i]=h}
   const out=[];for(let i=0;i<full;i+=3){const a=rp[ix?ix[i]:i],b=rp[ix?ix[i+1]:i+1],c=rp[ix?ix[i+2]:i+2];if(a!==b&&b!==c&&a!==c)out.push(a,b,c)}T.push([at,out.length]);at+=out.length;parts.push(out)}
  const I=n>65535?new Uint32Array(at):new Uint16Array(at);if(ix)I.set(ix);else for(let i=0;i<n;i++)I[i]=i;for(let i=0;i<3;i++)I.set(parts[i],T[i][0]);g.setIndex(new THREE.BufferAttribute(I,1));g.setDrawRange(0,full);g.userData.lod={full,T}}
 const all=(r,g,s,c,ge)=>{const L=ge.userData.lod;ge.setDrawRange(0,L?L.full:Infinity)};
 function before(){const G=this.geometry,L=G.userData.lod;if(!L)return;const l=this.userData.lv|0;if(l)G.setDrawRange(...L.T[Math.min(2,l-1)]);else G.setDrawRange(0,L.full)}
 function shade(){const G=this.geometry,L=G.userData.lod;if(L)G.setDrawRange(...L.T[2])}
 function after(){const L=this.geometry.userData.lod;if(L)this.geometry.setDrawRange(0,L.full)}
 const e3=new THREE.Vector3(),w3=new THREE.Vector3();
 return{q:todo_,
  /* list the shapes of one player once, and again after a change of clothes */
  scan(av){const l=[];av.root.updateMatrixWorld(true);av.root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;const g=o.geometry,p=g.attributes.position;if(!p)return;if(!g.boundingSphere)g.computeBoundingSphere();const s=o.getWorldScale(e3),r=g.boundingSphere.radius*Math.max(Math.abs(s.x),Math.abs(s.y),Math.abs(s.z)),t=(g.index?g.index.count:p.count)/3;l.push([o,r]);if(r<.075)o.castShadow=false;
    if(t>500&&g.attributes.normal&&!p.isInterleavedBufferAttribute&&!g.morphAttributes.position&&(g.userData.lod||!g.userData.lodN)){if(!g.userData.lod){g.userData.lodN=1;todo_.push([g,Math.abs(s.x)||1,Math.abs(s.y)||1,Math.abs(s.z)||1])}}
    if(t>500||g.userData.lod){o.onBeforeRender=before;o.onAfterRender=after;o.onBeforeShadow=shade;o.onAfterShadow=after}});av.lodL=l;av.lodK=[av.gun,av.kn,av.pi,av.body,av.body.children.length].map(x=>x?.uuid||x).join();return l},
  work(ms){const a=performance.now();while(todo_.length&&performance.now()-a<ms){const q=todo_.shift();if(!q[0].userData.lod)try{make(...q)}catch(e){console.error(e)}}},
  /* how much detail this player needs now, seen from this camera */
  tune(f,n){const av=f.av;if(!av||!av.root.visible)return;if(((n+f.lodI)|0)%9&&av.lodL&&av.lodN)return;f.lodI=f.lodI??(LOD.i=(LOD.i||0)+1);const k=av.lodK2;if(!av.lodL||k!==av.gun?.uuid+av.body.children.length+av.kn?.uuid){this.scan(av);av.lodK2=av.gun?.uuid+av.body.children.length+av.kn?.uuid}av.lodN=1;
   const d=av.root.getWorldPosition(w3).distanceTo(camera.position)*camera.fov/72,q=CFG.q=='low'?.55:CFG.q=='med'?.8:1,lv=d<3.2*q?0:d<8*q?1:d<20*q?2:3,min=d*.0021/q;for(const[o,r]of av.lodL){o.userData.lv=lv;r<min?o.layers.disable(0):o.layers.enable(0)}}}})();
/* The picture keeps itself smooth: when frames come late it draws a little less sharp and refreshes shadows every second
   frame, and when there is room again it goes back up. */
const gov={t:0,n:0,lv:0,hold:0,up:14,K:[1,.86,.74,.62,.52],fr:0,base:1,
 set(l){this.lv=l;ratio=this.base*this.K[l];resize()},
 tick(raw){if(!M.on||raw>.3||ui.phase!='match')return;this.t+=raw;this.n++;this.hold-=raw;if(this.t<.7)return;const a=this.t/this.n;this.t=this.n=0;if(this.hold>0)return;if(a>.0195&&this.lv<4){if(this.wasUp){this.up=Math.min(120,this.up*2);this.wasUp=0}this.set(this.lv+(a>.034&&this.lv<3?2:1));this.hold=1.4}else if(a<.0172&&this.lv>0){if((this.calm=(this.calm||0)+.7)>this.up){this.calm=0;this.wasUp=1;this.set(this.lv-1);this.hold=1}}else this.calm=0}};
{const S=setQuality;setQuality=function(){S();gov.base=ratio;gov.lv=0;gov.t=gov.n=0;sun.shadow.mapSize.set(isTouch||CFG.q=='low'?1024:2048,isTouch||CFG.q=='low'?1024:2048);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}};
 const R0=post.render;post.render=function(s,c){if(s!==scene)return R0.call(this,s,c);gov.fr++;for(const f of fighters)LOD.tune(f,gov.fr);for(const g of ghosts)if(g.av.lodL)for(const[o]of g.av.lodL)o.userData.lv=Math.max(1,o.userData.lv|0);LOD.work(M.wait>0?5:1.6);const sm=renderer.shadowMap,skip=gov.lv>0&&gov.fr&1&&!intro.on;if(skip)sm.autoUpdate=false;try{R0.call(this,s,c)}finally{sm.autoUpdate=true}}}
setQuality();
