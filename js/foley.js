/* Theme sounds. FO holds sixty small sound makers: real things (a clock, water, paper, a train) and instruments.
   SCORE says, for every design, what is heard while reloading (r), when it gets somebody (k) and when it is drawn (d).
   One step is  name + time in % ( ^ semitones up or down ) ( * loudness 1 to 9, 5 is normal ). */
const FO=(()=>{const now=()=>AC.currentTime,gn=(v,n,t,at)=>{const g=AC.createGain();g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(Math.max(.0002,v),n+at);g.gain.exponentialRampToValueAtTime(.0008,n+t);g.connect(bus.gun);return g},
 N=(v,t,a,b=a,Q=1,d=0,ty='bandpass',at=.003)=>{const n=now()+d,s=AC.createBufferSource(),f=AC.createBiquadFilter();s.buffer=nB;s.loop=true;f.type=ty;f.Q.value=Q;f.frequency.setValueAtTime(Math.min(a,1.9e4),n);f.frequency.exponentialRampToValueAtTime(clamp(b,40,1.9e4),n+t);s.connect(f).connect(gn(v*(ty=='bandpass'?1.3+Q*.3:1),n,t,at));s.start(n,R());s.stop(n+t+.02)},
 O=(v,t,a,b=a,w='sine',d=0,at=.003,vib=0,vr=6)=>{const n=now()+d,o=AC.createOscillator();o.type=w;o.frequency.setValueAtTime(a,n);o.frequency.exponentialRampToValueAtTime(Math.max(20,b),n+t);if(vib){const l=AC.createOscillator(),g=AC.createGain();l.frequency.value=vr;g.gain.value=a*vib;l.connect(g).connect(o.frequency);l.start(n);l.stop(n+t+.02)}o.connect(gn(v,n,t,at));o.start(n);o.stop(n+t+.02)},
 F=(v,t,c,r,i,d=0,e=.05,c2=c,at=.002)=>{const n=now()+d,o=AC.createOscillator(),m=AC.createOscillator(),q=AC.createGain();o.frequency.setValueAtTime(c,n);o.frequency.exponentialRampToValueAtTime(Math.max(20,c2),n+t);m.frequency.value=c*r;q.gain.setValueAtTime(c*r*i,n);q.gain.exponentialRampToValueAtTime(Math.max(.01,c*r*i*e),n+t);m.connect(q).connect(o.frequency);o.connect(gn(v,n,t,at));o.start(n);m.start(n);o.stop(n+t+.02);m.stop(n+t+.02)},
 L=(v,t,a,lp,w='sawtooth',d=0,at=.02,vib=0,lp2=lp)=>{const n=now()+d,o=AC.createOscillator(),f=AC.createBiquadFilter();o.type=w;o.frequency.value=a;f.type='lowpass';f.Q.value=3;f.frequency.setValueAtTime(lp,n);f.frequency.exponentialRampToValueAtTime(lp2,n+t);if(vib){const l=AC.createOscillator(),g=AC.createGain();l.frequency.value=5.6;g.gain.value=a*vib;l.connect(g).connect(o.frequency);l.start(n);l.stop(n+t)}o.connect(f).connect(gn(v,n,t,at));o.start(n);o.stop(n+t+.02)},T=n=>[...Array(n).keys()];
 /* v loudness, p pitch factor (1 = as written) */
 return{
 tk(v,p){F(v*.5,.045,2300*p,2.7,2);N(v*.4,.02,5200*p,3000,3)},                                                    // clock tick
 wi(v,p){T(9).forEach(i=>{F(v*.28,.03,(1100+i*90)*p,3.1,2.4,i*.045);N(v*.25,.012,6200,4200,3,i*.045)})},           // winding a key
 cu(v,p){O(v*.34,.1,690*p,650*p,'square',0,.004);O(v*.4,.22,545*p,520*p,'triangle',.16,.004)},                       // cuckoo
 dr(v,p){O(v*.55,.07,620*p,1500*p);O(v*.22,.05,1100*p,2300*p,'sine',.05)},                                         // water drop
 po(v,p){N(v*.7,.7,900*p,480*p,2,0,'bandpass',.08);T(9).forEach(i=>O(v*.22,.06,(380+((i*137)%400))*p,(800+((i*211)%700))*p,'sine',i*.065))},// pouring
 bu(v,p){T(7).forEach(i=>O(v*.32,.05,(260+((i*173)%420))*p,(620+((i*173)%420)*1.9)*p,'sine',i*.05))},              // bubbles
 sh(v,p){N(v*.9,.5,500*p,2600*p,.7,0,'lowpass',.02);N(v*.4,.8,3800,900,.8,.08,'highpass',.1)},                      // splash
 co(v,p){F(v*.4,.5,1980*p,1.51,.7);F(v*.4,.7,2640*p,1.51,.7,.07)},                                                 // coin
 pa(v,p){T(8).forEach(i=>N(v*(.35+((i*7)%5)*.12),.03+((i*3)%4)*.012,(2600+((i*911)%4200))*p,1800,1.4,i*.04+((i*5)%3)*.008))},// paper
 te(v,p){N(v*.8,.26,1400*p,6200*p,1.1,0,'bandpass',.16)},                                                         // tearing
 gl(v,p){F(v*.3,.7,2700*p,2.76,.6);F(v*.2,.5,4100*p,1.7,.4,.01)},                                                  // glass clink
 br(v,p){N(v*.9,.12,7000*p,3800,1);T(8).forEach(i=>F(v*.2,.2+((i*3)%4)*.1,(2100+((i*1237)%4200))*p,2.3,.5,.02+i*.032))},// glass breaks
 cr(v,p){T(5).forEach(i=>N(v*(.8-i*.08),.05,(1500+((i*577)%1500))*p,700,1.1,i*.038))},                             // crunch
 ic(v,p){T(4).forEach(i=>{N(v*.7,.018,(5200-i*600)*p,3000,6,i*i*.02);F(v*.18,.16,(3100-i*330)*p,1.41,.8,i*i*.02)})}, // ice cracks
 ty(v,p){T(6).forEach(i=>O(v*.22,.035,[880,1175,988,1319,784,1568][i]*p,[880,1175,988,1319,784,1568][i]*p,'square',i*.05))},// computer
 mo(v,p){T(5).forEach(i=>L(v*.22,.08,[1200,2200,1400,2600,900][i]*p,6000,'square',i*.075));N(v*.4,.22,2400*p,3600*p,3,.38)},// modem
 zp(v,p){T(6).forEach(i=>{L(v*.42,.03,(90+((i*61)%160))*p,7000,'sawtooth',i*.034+((i*7)%3)*.01);N(v*.45,.02,6800,3500,2,i*.034)})},// spark
 th(v,p){N(v*1.1,.05,5200*p,1500,.8);N(v*.9,1.2,340*p,70,.6,.03,'lowpass',.04);O(v*.6,.9,60*p,25,'triangle',.03)},   // thunder
 en(v,p){L(v*.5,.5,62*p,300,'sawtooth',0,.05,0,1900);L(v*.4,.5,93*p,300,'square',0,.05,0,1500);N(v*.2,.4,900,2200,1,.05)},// engine
 gr(v,p){F(v*.6,.55,95*p,.52,9,0,.4,62*p,.04);N(v*.3,.45,650*p,260,2,.02,'bandpass',.05)},                          // growl
 ro(v,p){F(v*.55,.8,150*p,.51,8,0,.5,70*p,.07);N(v*.7,.8,900*p,240,1.2,.02,'bandpass',.09);O(v*.4,.7,80*p,45*p,'sawtooth',.02,.06)},// roar
 bi(v,p){T(3).forEach(i=>O(v*.32,.09,[2600,3100,2300][i]*p,[3600,2400,3900][i]*p,'sine',i*.12,.015))},             // bird
 sz(v,p){N(v*.6,.6,5200*p,7600*p,.8,0,'highpass',.03);T(7).forEach(i=>N(v*.4,.012,3000,1800,3,i*.07+((i*5)%3)*.017))}, // sizzle
 fi(v,p){N(v*1.1,.5,240*p,1500*p,.7,0,'lowpass',.09);N(v*.4,.45,900*p,3000,1.2,.04,'bandpass',.1)},                 // flames whoosh
 ch(v,p){T(6).forEach(i=>F(v*.24,.09,(1700+((i*431)%1300))*p,2.4,1.2,i*.045+((i*3)%2)*.012))},                      // chain
 sa(v,p){N(v*.65,.62,6200*p,4200*p,.9,0,'highpass',.12)},                                                          // sand runs
 be(v,p){F(v*.45,1,1568*p,3.5,.8);F(v*.15,.6,3136*p,1.4,.4)},                                                      // small bell
 go(v,p){F(v*.6,2,146*p,1.41,3,0,.1);F(v*.3,1.6,220*p,2.37,2,.01,.1);O(v*.35,1.4,73*p,72*p)},                      // gong
 cl(v,p){for(const d of[0,.011,.022])N(v*.7,.03,1500*p,1200,1.6,d);N(v*.5,.12,1500*p,900,1.4,.03)},                // clap
 sn(v,p){N(v*.6,.13,3200*p,2100,.7);O(v*.5,.09,230*p,150*p,'triangle')},                                           // snare
 ki(v,p){O(v*1.1,.24,150*p,42*p);N(v*.3,.012,3500,1500,1)},                                                        // kick
 hi(v,p){N(v*.4,.05,9000*p,9000,1,0,'highpass')},                                                                  // hi hat
 wh(v,p){N(v*.8,.24,700*p,3600*p,1.6,0,'bandpass',.12)},                                                           // whoosh
 sw(v,p){N(v*.5,.1,2600*p,9000,2.4,0,'bandpass',.05);F(v*.3,.75,3300*p,1.34,1,.05,.02)},                           // sword drawn
 zi(v,p){T(12).forEach(i=>N(v*.35,.016,(1800+i*190)*p,2600,3,i*.019))},                                            // zipper
 lo(v,p){F(v*.55,.07,420*p,2.2,3);N(v*.5,.03,2600*p,1200,1.5);F(v*.3,.06,900*p,1.8,2,.05)},                         // latch
 hb(v,p){for(const d of[0,.17])O(v*(d?.7:1),.16,82*p,46*p,'sine',d)},                                              // heartbeat
 ca(v,p){T(10).forEach(i=>N(v*.35,.012,(3600+i*110)*p,2400,2,i*.021))},                                            // cards riffled
 cm(v,p){N(v*.6,.02,4600*p,2600,2);N(v*.6,.026,3100*p,1800,2,.075);O(v*.14,.3,5200*p,5900*p,'sine',.1,.05)},        // camera
 sp(v,p){T(4).forEach(i=>N(v*.45,.02,3800*p,2400,5,i*.06));N(v*.6,.34,7600*p,6200,.8,.27,'highpass',.03)},          // spray can
 sq(v,p){F(v*.45,.13,980*p,1,3.4,0,.5,1500*p);F(v*.4,.16,1300*p,1,3.6,.13,.4,820*p)},                              // squeaky toy
 pp(v,p){O(v*.6,.05,420*p,1500*p);N(v*.4,.02,2400*p,1200,2)},                                                      // pop
 px(v,p){O(v*.24,.07,988*p,988*p,'square');O(v*.24,.32,1319*p,1319*p,'square',.07)},                               // arcade coin
 pu(v,p){T(5).forEach(i=>O(v*.22,.05,[523,659,784,1047,1319][i]*p,[523,659,784,1047,1319][i]*p,'square',i*.05))},   // arcade up
 lz(v,p){O(v*.35,.22,2400*p,180*p,'sawtooth');O(v*.25,.22,1800*p,140*p,'square',.01)},                             // laser
 st(v,p){N(v*.9,.06,500*p,220,1,0,'lowpass');F(v*.5,.12,190*p,1.6,2.5)},                                           // stamp, thud
 wd(v,p){F(v*.6,.09,560*p,1.47,1.3);N(v*.3,.018,2200*p,1100,2)},                                                   // wood knock
 ck(v,p){T(3).forEach(i=>L(v*.25,.13,(210+i*34)*p,1500*p,'sawtooth',i*.1,.03,.03))},                               // creak
 ho(v,p){for(const m of[1,1.26,1.5])L(v*.24,.5,233*p*m,1900,'sawtooth',0,.03)},                                    // horn chord
 tr(v,p){for(const m of[1,1.19,1.41])O(v*.22,.55,555*p*m,549*p*m,'triangle',0,.05,.006);N(v*.3,.55,3600,2600,1,0,'highpass',.05)},// train whistle
 cf(v,p){T(4).forEach(i=>N(v*(i%2?.5:.85),.09,900*p,420,.9,i*.115))},                                              // chuff chuff
 vi(v,p){N(v*.7,.09,800*p,3600*p,4);N(v*.7,.08,3600*p,700*p,4,.095);N(v*.6,.12,900*p,4400*p,4,.185)},               // record scratch
 mu(v,p){N(v*.7,.4,300*p,140*p,1.4,0,'lowpass',.03);F(v*.35,.3,110*p,.7,4,.05,.2,70*p,.04)},                        // mud
 fr(v,p){T(2).forEach(i=>F(v*.5,.15,180*p,.17,9,i*.18,.7,240*p,.02))},                                             // frog
 me(v,p){O(v*.35,.42,620*p,480*p,'sawtooth',0,.09,.05,5)},                                                         // meow
 ow(v,p){O(v*.4,.22,430*p,400*p,'triangle',0,.05,.02);O(v*.4,.4,430*p,360*p,'triangle',.3,.07,.03)},              // owl
 bz(v,p){L(v*.4,.42,215*p,1800,'sawtooth',0,.08,.05);L(v*.3,.42,221*p,1600,'sawtooth',0,.08,.06)},                 // bee
 se(v,p){T(3).forEach(i=>{N(v*.4,.03,5200*p,3600,4,i*.09);F(v*.13,.08,(4100+i*500)*p,2,.7,i*.09)})},              // scissors
 ea(v,p){N(v*.7,.04,2100*p,900,1.4);T(3).forEach(i=>N(v*.45,.03,(1700-i*200)*p,800,1.6,.07+i*.05))},               // bite
 dd(v,p){T(4).forEach(i=>O(v*(.45+i*.15),.18,(120+(i%2)*28)*p,58*p,'sine',i*.09))},                               // war drums
 ma(v,p){N(v*.45,.4,5200*p,6400*p,5,0,'bandpass',.18);O(v*.25,.45,90*p,260*p,'triangle',0,.25)},                   // servo
 sc(v,p){O(v*.13,.5,2093*p,4186*p,'sine',0,.1);T(6).forEach(i=>O(v*.13,.22,2093*p*[1,1.25,1.5,2,2.5,3][i],2093*p*[1,1.25,1.5,2,2.5,3][i],'sine',i*.045))},// magic glitter
 ah(v,p){for(const m of[1,1.25,1.5,2])O(v*.17,1.1,392*p*m,393*p*m,'triangle',0,.18,.005,5);},                      // choir
 dk(v,p){O(v*.7,1,58*p,30);F(v*.3,.9,110*p,1.06,3,.02,.5)},                                                       // dark drone
 rv(v,p){N(v*.8,.5,300*p,5200*p,1.6,0,'bandpass',.46);O(v*.3,.5,110*p,520*p,'sine',0,.45)},                        // sucked in
 cn(v,p){O(v*1.1,.7,120*p,26);N(v,.9,1300*p,70,.6,0,'lowpass')},                                                   // boom
 /* instruments: middle C is 523 at p = 1 */
 Pi(v,p){for(const[m,a,t]of[[1,.4,1],[2,.2,.6],[3,.1,.35],[4.02,.05,.2]])O(v*a,t,523*p*m,523*p*m,m<2?'triangle':'sine',0,.002)},
 Gu(v,p){L(v*.6,.8,262*p,3800,'sawtooth',0,.002,0,350);O(v*.2,.5,524*p,522*p,'triangle')},
 Ko(v,p){L(v*.55,.6,523*p,6200,'sawtooth',0,.001,0,500);O(v*.35,.7,530*p,520*p,'triangle')},
 Vn(v,p){L(v*.36,.5,523*p,3200,'sawtooth',0,.07,.009);L(v*.2,.5,525*p,2400,'sawtooth',0,.08,.01)},
 Fl(v,p){O(v*.42,.4,523*p,523*p,'sine',0,.05,.01,5);N(v*.16,.36,1050*p,1050*p,7,0,'bandpass',.05)},
 Sx(v,p){L(v*.42,.44,262*p,1700,'sawtooth',0,.04,.013,1000);L(v*.26,.44,263*p,2600,'square',0,.05,.013)},
 Xy(v,p){F(v*.5,.28,1046*p,3.9,.7);O(v*.2,.1,2092*p,2092*p)},
 Mb(v,p){F(v*.6,.4,523*p,4,.5);O(v*.3,.3,262*p,262*p)},
 Or(v,p){for(const[m,a]of[[1,.3],[2,.2],[3,.12],[.5,.25]])O(v*a,.75,523*p*m,523*p*m,'sine',0,.03)},
 Br(v,p){L(v*.4,.42,262*p,600,'sawtooth',0,.05,.004,3600);L(v*.3,.42,264*p,600,'sawtooth',0,.05,.004,3000)},
 Bp(v,p){L(v*.22,.5,466*p,3600,'sawtooth',0,.02,.003);L(v*.2,.7,233*p,1500,'sawtooth',0,.03)},
 Bs(v,p){L(v*.75,.4,87*p,900,'sawtooth',0,.004,0,180);O(v*.5,.35,87*p,87*p)},
 Sy(v,p){L(v*.35,.3,523*p,5600,'square',0,.004,0,600);L(v*.3,.3,527*p,5600,'sawtooth',0,.004,0,600)},
 Hp(v,p){O(v*.42,.8,523*p,523*p,'triangle',0,.002);O(v*.12,.4,1046*p,1046*p)}}})();
