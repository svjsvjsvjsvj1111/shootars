/* A wrap shows on every weapon. The plain guns were made with wraps in mind; the special ones are built from their own
   parts, so here the wrap is put on their biggest solid surfaces. Glass, small glowing parts and trims stay as they are. */
{const area=g=>g.userData.ar??=(()=>{const p=g.attributes.position,i=g.index,n=i?i.count:p.count,a=V(),b=V(),c=V();let s=0,st=n>6000?3*Math.ceil(n/6000):3;for(let k=0;k+2<n;k+=st){const f=q=>i?i.getX(k+q):k+q;a.fromBufferAttribute(p,f(0));b.fromBufferAttribute(p,f(1)).sub(a);c.fromBufferAttribute(p,f(2)).sub(a);s+=b.cross(c).length()*.5}return s*st/3})(),
 fit=(g,w,U)=>{const W=wrapById[w];if(!W||!W.m)return g;g.updateMatrixWorld(true);const S=V(),M=new Map();let all=0,has=0;const key=JSON.stringify(W.m),sc=g.userData.scope;
  g.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!o.material?.userData?.own)return;for(let q=o;q;q=q.parent)if(q===sc||!q.visible)return;const m=o.material,u=m.userData.own;const cl=m.transparent&&m.opacity<.99;o.matrixWorld.decompose(new THREE.Vector3(),new THREE.Quaternion(),S);const a=area(o.geometry)*Math.cbrt(Math.max(1e-12,S.x*S.y*S.z))**2;if(m.userData.src===key){has+=a;all+=a;return}
   const lum=u.uS.value*(u.uG.value.r+u.uG.value.g+u.uG.value.b);all+=a;const r=M.get(m)||{m,a:0,l:[],lum,cl};r.a+=a;r.l.push(o);M.set(m,r)});
  if(!all||has/all>.42)return g;const N=fxMat(W.m,U);N.userData.own.uWp.value=1;let c=has;
  for(const r of[...M.values()].sort((a,b)=>b.a*(b.lum>2.6&&b.a/all<.3?.25:1)-a.a*(a.lum>2.6&&a.a/all<.3?.25:1))){if(c/all>.6)break;if(r.cl&&r.a/all<.3)continue;if(r.lum>2.6&&r.a/all<.12)continue;for(const o of r.l)o.material=N;c+=r.a}return g};
 const T=fxMat;fxMat=function(m,...x){const r=T(m,...x);if(m&&WSET.has(m))r.userData.src=WSET.get(m);return r};const WSET=new Map(WRAPS.filter(w=>w.m).map(w=>[w.m,JSON.stringify(w.m)]));
 const a=buildRifle,b=buildPistol,c=buildKnife;
 buildRifle=function(sk,U=U0,kit){return fit(a(sk,U,kit),kit?.wrap,U)};buildPistol=function(it,U=U0,kit){return fit(b(it,U,kit),kit?.pwrap??kit?.wrap,U)};buildKnife=function(it,U=U0,w){return fit(c(it,U,w),w,U)}}
