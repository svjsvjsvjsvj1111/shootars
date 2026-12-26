/* Languages. The game is written in English; everything that reaches the screen passes through here and is shown in Korean
   when that is chosen. Names of players are never touched. Korean is on by itself on a device that is set to Korean */
const LANG={id:'en',D:null,P:[],C:new Map(),was:new WeakMap(),
 want(){let c={};try{c=JSON.parse(localStorage.getItem('longglass-cfg')||'{}')||{}}catch{}return c.lang=='ko'||c.lang=='en'?c.lang:/^ko/i.test((navigator.languages||[])[0]||navigator.language||'')?'ko':'en'},
 /* the dictionary: whole sentences first, then sentences with a gap in them, the most exact one first */
 add(d){this.D=new Map(Object.entries(d));const num='[\\d.,:%∞+◆ -]+',NUM=/^\{0\} (kills?|coins|times?|rounds?|left|free|alive|more rounds)|^\{0\} (to|of) \{|^\{0\} × /;
  for(const k in d){if(!/\{\d+\}/.test(k)||k[0]=='@')continue;const bits=k.split(/\{\d+\}/),ids=[...k.matchAll(/\{(\d+)\}/g)].map(m=>+m[1]);if(!/[A-Za-z]{2}|[+×◆/]/.test(bits.join('')))continue;const nm=NUM.test(k)?1:0;
   this.P.push({n:bits.join('').length,b:bits.reduce((a,b)=>b.length>a.length?b:a,'').trim(),r:RegExp('^'+bits.map(b=>b.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).reduce((a,b,i)=>a+(nm&&i==1?`(${num})`:'(.*?)')+b)+'$','s'),ids,t:d[k]})}
  this.P.sort((a,b)=>b.n-a.n);if(this.id=='ko')this.all()},
 names(){const t=Date.now();if(this.nt>t-60)return this.ns;this.nt=t;const s=this.ns=new Set(),a=x=>x&&s.add(x);try{a(PRO.name);for(const f of fighters)a(f.name);for(const f of PRO.friends)a(f.n);for(const f of PRO.inbox)a(f.n);for(const m of[social.here,social.far])for(const p of m.values())a(p.n);for(const p of social.mates)a(p.n)}catch{}return s},
 /* the particle that fits the end of the word before it */
 josa(s){return s.replace(/(.?)([”’"')\]]*)\[(이|을|은|과|으로)\]/g,(m,c,q,j)=>{const u=c.charCodeAt(0);let b=u>=0xac00&&u<=0xd7a3?(u-0xac00)%28:/[0-9]/.test(c)?[21,8,0,16,0,0,1,8,8,0][c]:/[lr]/i.test(c)?8:/[mn]/i.test(c)?4:/[bckpt]/i.test(c)?0:0;return c+q+(j=='으로'?b&&b!=8?'으로':'로':b?j:{이:'가',을:'를',은:'는',과:'와'}[j])})},
 one(s,btn){const D=this.D;return (btn&&D.get('@btn:'+s))||(this.ex(s)??this.ex(s,1))},
 /* with or without a full stop, in quotes, or with a small letter in front */
 ex(s,low){const D=this.D;if(low){if(!/^[a-z]/.test(s))return;s=s[0].toUpperCase()+s.slice(1)}let r=D.get(s);if(r!==undefined)return r;if(/\.$/.test(s)){r=D.get(s.slice(0,-1));if(r!==undefined)return r+'.'}else{r=D.get(s+'.');if(r!==undefined)return r.replace(/\.$/,'')}if(/^“.*”$/s.test(s)){r=this.ex(s.slice(1,-1));if(r!==undefined)return'“'+r+'”'}},
 tr(s,btn,dep=0){const w=s.trim();if(/^(\d+d )?\d+h \d+m$|^\d+m \d+s$/.test(w))return w.replace('d','일').replace('h','시간').replace('m','분').replace('s','초');if(!w||!/[A-Za-z]{2}|×/.test(w)||dep>5)return s;if(this.names().has(w))return s;const key=btn?'\u0001'+s:s;let r=this.C.get(key);if(r!==undefined)return r;r=this.one(w,btn);if(r===undefined)r=this.gap(w,dep,0);if(r===undefined)r=this.cut(w,dep,1);if(r===undefined)r=this.gap(w,dep,1);if(r===undefined)r=this.cut(w,dep,0);
  r=r===undefined?s:s.replace(w,()=>this.josa(r));if(this.C.size>4000)this.C.clear();this.C.set(key,r);return r},
 /* short: patterns with little text of their own only fit short, simple pieces */
 gap(w,dep,short){for(const p of this.P){if(p.n<12!=!!short||p.b&&!w.includes(p.b))continue;const m=p.r.exec(w);if(!m||m[1]===w||short&&m.slice(1).some(x=>/[.!?] /.test(x)||x.split(' ').length>5))continue;const v={};p.ids.forEach((id,i)=>v[id]=/^s?$/.test(m[i+1])?'':this.tr(m[i+1],0,dep+1));return this.josa(p.t.replace(/\{(\d+)\}/g,(q,i)=>v[i]??''))}},
 /* several short pieces in one line */
 cut(w,dep,big){for(const q of big?[/(?<=[.!?:]) +/,/ · /]:[/, /,/ \+ /]){const l=w.split(q);if(l.length<2)continue;const j=q.source==' · '?' · ':q.source==', '?', ':q.source==' \\+ '?' + ':' ',t=[];let ok=0;
  /* sentences that belong together are looked up together, the longest run first */
  for(let i=0;i<l.length;){let n=1,r;if(big)for(n=l.length-i-(i?0:1);n>1;n--){r=this.ex(l.slice(i,i+n).join(j));if(r!==undefined)break}if(n<1)n=1;if(r===undefined)r=this.tr(l[i],0,dep+1);if(r!==l.slice(i,i+n).join(j))ok=1;t.push(r);i+=n}if(ok)return t.join(j)}},
 T(s){return this.id=='ko'&&this.D&&typeof s=='string'?this.tr(s):s},
 AT:['placeholder','aria-label','title'],
 text(n){const p=n.parentNode;if(!p||/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName))return;const s=n.data;if(this.was.get(n)?.t===s)return;const t=this.tr(s,p.nodeName=='BUTTON');if(t!==s){this.was.set(n,{o:s,t});n.data=t}},
 attr(e){for(const a of this.AT){const s=e.getAttribute(a);if(!s)continue;const m=this.was.get(e)||{};if(m[a]?.t===s)continue;const t=this.tr(s);if(t!==s){m[a]={o:s,t};this.was.set(e,m);e.setAttribute(a,t)}}},
 walk(r){if(r.nodeType==3)return this.text(r);if(r.nodeType!=1)return;this.attr(r);const w=document.createTreeWalker(r,5);for(let n;n=w.nextNode();)n.nodeType==3?this.text(n):this.attr(n)},
 all(){if(this.D)this.walk(document.documentElement)},
 back(){const w=document.createTreeWalker(document.documentElement,5);for(let n=w.root;n;n=w.nextNode()){const m=this.was.get(n);if(!m)continue;if(n.nodeType==3){if(n.data===m.t)n.data=m.o}else for(const a of this.AT)if(m[a]&&n.getAttribute(a)===m[a].t)n.setAttribute(a,m[a].o)}this.was=new WeakMap},
 set(id){if(id==this.id)return;this.id=id;const H=document.documentElement;H.lang=id;if(id=='ko'){if(!this.D&&!this.q){this.q=1;const go=n=>{const s=document.createElement('script');s.src='data/ko.js';s.onerror=()=>{s.remove();if(n<5)setTimeout(()=>go(n+1),600*n)};document.head.append(s)};go(1);const f=document.createElement('link');f.rel='stylesheet';f.href='https://fonts.googleapis.com/css2?family=Black+Han+Sans&family=Noto+Sans+KR:wght@500;700;800&display=swap';document.head.append(f)}
   (this.ob||=new MutationObserver(l=>{if(!this.D||this.id!='ko')return;for(const m of l)if(m.type=='characterData')this.text(m.target);else if(m.type=='attributes')this.attr(m.target);else for(const n of m.addedNodes)this.walk(n)})).observe(H,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:this.AT});this.all()}
  else{this.ob?.disconnect();this.back()}}};
/* signs that are painted: on walls, posters and pictures */
for(const k of['fillText','strokeText','measureText']){const p=CanvasRenderingContext2D.prototype,f=p[k];p[k]=function(s,...a){return f.call(this,LANG.id=='ko'?LANG.T(s):s,...a)}}
LANG.set(LANG.want());
