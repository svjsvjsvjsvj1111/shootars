/* Every sniper and Deagle has its own voice. Twenty-six small instruments (a to z), two for each design plus its own note.
   The sniper plays the first one loud and the second as an echo. The Deagle turns them round, higher and shorter. */
const VO=(()=>{
 const G=(v,t,dl,at=.002)=>{const n=AC.currentTime+dl,g=AC.createGain();g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(v,n+at);g.gain.exponentialRampToValueAtTime(.0008,n+t);g.connect(bus.gun);return[g,n]},
 nz=(t,v,a,b,Q=1,dl=0,ty='bandpass',at)=>{if(v<.004)return;const[g,n]=G(v*(ty=='bandpass'?1+Q*.25:1),t,dl,at),s=AC.createBufferSource(),f=AC.createBiquadFilter();s.buffer=nB;s.loop=true;f.type=ty;f.Q.value=Q;f.frequency.setValueAtTime(a,n);f.frequency.exponentialRampToValueAtTime(Math.max(40,b),n+t);s.connect(f).connect(g);s.start(n,R());s.stop(n+t+.02)},
 os=(a,b,t,v,w='sine',dl=0,at,lp)=>{if(v<.004)return;const[g,n]=G(v,t,dl,at),o=AC.createOscillator();o.type=w;o.frequency.setValueAtTime(a,n);o.frequency.exponentialRampToValueAtTime(Math.max(20,b),n+t);if(lp){const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(lp,n);f.frequency.exponentialRampToValueAtTime(lp*.18,n+t);o.connect(f).connect(g)}else o.connect(g);o.start(n);o.stop(n+t+.02)},
 fm=(c,r,i0,i1,t,v,dl=0,c2=c,w='sine')=>{if(v<.004)return;const[g,n]=G(v,t,dl),o=AC.createOscillator(),m=AC.createOscillator(),q=AC.createGain();o.type=w;o.frequency.setValueAtTime(c,n);o.frequency.exponentialRampToValueAtTime(Math.max(20,c2),n+t);m.frequency.value=c*r;q.gain.setValueAtTime(c*r*i0,n);q.gain.exponentialRampToValueAtTime(Math.max(.01,c*r*i1),n+t);m.connect(q).connect(o.frequency);o.connect(g);o.start(n);m.start(n);o.stop(n+t+.02);m.stop(n+t+.02)};
 /* f note, v loudness, k length, h a number that belongs to the design */
 return{
 a(f,v,k){os(f*2,f*.98,.5*k,v*.4,'sawtooth',0,.001,f*9);os(f*2.01,f,.42*k,v*.25,'triangle',.01);nz(.22*k,v*.5,900,5200,1.6,.02)},
 b(f,v,k){fm(f*1.5,3.51,3,.05,1.5*k,v*.34);fm(f*3.01,1.41,1.2,.02,.8*k,v*.16)},
 c(f,v,k){os(f*.55,24,.7*k,v*.95,'sine');nz(1.1*k,v*.75,900,70,.5,0,'lowpass');nz(.05,v*.5,5000,1500,.7)},
 d(f,v,k,h){for(let i=0;i<2+h%3;i++)os(f*(1.1-i*.17),f*.4,.3*k,v*(.6-i*.12),'sine',i*.085*k);nz(.03,v*.4,2600,900,.8)},
 e(f,v,k,h){for(let i=0;i<8;i++)os(f*(1+((h>>>i)&3)*1.3),f*(.5+((h>>>i+2)&3)),.034*k,v*.22,'square',i*.03*k);nz(.24*k,v*.4,6500,2500,5)},
 f(f,v,k){nz(.95*k,v*.75,260,1500,.8,0,'lowpass',.09);nz(.7*k,v*.35,1200,3800,1.4,.05,'bandpass',.12);os(f*.5,f*.3,.6*k,v*.3,'sawtooth',0,.05,500)},
 g(f,v,k,h){for(let i=0;i<9;i++){const q=f*4*(1+((h*(i+3))%17)/9);os(q,q*.995,(.16+((h>>>i)&3)*.13)*k,v*.12,'sine',.008+i*i*.0045)}nz(.09,v*.6,7500,5000,2)},
 h(f,v,k){for(const[m,d]of[[1,0],[1.5,.01],[2,.018],[2.5,.03]])os(f*m,f*m*.985,.55*k,v*.17,'sawtooth',d,.02,f*7)},
 i(f,v,k,h){let t=0;for(let i=0;i<7;i++){nz(.022,v*(.7-i*.07),3200+((h>>>i)&7)*600,2400,9,t);t+=(.012+((h>>>i*2)&3)*.017)*k}os(f*6,f*5.2,.3*k,v*.1,'sine',.03)},
 j(f,v,k){fm(f*.6,.5,9,2,.7*k,v*.5,0,f*.36,'sawtooth');nz(.5*k,v*.3,700,240,2)},
 k(f,v,k,h){for(let i=0;i<4;i++)fm(f*(3+((h>>>i)&3)),2.76,2,.1,.07,v*.24,i*.055*k);fm(f*2,1.73,4,.1,.4*k,v*.24,.2*k)},
 l(f,v,k){os(f*14,f*.9,.26*k,v*.36,'sawtooth',0,.001,9000);os(f*9,f*.6,.34*k,v*.24,'square',.012,.001,5000)},
 m(f,v,k,h){const N=[1,1.25,1.5,2,2.25,2.5,3];for(let i=0;i<5;i++){const q=f*2*N[(h>>>i*2)%7];fm(q,4,.8,.01,.42*k,v*.2,i*.062*k)}},
 n(f,v,k){nz(.24*k,v*.6,300,5200,2.5,0,'bandpass',.2*k);os(f*.4,f*2.2,.24*k,v*.3,'sine',0,.18*k);os(f*.5,28,.5*k,v*.8,'sine',.24*k);nz(.1,v*.5,3000,500,.7,.24*k)},
 o(f,v,k){for(const m of[1,1.26,1.5,2.01])os(f*m,f*m*1.004,1.15*k,v*.15,'sine',0,.09*k);for(const m of[1.005,1.504])os(f*m*2,f*m*2,.95*k,v*.06,'triangle',.03,.12*k)},
 p(f,v,k,h){for(let i=0;i<3+h%3;i++)os(f*(1+i*.23),f*(3.2+i*.5),.07*k,v*(.5-i*.07),'sine',i*.06*k);nz(.03,v*.4,1800,900,3)},
 q(f,v,k){fm(f*2.1,1,4.5,2,.13*k,v*.3,0,f*2.9);fm(f*1.9,1,5,1.5,.22*k,v*.34,.14*k,f*1.2)},
 r(f,v,k){os(f,f*9,.17*k,v*.26,'sawtooth',0,.12*k,7000);nz(.06,v*.8,9000,3500,1,.17*k);os(f*5,f*.5,.4*k,v*.3,'square',.17*k,.001,4200);nz(.5*k,v*.2,6000,1500,6,.18*k)},
 s(f,v,k,h){const N=[2,1.782,1.5,1.335,1.125,1];for(let i=0;i<4;i++){const q=f*N[(i+h)%6];os(q,q*.994,.45*k,v*.26,'triangle',i*.05*k,.001);os(q*2,q*1.98,.16*k,v*.12,'sawtooth',i*.05*k,.001,q*6)}},
 t(f,v,k,h){for(let i=0;i<6;i++)nz(.035,v*(.9-i*.1),5200-i*500,1600,1,((h>>>i)&3)*.02+i*.034);nz(1.5*k,v*.75,320,60,.6,.05,'lowpass',.05);os(f*.35,22,1.1*k,v*.5,'triangle',.04)},
 u(f,v,k,h){os(f*.8,40,.36*k,v*.7,'sine');nz(.55*k,v*.6,420,130,1.5,0,'lowpass');for(let i=0;i<6;i++){const q=f*(1.6+((h>>>i)&7)*.35);os(q,q*2.1,.055,v*.17,'sine',.1+i*.062*k)}},
 v(f,v,k){nz(.09*k,v*.8,700,3400,4);nz(.08*k,v*.8,3400,600,4,.095*k);nz(.12*k,v*.7,800,4200,4,.19*k);os(f*.5,f*.5,.22*k,v*.42,'sine',.32*k)},
 w(f,v,k){nz(.13*k,v*.85,1500,9500,2.4,0,'bandpass',.1*k);nz(.045,v*1.1,8000,3000,.8,.125*k);fm(f*5,1.34,1.5,.02,.6*k,v*.12,.13*k)},
 x(f,v,k){for(const m of[1,1.19,1.5])os(f*2.2*m,f*2.1*m,.42*k,v*.13,'triangle',m*.01,.03);nz(.5*k,v*.42,3800,2600,1.2,.02,'highpass',.03);os(f*2.2,f*2.3,.3*k,v*.12,'triangle',.46*k,.02)},
 y(f,v,k,h){for(let i=0;i<4;i++){const q=f*(5+((h>>>i)&3));os(q,q*(i%2?1.7:.62),.06*k,v*.2,'sine',i*.075*k,.008)}},
 z(f,v,k){os(f*3.2,26,.95*k,v*.85,'sine');os(f*6.4,50,.4*k,v*.22,'square',0,.001,1800)}}})();
