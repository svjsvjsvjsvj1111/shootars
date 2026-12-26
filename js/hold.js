/* How hands hold things. A hand closes around an axis: the thumb points along it, the palm faces it.
   gripQ gives the turn of the wrist, gripP the place of the wrist so that the middle of the fist sits on the axis. */
const gripM=new THREE.Matrix4();
function gripQ(s,thumb,palm){const z=thumb.clone().negate().normalize(),x=palm.clone().multiplyScalar(-s);x.addScaledVector(z,-x.dot(z)).normalize();return new THREE.Quaternion().setFromRotationMatrix(gripM.makeBasis(x,V().crossVectors(z,x),z))}
const gripP=(c,q,s,r=.026)=>c.clone().sub(V(-s*r,-.05,0).applyQuaternion(q));
/* in the space of the weapon: [middle of the fist, thumb, palm, distance] for the trigger hand and the other one */
const GRIPS={gun:{R:[V(0,-.082,.052),V(0,.93,-.36),V(-1,0,.12),.027],L:[V(0,-.008,-.335),V(.1,0,-1),V(.5,.87,0),.046]},
 pistol:{R:[V(0,-.052,.046),V(0,.95,-.3),V(-1,0,.1),.028],L:[V(-.006,-.072,.03),V(0,.9,-.42),V(1,.1,.1),.036]},
 knife:{R:[V(0,.058,0),V(0,1,0),V(-1,0,.25),.024]}};
/* where a hand goes on weapon g, in the space g lives in */
function gripOn(g,k,w){const[c,t,p,r]=GRIPS[k][w],s=w=='R'?1:-1,q0=gripQ(s,t,p),q=g.quaternion.clone().multiply(q0),z=g.scale.x;return{q,op:k=='gun'?(w=='R'?'g':'c'):k=='pistol'?(w=='R'?'g':'k'):'k',p:gripP(c.clone().multiplyScalar(z),q0,s,k=='gun'?r*z:r).applyQuaternion(g.quaternion).add(g.position)}}
/* ----- blades, clubs and poles. The forearm runs along the hand and the weapon stands across the fist, leaning a little
   forward, the way a hammer is held. ARMK: where the forearm of the right hand points, seen from the weapon. A second hand
   goes under the first one, at the end of the handle: KY gives both places along it. ----- */
const KTURN=.38,ARMK=V(Math.sin(KTURN),0,-Math.cos(KTURN)),KY=sh=>{const t=TWOH[sh];if(sh=='chainsaw')return[.058,t];return t==null?[.058,null]:t>0?[Math.max(.1,t),Math.max(.1,t)-(t>.2?.17:.095)]:[.058,t]};
const fistOn=(g,s,y,a)=>{const u=V(0,1,0).applyQuaternion(g.quaternion),d=a.clone();d.addScaledVector(u,-d.dot(u));if(d.lengthSq()<1e-6)d.copy(V(0,0,-1).applyQuaternion(g.quaternion));d.normalize();const q=gripQ(s,u,s>0?V().crossVectors(u,d):V().crossVectors(d,u));return{q,p:gripP(V(0,y*g.scale.x,0).applyQuaternion(g.quaternion).add(g.position),q,s,.024),op:'k'}};
const knR=(g,sh)=>fistOn(g,1,KY(sh)[0],ARMK.clone().applyQuaternion(g.quaternion));
/* the other hand comes from its own elbow, but never turns further around the handle than a wrist can */
const knL=(g,sh,E)=>{const y=KY(sh)[1];if(y==null)return null;const c=V(0,y*g.scale.x,0).applyQuaternion(g.quaternion).add(g.position);return fistOn(g,-1,y,c.sub(E).normalize().addScaledVector(V(0,0,-1).applyQuaternion(g.quaternion),.45))};
/* the turn of a weapon that stands along u in a hand whose forearm points along d */
const knTurn=(u,d)=>{u=u.clone().normalize();const a=d.clone().addScaledVector(u,-d.dot(u)).normalize().applyAxisAngle(u,KTURN),z=a.negate(),x=V().crossVectors(u,z);return new THREE.Euler().setFromRotationMatrix(gripM.makeBasis(x,u,z),'YXZ')};
/* a fist around the barrel or the stock, d along the weapon, from the side "palm" (body space) */
function gripBar(g,s,d,palm,flip){const f=V(0,0,flip?1:-1).applyQuaternion(g.quaternion),q=gripQ(s,f,V(...palm));return{q,p:gripP(V(0,.006,d).multiplyScalar(g.scale.x).applyQuaternion(g.quaternion).add(g.position),q,s,.034),op:'k'}}
const palmUp=(s,x,y,z)=>({q:gripQ(s,V(s,0,-.2),V(0,1,0)),p:V(x,y,z)});

