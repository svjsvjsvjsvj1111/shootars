/* Reality Mastery: what a player has done while the world was wrong. It has levels of its own, and everything it gives
   is only for looks. Per event: [seen, lived through, kills, special kills]. */
const rmast={MAX:20,
 d(){return PRO.rm=PRO.rm||{x:0,e:{},g:[]}},of(id){const d=this.d();return d.e[id]=d.e[id]||[0,0,0,0]},
 need:l=>100+l*45,
 lv(x=this.d().x){let l=0;while(l<this.MAX&&x>=this.need(l)){x-=this.need(l);l++}return[l,x,this.need(l)]},
 /* goals of one event. Each pays once */
 GOALS:[['Be there when it happens',0,1,15],['Live through it 5 times',1,5,60],['Get 10 kills during it',2,10,90],['special',3,5,150]],
 clean(o){const n=(v,a)=>Math.max(0,Math.min(a,Math.floor(+v||0))),r={x:n(o?.x,1e7),e:{},g:[]};for(const e of RE.L)if(Array.isArray(o?.e?.[e.id]))r.e[e.id]=[0,1,2,3].map(i=>n(o.e[e.id][i],1e6));r.g=[...new Set((Array.isArray(o?.g)?o.g:[]).filter(k=>typeof k=='string'&&k.length<12))];return r},
 merge(a,b){const r={x:Math.max(a.x,b.x),e:{...a.e},g:[...new Set([...a.g,...b.g])]};for(const k in b.e)r.e[k]=r.e[k]?r.e[k].map((v,i)=>Math.max(v,b.e[k][i])):b.e[k];return r},
 real:()=>M.on&&!M.mode.dummies,
 add(id,i,xp){if(!this.real())return;const o=this.of(id);o[i]++;this.xp(xp);const g=this.GOALS.find(g=>g[1]==i&&o[i]==g[2]);if(g){this.xp(g[3]);const e=RE.by[id];ui.toast(`${e.n}: ${g[0]=='special'?'challenge':'goal'} done. +${g[3]} Reality XP`);if(i==3)this.gift('w_re_'+id)}},
 xp(n){const a=this.lv()[0];this.d().x+=n;const b=this.lv()[0];for(let l=a+1;l<=b;l++)this.level(l);saveP()},
 gift(id){const it=findItem(id);if(!it||has(it))return;gain(it);setTimeout(()=>{ui.toast(`${it.n} is yours`);SND.reveal(3)},1400)},
 level(l){const w=this.PR[l];setTimeout(()=>{if(M.on)hud.banner(`Reality level ${l}`,w?.i?`${findItem(w.i)?.n||''} is yours`:w?.g?`◆ ${w.g}`:'');SND.reveal(2)},700);if(w?.i){const it=findItem(w.i);if(it&&!has(it))gain(it)}if(w?.g)PRO.gems+=w.g},
 PR:{},
 seen(id){if(me?.alive)this.add(id,0,10)},lived(id){if(me?.alive)this.add(id,1,25)},
 /* one kill: is it a special one for the event that is running? */
 kill(f,head){const e=RE.cur;if(!e||RE.ph!='on'||!this.real())return;const B=RE.B,s={grav:()=>me.iv>.5||f.iv>.5,frac:()=>B.stood?.(me),mono:()=>head,mirr:()=>me.mT>M.clock-5,scal:()=>B.stood?.(me)||B.stood?.(f),disp:()=>RE.mvT>M.clock-3,rend:()=>RE.thru>TIME.value-.6,coll:()=>B.inside?.(me)}[e.id]?.();this.add(e.id,2,30);if(s)this.add(e.id,3,50)}};
SAVX.push({k:'rm',clean:o=>rmast.clean(o),merge:(a,b)=>rmast.merge(a,b)});
{const E=eliminate;eliminate=function(f,by,head,...x){if(by===me&&f!==me&&f.kind!='dummy')try{rmast.kill(f,head)}catch(e){console.error(e)}E(f,by,head,...x)}}
