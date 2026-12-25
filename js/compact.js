/* Fewer things to draw. A dressed player with a detailed gun is about 200 small parts. Everything that never moves by
   itself is welded together here, one piece for every joint and material, without changing a single pixel of the look:
   each welded point remembers where it was on its old part (attribute ov), so patterns stay in place.
   What moves is found by trying it out: all animations run for a moment, and any part that stirred is left alone. */
const compact=(()=>{const C=new Map(),MAX=isTouch?30:44,flat=m=>{const w=m.userData.own;return w&&!Array.isArray(m)&&!m.map&&!m.vertexColors&&m.isMeshStandardMaterial?w:null},
 /* two materials that look the same can share one draw */
 same=(m,w,live)=>w.uMode.value||m.transparent||live.has(m)?m.uuid:['u',m.side,m.flatShading?1:0].join(),
 sig=m=>{const w=m.userData.own;return m.color.getHex()+','+m.roughness+','+w.uS.value+','+w.uG.value.getHex()},
 list=r=>{const l=[];r.traverse(o=>l.push(o));return l},
 snap=l=>l.map(o=>[...o.position.toArray(),...o.quaternion.toArray(),...o.scale.toArray(),o.visible?1:0,o.geometry?.attributes.position.version||0]);
 function plan(root,l,probe,keep){const S0=snap(l),mv=new Uint8Array(l.length),mats=[...new Set(l.filter(o=>o.isMesh&&!Array.isArray(o.material)&&flat(o.material)).map(o=>o.material))],m0=mats.map(sig),live=new Set(),look=()=>{const s=snap(l);mats.forEach((m,i)=>{if(sig(m)!=m0[i])live.add(m)});for(let i=0;i<l.length;i++)if(!mv[i]){const a=S0[i],b=s[i];for(let k=0;k<12;k++)if(Math.abs(a[k]-b[k])>1e-6){mv[i]=1;break}}};
  probe(look);l.forEach((o,i)=>{if(o===root||keep.has(o))mv[i]=1;o.position.fromArray(S0[i],0);o.quaternion.fromArray(S0[i],3);o.scale.fromArray(S0[i],7);o.visible=!!S0[i][10]});
  const ix=new Map(l.map((o,i)=>[o,i])),by=new Map(),M=new THREE.Matrix4(),W=new THREE.Matrix4();root.updateMatrixWorld(true);
  l.forEach((o,i)=>{if(!o.isMesh||o.isInstancedMesh||mv[i]||o.children.length)return;const g=o.geometry,w=flat(o.material);if(!w||!g.attributes.normal||g.attributes.hs||g.attributes.color||g.attributes.position.isInterleavedBufferAttribute)return;let p=o.parent,vis=o.visible;while(p&&!mv[ix.get(p)]){vis=vis&&p.visible;p=p.parent}if(!p||!vis)return;const a=ix.get(p),k=a+'|'+(o.castShadow?1:0)+'|'+same(o.material,w,live);if(!by.has(k))by.set(k,{a,u:/\|u,/.test(k),m:i,s:o.castShadow,r:o.receiveShadow,l:[]});by.get(k).l.push(i)});
  const out=[],v=V(),nm=new THREE.Matrix3(),L=V();
  for(const q of by.values()){if(q.l.length<2)continue;let n=0,c=0;for(const i of q.l){const g=l[i].geometry;n+=g.attributes.position.count;c+=g.index?g.index.count:g.attributes.position.count}const P=new Float32Array(n*3),N=new Float32Array(n*3),O=new Float32Array(n*4),D=q.l.some(i=>l[i].geometry.attributes.pk)?new Float32Array(n):null,A=q.u?new Float32Array(n*4):null,B=q.u?new Float32Array(n*4):null,I=n>65535?new Uint32Array(c):new Uint16Array(c);let a=0,b=0;W.copy(l[q.a].matrixWorld).invert();
   for(const i of q.l){const o=l[i],g=o.geometry,p=g.attributes.position,r=g.attributes.normal,mt=o.material,w=mt.userData.own,md=w.uMode.value,ca=[mt.color.r,mt.color.g,mt.color.b,mt.roughness],cb=[w.uG.value.r*w.uS.value,w.uG.value.g*w.uS.value,w.uG.value.b*w.uS.value,mt.metalness];M.multiplyMatrices(W,o.matrixWorld);nm.getNormalMatrix(M);const fl=M.determinant()<0,e=o.matrixWorld.elements;L.set(Math.hypot(e[0],e[1],e[2]),Math.hypot(e[4],e[5],e[6]),Math.hypot(e[8],e[9],e[10]));
    /* the same rule as in the shader for small parts with a pattern */
    const sm=w.uWp.value>.5&&(md>11&&md<16||md==18||md==20||md>27)&&Math.min(L.x,L.y,L.z)<.25,sw=sm&&L.y>L.x*2.5&&Math.abs(e[5])<L.y*.99;
    for(let j=0;j<p.count;j++){const x=p.getX(j),y=p.getY(j),z=p.getZ(j),t=a+j;v.set(x,y,z).applyMatrix4(M).toArray(P,t*3);v.fromBufferAttribute(r,j).applyMatrix3(nm).normalize().toArray(N,t*3);const X=sm?x*L.x:x,Y=sm?y*L.y:y,Z=sm?z*L.z:z;if(D&&g.attributes.pk)D[t]=g.attributes.pk.getX(j);O[t*4]=X;O[t*4+1]=sw?Z:Y;O[t*4+2]=sw?Y:Z;O[t*4+3]=q.u?3+w.uCl.value+(w.uWp.value>.5?8:0):2;if(q.u){A.set(ca,t*4);B.set(cb,t*4)}}
    const k=g.index?g.index.count:p.count,at=j=>(g.index?g.index.getX(j):j)+a;for(let j=0;j<k;j+=3){I[b++]=at(j);I[b++]=at(j+(fl?2:1));I[b++]=at(j+(fl?1:2))}a+=p.count}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('ov',new THREE.BufferAttribute(O,4));if(D)g.setAttribute('pk',new THREE.BufferAttribute(D,1));if(q.u){g.setAttribute('va',new THREE.BufferAttribute(A,4));g.setAttribute('vb',new THREE.BufferAttribute(B,4))}g.setIndex(new THREE.BufferAttribute(I,1));out.push({a:q.a,m:q.m,s:q.s,r:q.r,g,l:q.l})}
  return{n:l.length,out}}
 return(root,key,probe,keep=[])=>{const l=list(root);let T=C.get(key);if(!T||T.n!=l.length){if(T)T.out.forEach(q=>q.g.dispose());T=plan(root,l,probe,new Set(keep))}else C.delete(key);C.set(key,T);if(C.size>MAX){const[k,o]=C.entries().next().value;C.delete(k);o.out.forEach(q=>q.g.dispose())}
  for(const q of T.out){const o=new THREE.Mesh(q.g,l[q.m].material);o.castShadow=q.s;o.receiveShadow=q.r;l[q.a].add(o);const used=l[q.m].material;for(const i of q.l){const m=l[i];m.parent.remove(m);if(m.material!==used)m.material.dispose()}}return root}})();