const SCORE={
 issue:['lo8 zi30 lo68^-3 wd88','st0 lo20','lo0 zi25'],range:['pp6 be30^5 be44^5 lo68 be84^12','be0^7 be14^7 be28^12 cl45','be0^5 pp20'],dune:['wh4^-5 sa22 st66 wh84^-3','wh0^-7 sa10 dd45^-3','sa0*4 wd40'],
 moss:['mu6 fr34 cr66 fr86^4','fr0 mu14 fr40^5 fr58^-3','mu0 fr40'],hazard:['ho6^7*3 ho22^7*3 st66 ho84^12*3','ho0^9 ho18^4 ho36^9 st55','ho0^9*4'],weave:['zi6 te28 lo66 en82^7','en0^5 zi30 en45^12','zi0 lo50'],
 frostb:['ic6 ic26^4 cr64 wh84^4','ic0 br14^5 wh40^5','ic0^3 wh30'],clock:['wi6 tk36 tk46 tk56 lo67 cu82','tk0 tk10 tk20 cu32 be60 be76','wi0*4 tk60'],tree:['ck6 wd34^-3 wd48^2 pa66 bi82','ck0 cr22 bi48 bi70^3','ck0*4 pa40'],
 slate:['st6^-5 cr30^-5 st66^-7 st84^-3','st0^-7 cr14^-7 cr36^-3 st60','cr0^-5 st40'],coralr:['sz6 fi34 pp66 sz80^3','sz0 fi10 cn40^5 sz60','sz0*4 pp40'],bonew:['se6^-7 cl30 pa44^-4 cl68 se86^-4','cl0 pa10 cl40 cl55','se0^-7 cl50*3'],
 checkm:['wd8 wd26^3 ca42 wd68^-4 wd84^7','wd0 wd14^3 wd28^7 st44 cl60','wd0 ca20'],trace:['ty6 ma32^5 ty58^5 be80^14','ty0^7 lz28 be55^12','ty0 ma30'],pearl:['dr8 Hp26^7 Hp40^11 Hp54^14 gl68 Hp84^19','Hp0^7 Hp9^11 Hp18^14 Hp27^19 dr50','dr0 Hp30^14'],
 cyber:['ty6 mo28 ty64^-5 px82^-5','mo0 ty40 ty60^7 lz80','ty0*4 mo30*3'],reef:['bu6 dr32 dr44^5 cr64 sh82*3','sh0 bu24 dr56 dr68^7','bu0 dr50'],royal:['Br6 Br26^4 ch44 Br66^7 Br80^12','Br0^7 Br12^7 Br24^7 Br36^12 cl60','Br0^7 Br30^12'],
 toxic:['mu6 bu30^-7 sz58^-5 bu82^-4','bu0^-7 sz20 mu45 bu70^-3','mu0 sz30*4'],mirror:['gl6 gl24^4 gl42^7 cm64 gl86^12','br0 gl34^5 cm60','gl0^5 cm30'],zebra:['dd4^5 dd36^7 st68 dd80^9','dd0^5 dd28^7 me60^-9','dd0^7'],
 dusk:['ow6 Fl34^-5 Fl48^-2 Fl66^2 ow84^3*3','Fl0^7 Fl12^3 Fl24 ow44','ow0*4'],bloom:['Hp6^4 bi24 Hp42^7 pa62 Hp82^12','bi0 Hp18^12 Hp28^7 Hp38^16 bi62^4','bi0 Hp35^12'],bone:['cl4^7 Xy18 Xy28^3 Xy38^-2 Xy48^5 cr66 Xy86^12','Xy0^12 Xy8^9 Xy16^5 Xy24^3 Xy32 cr46 cl62','Xy0 Xy12^3 Xy24^6'],
 bubble:['bu6^7 pp34 pp44^4 pp54^8 sq78^5','pp0 pp9^3 pp18^6 pp27^9 pp36^12 sq52','bu0^9 pp45'],lime:['ea6 dr30^4 sh48*3 ea68^3 pp86^7','ea0 sh12 dr50^7 dr62^3','ea0 dr40^5'],snow:['cr4 cr22^3 wh44^4 cr68 be86^5*3','cr0 wh14 be34^5 be44^5 be54^5','cr0 be35^5*3'],
 violet:['Sy6^-5 zp32^9*3 Sy50^2 lo68 Sy84^7','Sy0^7 Sy12^10 Sy24^14 lz40^5','Sy0^2 Sy25^9'],ruby:['gl4^-5 Hp26^2 Hp38^5 gl66^-3 sc80^-3','br0^-5 sc30^-3 Hp60^14','gl0^-5 sc30*4'],sapph:['gl4^2 dr28^-4 be46^-5 gl66^4 be82^2','be0^-5 be14^2 br30^3 be60^7','be0^-5 gl30^5'],
 emer:['ch6 gl30^9 Gu48^4 Gu58^7 gl68^10 Gu84^12','gl0^9 Gu14^12 Gu24^7 Gu34^16 ch60','gl0^9 Gu40^7'],rose:['Vn6 gl34^7 Vn44^4 Vn66^7 Vn82^12','Vn0^7 Vn18^11 Vn36^14 gl60^9','Vn0^4 gl45^7'],tiger:['gr6 cr36^-4 gr58^4 ro80*4','ro0 cr44 gr62^3','gr0'],leo:['me6^-12 gr30^7 dd48^3 me80^-7*4','gr0^7 ro20^5 dd55^4','me0^-10'],
 vanta:['rv6^-7 hb44 lo68^-9 hb84','rv0^-5 dk40 hb60','hb0 rv30*3'],candy:['ea6^5 sq28^7 px52^4 pp68^9 pu80^3','pu0^5 pp30^9 pp40^12 sq56^7','px0^7 ea35^5'],rail:['ma4 zp30 zp46^4 lo67^-4 zp82^7','zp0 th22^5 zp60^7','ma0 zp45*3'],
 koi:['sh6*3 Ko28^2 Ko38^4 Ko48^9 dr66 Ko82^14','sh0 Ko20^14 Ko30^9 Ko40^4 Ko50^2 dr70','dr0 Ko25^9'],mint:['wh6^7 ea32^7 Xy52^12 Xy62^16 wh82^9','wh0^9 Xy20^12 Xy28^16 Xy36^19 ea60^7','wh0^7 Xy35^16'],brick:['st4 st26^3 cr46^-3 st67^-3 wd86^-5','cn0^3 st30 st44^-2 cr58','st0 st30^3'],
 ocean:['sh4 ch34^-5 ho62^-9*3 sh82*3','ho0^-9 sh30 ch60^-4','ch0^-5 sh30*4'],sakc:['pa4 pa24^-4 Gu48^-5 Gu58^2 cr68 Gu84^7','pa0 Gu18^2 Gu28^7 Gu38^11 pa62','pa0 Gu40^-5'],digi:['px6^-7 px28^-3 ty48^-7 st67 pu82^-7','pu0^-7 lz34^-5 px60^5','px0^-5'],
 giraf:['ea4^-4 pa22 Mb42 Mb52^5 st68^3 Mb84^10','Mb0^12 Mb9^10 Mb18^5 Mb27^7 Mb36 ea60^-4','Mb0 Mb18^7'],ameth:['ic6^-5 Or30^-3 Or48^4 gl67^-7 Or82^9*3','br0^-3 Or24^-3 Or34^4 Or44^9','Or0^4*3 gl30^-4'],tart:['Bp4 Bp24^2 Bp42^4 dd62 Bp82^7','Bp0^7 Bp16^4 Bp32^9 dd55','Bp0^4'],
 sax:['Sx4^5 Sx20^8 Sx34^10 hi50 hi58 Sx68^12 Sx84^15','Sx0^15 Sx12^12 Sx24^17 Sx40^10 sn60 ki70','hi0 Sx15^10'],honey:['bz6 mu36^5 bz58^4 pp68 bz84^7','bz0^5 bz22^9 bz44^2 mu66^4','bz0^3'],neon:['zp4^7*3 Sy28 Sy38^3 Sy48^7 lo67 Sy82^10','zp0^5 Sy16^12 Sy26^7 Sy36^15 br60*3','zp0*3 Sy35^7'],
 blocks:['wd4^7 wd18^9 wd32^12 sq50 wd68^4 pu84','wd0^12 wd7^9 wd14^5 wd21^2 wd28^-2 sq46','wd0^5 wd15^9'],
 ice:['ic4 ic20^-4 br38^7*3 wh56^7 ic68^-7 be84^19','ic0^-7 br16^3 wh44^9 be66^19','ic0 be35^19*3'],storm:['wh4^-7 zp24 th40*4 zp62^5 th70*3','th0 zp26 zp40^5 th56^-4','zp0 th30*3'],glitch:['mo4^7 vi30^9 mo50^-9 px70^-12 mo82','vi0^12 mo20^12 ty42^-12 lz62^-7','mo0^5*4 px50^-7'],
 celest:['be4^-7 sc26^-5 Or44^7 be66^5 sc80','sc0 be18^12 be28^7 be38^16 ah52^5','be0 sc25*4'],infern:['fi4 sz26^-5 ro46*4 st67^-5 fi82^4','ro0^-3 fi24 cn48','fi0 sz40*3'],dragon:['gr4^-5 dd30^-3 ro52^4*4 lo68^-5 go82^5*3','ro0^2 go30^3 fi56','gr0^-3 go45^7*3'],
 void:['rv4 dk34 rv60^5 cn70^-4*4','rv0 cn44^-5 dk60','rv0^3 dk50*4'],sand:['wd4^-5 sa18 sa40^3 wd67 go84^12*3','sa0 go24^7 sa50^-4','wd0 sa20*4'],seraph:['ah4 Hp26^12 Hp34^16 Hp42^19 wh56^5 ah74^7','ah0^5 Hp14^24 Hp22^19 Hp30^16 Hp38^12','wh0^5 ah20^7*4'],
 lant:['fi4^7*3 Ko26 Ko36^3 Ko46^5 wd67^5 go82^9*3','go0^7 Ko22^12 Ko30^10 Ko38^7 Ko46^5','Ko0^5 fi30*2'],mecha:['ma2 st24^3 ma34^5 st54 lo67^-7 en80^-3','ma0^4 st22 st36^4 en50 lz76^-5','ma0^4 st45^2'],
 piano:['Pi4 Pi12^4 Pi20^7 Pi28^12 Pi42^11 Pi50^7 Pi58^4 Pi68^-12 Pi84^16','Pi0^-12 Pi1^0 Pi2^3 Pi3^7 Pi30^-12 Pi31^-1 Pi32^2 Pi33^5 Pi60 Pi61^12','Pi0 Pi12^7 Pi24^12'],ronin:['sw4^-3 Fl28^-4 Ko48^-3 wd67^2 sw84^4','sw0 sw12^4 sw24^-3 dd48 Fl66','sw0'],
 auror:['wh4^9*3 ah22^-5 sc44^-7 ic66^9*4 ah76^2','ah0 sc24^-5 ah50^7','sc0^-5*4 ah20*3'],carou:['Xy2^3 Xy10^7 Xy18^10 Xy26^7 Xy34^3 Xy42^7 Xy50^10 lo67 Xy76^12 Xy84^15','Xy0^15 Xy8^10 Xy16^12 Xy24^7 Xy32^10 Xy40^3 cl60','Xy0^3 Xy12^7 Xy24^10'],
 tesser:['lz4^9*3 Sy22^6 lz36^-5*3 Sy52^-6 st67^7 Sy82^18','Sy0^6 Sy9^-6 Sy18^12 Sy27^-12 rv45^5','Sy0^-6 lz25^5*3'],nova:['en4^-5*3 fi24^-5 rv44^7 cn68^3 sc80^-7','rv0^7 cn36 sc52^-9 fi66^-4','rv0^5*4 fi45*3'],merc:['dr4^-12 dr22^-7 bu40^-9 gl66^-12 dr82^-3','bu0^-9 dr24^-12 dr36^-7 gl56^-9','dr0^-12 dr25^-5'],
 x1:['dk2 rv22^-9 hb44^-2 go66 ah78^-7*4','go0 dk20 ah44^-5 fi70^-7','dk0*4 go25*3'],x2:['fi2 bi26^-5 fi44^5 Hp62^12 Hp68^16 Hp74^19 bi84^2','bi0^-7 fi18 cn38^4 Hp60^24 Hp68^19','fi0^5 bi30^-5'],x3:['hb2^7 Hp18^4 Hp26^7 Hp34^11 Hp42^16 hb56^7 sc74^4','hb0^7 sc18^4 br40^4*3 Hp60^23 Hp68^16','hb0^7 Hp30^11'],
 x4:['ow4^-19 bu26^-9 sh50^-5*4 dk64^-3 ow80^-14','ow0^-17 sh26^-5 bu50^-9 dk62^-5','bu0^-9 ow25^-14*3'],x5:['pa2^4 te20^3 Fl34 pa52^6 cl67^5 Fl80^7','te0 pa14^4 Fl32^7 Fl44^12 te62^5','pa0^5 Fl35^7'],x6:['br2 rv22^9 gl42^-9 br58^7*4 cn69^5*4','br0 br16^-5 rv34^3 cn64^2','rv0^9 br40*4'],x7:['rv2^4 Vn24^-5 Vn40^-6 hb56^-3 sw76^-7','sw0^-5 Vn16^-6 Vn30^-5 dk48^4 sw66^-9','sw0^-7 hb35'],
 cherry:['wd6^-5 ck26^-3 wd48 lo68^-4 wd86^5','wd0^-7 cr12^-5 Gu40^-3 Gu52^4','wd0^-5 ck30'],navy:['be6 cf24^-4 ch44^-4 lo67^-6 be82^5 be90^5','ho0^-5 cn30^-2 be58^5 be68^5','be0 ch40^-4'],plum:['pp6^-5 mu28^4 Fl46^-7 pp68^-2 dr84^-4','pp0^-7 sh14^4 Fl40^-3 Fl52^-7','pp0^-5 Fl35^-7'],clay:['st6^4 gl28^-14 cr48^5 st67^2 gl86^-12','br0^-14 cr22^6 gl50^-10','gl0^-14 st40^4'],
 cow:['ow4^-9 be26^-14 dr44^-5 po52^3*4 lo68^2','ow0^-11 cn22 be50^-14 be62^-12','be0^-14 ow25^-9*3'],melon:['st6^9 st20^9 ea40^2 sh54^4*4 lo68^5','st0^9 cn10^4 sh24^2 mu46^6','st0^9 ea40^2'],denim:['zi4^-3 zi26^3 te46^-3 lo68^4 cl86^-3','te0^-3 zi24 lo50^4 cl62^-3','zi0'],marble:['cr6^-7 wd28^14 wd40^14 st67^-1 gl84^-5','br0^-10 cr20^-9 st44^-4 go58^10*3','wd0^14 cr35^-7'],copper:['go4^12*3 co30^-9 dr46^-7 dr56^-4 lo67^-2 go84^15*3','go0^10 co24^-9 sz46^-9','co0^-9 dr45^-7'],yukata:['wh4^12 Ko26^12 Fl40^9 Ko54^7 cl68^6 Ko86^19','Ko0^19 Ko10^16 Ko20^12 Fl34^9 wh60^12','wh0^12 Ko35^12'],
 bamb:['wd4^12 wd14^16 wd24^19 ea44^-3 ea56^-2 wd68^7 wh84^8','wd0^19 wd8^16 wd16^12 wd24^7 pa40 gr60^12*3','wd0^12 ea40^-3'],typer:['tk2^7 tk8^9 tk14^7 tk22^5 tk30^9 zi42^7 be60^10 st68^8 tk84^7 tk90^9','tk0^7 tk6^9 tk12^7 tk18^5 te30^4 be52^10 zi62^7','tk0^7 tk20^9 be45^10*3'],tea:['gl4^10 po20^5 po38^3*4 gl66^14 Hp82^7 Hp90^11','gl0^12 br12^12 po34^4 Hp62^4 Hp70^-1','gl0^10 gl30^14'],cardb:['pa4^-7 te24^-7 te44^-5 st67^7 pp86^-3','pa0^-7 sq22^-4 te40^-6 st62^6','te0^-6 pa40^-7'],skate:['wd4^2 rv16^12*3 wh36^2 wd56^-1 cf66^10 st84^5','rv0^12*3 wh16^4 wd34^-2 wd42^1 cl60^-2','wd0^2 wh30^2'],
 rocket:['sz2^4 sz30^6 rv40^14 cn62^9*3 sz80^8','rv0^14 cn28^7*4 sz34^8 cn52^9*3 sz58^9','sz0^5 pp50^9'],peacock:['bi2^-7 te22^9 ho36^10*3 bi54^-5 lo68^3 sc82^-3','ho0^10 bi22^-9 te38^10 sc56^-2','te0^9 bi40^-7'],beacon:['ho2^-14 sh26^-3 ck44^-5 lo67^-5 ho82^-12*3','ho0^-14 th26^-3*4 sh52^-4','ho0^-12*3 sh40^-3'],disco:['ki2 hi12 cl22 hi32 ki42 Bs42^5 hi52 cl62 Bs70 sc82^5','ki0 cl14 ki28 cl42 Bs42^7 Vn56^12 Vn66^16 Vn76^19','ki0 hi20 cl40 Vn60^12'],
 ghost:['ck2^-9 ch24^-9 ow42^7*4 ck56^-7 go68^5*3 ah78^-9*3','ow0^10 ow16^12 ch38^-10 dk56^2','ck0^-9 ow35^9*3'],moth:['wh2^10 wh12^12 wh22^10 sc36^3 Fl52^14 lo68^6 sc82^8','wh0^12 wh8^14 wh16^12 sc26^5 Fl44^19 Fl54^14','wh0^10 wh18^12 sc40^3*3'],kalei:['ca2^7 gl20^7 gl30^11 gl40^14 ca52^9 gl67^19 Xy82^11 Xy88^14','gl0^7 gl8^11 gl16^14 gl24^19 ca34^9 br54^10*3','ca0^7 gl40^11'],
 y1:['px2 px14^5 be28^12 be36^9 be44^14 pp56 lo67^5 pu78^5','pu0^5 be18^12 be25^7 be32^14 be39^9 px52^7 px66^12','px0^3 lo35^5'],y2:['po2 dr36 dr46^4 bu54^3 gl67^2 dr84^9','sh0 po18 bu50 dr72^5 dr80^12','po0*5 dr60^7'],y3:['cr2^5 be16^7 be26^4 be36^9 be46^12 sa56^3 lo68^4 be82^16','be0^16 be8^12 be16^14 be24^9 wh38^3 be60^19','be0^12 be15^16 sa25*3'],
 y4:['vi2 ki24 hi32 sn40 hi48 ki56 vi66^4 Bs80 Bs90^3','ki0 vi12^3 sn28 ki38 ki46 sn56 vi70^-4 Bs84','vi0 ki35 sn50'],y5:['tr2*4 cf24 cf48 ch66^-3 tr80^3','tr0 cf24 cf44^3 cn68^3*4','cf0 tr40*3']};