/* Standing around in the lobby and the bunker: the 36 poses from the pose sheets, by number. Right is +x, forward is -z.
   w which leg carries the weight (1 right, -1 left): the hip goes up and over on that side and the shoulders answer.
   g [place, turn] of the sniper, R L hands, r l elbows, f feet [x, y, z, tilt (toes down below 0), turn out], k knees, c chest, d head, t body turn,
   z how it moves, gnd the sniper stands on the ground, h hip height, only when no foot carries the body */
const HPI=PI/2,FLAT=[0,HPI,0],UP=[HPI,HPI,0],DWN=[-HPI,HPI,0],HIPR=[.205,.985,-.03],HIPL=[-.205,.985,-.03],HANGR=[.245,.9,-.07],HANGL=[-.245,.9,-.07],ARMR=[1,-.05,.55],ARML=[-1,-.05,.55];
const A0=.085,WIDE=[[.2,A0,.03,0,.4],[-.2,A0,-.03,0,.4]],MID=[[.11,A0,.03,0,.3],[-.14,A0,-.05,0,.42]],
 /* one straight leg, the other crossed in front of it on its toes */CROSS=[[.045,A0,.03,0,.15],[.165,.155,-.075,-.95,-.5]],CROSL=[[-.165,.155,-.075,-.95,-.5],[-.045,A0,.03,0,.15]],CKR=[[.25,0,-1],[-.75,0,-1]],CKL=[[.75,0,-1],[-.25,0,-1]],KNEEL=[[.13,.12,.4,-1.15,0],[-.15,A0,-.3,0,.12]],KNK=[[.15,0,-1],[-.22,.1,-1]];
