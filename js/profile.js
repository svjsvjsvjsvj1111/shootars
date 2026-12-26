/* Saved profile, ownership, levels and prizes, daily reward and crate rolls */
/* the set that only the owner of the game has, and how everybody recognises that owner */
const isMk=id=>typeof id=='string'&&/(^|-|_)mkr$/.test(id);
const maker={on:!!store.get('maker',0),
 set(v){v=!!v;if(this.on!=v){this.on=v;store.set('maker',v?1:0);if(ui.phase=='menu'&&!v){this.strip(PRO.outfit,PRO.kit);stage.dress(PRO.outfit);stage.kit(PRO.kit)}if(ui.phase=='menu')ui.draw()}else if(ui.phase=='menu')ui.draw()},
 strip(o,k){for(const q of CATS)if(o&&isMk(o[q.id]))o[q.id]=DEFAULT_OUTFIT[q.id];for(const q in DEFAULT_KIT)if(k&&isMk(k[q]))k[q]=DEFAULT_KIT[q]},
 /* is this other player really the owner? On the website the account behind the connection has to match the owner's account */
 real(p){if(!p||p.presence?.ow!==1)return false;const S=window.SITE;return S?!!S.ownerUid&&p.by===S.ownerUid:true},
 pill(){const e=el('em',{className:'mkp'});e.innerHTML='<svg viewBox="0 0 24 18" aria-hidden="true"><path d="M3 16 1 3l6 5 5-7 5 7 6-5-2 13z"/></svg><span>Creator</span>';e.title='This player made Shootars';return e}};
