/* Daily missions: four each day, the same four for everybody, new ones at midnight. Finished ones you forgot to claim are paid out anyway. */
const MISSIONS=[
 /* id, event, how many, text, reward: c coins, g diamonds, x XP */
 [['play3','play',3,'Finish 3 matches',{c:400}],['round5','round',5,'Win 5 rounds',{c:450}],['crate2','crate',2,'Open 2 crates',{c:350}],['sup3','sup',3,'Get 3 supports',{c:400}]],
 [['kill15','kill',15,'Get 15 kills',{g:10}],['head8','head',8,'Get 8 headshots',{g:12}],['pist5','pist',5,'Get 5 kills with the Deagle',{g:12}],['win2','win',2,'Win 2 matches',{g:12}]],
 [['quick4','quick',4,'Get 4 quick scope kills',{g:15}],['long3','long',3,'Get 3 kills from over 40 m',{g:15}],['blade3','blade',3,'Get 3 kills with your melee weapon',{g:15}],['air2','air',2,'Get 2 kills while you are in the air',{g:18}]],
 [['kill8','kill',8,'Get 8 kills',{x:250}],['pist3','pist',3,'Get 3 kills with the Deagle',{x:250}],['head5','head',5,'Get 5 headshots',{x:300}],['play2','play',2,'Finish 2 matches',{x:200}]]],MBONUS={g:20,c:500};
const dayKey=(t=new Date())=>t.getFullYear()*1e4+(t.getMonth()+1)*100+t.getDate(),misT=r=>[r.g&&`◆ ${r.g}`,r.c&&`${fmt(r.c)} coins`,r.x&&`${r.x} XP`].filter(Boolean).join(' + ');
const mis={
 /* the day picks the missions, and no event comes twice */
 of(d){const h=n=>{let x=Math.imul(d^n*0x9e3779b9,0x85ebca6b);x^=x>>>13;x=Math.imul(x,0xc2b2ae35);return(x^x>>>16)>>>0},E=new Set();return MISSIONS.map((L,i)=>{const F=L.filter(m=>!E.has(m[1])),m=F[h(i+1)%F.length];E.add(m[1]);return m})},
 pay(r){PRO.gems+=r.g||0;PRO.coins+=r.c||0;if(r.x)gainXP(r.x)},
 s(){const d=dayKey();let m=PRO.mis;if(!m||m.d!=d){PRO.mis={d,p:[0,0,0,0],c:[0,0,0,0],b:0};if(m&&m.d<d){let n=0;this.of(m.d).forEach((q,i)=>{if(m.p[i]>=q[2]&&!m.c[i]){n++;m.c[i]=1;this.pay(q[4])}});if(m.c.every(Boolean)&&!m.b){n++;this.pay(MBONUS)}if(n)ui.toast('Yesterday’s finished missions were paid out.')}m=PRO.mis;saveP()}return m},
 list(){const m=this.s();return this.of(m.d).map((q,i)=>({i,n:q[2],t:q[3],r:q[4],p:Math.min(m.p[i],q[2]),ok:m.p[i]>=q[2],got:!!m.c[i]}))},
 ready(){const m=this.s(),l=this.list();return l.filter(q=>q.ok&&!q.got).length+(m.c.every(Boolean)&&!m.b?1:0)},
 add(e,n=1){if(M.on&&M.mode?.dummies)return;const m=this.s();this.of(m.d).forEach((q,i)=>{if(q[1]!=e||m.p[i]>=q[2])return;m.p[i]+=n;if(m.p[i]>=q[2]){ui.toast(`Mission done: ${q[3]}. Claim ${misT(q[4])} in the lobby.`);SND.reveal(1)}})},
 kill(head,dist,quick){this.add('kill');if(head)this.add('head');if(quick)this.add('quick');if(dist>=40)this.add('long');if(me.slot=='pistol')this.add('pist');if(me.slot=='knife')this.add('blade');if(!me.onG)this.add('air')},
 claim(i){const m=this.s();if(i=='b'){if(m.b||!m.c.every(Boolean))return;m.b=1;this.pay(MBONUS)}else{const q=this.of(m.d)[i];if(m.c[i]||m.p[i]<q[2])return;m.c[i]=1;this.pay(q[4])}SND.reveal(i=='b'?3:1);saveP();social.flush()},
 left(){const t=new Date(),e=new Date(t);e.setHours(24,0,0,0);return hm(e-t)},
 clean(m){if(!m||typeof m!='object'||!(m.d>2e7&&m.d<1e8))return null;const a=(l,x)=>[0,1,2,3].map(i=>num(l?.[i],0,x)|0);return{d:m.d|0,p:a(m.p,999),c:a(m.c,1),b:m.b?1:0}}};