const bar=(d,...p)=>({bar:d,p}),pup=(x,y,z)=>({up:[x,y,z]}),opn=(x,y,z)=>({open:[x,y,z]});
const POSES={
 0:{w:.8,g:[[.12,1.185,-.215],[.5,1.02,.1]],R:'grip',L:'fore',f:MID,c:[0,-.12,0],d:[0,.06,0]},
 1:{w:-.9,gnd:1,g:[[.4,.44,-.1],UP],R:bar(-.6,.2,0,-1),r:[.8,-1,.5],L:HIPL,l:ARML,f:[[.17,A0,-.03,0,.45],[-.1,A0,.03,0,.25]],c:[0,.1,0],d:[-.05,.1,.03]},
 2:{w:.5,g:[[.3,1.45,.125],FLAT],R:opn(.45,1.475,-.0),L:opn(-.45,1.46,-.0),r:[.35,-1,.25],l:[-.35,-1,.25],f:WIDE,c:[.03,0,0],d:[-.06,.12,-.06],z:'rock'},
 3:{w:.9,g:[[.13,1.17,-.215],[.62,1.05,.1]],R:'grip',L:'fore',f:CROSS,k:CKR,c:[0,-.1,0],d:[-.02,.05,.06]},
 4:{w:-.9,gnd:1,g:[[.36,1.02,-.05],[-1.33,-1.35,0]],R:'grip',r:[.8,.1,.9],L:[-.185,.95,-.09],l:[-1,.1,.4],f:[[.15,.12,-.12,-.5,.3],[-.07,A0,.02,0,.2]],k:[[.45,0,-1],[-.2,0,-1]],c:[0,.12,0],d:[.04,-.12,-.05]},
 5:{w:.9,g:[[.31,1.435,.1],[.07,HPI,0]],R:'grip',r:[.45,-1,.1],L:HANGL,l:[-.7,0,1],f:CROSS,k:CKR,c:[0,-.05,0],d:[0,-.12,.05]},
 6:{w:0,g:[[.19,.955,-.215],FLAT],R:bar(-.02,0,.15,1),L:bar(-.37,0,.15,1),r:[1,0,.5],l:[-1,0,.5],f:WIDE,d:[.05,0,0],z:'breathe'},
 7:{w:0,gnd:1,g:[[0,.445,-.27],[1.52,HPI,0]],R:bar(-.74,.35,0,-1),L:bar(-.63,-.4,0,-1),r:[1,-.35,.1],l:[-1,-.35,.1],f:WIDE,c:[-.07,0,0],d:[.06,0,0]},
 8:{w:-.9,g:[[.31,1.41,.135],[.33,HPI,0]],R:'grip',r:[.5,-1,.1],L:HIPL,l:ARML,f:CROSL,k:CKL,c:[0,.08,.04],d:[-.04,-.18,.1]},
 9:{t:2.5,w:.8,g:[[.2,1.0,.2],[.85,-HPI,0]],R:bar(.12,-.5,.2,-1),r:[1,0,.8],L:HANGL,l:[-.7,0,1],f:[[.06,A0,-.15,0,.1],[-.07,.15,.2,-.85,.1]],k:[[.15,0,-1],[-.15,0,-1]],d:[0,.95,0]},
 10:{w:0,g:[[.02,1.09,-.29],[-1.36,.1,0]],R:'grip',L:bar(-.08,-.6,.2,1),r:[1,-.2,.3],l:[-1,-.2,.3],f:[[.33,A0,0,0,.6],[-.33,A0,0,0,.6]],c:[-.05,0,0],d:[.08,0,0]},
 11:{w:.9,g:[[.2,1.2,-.235],FLAT],R:'grip',L:'fore',f:CROSS,k:CKR,c:[0,-.12,0],d:[0,.12,.05]},
 12:{w:-.9,g:[[.19,1.13,-.2],[-.88,1.2,0]],R:'grip',r:[1,.1,.5],L:HANGL,l:[-.7,0,1],f:CROSL,k:CKL,c:[0,.12,0],d:[.04,-.12,-.05]},
 13:{w:.4,g:[[-.46,1.52,.12],FLAT],R:[-.115,1.27,-.225],L:[.125,1.215,-.23],r:[1,-.45,-.15],l:[-1,-.45,-.15],f:WIDE,c:[.03,0,0],d:[-.05,.06,0],z:'float'},
 14:{w:.9,g:[[-.46,1.53,-.2],[.5,HPI,0]],R:HANGR,r:[.7,0,1],L:pup(-.44,1.24,-.22),l:[-.3,-1,.4],f:MID,c:[0,.1,-.03],d:[-.12,.42,0],z:'float'},
 15:{w:.3,g:[[-.56,.9,-.02],[HPI,HPI,0]],R:[.05,1.03,.2],L:[-.05,1.05,.21],r:[1,-.1,.35],l:[-1,-.1,.35],f:[[.075,A0,.0,0,.35],[-.075,A0,.0,0,.35]],c:[.05,0,0],d:[-.05,.14,0],z:'float'},
 16:{h:.8,lift:1,g:[[.28,.93,-.52],FLAT],R:pup(.4,1.0,-.26),L:pup(-.4,1.0,-.26),r:[.6,-1,.5],l:[-.6,-1,.5],f:[[-.15,.63,-.27,-.4,-1],[.16,.6,-.35,-.4,-1]],k:[[1,-.05,-.5],[-1,-.05,-.5]],d:[.03,0,0],z:'float'},
 17:{w:1,g:[[-.66,1.16,-.12],[HPI,HPI,0]],R:HANGR,r:[.7,0,1],L:pup(-.42,1.14,-.24),l:[-.4,-1,.4],f:[[.03,A0,0,0,.25],[.04,.5,.02,-1.1,-.3]],k:[[.15,0,-1],[-1,.15,-.65]],c:[0,.05,0],d:[-.04,.35,.04],z:'float'},
 18:{w:.9,g:[[.36,1.6,.34],[.04,HPI,0]],R:pup(.41,1.15,-.07),L:pup(-.44,1.05,-.1),r:[.3,-1,.5],l:[-.3,-1,.5],f:[[.1,A0,.02,0,.35],[-.23,A0,-.1,0,.5]],c:[.2,0,-.14],d:[.2,0,.12],z:'float'},
 19:{w:.5,g:[[.26,1.23,-.4],FLAT],R:[.17,.99,.13],L:[-.17,.99,.13],r:ARMR,l:ARML,f:WIDE,c:[.04,0,0],d:[0,.05,0],z:'float'},
 20:{w:.8,g:[[-.54,1.44,-.05],DWN],R:opn(-.045,1.3,-.215),r:[1,-.6,.1],L:HANGL,l:[-.7,0,1],f:MID,c:[0,-.12,0],d:[.02,.35,0],z:'float'},
 21:{w:.9,g:[[.18,1.12,.24],[.62,HPI,0]],R:pup(.48,1.12,-.14),L:pup(-.48,1.12,-.14),r:[.3,-1,.5],l:[-.3,-1,.5],f:MID,c:[.08,.05,0],d:[-.14,-.12,0],z:'float'},
 22:{h:.9,lift:1,g:[[.26,1.17,-.4],FLAT],R:opn(.27,1.26,-.34),L:opn(-.24,1.25,-.36),r:[1,-.1,.4],l:[-1,-.1,.4],f:[[-.13,.52,-.6,-.6,0],[.0,.74,-.7,-.5,0]],k:[[.2,1,-.5],[-.05,1,-.5]],c:[.26,.08,.04],d:[-.12,-.12,0],z:'float'},
 23:{h:1.16,lift:1,g:[[.4,.98,-.04],DWN],R:opn(.4,1.47,-.04),r:[1,-.25,.35],L:[-.27,1.15,-.05],l:[-.7,0,1],f:[[.05,.34,.05,-1.15,.1],[-.03,.31,.0,-1.15,.1]],k:[[.2,0,-1],[-.2,0,-1]],c:[.03,0,-.05],d:[.05,-.12,.05],z:'float'},
 24:{h:.545,g:[[-.64,1.2,-.42],[.05,1.35,0]],R:opn(.185,.66,-.12),r:[1,.1,.5],L:pup(-.33,.98,-.42),l:[-.4,-1,.3],f:KNEEL,k:KNK,d:[-.14,.3,0],z:'float'},
 25:{t:PI-.4,w:-.6,g:[[-.19,.965,-.22],[0,-HPI,0]],R:bar(-.37,0,.15,1),L:bar(-.02,0,.15,1),r:[1,0,.5],l:[-1,0,.5],f:WIDE,d:[0,.95,0]},
 26:{w:.3,g:[[.32,1.33,-.185],FLAT],R:[-.115,1.27,-.27],L:[.125,1.215,-.275],r:[1,-.45,-.2],l:[-1,-.45,-.2],f:WIDE,c:[.03,0,0],d:[-.03,0,0]},
 27:{h:.42,g:[[.15,.72,-.44],[.1,1.42,0]],R:'grip',L:opn(-.2,.6,-.48),l:[-1,.15,.1],r:[1,.15,.1],f:[[.23,.105,-.08,-.15,.55],[-.23,.105,-.08,-.15,.55]],k:[[1,.25,-.8],[-1,.25,-.8]],c:[-.38,0,0],d:[.3,0,0]},
 28:{h:.55,box:1,gnd:1,g:[[-.46,.44,-.3],UP],R:opn(.17,.68,-.4),r:[1,.1,.2],L:bar(-.56,-.3,0,1),l:[-1,-.4,.3],f:[[.2,A0,-.42,0,.35],[-.22,A0,-.34,0,.4]],k:[[.3,.3,-1],[-.3,.3,-1]],c:[-.2,.1,0],d:[.1,.14,0]},
 29:{h:.545,gnd:1,g:[[-.34,.44,-.36],UP],R:opn(.2,.62,-.03),r:[1,0,.7],L:bar(-.5,-.4,0,1),l:[-1,-.6,.2],f:KNEEL,k:KNK,d:[-.1,.2,0]},
 30:{w:.7,g:[[.28,1.02,-.42],FLAT],R:opn(.04,1.1,-.42),L:opn(-.05,1.125,-.4),r:[1,-.2,.2],l:[-1,-.2,.2],f:CROSS,k:CKR,c:[-.36,0,0],d:[.28,0,0],z:'float'},
 31:{w:-.7,g:[[.21,1.2,-.19],[HPI-.06,HPI,0]],R:'grip',L:opn(.09,1.13,-.24),l:[-1,-.5,-.1],f:WIDE,c:[0,.06,0],d:[-.03,-.12,0]},
 32:{w:.5,g:[[.27,1.0,-.18],FLAT],R:[.045,1.0,-.26],L:[-.03,.97,-.275],r:[1,0,.5],l:[-1,0,.5],f:WIDE,d:[.02,0,0],z:'breathe'},
 33:{w:-.9,g:[[.66,1.44,-.24],FLAT],R:pup(.5,1.32,-.25),r:[.3,-1,.4],L:HIPL,l:ARML,f:MID,c:[0,.12,.04],d:[-.04,-.3,0],z:'float'},
 34:{w:-.9,g:[[.32,1.455,.12],FLAT],R:bar(.0,0,-.3,1),L:bar(-.66,0,-.3,1),r:[.35,-1,.2],l:[-.35,-1,.2],f:CROSL,k:CKL,d:[-.04,.12,0]},
 35:{w:-.7,g:[[.27,1.93,-.03],FLAT],R:bar(-.03,0,1,.15),r:[1,-.1,.3],L:HANGL,l:[-.7,0,1],f:WIDE,c:[0,0,-.08],d:[-.18,-.2,.05]},
 /* the face-off before a match: ready to fight */
 37:{w:.85,g:[[.5,1.2,.06],[1.42,HPI,0]],R:{up:[.235,1.1,-.35],th:[.55,0,-.8]},L:{up:[-.235,1.1,-.35],th:[-.55,0,-.8]},r:[1,-.55,.45],l:[-1,-.55,.45],f:CROSS,k:CKR,c:[.02,0,.03],d:[.02,.05,-.15],z:'jug'},
 90:{w:.2,g:[[.31,1.435,.1],[.2,HPI,0]],R:'grip',r:[.5,-1,.1],L:opn(-.2,1.36,-.6),l:[-.5,-.8,.1],f:[[.27,A0,.16,0,.5],[-.24,A0,-.2,0,.15]],c:[-.06,-.3,0],d:[.02,.26,0]},
 91:{h:.77,g:[[.17,1.0,-.26],[.12,.55,.12]],R:'grip',L:'fore',f:[[.34,A0,.2,0,.6],[-.3,A0,-.26,0,.1]],k:[[.5,0,-1],[-.35,0,-1]],c:[-.26,-.2,0],d:[.22,.2,0]},
 92:{w:-.3,g:[[.36,1.62,-.14],[HPI-.12,HPI,.12]],R:'grip',r:[.9,-.6,.2],L:opn(-.36,1.02,-.22),l:[-.9,-.4,.5],f:[[.28,A0,.05,0,.5],[-.28,A0,-.1,0,.4]],c:[.06,-.1,-.05],d:[-.06,.08,.04]},
 93:{h:.56,g:[[.2,.84,-.3],[-.1,.12,0]],R:'grip',L:'fore',f:[[.15,.12,.4,-1.15,0],[-.17,A0,-.32,0,.12]],k:KNK,c:[-.12,-.2,0],d:[.08,.18,0]},
 36:{w:.8,g:[[.26,1.37,.16],[-1.4,-.6,0]],R:[-.09,1.23,-.3],L:opn(-.14,1.32,-.33),r:[1,-.5,.1],l:[-1,-.6,.1],f:CROSS,k:CKR,c:[0,.22,0],d:[.14,.05,0]}};
