/* Music, written for this game. The lobby has a calm piece. A match has its own: drums, strings and brass from the first
   step of the entrance, quieter while a round is running so that footsteps stay clear, and full again between rounds.
   The files have two extra seconds at both ends, so the loops have no gap in any browser. */
class Track{constructor(f,L,want,lvl){Object.assign(this,{f,L,want,lvl,buf:null,src:null,g:null,on:false,A:2})}
 load(){if(this.buf||this.mk)return;this.mk=1;fetch('audio/'+this.f).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((y,n)=>AC.decodeAudioData(b,y,n))).then(b=>this.buf=b).catch(()=>setTimeout(()=>this.mk=0,20000))}
 tick(){const w=!!this.want(),n=AC.currentTime;if(w&&!this.buf)return this.load();if(!this.buf)return;const v=w?this.lvl():0;if(w==this.on){if(w&&Math.abs(v-this.v)>.01){this.v=v;this.g.gain.setTargetAtTime(v,n,v<.4?1.1:.35)}return}this.on=w;this.v=v;
  if(w){clearTimeout(this.off);if(!this.src){this.g=AC.createGain();this.g.gain.value=0;this.g.connect(bus.mus);this.src=AC.createBufferSource();this.src.buffer=this.buf;this.src.loop=true;this.src.loopStart=this.A;this.src.loopEnd=Math.min(this.buf.duration,this.A+this.L);this.src.connect(this.g);this.src.start(0,this.A)}this.g.gain.cancelScheduledValues(n);this.g.gain.setTargetAtTime(v,n,this.f[0]=='b'?.12:.9)}
  else{this.g.gain.cancelScheduledValues(n);this.g.gain.setTargetAtTime(0,n,.35);this.off=setTimeout(()=>{try{this.src?.stop()}catch{}this.src=this.g=null},2600)}}}
/* two pieces for each place. A new one starts with every match and every return to the lobby, never the same twice in a row */
const inLob=()=>CFG.vMus>0&&!M.on&&!document.hidden&&!intro.on&&!intro.busy&&['menu','prep','end'].includes(ui.phase)&&$('load').hidden,inFight=()=>CFG.vMus>0&&M.on&&!M.over&&!document.hidden&&!M.mode?.dummies,fightLv=()=>film.on?.12:ent.on||ent.want?.62:M.wait>0?.5:me?.alive?.2:.3;
const music={i:{l:Math.random()*2|0,b:Math.random()*2|0},was:'',L:[new Track('lobby.mp3',66.97674418604652,()=>inLob()&&music.i.l==0,()=>.8),new Track('lobby2.mp3',46.829251700680274,()=>inLob()&&music.i.l==1,()=>.8)],B:[new Track('battle.mp3',51.2,()=>inFight()&&music.i.b==0,fightLv),new Track('battle2.mp3',60.0,()=>inFight()&&music.i.b==1,fightLv)],
 get lobby(){return this.L[this.i.l]},get battle(){return this.B[this.i.b]},
 tick(){const w=M.on?'b':ui.phase=='menu'||ui.phase=='end'?'l':this.was;if(w!=this.was){if(this.was)this.i[w]=(this.i[w]+1)%2;this.was=w}if(!AC||AC.state!='running')return;for(const t of this.L)t.tick();/* the battle piece is fetched while you are still choosing */if(this.lobby.buf||ui.phase=='prep')this.B[M.on?this.i.b:(this.i.b+1)%2].load();for(const t of this.B)t.tick()}};
setInterval(()=>music.tick(),200);