const PRO=Object.assign({name:pick(NAMES)+' '+(10+R()*89|0),coins:1200,gems:10,dup:{},own:[],kit:{},slots:[null,null,null,null],rack:null,free:{},day:{at:0,n:0},claims:[],k:0,d:0,a:0,h:0,w:0,m:0,far:0,v:0,xp:0,got:[],code:'',friends:[],inbox:[],sent:[],rev:0},store.get('pro',{}));
if(PRO.v<2){if(PRO.skin&&skinById[PRO.skin])PRO.kit={skin:PRO.skin};for(const id of Object.values(PRO.outfit||{}))if(typeof id=='string'&&byId[id]&&!byId[id].free&&!PRO.own.includes(id))PRO.own.push(id);PRO.slots=[null,null,null,null];PRO.v=2}
function fixPro(){if(!PRO.day||PRO.day.at==null)PRO.day={at:PRO.day?.last?Date.parse(PRO.day.last+'T00:00')||0:0,n:PRO.day?.n||0};PRO.claims=PRO.claims||[];PRO.outfit=cleanOutfit(PRO.outfit||DEFAULT_OUTFIT);if(!PRO.dup||typeof PRO.dup!='object')PRO.dup={};PRO.gems=Math.max(0,+PRO.gems||0);if(!PRO.gv){PRO.gv=1;for(const l of PRO.got||[])PRO.gems+=lvGems(l);PRO.gv=2}/* levels claimed before the bigger gifts get the rest */if(PRO.gv<2){PRO.gv=2;for(const l of PRO.got||[])PRO.gems+=lvGems(l)-(l%10==0?15:l%5==0?8:3)}PRO.kit=cleanKit(PRO.kit);PRO.own=(PRO.own||[]).filter(id=>!/^x\d_/.test(id));if(!PRO.rack)PRO.rack=[];/* only the player hangs snipers on the wall */if(!/^[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(PRO.code)){const a='ABCDEFGHJKMNPQRSTUVWXYZ23456789',b=crypto.getRandomValues(new Uint8Array(8));PRO.code=[...b].map((x,i)=>(i==4?'-':'')+a[x%a.length]).join('')}}fixPro();
const saveP=()=>{const o=store.get('pro',null);if(o&&o.code==PRO.code&&o.rev>PRO.rev)try{mergeSave(o,1)}catch{}evo.sync();PRO.rev++;store.set('pro',PRO);social?.saveSoon()},saveC=()=>store.set('cfg',CFG),earn=n=>{PRO.coins+=n;saveP()},has=i=>isMk(i.id)?maker.on:!!i.free||PRO.own.includes(i.id),owned=i=>has(i)||testOn()&&!isMk(i.id);
/* the owner's test mode: everything can be worn and looked at, nothing is added to the collection */
function testOn(){return !!(PRO.tk&&social.owner)}
/* the maker of the game starts with everything unlocked; switching it off in settings is remembered */
/* the owner has everything: all items at once, and once a big purse for crates and the royal pass */
function testAuto(){if(!social.owner||M.on||ui.phase!='menu'||PRO.tt>1&&(PRO.tk||store.get('tkoff',0)))return;if(PRO.tt>1){testSet(1);ui.fk='';ui.draw();return}PRO.tt=2;PRO.coins=Math.max(PRO.coins,500000);PRO.gems=Math.max(PRO.gems,20000);if(!testOn())testSet(1);else saveP();ui.fk='';ui.draw();ui.toast('Everything in the game is yours, with 500,000 coins and 20,000 diamonds')}
function testSet(on){store.set('tkoff',on?0:1);if(on&&social.owner){PRO.tk={o:{...PRO.outfit},k:{...PRO.kit}}}else if(PRO.tk){const t=PRO.tk;PRO.tk=null;PRO.outfit=cleanOutfit(t.o);PRO.kit=cleanKit(t.k);stage.dress(PRO.outfit);stage.kit(PRO.kit)}saveP()}
/* still using the name the game made up? */
const noName=()=>!PRO.named&&new RegExp(`^(${NAMES.join('|')}) \\d\\d$`).test(PRO.name);
const el=(t,p={},...c)=>{const e=document.createElement(t);for(const k in p)k=='on'?e.onclick=p[k]:k in e&&k!='style'?e[k]=p[k]:e.setAttribute(k,p[k]);e.append(...c.filter(x=>x!=null));return e};
/* ----- levels ----- */
const lvOf=x=>{let l=1;while(l<MAXLV&&x>=XPN(l)){x-=XPN(l);l++}return[l,l<MAXLV?x:0,l<MAXLV?XPN(l):1]},level=()=>lvOf(PRO.xp)[0];
function gainXP(n){if(!n)return;const a=level();PRO.xp+=n;if(M.on)M.xp=(M.xp||0)+n;const b=level();if(b>a){hud.level(b);SND.reveal(b>=MAXLV?4:2)}saveP()}
const findItem=id=>byId[id]||skinById[id]||pistolById[id]||knifeById[id]||wrapById[id]||charmById[id],prizeName=p=>p.i?findItem(p.i).n:p.c?`${p.n>1?p.n+' × ':''}${CASES.find(c=>c.id==p.c).n}`:p.coins.toLocaleString('en')+' coins',waiting=()=>{let n=0;for(let l=2;l<=level();l++)if(!PRO.got.includes(l))n++;return n};
/* diamonds: a few for every level, more for round numbers */
/* diamonds for each level: a few every time, a lot at the round numbers */
const GEMS={10:25,20:40,25:60,30:50,40:60,50:100,60:80,70:90,75:150,80:100,90:120,100:300};function lvGems(l){return GEMS[l]||(l%5==0?15:3)}
/* a new item, or one more copy of something you have */
function gain(i){if(has(i)){PRO.dup[i.id]=(PRO.dup[i.id]||0)+1;return 1+PRO.dup[i.id]}PRO.own.push(i.id);return 1}
const copies=i=>has(i)?1+(PRO.dup[i.id]||0):0,sellFor=i=>RARITY[i.rar].dup;
/* only spare copies can be sold, never the last one */
function sell(i,n=1){const k=Math.min(n,PRO.dup[i.id]||0);if(!k)return 0;PRO.dup[i.id]-=k;if(!PRO.dup[i.id])delete PRO.dup[i.id];const c=k*sellFor(i);PRO.coins+=c;saveP();return c}
const spare=()=>Object.keys(PRO.dup).map(findItem).filter(Boolean),spareSum=()=>spare().reduce((a,i)=>[a[0]+PRO.dup[i.id],a[1]+PRO.dup[i.id]*sellFor(i)],[0,0]);
/* the person who made the game never runs out. It hangs on the checked owner account, and the saved numbers are not touched,
   so nothing of it can travel to anybody else with a save or a backup code */
const rich=()=>!!social.owner,gemsHave=()=>rich()?Infinity:PRO.gems,pay=(c,g)=>{if(rich())return;PRO.coins-=c||0;PRO.gems-=g||0};
const canOpen=c=>!!PRO.free[c.id]||rich()&&(c.gem||c.p>0)||(c.gem?PRO.gems>=c.gem:c.p>0&&PRO.coins>=c.p);
function claimLv(l){if(l>level()||PRO.got.includes(l))return;PRO.got.push(l);const p=PRIZE(l);if(p.coins)PRO.coins+=p.coins;if(p.c)PRO.free[p.c]=(PRO.free[p.c]||0)+p.n;PRO.gems+=lvGems(l);if(p.i)gain(findItem(p.i));saveP()}
/* ----- shop ----- */

const caseFor=i=>CASES.find(c=>(c.p||c.gem)&&casePool(c).some(x=>x.id==i.id));
/* the exact chance of one item: its rarity's chance, shared equally inside that rarity */
const chance=(c,i)=>{const n=casePool(c).filter(x=>x.rar==i.rar).length;return c.odds[RANK.indexOf(i.rar)]/n},pct=x=>(x>=10?x.toFixed(0):x>=1?x.toFixed(1):x.toFixed(2))+'%';
function rollCase(c){let x=R()*100,r=0;for(;r<4&&(x-=c.odds[r])>=0;)r++;while(!c.odds[r])r--;return pick(casePool(c).filter(i=>i.rar==RANK[r]))}
/* pays, rolls and saves before any animation, so closing the page never loses an item */
function openCase(c){if(PRO.free[c.id])PRO.free[c.id]--;else if(!canOpen(c))return null;else if(c.gem)pay(0,c.gem);else pay(c.p);const i=rollCase(c),n=gain(i);mis.add('crate');saveP();return{i,n,dup:n>1}}
/* the next daily reward opens 24 hours after the last one was claimed */
const DAYMS=864e5,dailyIn=()=>Math.max(0,Math.min(DAYMS,PRO.day.at+DAYMS-Date.now())),dailyReady=()=>dailyIn()<=0,hm=t=>{const m=Math.ceil(t/6e4);return m>59?`${m/60|0} h ${m%60} min`:`${m} min`};
function claimDaily(){if(!dailyReady())return null;const r=DAILY[PRO.day.n%7];PRO.day={at:Date.now(),n:(PRO.day.n+1)%7};if(r=='case')PRO.free.ep=(PRO.free.ep||0)+1;else PRO.coins+=r;PRO.gems+=5;saveP();social.flush();return r}
/* ----- friends and family codes: each one opens a one of one set, once ----- */
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join(''),enc=new TextEncoder();
async function codeKey(c){const k=await crypto.subtle.importKey('raw',enc.encode(c.toUpperCase().replace(/[^A-Z0-9]/g,'')),'PBKDF2',false,['deriveBits']);return hex(await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode('shootars-one-of-one'),iterations:150000,hash:'SHA-256'},k,160))}
/* which set a key opens, or -1. A key can only come from the real code */
async function keyFor(k){if(typeof k!='string'||!/^[0-9a-f]{40}$/.test(k))return-1;const h=hex(await crypto.subtle.digest('SHA-256',enc.encode(k))).slice(0,40);return GIFTS.findIndex(g=>g.h==h)}
/* taken: who owns a set for good. loan: the owner of the game trying a set out, until somebody uses its code.
   PRO.hold: codes used here that the shared record does not show yet. They work at once and are filed as soon as this
   player and the owner are online together; if somebody else was filed first, the set goes to them */