/* which sniper stands how. Every Secret and 1 of 1 has a pose nobody else has. The rest share the ones where the sniper is really held */
const POSEOF={tide:37,x1:16,x2:21,x3:26,x4:1,x5:24,x6:2,x7:23,ghost:20,moth:15,kalei:19,storm:35,celest:13,void:14,tesser:17,nova:18,merc:36,y2:22,y5:28,
 ice:7,glitch:34,infern:6,dragon:33,rail:10,koi:12,sand:30,seraph:31,lant:5,mecha:32,piano:11,ronin:29,auror:8,carou:3,y1:27,y3:4,y4:25,rocket:9,peacock:8,beacon:5,disco:27};
const POSEALL=[0,3,11,12,5,8,4,6,31,34,10,7],poseOf=sk=>POSEOF[sk.id]??POSEALL[SKINS.indexOf(sk)%POSEALL.length];
/* how often a second one hand throws while juggling */const JUG=.8;
const LEGL=.87*.988;
function hnd(h,g,s,O){const o=(x,y,z)=>V(x,y,z).add(O);if(h=='grip')return gripOn(g,'gun','R');if(h=='fore')return gripOn(g,'gun','L');if(h.bar!=null)return gripBar(g,s,h.bar,h.p);if(h.up){const p=o(...h.up);if(h.th)return{q:gripQ(s,V(...h.th),V(0,1,0)),p,op:.22};return{...palmUp(s,p.x,p.y,p.z),op:.22}}if(h.open)return{p:o(...h.open),op:.4};return{p:o(...h),op:.62}}
function holdRelaxed(av,g,b,t,dt=0,ph=0,wk=0){const H=holdNow(av,g,b,t);
 /* the gun rocks a little with the steps */if(wk>.01){const m=g.matrix.clone();g.position.x+=Math.cos(ph)*.012*wk;g.position.y+=Math.abs(Math.sin(ph))*.012*wk;g.rotation.z+=Math.sin(ph)*.035*wk;g.rotation.x+=Math.sin(ph*2)*.018*wk;g.updateMatrix();const D=g.matrix.clone().multiply(m.invert()),Q=new THREE.Quaternion().setFromRotationMatrix(D);for(const h of[H.R,H.L])if(h.q){h.p.applyMatrix4(D);h.q=Q.clone().multiply(h.q)}}
 /* from one way of standing into another: everything glides, nothing jumps */
 const B=av.hb||(av.hb={u:1}),lp=(a,b)=>a.map((v,i)=>v+((b[i]??0)-v)*B.e),v3=(a,b)=>a.clone().lerp(b,B.e);if(B.P!==H.P&&B.o&&dt>0&&g===B.g){B.u=0;B.f=B.o}B.P=H.P;B.g=g;if(B.u<1&&B.f){B.u=Math.min(1,B.u+dt/.38);const F=B.f,e=B.e=B.u*B.u*(3-2*B.u);g.position.copy(v3(F.gp,g.position));g.quaternion.copy(F.gq.clone().slerp(g.quaternion,e));g.updateMatrix();for(const k of['R','L']){const h=H[k],o=F[k];h.p=v3(o.p,h.p);if(h.q&&o.q)h.q=o.q.clone().slerp(h.q,e)}H.ch=lp(F.ch,H.ch);H.hd=lp(F.hd,H.hd);for(const k of['hy','px','roll'])H[k]=F[k]+(H[k]-F[k])*e;H.turn=F.turn+(H.turn-F.turn)*e;H.f=H.f.map((f,i)=>lp([...F.f[i],0,.3].slice(0,5),[f[0],f[1],f[2],f[3]||0,f[4]??.3]))}
 B.o={gp:g.position.clone(),gq:g.quaternion.clone(),R:{p:H.R.p.clone(),q:H.R.q?.clone()},L:{p:H.L.p.clone(),q:H.L.q?.clone()},ch:H.ch,hd:H.hd,hy:H.hy,px:H.px,roll:H.roll,turn:H.turn,f:H.f};return H}
