/* Lobby music, written for this game. It plays in the lobby, while you pick weapons and on the result screen, and fades
   out when a match starts. The file has two extra seconds at both ends, so the loop has no gap in any browser. */
const music={buf:null,src:null,g:null,on:false,lvl:.8,A:2,L:66.97674418604652,
 want(){return CFG.vMus>0&&!M.on&&!document.hidden&&!intro.on&&!intro.busy&&['menu','prep','end'].includes(ui.phase)&&$('load').hidden},
 tick(){if(!AC||AC.state!='running')return;const w=this.want();if(w&&!this.buf){if(!this.mk){this.mk=1;fetch('audio/lobby.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((y,n)=>AC.decodeAudioData(b,y,n))).then(b=>this.buf=b).catch(()=>setTimeout(()=>this.mk=0,20000))}return}if(w==this.on||!this.buf)return;this.on=w;const n=AC.currentTime;
  if(w){clearTimeout(this.off);if(!this.src){this.g=AC.createGain();this.g.gain.value=0;this.g.connect(bus.mus);this.src=AC.createBufferSource();this.src.buffer=this.buf;this.src.loop=true;this.src.loopStart=this.A;this.src.loopEnd=Math.min(this.buf.duration,this.A+this.L);this.src.connect(this.g);this.src.start(0,this.A)}this.g.gain.cancelScheduledValues(n);this.g.gain.setTargetAtTime(this.lvl,n,.9)}
  else{this.g.gain.cancelScheduledValues(n);this.g.gain.setTargetAtTime(0,n,.35);this.off=setTimeout(()=>{try{this.src?.stop()}catch{}this.src=this.g=null},2600)}}};
setInterval(()=>music.tick(),250);