const held=n=>!social.taken[n]&&(PRO.hold||[]).some(h=>h.n===n),giftOwned=n=>social.taken[n]==social.pid||held(n)||(!social.taken[n]&&social.loan[n]==social.pid);
/* a key can only come from the real code, so made up entries in a save fall out here */
async function checkHold(){if(PRO.wait){PRO.hold=[...(PRO.hold||[]),PRO.wait];PRO.wait=null}const l=[];for(const h of Array.isArray(PRO.hold)?PRO.hold.slice(0,20):[]){const n=await keyFor(h?.k);if(n>=0&&!l.some(q=>q.n==n))l.push({n,k:h.k})}PRO.hold=l;giftSync()}
/* A set belongs to exactly one player: the one written in the shared record. Everyone else loses it, whatever their save says */
function giftSync(){if(!social.claimsOk&&!PRO.hold?.length)return;let ch=0,gone=0;for(const[n,g]of GIFTS.entries())for(const id of g.i){const has=PRO.own.includes(id);if(giftOwned(n)&&!has){PRO.own.push(id);ch=1}if(!g.x&&social.claimsOk&&!giftOwned(n)&&has){PRO.own=PRO.own.filter(x=>x!=id);PRO.rack=PRO.rack.filter(x=>x!=id);if(PRO.mel)PRO.mel=PRO.mel.filter(x=>x!=id);gone=ch=1}}const o=testOn()?0:giftStrip(social.pid,PRO.outfit,PRO.kit);if(o)ch=1;if(ch){saveP();if(ui.phase=='menu'){stage.dress(PRO.outfit);stage.kit(PRO.kit);ui.draw()}}}
/* take one of one items off anybody who is not their owner. Returns true if something was removed */
function giftStrip(pid,o,k){if(!social.claimsOk)return false;let c=false;const bad=id=>{const n=giftOf(id);return n>=0&&!(pid==social.pid?giftOwned(n):social.taken[n]?social.taken[n]==pid:social.loan[n]==pid||social.holds(pid,n))};for(const q of CATS)if(bad(o[q.id])){o[q.id]=DEFAULT_OUTFIT[q.id];c=true}for(const q in DEFAULT_KIT)if(bad(k[q])){k[q]=DEFAULT_KIT[q];c=true}return c}
async function redeem(c){const k=await codeKey(c),n=await keyFor(k);if(n<0)return{t:'That code is not right. Check every letter and number. If the code is new, close the game, open it again and retry.'};
 for(let i=0;i<20&&social.db&&!social.claimsOk;i++)await new Promise(f=>setTimeout(f,200));
 const X=GIFTS[n].x;if(giftOwned(n)||PRO.gc?.[n])return{t:X?'You have already used this code.':'This set is already yours.'};if(social.taken[n])return{t:'This code has already been used. It worked once and is closed for good.'};
 if(X&&GIFTS[n].i.length&&GIFTS[n].i.every(i=>PRO.own.includes(i)))return{t:`You already have ${GIFTS[n].n}. The code is not used up, so give it to a friend.`};
 PRO.hold=[...(PRO.hold||[]),{n,k}];/* crates are paid out here, once, and the save remembers it */{const g=GIFTS[n];if(g.c){PRO.gc={...PRO.gc,[n]:1};PRO.free[g.c]=(PRO.free[g.c]||0)+g.q}}saveP();giftSync();if(social.owner)await social.record(n,k,social.pid,PRO.name);else social.tell();return giftOwned(n)?{n,ok:1}:{t:'Someone else used this code a moment before you.'}}