function holdNow(av,g,b,t){const sk=g.userData.sk,P=POSES[av.brawl?av.brawl:av.fld||(av.st.sp||0)>.5?0:av.poseN??evoPose(av.kit,sk)??poseOf(sk)]||POSES[0],s=Math.sin,G=P.g,
  /* a slow shift of weight, breath, and a look around now and then */br=s(t*1.55)*.0045,W=P.h?0:clamp((P.w||0)+.16*s(t*.42)+.07*s(t*.97+1),-1.15,1.15),px=.052*W,roll=.085*W,tz=av.sz?.torso||1,up=P.lift?s(t*1.25)*.03:0;
 /* the hips are as high as the leg that stands allows, so no knee is bent unless the pose asks for it */
 let hy=P.h||9;if(!P.h)P.f.forEach((f,i)=>{if(f[3])return;const sx=i?-1:1,hx=px+sx*.083*tz*Math.cos(roll),dx=f[0]-hx,dz=f[2];hy=Math.min(hy,f[1]+Math.sqrt(LEGL*LEGL-dx*dx-dz*dz)+.01-sx*.083*tz*s(roll)+((W>0)==(sx>0)?0:.02*Math.abs(W)))});hy+=up;
 const O=V(px*.75,(P.h?up:hy-.93)+br,0),O2=P.gnd?V(0,0,0):O;g.position.set(...G[0]).add(O2);g.rotation.set(...G[1],'YXZ');
 if(P.z=='float'){g.position.y+=s(t*1.25-.9)*.022;g.rotation.z+=s(t*.8)*.05;g.rotation.x+=s(t*1.05+1)*.025}if(P.z=='jug'){/* the gun dances along next to him */g.position.y+=.035*s(t*2.1);g.position.x+=.02*s(t*1.05);g.rotation.x+=.13*s(t*1.05);g.rotation.y+=.35*s(t*.7)}if(P.z=='rock')g.rotation.x+=s(t*.9)*.03;g.updateMatrix();
 const lk=s(t*.31)*s(t*.17);
 const HR_=hnd(P.R,g,1,O),HL_=hnd(P.L,g,-1,O),jg=P.z=='jug';if(jg)for(const[h,q,x]of[[HR_,0,1],[HL_,PI,-1]]){h.p.y+=.04*s(t*JUG*TAU+q);h.p.x+=x*.018*Math.cos(t*JUG*TAU+q)}
 return{R:HR_,L:HL_,pR:P.r,pL:P.l,ch:[(P.c?.[0]||0)+br*2,(P.c?.[1]||0)+.03*s(t*.42),(P.c?.[2]||0)-roll*.75],hd:[(P.d?.[0]||0)+s(t*.7)*.02,(P.d?.[1]||0)+(jg?.13*s(t*JUG*TAU):lk*.22),(P.d?.[2]||0)+roll*.35+(jg?.07*s(t*.9):0)],hy,px,roll,br,f:P.f,k:P.k,up,turn:P.t||0,box:P.box,P,v2:1}}

