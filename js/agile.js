/* Fast movement: a dash, a second jump in the air, and pulling yourself up onto things. Bots dash and jump too */
const AG={dash:19.5,time:.17,cool:2.2,jump2:7.1};
Fighter.prototype.dash=function(x,z){const l=Math.hypot(x,z);if(!this.alive||l<.1||this.ds>0||(this.dcd||0)>0||this.use||M.wait>0||M.over)return false;this.ds=this.kind=='bot'?.34:AG.time;this.dcd=AG.cool*(this===me?1:1.6);this.dx=x/l;this.dz=z/l;this.slide=0;const c=MAP.dust||'#cbbfa6';for(let i=0;i<12;i++)smoke.add(this.p.x+rnd(-.3,.3),this.p.y+rnd(.05,1),this.p.z+rnd(-.3,.3),-this.dx*rnd(1,4),rnd(.1,.6),-this.dz*rnd(1,4),c,{t:.45,s:.16,a:.26,gr:1.6});if(this===me)SND.dash();else if(me&&this.p.distanceTo(me.p)<16)SND.dash(.4);return true};
SND.dash=(v=1)=>{hiss(.2,.3*v,3800,500,0,'step');tone(240,620,.13,.07*v,'sine',0,'step')};SND.jump2=()=>{hiss(.12,.16,2600,700,0,'step');tone(360,640,.12,.08,'triangle',0,'step')};SND.climb=()=>{hiss(.1,.2,900,300,0,'step');tone(120,90,.09,.12,'triangle',0,'step');hiss(.12,.14,1300,500,.16,'step')};
/* the trail behind somebody who dashes. Called from Fighter.tick */
const agTick=(f,dt)=>{f.dcd=Math.max(0,(f.dcd||0)-dt);if(f.fl>0)f.fl=Math.max(0,f.fl-dt/.5);if(f.ds>0){f.ds-=dt;if(!(f===me&&view.fp))for(let i=0;i<3;i++)glow.add(f.p.x+rnd(-.2,.2),f.p.y+rnd(.3,1.7),f.p.z+rnd(-.2,.2),-f.v.x*.12,0,-f.v.z*.12,'#bff3ff',{t:.28,s:.03,b:1.6})}};
/* a somersault around the middle of the body */
const agFlip=f=>{const o=f.av.root;if(f.fl>0){const a=-(1-f.fl)*TAU,s=Math.sin(a),c=Math.cos(a);o.rotation.x=a;o.position.y+=.95*(1-c);o.position.x-=.95*s*Math.sin(f.yaw);o.position.z-=.95*s*Math.cos(f.yaw);f.fw=1}else if(f.fw){o.rotation.x=0;f.fw=0}};
const agile={cl:null,dj:0,
 reset(){this.cl=null;this.dj=0},
 /* X, or the dash button: the way you are walking, or straight ahead */
 dash(){if(!me||!me.alive||this.cl)return;let x=inp.mx,z=inp.mz;if(keys.KeyW||keys.ArrowUp)z--;if(keys.KeyS||keys.ArrowDown)z++;if(keys.KeyA||keys.ArrowLeft)x--;if(keys.KeyD||keys.ArrowRight)x++;if(Math.hypot(x,z)<.2){x=0;z=-1}const c=Math.cos(me.yaw),s=Math.sin(me.yaw);if(me.dash(x*c+z*s,-x*s+z*c)){view.jolt=-Math.sign(x)*.8;if(me.crouch&&!hits(me.p.x,me.p.z,.36,me.p.y,1.75))me.crouch=false;setScope(false);net.send(true)}},
 /* once per flight */
 air(){if(this.dj||me.onG||this.cl)return false;this.dj=1;me.v.y=AG.jump2;me.fl=1;view.dv+=.5;SND.jump2();for(let i=0;i<14;i++){const a=i/14*TAU;smoke.add(me.p.x,me.p.y+.05,me.p.z,Math.cos(a)*1.8,-.4,Math.sin(a)*1.8,'#dfe9ea',{t:.4,s:.13,a:.32,gr:1.5})}net.send(true);return true},
 /* is there an edge in front that hands can reach? */
 edge(){const f=me.dir(),l=Math.hypot(f.x,f.z)||1,x=f.x/l,z=f.z/l,p=me.p;if(!hits(p.x+x*.55,p.z+z*.55,.3,p.y,1.2))return null;const X=p.x+x*.95,Z=p.z+z*.95,t=floorAt(p.x+x*.7,p.z+z*.7,.12,p.y+1.72),h=t-p.y;if(h<.6||h>2.25)return null;if(hits(X,Z,.34,t,1.3)||hits(p.x,p.z,.3,t-.1,1.3))return null;return{x:X,z:Z,y:t,h}},
 grab(){if(this.cl||me.slide>0)return false;const e=this.edge();if(!e)return false;this.cl={t:0,d:.24+e.h*.11,a:me.p.clone(),b:V(e.x,e.y,e.z),h:e.h};setScope(false);SND.climb();return true},
 /* true while climbing: hands on the edge, up, then over */
 step(dt){const c=this.cl;if(!c)return false;c.t=Math.min(1,c.t+dt/c.d);const u=Math.min(1,c.t/.68),w=clamp((c.t-.5)/.5,0,1),su=u*u*(3-2*u),sw=w*w*(3-2*w);me.p.set(c.a.x+(c.b.x-c.a.x)*sw,c.a.y+(c.b.y-c.a.y)*su+Math.sin(sw*PI)*.05,c.a.z+(c.b.z-c.a.z)*sw);me.v.set(0,0,0);me.onG=false;if(c.t>=1){me.p.copy(c.b);me.onG=true;me.crouch=hits(me.p.x,me.p.z,.36,me.p.y,1.75);this.cl=null;this.dj=0;const f=me.dir();me.v.set(f.x*5,0,f.z*5);view.dv-=.5}return true}};
