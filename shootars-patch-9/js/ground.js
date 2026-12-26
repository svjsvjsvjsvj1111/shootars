/* The look of the ground: walked paths, tiles and soft contact shade, painted once per map from the walls and the
   routes people really take, then multiplied over the floor. One texture and one draw for the whole arena.
   Also the angular leaves every tree uses. */
geo('leaf',()=>{const g=new THREE.IcosahedronGeometry(1,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.15*Math.sin(x*9.1+y*5.3)*Math.cos(z*7.7+x*2.1);p.setXYZ(i,x*k,y*k*(y<0?.62:.92),z*k)}g.computeVertexNormals();return g});
const GSTY={/* base: the whole floor, c: the path, e: its edge, w: width in metres, k: how it is laid */
 sky:{base:[.97,.97,.97],c:[.74,.8,.84],e:[.55,.62,.68],w:4.4,k:'slab'},nile:{base:[.86,.84,.8],c:[.82,.7,.56],e:[.7,.58,.46],w:4.6,k:'slab'},fjord:{base:[.86,.9,.95],c:[.7,.76,.84],e:[.8,.85,.92],w:3.4,k:'tread'},
 seoul:{base:[1,1,1],c:[.72,.74,.78],e:[.5,.52,.56],w:4.8,k:'panel'},shrine:{base:[.84,.84,.82],c:[.6,.62,.62],e:[.52,.56,.48],w:3.6,k:'stone'},port:{base:[1,1,1],c:[.84,.84,.86],e:[.72,.72,.74],w:5,k:'panel'},
 maya:{base:[.94,.95,.92],c:[.78,.62,.46],e:[.7,.68,.5],w:3.4,k:'tread'},lava:{base:[1,1,1],c:[1.0,.9,.84],e:[.6,.56,.56],w:3.8,k:'stone'}};