/* play one line of the score over D seconds */
function score(id,part,D,v,up=0){if(!AC)return false;const l=SCORE[id]?.[part];if(!l)return false;const n=M.on;for(const q of l.split(' ')){const m=/^([A-Za-z]{2})(\d+)(?:\^(-?\d+))?(?:\*(\d))?$/.exec(q);if(!m||!FO[m[1]])continue;const go=()=>{if(AC&&(!n||M.on))FO[m[1]](v*(m[4]?m[4]/5:1),Math.pow(2,((+m[3]||0)+up)/12))},t=m[2]/100*D*1000;t>4?setTimeout(go,t):go()}return true}
{/* the mechanical base stays, but quietly: it is the theme that you should hear */
 SND.reload=(key,D,v=1)=>{const K=RLP[key],p=K?.p,h=vHash(key);hiss(.05,.13*v,3400,1000,D*.07);tone(150+h%60,80,.07,.13*v,'triangle',D*.67,'gun');hiss(.045,.2*v,4200,1300,D*.67);tone(1300,700,.03,.06*v,'square',D*.86,'gun');score(K?.s.id,0,D,.62*v,p?4:0)};
 SND.kill=sk=>{tone(523,523,.1,.08,'triangle');tone(784,784,.18,.08,'triangle',.08);score(sk.id,1,1.05,.72)};
 SND.draw=(sk,kn)=>{hiss(kn?.18:.1,.1,kn?6500:3000,kn?2500:900);score(sk.id,2,.6,.5,kn?3:0)}}