/* ----- looking at what you hold (F), first person. Each row is [time 0..1, right, up, back, turn left, tip up, roll] and a
   smooth curve runs through all of them, starting and ending at rest. The turn goes around the hand and takes the forearm
   with it, so the wrist never bends further than it does while you simply stand there ----- */
const LOOKS={
 blade:[[0,0,0,0,0,0,0],[.2,-.11,.085,-.02,1.02,.05,.05],[.44,-.125,.095,-.02,1.14,.0,.5],[.64,-.11,.085,-.02,.9,.05,-.22],[.83,-.04,.05,0,.12,.08,-.62],[1,0,0,0,0,0,0]],
 trick:[[0,0,0,0,0,0,0],[.2,-.1,.06,-.04,.8,.0,.1],[.45,-.11,.075,-.04,.9,.0,.16],[.68,-.1,.065,-.04,.82,.02,.08],[.85,-.04,.035,-.01,.25,.04,-.3],[1,0,0,0,0,0,0]],
 long:[[0,0,0,0,0,0,0],[.24,-.06,-.02,-.2,.82,.0,.5],[.5,-.08,-.01,-.22,.95,.0,.72],[.74,-.04,-.01,-.14,.4,.0,.2],[1,0,0,0,0,0,0]],
 two:[[0,0,0,0,0,0,0],[.27,-.05,.0,-.12,.34,.0,.3],[.52,-.05,.01,-.13,.42,.0,-.12],[.76,-.02,.0,-.06,.14,.0,.14],[1,0,0,0,0,0,0]],
 gun:[[0,0,0,0,0,0,0],[.22,-.075,.03,-.05,1.0,.13,.08],[.46,-.09,.04,-.055,1.16,.12,.36],[.66,-.07,.035,-.04,.84,.12,-.14],[.84,-.02,.02,-.01,.2,.09,-.26],[1,0,0,0,0,0,0]],
 pistol:[[0,0,0,0,0,0,0],[.22,-.05,.03,-.02,.95,.12,.1],[.46,-.06,.045,-.02,1.1,.1,.42],[.66,-.05,.035,-.02,.8,.12,-.12],[.84,-.015,.015,0,.18,.1,-.25],[1,0,0,0,0,0,0]]};