function groundArt(){const S=GSTY[MAP.id];if(!S)return;const K=CFG.q=='low'?11:18,W=Math.round((HX*2+4)*K),H=Math.round((HZ*2+4)*K),mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return[c,c.getContext('2d')]},rgb=(c,m=1)=>`rgb(${c.map(v=>Math.round(clamp(v*m,0,1)*255))})`,X=x=>(x+HX+2)*K,Y=z=>(z+HZ+2)*K;
 const[c,x]=mk();x.fillStyle=rgb(S.base);x.fillRect(0,0,W,H);
 /* big calm patches, so an open floor is never one flat colour */
 for(let i=0;i<34;i++){const q=(i*.6180339)%1,w=(i*.7548777)%1,r=(5+(i*37%9))*K,g=x.createRadialGradient(q*W,w*H,0,q*W,w*H,r),v=i%2?'255,255,255':'60,60,70';g.addColorStop(0,`rgba(${v},${i%2?.1:.085})`);g.addColorStop(1,`rgba(${v},0)`);x.fillStyle=g;x.fillRect(q*W-r,w*H-r,r*2,r*2)}
 /* the ways between the sides and through the middle */
 const L=[],way=(...p)=>{let l=[];for(let i=1;i<p.length;i++){const a=snap(...p[i-1]),b=snap(...p[i]),r=route(a,b);if(!r)return;if(!l.length)l.push([a.x,a.z]);for(const k of r)l.push([cx(k),cz(k)])}if(l.length<3)return;l=l.filter((q,i)=>i%2==0||i==l.length-1);for(let n=0;n<3;n++){const o=[l[0]];for(let i=0;i<l.length-1;i++){const a=l[i],b=l[i+1];o.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}o.push(l[l.length-1]);l=o}L.push(l,l.map(([a,b])=>[-a,-b]))};
 way([-40,0],[-12,0],[0,-9]);way([-38,-12],[-14,-20],[0,-19],[15,-24]);way([-30,18],[-15,20],[0,19]);
 const line=(x,w,o=0)=>{x.lineWidth=w*K;x.lineCap=x.lineJoin='round';for(const l of L){x.beginPath();l.forEach(([a,b],i)=>i?x.lineTo(X(a),Y(b)):x.moveTo(X(a),Y(b)));x.stroke()}};
 const[pc,p]=mk();p.strokeStyle='#000';line(p,S.w);p.globalCompositeOperation='source-in';p.fillStyle=rgb(S.c);p.fillRect(0,0,W,H);p.globalCompositeOperation='source-atop';
 const h=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
 if(S.k=='slab'||S.k=='panel'){const u=(S.k=='slab'?1.05:2.1)*K,v=(S.k=='slab'?.7:2.1)*K,g=Math.max(1,.05*K);for(let j=0;j*v<H;j++)for(let i=-1;i*u<W;i++){const o=S.k=='slab'&&j%2?u/2:0;p.fillStyle=rgb(S.c,.93+.13*h(i,j));p.fillRect(i*u+o,j*v,u,v);p.fillStyle=rgb(S.e,.95);p.fillRect(i*u+o,j*v,u,g);p.fillRect(i*u+o,j*v,g,v)}}
 else if(S.k=='stone'){p.fillStyle=rgb(S.e,1.08);p.fillRect(0,0,W,H);const u=.92*K;for(let j=-1;j*u<H+u;j++)for(let i=-1;i*u<W+u;i++){const a=(i+.5*(j&1)+(h(i,j)-.5)*.3)*u,b=(j+(h(j,i)-.5)*.3)*u,r=u*(.4+.1*h(i+3,j)),n=6;p.fillStyle=rgb(S.c,.94+.16*h(i,j+7));p.beginPath();for(let q=0;q<n;q++){const t=q/n*TAU+h(i,j)*2,R1=r*(.88+.24*h(i*7+q,j));p.lineTo(a+Math.cos(t)*R1,b+Math.sin(t)*R1)}p.fill()}}
 else for(let i=0;i<5200;i++){const l=L[i%L.length],q=l[(h(i,1)*l.length)|0],a=h(i,2)*TAU,r=Math.sqrt(h(i,3))*S.w*.62,s=(.1+.3*h(i,4))*K;p.globalCompositeOperation='source-over';p.fillStyle=`rgba(${(i%3?S.c:S.e).map(v=>Math.round(v*255*(.94+.1*h(i,5))))},.34)`;p.beginPath();p.ellipse(X(q[0]+Math.cos(a)*r),Y(q[1]+Math.sin(a)*r),s,s*.6,a,0,TAU);p.fill()}
 /* the edge of the path, then the path itself */
 const hard=S.k=='slab'||S.k=='panel'||S.k=='stone';if(hard){x.strokeStyle=rgb(S.e);line(x,S.w+.34)}x.globalAlpha=hard?1:.8;x.drawImage(pc,0,0);x.globalAlpha=1;
 if(MAP.id=='seoul'){x.setLineDash([1.1*K,.8*K]);x.strokeStyle='#ffffff';line(x,.13);x.setLineDash([])}
 /* soft shade where anything meets the ground: tight and dark, then wide and faint */
 for(const[bl,al]of[[.55,.5],[2.4,.34]]){x.shadowColor=`rgba(14,16,30,${al})`;x.shadowBlur=bl*K*1.6;x.shadowOffsetX=W*2;x.fillStyle='#000';for(const s of solids)if(s.a[1]<.6&&s.b[1]>.35&&!s.gone)x.fillRect(X(s.a[0])-W*2,Y(s.a[2]),(s.b[0]-s.a[0])*K,(s.b[2]-s.a[2])*K)}x.shadowColor='transparent';
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 const gm=new THREE.MeshBasicMaterial({map:t,blending:THREE.MultiplyBlending,transparent:true,depthWrite:false,toneMapped:false,fog:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});gm.onBeforeCompile=s=>{s.uniforms.uMono=REU.uMono;s.fragmentShader='uniform float uMono;'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.3,.59,.11))),uMono);')};const m=new THREE.Mesh(new THREE.PlaneGeometry(HX*2+4,HZ*2+4),gm);m.rotation.x=-PI/2;m.position.y=.012;m.renderOrder=-1;WG.add(m)}