/* a gun, a Deagle or a blade */
function compactGun(g,key){const u=g.userData,keep=['bolt','mag','scope','load','glowIn','lid'].map(k=>u[k]).filter(Boolean);for(const k in u)if(u[k]?.isObject3D&&!keep.includes(u[k]))keep.push(u[k]);
 return compact(g,key,look=>{for(let i=0;i<26;i++){u.k=i%5==0?1.6:i%5==1?.8:0;u.fold=i>12?1:0;u.tick?.(i*.37,.09);u.pose?.(i%3?0:(i%7+.5)/7,i%3?(i+.5)/27:0);look()}u.pose?.(0,0);u.k=0;u.fold=0},keep)}
{const O=Avatar.prototype.setOutfit,K=Avatar.prototype.setKit;
 Avatar.prototype.weld=function(){this.wd=1;this.weldBody();this.weldKit();return this};
 /* on Low the shadow of a player is the body, without hair strands and gun details */
 const thin=(r,g)=>{if(CFG.q=='low')r.traverse(o=>{if(o.isMesh&&(g||o.geometry.attributes.hs))o.castShadow=false})};
 Avatar.prototype.inGun=function(m){for(let p=m;p;p=p.parent)if(p==this.gun||p==this.kn||p==this.pi)return true;return false};
 Avatar.prototype.weldBody=function(){const an=this.an;compact(this.body,'b'+JSON.stringify([this.o,this.gc||0]),look=>{for(let i=0;i<22;i++){for(const f of an)f(i*.31,.09,(i%4)*.5,i%3==0?1:0);look()}},(()=>{/* hands stay loose pieces, so they can open and close */const K=[...Object.values(this.J),this.gh].filter(Boolean);this.body.traverse(m=>{if(m.geometry?.userData.hd)K.push(m)});return K})());thin(this.body)};
 Avatar.prototype.weldKit=function(){const k=this.kit;if(!k)return;compactGun(this.gun,'g'+[k.skin,k.stage||0,k.wrap,k.charm]);compactGun(this.kn,'k'+[k.knife,k.kwrap]);compactGun(this.pi,'p'+[k.pistol,k.pwrap]);for(const g of[this.gun,this.kn,this.pi])thin(g,1)};
 Avatar.prototype.setOutfit=function(o){O.call(this,o);if(this.wd)this.weldBody()};
 Avatar.prototype.setKit=function(k){K.call(this,k);if(this.wd)this.weldKit()}}