const lookAtU=(K,u)=>{let i=0;while(i<K.length-2&&u>K[i+1][0])i++;const a=K[i],b=K[i+1],h=b[0]-a[0],q=clamp((u-a[0])/h,0,1),q2=q*q,q3=q2*q,T=(n,j)=>n<=0||n>=K.length-1?0:(K[n+1][j]-K[n-1][j])/(K[n+1][0]-K[n-1][0]);return[1,2,3,4,5,6].map(j=>(2*q3-3*q2+1)*a[j]+(q3-2*q2+q)*h*T(i,j)+(3*q2-2*q3)*b[j]+(q3-q2)*h*T(i+1,j))};
/* where a look is right now. Stop in the middle and it glides back instead of jumping */
const lookNow=(v,k,dt)=>{const o=v.lk||(v.lk=[0,0,0,0,0,0]);if(v.insp>0)v.lk=lookAtU(LOOKS[k],(3-v.insp)/3);else{const e=Math.exp(-dt*13);v.lk=o.map(x=>Math.abs(x)<1e-4?0:x*e)}return v.lk};
const armAxis=q=>V(0,-1,0).applyQuaternion(q);
/* a forearm may bend this far against its hand, not further */
const wristOk=(d,q,m=.95)=>{const h=armAxis(q),a=d.angleTo(h);if(a<=m)return d;const x=V().crossVectors(d,h);if(x.lengthSq()<1e-8)return d;return d.applyAxisAngle(x.normalize(),a-m)};