/* two instruments and a note for each design */
const VOX={x8:['z','j',62],obsid:['z','d',84],alloy:['n','i',330],singu:['z','u',68],tide:['h','a',210],issue:['d','k',160],range:['p','w',210],dune:['w','d',150],moss:['d','f',120],hazard:['e','x',240],weave:['k','w',190],frostb:['i','n',260],clock:['k','m',330],tree:['a','d',130],ice:['i','g',300],storm:['t','e',110],slate:['d','i',100],coralr:['f','x',180],bonew:['w','p',280],checkm:['k','d',220],trace:['e','y',300],pearl:['b','u',290],cyber:['e','l',350],reef:['u','m',200],glitch:['e','v',420],celest:['b','o',250],royal:['h','b',230],toxic:['u','q',150],mirror:['g','w',310],zebra:['d','a',180],dusk:['o','a',160],bloom:['s','y',330],bone:['k','j',140],infern:['f','j',95],dragon:['j','f',120],void:['n','z',85],bubble:['p','u',320],lime:['p','q',260],snow:['n','i',180],violet:['l','o',190],ruby:['g','h',240],sapph:['b','g',210],emer:['s','b',220],rose:['o','m',290],tiger:['j','w',170],leo:['j','a',210],vanta:['z','n',70],candy:['m','p',390],rail:['r','e',130],koi:['s','u',250],mint:['y','p',230],brick:['c','d',110],ocean:['u','c',130],sakc:['a','w',200],digi:['v','e',250],giraf:['a','q',110],ameth:['g','o',200],tart:['h','q',175],sax:['h','s',155],honey:['q','y',280],neon:['l','m',270],blocks:['k','p',290],sand:['n','a',145],seraph:['o','b',330],lant:['x','s',240],mecha:['k','r',120],piano:['m','c',262],ronin:['w','s',185],auror:['o','y',220],carou:['m','x',311],tesser:['v','n',330],nova:['z','c',140],merc:['u','l',390],
 x1:['z','o',98],x2:['y','f',210],x3:['b','m',370],x4:['j','u',75],x5:['w','m',300],x6:['g','z',230],x7:['r','z',105],cherry:['d','a',145],navy:['c','x',175],plum:['p','o',235],clay:['g','d',125],cow:['h','d',95],melon:['p','c',185],denim:['v','k',215],marble:['i','c',150],copper:['b','k',165],yukata:['s','w',275],bamb:['m','a',205],typer:['k','e',385],tea:['b','p',410],cardb:['q','d',135],skate:['w','k',240],rocket:['r','t',280],peacock:['y','h',320],beacon:['x','t',90],disco:['z','m',220],ghost:['o','j',105],moth:['y','b',360],kalei:['m','g',340],y1:['p','b',350],y2:['u','s',340],y3:['m','i',440],y4:['v','h',165],y5:['x','c',200]};
const vHash=id=>[...id].reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619)>>>0,2166136261);
function voice(sk,v,p,dl){if(!AC)return;const h=vHash(sk.id),[a,b,f]=VOX[sk.id]||['abcdefghijklmnopqrstuvwxyz'[h%26],'zyxwvutsrqponmlkjihgfedcba'[(h>>>5)%26],110+h%260],j=jx(.02);if(p){VO[b](f*1.55*j,v*.8,.62,h>>>3);if(v>.2)setTimeout(()=>AC&&VO[a](f*1.95,v*.34,.4,h>>>7),55)}else{VO[a](f*j,v*.95,1,h);if(v>.2)setTimeout(()=>AC&&VO[b](f*.75,v*.36,.9,h>>>9),95)}}
{/* the shot: a short real crack that differs in weight and colour, then the voice on top */
 SND.shot=(sk,v=1,p)=>{if(!AC)return;const h=vHash(sk.id),j=jx(),w=(h%9)/8,c=((h>>>4)%9)/8,rk=sk.gift?5:RANK.indexOf(sk.rar);tone(2600*j,900,.012,.12*v,'square',0,'gun');
  if(p){hiss(.045+.02*w,.6*v,(6200+4200*c)*j,2400,0);hiss(.13+.12*w,.34*v,(2800+2600*c)*j,240,.004);tone((190+90*c)*j,48,.13,.42*v,'triangle',.002,'gun')}
  else{hiss(.04+.02*w,.72*v,(7600+5200*c)*j,3200,0);hiss(.2+.2*w,.42*v,(3600+3000*c)*j,150,.004);if(rk<2)hiss(1.2+.6*w,.13*v,1000,70,.07);tone((120+60*c)*j,30,.26+.14*w,.5*v,'sine',.002,'gun')}
  voice(sk,v*(rk<1?.55:rk<2?.7:.85),p)};
 /* the bolt, the draw and the kill speak with the same voice, only quieter */
 SND.bolt=()=>{const h=vHash(me?.cur?.id||'issue'),a=1000+h%900,b=1.1+((h>>>6)%6)*.12;tone(a,a*.5,.03,.09,'square',0,'gun');hiss(.05,.17,3600+(h>>>3)%2600,1500);tone(a*.62,a*.62*b,.035,.09,['square','triangle','sawtooth'][(h>>>9)%3],.17,'gun');hiss(.05,.18,3000+(h>>>5)%2400,1200,.18)};}
