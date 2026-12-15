document.querySelectorAll(".p").forEach(p=>p.insertAdjacentHTML("beforeend","<i></i><i></i><i></i><i></i>"));
const $=id=>document.getElementById(id);
const fq=()=>{if(!matchMedia("(hover:none)").matches)$("q").focus()};
const DEF={engine:"",links:"# streaming\nyoutube https://youtube.com\n\n# tools\nspeedtest https://speedtest.net\n\n# dev\ngithub https://github.com\nmdn https://developer.mozilla.org\n\n# misc\nmaps https://www.openstreetmap.org\nwiki https://en.wikipedia.org",unit:"f",wx:null,provider:"duckduckgo",accent:"grey",mono:true,hideLoc:false,logos:{},helper:"",music:"",clk:"accent",h24:true,viz:false,globe:"earth",moonc:"accent",artc:"accent",artm:"square",newTab:true};
/* bring settings saved by older versions up to date */
function migrate(o){if(o.stats&&o.stats!=="/stats"&&!o.helper)o.helper=String(o.stats).replace(/\/stats\/?$/,"");delete o.stats;
  if(/searx\.example\.org/i.test(o.engine||""))o.engine="";
  for(const k of["clk","moonc","artc"])if(o[k]&&o[k]===(o.accent||"grey"))o[k]="accent"; /* same as the accent: keep following it */
  if(!o.logos||typeof o.logos!=="object")o.logos={};return o}
/* Settings live in this browser (localStorage, one copy per address / the add-on) and, when the
   helper is running, in its settings.json too, so every copy shares one set. Newest copy wins (S.ts). */
let S,HAD=false;try{const raw=localStorage.getItem("start2");if(raw){S=JSON.parse(raw);HAD=!!S}}catch(e){}
S=migrate(Object.assign({},DEF,S||{}));
let pushT=0;
const store=()=>{try{localStorage.setItem("start2",JSON.stringify(S))}catch(e){st("this browser is blocking storage, so changes won't be kept here",1)}};
const persist=()=>{S.ts=Date.now();HAD=true;store();clearTimeout(pushT);pushT=setTimeout(push,500);if($("cfg").open)refreshForm()};
const norm=u=>{u=u.trim();return/^https?:\/\//i.test(u)?u:"https://"+u};
/* Where the helper is: S.helper if set, otherwise the server this page came from, or (as the
   browser add-on, which has no server) the helper on this PC. */
const EXT=/^(chrome|moz)-extension:$/.test(location.protocol),HELPER="http://localhost:8787";
const helperBase=()=>(S.helper||(EXT?HELPER:"")).replace(/\/+$/,"");
const statsUrl=()=>helperBase()+"/stats";
const host=u=>{try{return new URL(u).host}catch(e){return u}};

const PAL={green:140,cyan:185,blue:215,purple:270,pink:320,red:0,amber:38};let hueT=0;
function ac(a,off,br){const k=S.accent;if(!k||k==="grey")return"rgba("+(br?"236,236,236":"157,157,163")+","+a+")";const h=k==="rainbow"?(hueT+(off||0))%360:PAL[k];return"hsla("+h+",70%,"+(br?80:62)+"%,"+a+")"}
const _cc=document.createElement("canvas").getContext("2d",{willReadFrequently:true});_cc.canvas.width=_cc.canvas.height=1;
function rgbOf(c){_cc.clearRect(0,0,1,1);_cc.fillStyle="#000";_cc.fillStyle=c;_cc.fillRect(0,0,1,1);const p=_cc.getImageData(0,0,1,1).data;return[p[0]/255,p[1]/255,p[2]/255]}
const res=k=>!k||k==="accent"?(S.accent||"grey"):k;
const pc=k=>{k=res(k);if(k==="grey"||k==="original"||!PAL[k]&&k!=="rainbow")return"#ececec";return"hsl("+(k==="rainbow"?hueT%360:PAL[k])+",70%,72%)"},ck=()=>pc(S.clk);
function applyAccent(){const r=document.documentElement.style;r.setProperty("--clk",ck());r.setProperty("--moon",pc(S.moonc));
  {const im=$("artimg"),m=$("arttintm"),k=res(S.artc);if(im){if(k==="grey")im.style.filter="";else if(k==="original")im.style.filter="none";else{im.style.filter="grayscale(1) contrast(1.15) url(#arttint)";
    if(m)m.setAttribute("values",rgbOf(pc(k)).map(c=>[.2126,.7152,.0722].map(w=>(c*w*1.25).toFixed(4)).join(" ")+" 0 0").join(" ")+" 0 0 0 1 0")}}}
  r.setProperty("--acc",ac(1,0,1));r.setProperty("--line",!S.accent||S.accent==="grey"?"#9d9da3":ac(.75));
  if(typeof LOGO!=="undefined"&&LOGO)fitLogo();
  const m=$("tintm");if(m)m.setAttribute("values",rgbOf(ac(1,0,1)).map(c=>[.2126,.7152,.0722].map(w=>(Math.min(1,c*1.3)*w*1.3).toFixed(4)).join(" ")+" 0 0").join(" ")+" 0 0 0 1 0")}
setInterval(()=>{if([S.accent,res(S.clk),res(S.moonc),res(S.artc)].includes("rainbow")&&!matchMedia("(prefers-reduced-motion:reduce)").matches){hueT=(hueT+2)%360;applyAccent()}},100);
function groups(){const g=[];let cur=null;
  S.links.split("\n").forEach(l=>{l=l.trim();if(!l)return;
    if(l[0]==="#"){cur={name:l.replace(/^#\s*/,""),items:[]};g.push(cur);return}
    const i=l.search(/\s\S*$/);if(i<0)return;
    if(!cur){cur={name:"links",items:[]};g.push(cur)}
    cur.items.push({name:l.slice(0,i).trim(),url:l.slice(i+1).trim()})});
  return g}
const ser=G=>G.map(g=>"# "+g.name+(g.items.length?"\n":"")+g.items.map(i=>i.name+" "+i.url).join("\n")).join("\n\n");
function render(){
  $("eng").title="searching with "+ENG[eng()][0]+" - click to switch";
  renderLinks();if(window.setGlobe)setGlobe();applyArtShape();applyAccent();tick();document.body.classList.toggle("col",!S.mono);
  hint();
}
function applyArtShape(){const a=$("art");a.classList.remove("s-cd","s-vinyl","s-cas");if(S.artm&&S.artm!=="square")a.classList.add("s-"+S.artm)}
let lastT="";
/* alarm-clock digits: seven slanted segments each; unlit ones stay faintly visible */
const SEG=(()=>{const t=10,g=2,H=(x1,x2,y)=>[[x1,y],[x1+t/2,y-t/2],[x2-t/2,y-t/2],[x2,y],[x2-t/2,y+t/2],[x1+t/2,y+t/2]],
    V=(x,y1,y2)=>[[x,y1],[x+t/2,y1+t/2],[x+t/2,y2-t/2],[x,y2],[x-t/2,y2-t/2],[x-t/2,y1+t/2]],
    P={a:H(5+g,55-g,5),b:V(55,5+g,50-g),c:V(55,50+g,95-g),d:H(5+g,55-g,95),e:V(5,50+g,95-g),f:V(5,5+g,50-g),g:H(5+g,55-g,50)};
  for(const k in P)P[k]=P[k].map(([x,y])=>(x-(y-50)*.1).toFixed(1)+","+y).join(" ");return P})();
const DIG={0:"abcdef",1:"bc",2:"abged",3:"abgcd",4:"fgbc",5:"afgcd",6:"afgedc",7:"abc",8:"abcdefg",9:"abcdfg","-":"g",C:"adef",F:"aefg"};
const digit=ch=>{const on=DIG[ch]||"";return'<svg class="sd" viewBox="-6 0 72 100" aria-hidden="true">'+Object.keys(SEG).map(k=>'<polygon points="'+SEG[k]+'"'+(on.includes(k)?' class="on"':"")+"/>").join("")+"</svg>"};
const COLON='<svg class="sd sc bl" viewBox="0 0 24 100" aria-hidden="true"><rect x="6" y="24" width="11" height="11"/><rect x="3" y="64" width="11" height="11"/></svg>';
function tick(){const d=new Date(),p=n=>String(n).padStart(2,"0");let hr=d.getHours(),ap="";
  if(!S.h24){ap=hr<12?"am":"pm";hr=hr%12||12}
  const t=(S.h24?p(hr):String(hr))+":"+p(d.getMinutes()),key=t+ap;
  if(key!==lastT){lastT=key;const hh=S.h24?p(hr):String(hr).padStart(2," "),mm=p(d.getMinutes());
    $("clock").setAttribute("aria-label",t+(ap?" "+ap:""));
    $("clock").innerHTML='<span class="ck">'+[...hh].map(digit).join("")+COLON+[...mm].map(digit).join("")+(ap?"<small>"+ap+"</small>":"")+"</span>"}
  $("clock").title="click to switch 12/24-hour";
  $("date").textContent=d.toLocaleDateString([],{weekday:"long",month:"long",day:"numeric",year:"numeric"}).toLowerCase()}
tick();setInterval(tick,5000);
$("clock").onclick=()=>{S.h24=!S.h24;persist();tick()};

/* search bar: engines, !bangs, typed addresses and link names */
const ENG={searxng:["searxng",q=>S.engine.replace(/\/+$/,"")+"/search?q="+q],duckduckgo:["duckduckgo",q=>"https://duckduckgo.com/?q="+q],
  google:["google",q=>"https://www.google.com/search?q="+q],brave:["brave",q=>"https://search.brave.com/search?q="+q]};
const sxOk=()=>!!S.engine&&!/searx\.example\.org/i.test(S.engine);
/* the engine actually used: searxng only once a real instance is set, otherwise duckduckgo */
const eng=()=>ENG[S.provider]&&(S.provider!=="searxng"||sxOk())?S.provider:"duckduckgo";
const BANG={g:"google",d:"duckduckgo",ddg:"duckduckgo",b:"brave",s:"searxng",sx:"searxng",
  yt:["https://www.youtube.com/results?search_query=","https://www.youtube.com"],w:["https://en.wikipedia.org/w/index.php?search=","https://en.wikipedia.org"],
  gh:["https://github.com/search?q=","https://github.com"],r:["https://www.reddit.com/search/?q=","https://www.reddit.com"],
  m:["https://www.openstreetmap.org/search?query=","https://www.openstreetmap.org"]};
const TLD=new Set("com net org io dev app co uk de fr nl eu us ca au jp gg tv me xyz edu gov info ai so to fm ly be ch se no fi es it pl br in nz ie at dk cz".split(" ")),
  LAN=new Set("local lan home internal arpa start localhost".split(" "));
/* "github.com", "192.168.1.10:8080/admin", "tyke.start" -> an address to open; anything else -> null */
function asUrl(s){if(/\s/.test(s))return null;if(/^[a-z][\w+.-]*:\/\/\S/i.test(s))return s;
  const m=s.match(/^([^\/:?#]+)(:\d{1,5})?([\/?#].*)?$/);if(!m)return null;const h=m[1].toLowerCase(),parts=h.split("."),tl=parts[parts.length-1];
  if(h==="localhost"||/^\d{1,3}(\.\d{1,3}){3}$/.test(h))return"http://"+s;
  if(parts.length<2||parts.some(p=>!/^[a-z0-9-]+$/.test(p)))return null;
  if(LAN.has(tl))return"http://"+s;if(TLD.has(tl))return(m[2]?"http://":"https://")+s;return null}
const allLinks=()=>groups().flatMap(g=>g.items);
const via=(k,q)=>({u:ENG[k][1](encodeURIComponent(q)),t:ENG[k][0]});
/* what Enter will do with the box's text: {u: address, t: label for the hint} */
function plan(raw){const v=raw.trim();if(!v)return null;
  if(v[0]==="?")return via(eng(),v.slice(1).trim());
  let m=v.match(/^!(\S+)(?:\s+([\s\S]*))?$/),b,q;
  if(m){b=m[1];q=(m[2]||"").trim()}else if((m=v.match(/^([\s\S]+?)\s+!(\S+)$/))){b=m[2];q=m[1].trim()}
  const e=b&&BANG[b.toLowerCase()];
  if(e&&!(e==="searxng"&&!sxOk())){
    if(typeof e==="string")return q?via(e,q):{u:e==="searxng"?S.engine:new URL(ENG[e][1]("")).origin,t:ENG[e][0]};
    return{u:q?e[0]+encodeURIComponent(q):e[1],t:host(e[1]).replace(/^www\./,"")}}
  const L=allLinks().find(l=>l.name.toLowerCase()===v.toLowerCase());if(L)return{u:L.url,t:"open "+L.name};
  const u=asUrl(v);if(u)return{u,t:"go to "+host(u)};
  return via(eng(),v)}
/* the first link whose name starts with what's typed, for Tab to complete */
function tabMatch(v){v=v.trim().toLowerCase();if(!v||/[\s!?]/.test(v[0])||/\s/.test(v))return null;
  return allLinks().find(l=>l.name.toLowerCase().startsWith(v)&&l.name.length>v.length)||null}
function hint(){const v=$("q").value,p=plan(v),tm=tabMatch(v),lv=v.trim().toLowerCase();
  $("hn").textContent=(tm?"[TAB] "+tm.name+"  ":"")+"[ENTER] "+(p?p.t:ENG[eng()][0]);
  $("links").querySelectorAll("a").forEach(a=>a.classList.toggle("hit",!!lv&&!/\s/.test(lv)&&(a.dataset.n||"").toLowerCase().startsWith(lv)))}
function run(raw){const p=plan(raw);if(!p)return;if(S.newTab)window.open(p.u,"_blank","noopener,noreferrer");else location.href=p.u}
$("f").onsubmit=e=>{e.preventDefault();const v=$("q").value;if(!v.trim())return;$("q").value="";run(v);hint()};
$("q").addEventListener("input",hint);
$("q").addEventListener("keydown",e=>{if(e.key==="Tab"&&!e.shiftKey){const m=tabMatch($("q").value);if(m){e.preventDefault();$("q").value=m.name;hint()}}
  else if(e.key==="Escape"&&$("q").value){e.preventDefault();$("q").value="";hint()}});
const swp=()=>{const o=(sxOk()?["searxng"]:[]).concat("duckduckgo","google","brave");S.provider=o[(o.indexOf(eng())+1)%o.length];persist();render();fq()};
$("eng").onclick=swp;$("eng").onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();swp()}};
/* ---------- settings panel ----------
   Sections are built from code; every control writes straight into S (set), which saves, syncs
   and re-applies the page. Controls register an update function in UPD so the panel always shows
   the current values, even when they change elsewhere (clicking the clock, the globe, a sync). */
const CFG=$("cfg"),CNAV=$("cnav"),CPANE=$("cpane");
const COLORS=["grey","green","cyan","blue","purple","pink","red","amber","rainbow"];
const swCss=k=>k==="grey"?"#ececec":k==="rainbow"?"conic-gradient(hsl(0,70%,62%),hsl(60,70%,62%),hsl(120,70%,62%),hsl(180,70%,62%),hsl(240,70%,62%),hsl(300,70%,62%),hsl(360,70%,62%))":"hsl("+PAL[k]+",70%,62%)";
const mk=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
const btn=(txt,fn,cls)=>{const b=mk("button",cls,txt);b.type="button";if(fn)b.onclick=fn;return b};
let tab="links",UPD=[];
const syncText=()=>syncOn?"changes save automatically \u00b7 synced with the pc helper":syncOn===false?"changes save automatically, in this browser only":"changes save automatically";
function st(t,err){const e=$("cst");if(!e)return;e.textContent=t||"";e.classList.toggle("err",!!err);e.dataset.busy=t?"1":"";
  clearTimeout(st.t);st.t=setTimeout(()=>{e.dataset.busy="";e.classList.remove("err");e.textContent=syncText()},err?5000:1600)}
function syncNote(){const e=$("cst");if(e&&!e.dataset.busy)e.textContent=syncText()}
function refreshForm(){UPD.forEach(f=>f())}
function set(k,v){S[k]=v;persist();render();
  if(k==="unit"||k==="hideLoc")loadWx();if(k==="viz")vset(!!S.viz);if(k==="helper"||k==="music"){checkHelper();pull(true)}
  st("saved")}
const fixAddr=v=>!v?"":(/^https?:\/\//i.test(v)?v:"http://"+v).replace(/\/+$/,"");
const localKeep=()=>Object.fromEntries(LOCAL_ONLY.map(k=>[k,S[k]]));

/* building blocks */
function field(label,ctrl,help){const d=mk("div","fld"),c=mk("div","fc");d.append(mk("div","fl",label),c);[].concat(ctrl).forEach(x=>c.appendChild(x));if(help)c.appendChild(mk("div","help",help));return d}
const sub=(t,note)=>{const d=mk("div","sub");d.appendChild(mk("h4",null,t));if(note)d.appendChild(mk("span",null,note));return d};
const cond=(fn,el)=>{UPD.push(()=>{el.hidden=!fn()});return el};
function radios(g,label,items){g.setAttribute("role","radiogroup");g.setAttribute("aria-label",label);
  g.addEventListener("keydown",e=>{const d=e.key==="ArrowRight"||e.key==="ArrowDown"?1:e.key==="ArrowLeft"||e.key==="ArrowUp"?-1:0;if(!d)return;e.preventDefault();
    const i=items.findIndex(([b])=>b===document.activeElement),n=items[(i+d+items.length)%items.length];n[0].focus();n[0].click()});
  return g}
function seg(k,opts,label){const g=mk("div","seg"),items=opts.map(([v,t])=>{const b=btn(t==null?String(v):t,()=>{if(S[k]!==v)set(k,v)});b.setAttribute("role","radio");g.appendChild(b);return[b,v]});
  UPD.push(()=>items.forEach(([b,v])=>{const on=S[k]===v;b.setAttribute("aria-checked",on);b.tabIndex=on?0:-1}));return radios(g,label,items)}
function swatches(k,extra,label){const g=mk("div","sw"),opts=(extra||[]).concat(COLORS);
  const items=opts.map(v=>{const word=v==="accent"?"accent":v==="original"?"original":null,b=btn(word,()=>{if(S[k]!==v)set(k,v)},word?"txt":null);
    b.setAttribute("role","radio");b.title=v==="accent"?"same as the accent colour":v==="original"?"the album's own colours":v;if(!word){b.setAttribute("aria-label",v);const i=mk("i");i.style.background=swCss(v);b.appendChild(i)}g.appendChild(b);return[b,v]});
  UPD.push(()=>items.forEach(([b,v])=>{const on=(S[k]||(extra?"accent":"grey"))===v;b.setAttribute("aria-checked",on);b.tabIndex=on?0:-1}));return radios(g,label,items)}
function toggle(k,label){const l=mk("label","tg"),c=mk("input");c.type="checkbox";c.onchange=()=>set(k,c.checked);l.append(c,mk("span",null,label));UPD.push(()=>{c.checked=!!S[k]});return l}
function textIn(k,ph,fix,label){const i=mk("input");i.type="text";i.placeholder=ph;i.spellcheck=false;i.autocomplete="off";i.setAttribute("aria-label",label);
  i.onchange=()=>{const v=fix(i.value.trim());if(v!==(S[k]||""))set(k,v);i.value=S[k]||""};i.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();i.dispatchEvent(new Event("change"))}};
  UPD.push(()=>{if(document.activeElement!==i)i.value=S[k]||""});return i}
function cityCtl(){const w=mk("div"),r=mk("div","inrow"),i=mk("input"),m=mk("div","help");let busy=false,lastQ="";
  i.type="text";i.placeholder="city, or city and state / country";i.spellcheck=false;i.autocomplete="off";i.setAttribute("aria-label","weather city");
  const say_=(t,err)=>{m.textContent=t;m.classList.toggle("err",!!err)};
  const find=async()=>{const c=i.value.trim();if(busy||c===lastQ)return;lastQ=c;
    if(!c){if(S.wx){set("wx",null);$("wt").innerHTML="";$("wd").textContent="no location set.\nadd one in settings"}say_("weather is off. type a city to turn it on.");return}
    if(S.wx&&c===S.wx.name)return;busy=true;say_("looking up "+c+"...");
    try{const g=await geo(c);if(!g)say_("couldn't find "+c+". try adding the state or country.",1);else{set("wx",g);loadWx();i.value=g.name;lastQ=g.name;say_("showing the weather for "+g.name)}}
    catch(_){say_("couldn't reach the place lookup service. check your connection.",1)}busy=false};
  i.onchange=find;i.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();find()}};
  r.append(i,btn("[find]",()=>{lastQ="";find()}));w.append(r,m);
  say_(S.wx?"showing the weather for "+S.wx.name:"leave empty to turn the weather off");
  UPD.push(()=>{if(document.activeElement!==i&&!busy)i.value=S.wx?S.wx.name:""});return w}

/* sections */
const ENGINES=[["duckduckgo"],["google"],["brave"],["searxng"]];
const SECT=[
 ["links","links",linksSec],
 ["general","general",()=>[
   sub("search"),
   field("search engine",seg("provider",ENGINES,"search engine"),"you can also click the logo beside the search box. for a one-off, start a search with !g, !d, !b or !s."),
   cond(()=>S.provider==="searxng",field("searxng address",textIn("engine","http://192.168.1.10:8080",fixAddr,"searxng address"),"the address of your searxng. until it's set, searches go to duckduckgo.")),
   field("open in",seg("newTab",[[true,"a new tab"],[false,"this tab"]],"open searches and links in"),"for searches and your links"),
   sub("clock"),
   field("format",seg("h24",[[false,"12-hour"],[true,"24-hour"]],"clock format"),"you can also click the clock"),
   sub("weather"),
   field("city",cityCtl()),
   field("units",seg("unit",[["f","°F, mph"],["c","°C, km/h"]],"weather units")),
   field("city name",seg("hideLoc",[[false,"show"],[true,"hide"]],"city name on the page"),"whether the city's name shows on the weather panel")]],
 ["look","appearance",()=>[
   sub("colours"),
   field("accent",swatches("accent",null,"accent colour"),"borders, link icons, dots, globe and graphics card"),
   field("clock & weather",swatches("clk",["accent"],"clock and weather colour")),
   field("moon",swatches("moonc",["accent"],"moon colour")),
   field("album cover",swatches("artc",["accent","original"],"album cover colour")),
   field("link icons",seg("mono",[[true,"tinted"],[false,"original colours"]],"link icons")),
   sub("music"),
   field("cover shape",seg("artm",[["square"],["cd"],["vinyl"],["cas","cassette"]],"cover shape")),
   field("visualizer",seg("viz",[[false,"off"],[true,"on"]],"visualizer"),"you can also click the album cover"),
   sub("globe"),
   field("show",seg("globe",[["earth"],["solar","solar system"],["saturn"],["blackhole","black hole"]],"globe"),"you can also double-click it, and drag it to spin")]],
 ["more","pc helper & backup",()=>helperSec().concat(backupSec())]];

/* links: a list you can edit in place */
function linksSec(){
  const box=mk("div","lm"),q=mk("input"),none=mk("div","help");let shown=null,drag=null;
  q.type="search";q.placeholder="find a link...";q.spellcheck=false;q.setAttribute("aria-label","find a link");
  const commit=G=>{S.links=ser(G);shown=S.links;persist();renderLinks();st("saved")};
  const ib=(t,label,fn,off)=>{const b=btn(t,fn,"ib");b.title=label;b.setAttribute("aria-label",label);b.disabled=!!off;return b};
  const handle=label=>{const h=mk("span","hd","⠇⠇");h.title=label;h.setAttribute("aria-hidden","true");return h};
  const inp=(cls,val,ph,label)=>{const i=mk("input",cls);i.type="text";i.value=val;i.placeholder=ph;i.spellcheck=false;i.autocomplete="off";i.setAttribute("aria-label",label);
    i.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();i.blur()}});return i};
  function row(gi,i,it){const r=mk("div","lmr"),n=inp("nm",it?it.name:"","name","link name"),u=inp("ad",it?it.url:"","address, e.g. github.com","link address");
    let lg=it?logo(it):mk("span","lg");r.dataset.g=gi;r.dataset.i=i;
    u.addEventListener("input",()=>{n.placeholder=autoName(u.value)||"name"});
    const save=()=>{const raw=u.value.trim(),G=groups(),g=G[gi];if(!g)return;
      if(i<0){if(!raw)return;const url=toUrl(raw),name=(n.value.trim()||autoName(url)||"link").replace(/\s+/g," ");
        i=g.items.length;g.items.push({name,url});r.dataset.i=i;u.value=url;n.value=name;commit(G);toast("added "+name)}
      else{const old=g.items[i];if(!old)return;if(!raw){u.value=old.url;return}
        const url=toUrl(raw),name=(n.value.trim()||autoName(url)||old.name).replace(/\s+/g," ");if(url===old.url&&name===old.name){n.value=name;return}
        if(old.url!==url&&S.logos[old.url]&&!S.logos[url]){S.logos[url]=S.logos[old.url];delete S.logos[old.url]}
        g.items[i]={name,url};u.value=url;n.value=name;commit(G)}
      const nl=logo({name:n.value,url:u.value});lg.replaceWith(nl);lg=nl};
    n.onchange=u.onchange=save;
    const del=ib("✕","delete this link",()=>{if(i<0){r.remove();return}delLink(gi,i)});
    r.append(handle("drag to move"),lg,n,u,del);return r}
  function draw(){shown=S.links;box.textContent="";const G=groups();
    G.forEach((g,gi)=>{const card=mk("div","lmg"),head=mk("div","lmh");card.dataset.g=gi;
      const gn=inp("gname",g.name,"group name","group name");
      gn.onchange=()=>{const v=gn.value.trim().replace(/^#+\s*/,""),G=groups();if(!v||!G[gi]){gn.value=G[gi]?G[gi].name:"";return}if(v!==G[gi].name){G[gi].name=v;commit(G)}};
      head.append(handle("drag to move this group"),gn,mk("span","cnt",g.items.length+(g.items.length===1?" link":" links")),
        ib("↑","move group up",()=>{moveGroup(gi,-1)},gi===0),ib("↓","move group down",()=>{moveGroup(gi,1)},gi===G.length-1),
        ib("✕","delete this group",()=>delGroup(gi)));
      card.appendChild(head);g.items.forEach((it,i)=>card.appendChild(row(gi,i,it)));
      const add=btn("+ add link",()=>{const r=row(gi,-1,null);card.insertBefore(r,add);r.querySelector(".ad").focus()},"lmadd");
      card.appendChild(add);box.appendChild(card)});
    const ng=btn("+ add group",()=>{const G=groups();G.push({name:"new group",items:[]});commit(G);draw();const c=box.querySelectorAll(".lmg");const i=c[c.length-1].querySelector(".gname");i.focus();i.select()},"lmadd lmng");
    box.appendChild(ng);filter()}
  function filter(){const t=q.value.trim().toLowerCase();let any=false;
    box.querySelectorAll(".lmg").forEach(c=>{let hit=0;c.querySelectorAll(".lmr").forEach(r=>{const m=!t||(r.querySelector(".nm").value+" "+r.querySelector(".ad").value).toLowerCase().includes(t);r.hidden=!m;if(m)hit++});
      const gm=!t||c.querySelector(".gname").value.toLowerCase().includes(t);if(gm&&t)c.querySelectorAll(".lmr").forEach(r=>{r.hidden=false;hit++});
      c.hidden=!!t&&!hit&&!gm;if(!c.hidden)any=true;c.querySelector(".lmadd").hidden=!!t});
    box.querySelector(".lmng").hidden=!!t;none.textContent=t&&!any?"no links match \""+q.value.trim()+"\"":"";none.hidden=!none.textContent}
  box.addEventListener("focusout",e=>{if(!box.contains(e.relatedTarget))setTimeout(()=>{if(S.links!==shown&&!box.contains(document.activeElement))draw()},0)});
  q.oninput=filter;q.onkeydown=e=>{if(e.key==="Escape"&&q.value){e.preventDefault();e.stopPropagation();q.value="";filter()}};
  /* drag rows (by their handle) and groups (by theirs) */
  box.addEventListener("pointerdown",e=>{const h=e.target.closest(".hd");if(h)(h.closest(".lmr")||h.closest(".lmg")).draggable=true});
  const undrag=()=>{box.querySelectorAll("[draggable=true]").forEach(x=>x.draggable=false);box.querySelectorAll(".dragging,.drop-b,.drop-a").forEach(x=>x.classList.remove("dragging","drop-b","drop-a"))};
  box.addEventListener("dragstart",e=>{const el=e.target;if(!el.draggable){e.preventDefault();return}
    drag=el.classList.contains("lmr")?{t:"l",g:+el.dataset.g,i:+el.dataset.i}:{t:"g",g:+el.dataset.g};
    if(drag.t==="l"&&drag.i<0){e.preventDefault();drag=null;return}
    e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain","");setTimeout(()=>el.classList.add("dragging"),0)});
  box.addEventListener("dragend",()=>{drag=null;undrag()});
  const target=e=>{if(!drag)return null;const card=e.target.closest&&e.target.closest(".lmg");if(!card)return null;
    if(drag.t==="g"){const r=card.getBoundingClientRect(),after=e.clientY>r.top+r.height/2;return{el:card,cls:after?"drop-a":"drop-b",g:+card.dataset.g+(after?1:0)}}
    const rw=e.target.closest(".lmr");if(rw&&+rw.dataset.i>=0){const r=rw.getBoundingClientRect(),after=e.clientY>r.top+r.height/2;return{el:rw,cls:after?"drop-a":"drop-b",g:+rw.dataset.g,i:+rw.dataset.i+(after?1:0)}}
    const rows=card.querySelectorAll(".lmr");return{el:rows.length?rows[rows.length-1]:card.querySelector(".lmh"),cls:"drop-a",g:+card.dataset.g,i:groups()[+card.dataset.g].items.length}};
  box.addEventListener("dragover",e=>{const t=target(e);box.querySelectorAll(".drop-b,.drop-a").forEach(x=>x.classList.remove("drop-b","drop-a"));if(!t)return;e.preventDefault();t.el.classList.add(t.cls)});
  box.addEventListener("drop",e=>{const t=target(e),d=drag;undrag();drag=null;if(!t)return;e.preventDefault();const G=groups();
    if(d.t==="l"){const it=G[d.g].items.splice(d.i,1)[0];let i=t.i;if(t.g===d.g&&d.i<i)i--;G[t.g].items.splice(i,0,it);if(t.g===d.g&&i===d.i)return}
    else{if(t.g===d.g||t.g===d.g+1)return;const gr=G.splice(d.g,1)[0];G.splice(t.g>d.g?t.g-1:t.g,0,gr)}
    commit(G);draw()});
  /* the same links as text, for pasting or big changes */
  const more=mk("details","astext"),ta=mk("textarea"),m=mk("div","help");more.appendChild(mk("summary",null,"edit all links as text"));
  ta.spellcheck=false;ta.setAttribute("aria-label","all links as text");
  const check=()=>{const bad=[];let n=0,g=0;ta.value.split("\n").forEach((l,i)=>{l=l.trim();if(!l)return;if(l[0]==="#")g++;else if(/\S\s+\S+$/.test(l))n++;else bad.push(i+1)});
    m.textContent=n+" links in "+g+" groups"+(bad.length?". line"+(bad.length>1?"s ":" ")+bad.slice(0,6).join(", ")+(bad.length>6?"...":"")+" can't be read: a link needs a name, a space, then the address":"");m.classList.toggle("err",!!bad.length)};
  let tt=0;ta.oninput=()=>{check();clearTimeout(tt);tt=setTimeout(()=>{if(S.links!==ta.value){S.links=ta.value;persist();renderLinks();st("saved")}},450)};
  more.append(mk("div","help",'"# name" starts a group. then one link per line: its name, a space, then the address.'),ta,m);
  UPD.push(()=>{const a=document.activeElement,typing=a&&a.tagName==="INPUT"&&box.contains(a);
    if(S.links!==shown&&!typing)draw();if(a!==ta&&ta.value!==S.links){ta.value=S.links;check()}});
  ta.value=S.links;check();draw();
  const tip=mk("div","help","tip: you can also edit right on the page. right-click a link or a group name, or drag a link in from another tab or your bookmarks.");
  const tools=mk("div","lmtools");tools.append(q);
  return[tools,box,none,tip,more]}

let HS={state:"",addr:""};
async function checkHelper(){const b=helperBase();HS={state:"checking",addr:b||location.origin};refreshForm();
  try{const s=await(await fetch(b+"/stats",{cache:"no-store"})).json();HS.cpu=s.cpu!=null;HS.gpu=!!s.gpu;HS.state="ok"}catch(e){HS.state="none"}
  if(HS.state==="ok"){try{HS.sync=(await fetch(b+"/settings",{cache:"no-store"})).ok}catch(e){HS.sync=false}
    try{HS.media=!!(await(await fetch(MB()+"/media",{cache:"no-store"})).json()).supported}catch(e){HS.media=false}}
  if(CFG.open)refreshForm()}
function helperSec(){const card=mk("div","card"),head=mk("div","hsh"),dot=mk("span","dot"),txt=mk("span"),ul=mk("ul","chk"),act=mk("div","help");
  head.append(dot,txt);card.append(head,ul,act);
  UPD.push(()=>{dot.className="dot"+(HS.state==="ok"?" ok":HS.state==="none"?" bad":"");
    txt.textContent=HS.state==="ok"?"the pc helper is running":HS.state==="none"?"the pc helper isn't running":"looking for the pc helper...";
    ul.textContent="";if(HS.state==="ok")[["pc stats (cpu, ram)",HS.cpu],["graphics card",HS.gpu,"nvidia only"],["music controls and visualizer",HS.media,"windows only"],["settings shared with your other browsers",HS.sync,"update the helper"]]
      .forEach(([t,ok,why])=>ul.appendChild(mk("li",ok?"ok":"no",(ok?"✓ ":"✗ ")+t+(ok||!why?"":" ("+why+")"))));
    act.textContent=HS.state==="none"?"the helper is the small TykeStartpage.exe program. it shows your pc stats and music here, and keeps your settings the same in every browser. start it, then click check again.":HS.state==="ok"?"at "+HS.addr:""});
  const row=mk("div","btns");row.appendChild(btn("[check again]",()=>{checkHelper();pull(true)}));
  if(EXT){const a=mk("a",null,"[download the helper]");a.href="https://github.com/txkex/Tykes-Startpage/releases/latest/download/TykeStartpage.exe";a.className="lbtn";row.appendChild(a)}
  const adv=mk("details");adv.appendChild(mk("summary",null,"helper on another pc or port"));
  adv.append(field("helper address",textIn("helper",EXT?"automatic: http://localhost:8787":"automatic: this page's server",fixAddr,"helper address"),"leave empty unless the helper runs on another pc or port, e.g. http://192.168.1.20:8787"),
    field("music from a different pc",textIn("music","same as the helper",fixAddr,"music address"),"for when the page runs on a nas or server but the music plays on your desktop"));
  return[sub("pc helper"),card,row,adv]}

function backupSec(){const row=mk("div","btns");
  row.append(btn("[export to a file]",exportFile),btn("[import from a file]",()=>$("imf").click()));
  return[sub("backup"),field("file",row,"save your links and settings to a file, to keep or to move to another pc or browser"),
    sub("start over"),field("reset",btn("[reset all settings]",()=>{const prev=JSON.stringify(S);S=migrate(Object.assign({},DEF,localKeep()));persist();render();vset(!!S.viz);loadWx();toast("all settings reset",{all:prev})}),"puts every setting and link back to the start. you can undo it from the message that appears.")]}
function applyImported(o,msg){if(!o||typeof o!=="object"||Array.isArray(o)||typeof o.links!=="string")throw new Error("bad");
  const prev=JSON.stringify(S);S=migrate(Object.assign({},DEF,o,localKeep()));persist();render();vset(!!S.viz);loadWx();toast(msg,{all:prev})}
function exportFile(){const a=mk("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(S,null,2)],{type:"application/json"}));
  a.download="tyke-startpage-settings.json";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);st("exported")}
$("imf").onchange=async e=>{const f=e.target.files[0];e.target.value="";if(!f)return;
  try{applyImported(JSON.parse(await f.text()),"settings imported")}catch(_){st("that file isn't a settings export",1)}};

/* tabs */
function openTab(id){tab=id;UPD=[];CPANE.textContent="";const s=SECT.find(x=>x[0]===id);
  [].concat(s[2]()).forEach(e=>CPANE.appendChild(e));
  CNAV.querySelectorAll("button").forEach(b=>{const on=b.dataset.t===id;b.setAttribute("aria-selected",on);b.tabIndex=on?0:-1});refreshForm();CPANE.scrollTop=0}
SECT.forEach(([id,t])=>{const b=btn(t,()=>openTab(id));b.setAttribute("role","tab");b.dataset.t=id;CNAV.appendChild(b)});
CNAV.addEventListener("keydown",e=>{const d=e.key==="ArrowDown"||e.key==="ArrowRight"?1:e.key==="ArrowUp"||e.key==="ArrowLeft"?-1:0;if(!d)return;e.preventDefault();
  const i=SECT.findIndex(x=>x[0]===tab),n=SECT[(i+d+SECT.length)%SECT.length][0];openTab(n);CNAV.querySelector('[data-t="'+n+'"]').focus()});
$("cx").onclick=()=>CFG.close();
CFG.addEventListener("click",e=>{if(e.target===CFG)CFG.close()});
CFG.addEventListener("close",()=>{UPD=[];document.body.appendChild(TS);pull();const f=L_.querySelector("form input");if(f)f.focus();else fq()});
$("editBtn").onclick=()=>{openTab(tab);CFG.appendChild(TS);CFG.showModal();syncNote();checkHelper();CNAV.querySelector('[aria-selected="true"]').focus()};
addEventListener("keydown",e=>{const t=document.activeElement.tagName;if(e.key==="/"&&t!=="INPUT"&&t!=="TEXTAREA"){e.preventDefault();$("q").focus()}});

/* logos */
function logo(b){const s=document.createElement("span"),c=S.logos[b.url];s.className="lg";
  const tile=t=>{s.className="lg t";s.textContent=t};
  if(c&&!/^(data:|https?:)/i.test(c)){tile(c);return s}
  let o="";try{o=new URL(b.url).origin}catch(e){}
  const srcs=c?[c]:["https://icons.duckduckgo.com/ip3/"+host(b.url)+".ico",o+"/favicon.ico"];let n=0;
  const im=new Image();im.alt="";im.draggable=false;im.onerror=()=>{if(++n<srcs.length)im.src=srcs[n];else tile((b.name[0]||"?").toUpperCase())};
  im.src=srcs[0];s.appendChild(im);return s}
const LG=$("ld");let LU=null;
const openLogo=a=>{if(LG.open)return;LU=a.dataset.u;const c=S.logos[LU]||"";
  $("lt").textContent="logo for "+a.dataset.n;$("lv").value=c.startsWith("data:")?"":c;LG.showModal();$("lv").focus()};
const lset=v=>{if(v)S.logos[LU]=v;else delete S.logos[LU];persist();renderLinks();LG.close()};
$("ls").onclick=()=>lset($("lv").value.trim());$("la").onclick=()=>lset("");$("lc").onclick=()=>LG.close();
$("lv").onkeydown=e=>{if(e.key==="Enter")$("ls").click()};
$("lf").onclick=()=>$("lfile").click();
$("lfile").onchange=e=>{const f=e.target.files[0];e.target.value="";if(!f)return;const r=new FileReader();
  r.onload=()=>{const im=new Image();im.onload=()=>{const W=im.width||48,H=im.height||48,k=Math.min(48/W,48/H),c=document.createElement("canvas");c.width=c.height=48;
    c.getContext("2d").drawImage(im,(48-W*k)/2,(48-H*k)/2,W*k,H*k);lset(c.toDataURL("image/png"))};
    im.onerror=()=>toast("couldn't read that image");im.src=r.result};r.readAsDataURL(f)};

/* ---------- links: add, edit, delete, drag, all right on the page ---------- */
const L_=$("links");
let editing=null; /* {g,i}: link i of group g (i=-1: a new one), {g,ren:1}: renaming group g, {g:-1}: new group */
const autoName=u=>{try{const h=new URL(asUrl(u.trim())||norm(u)).hostname.replace(/^www\./,""),p=h.split(".");
  if(/^\d+$/.test(p[0])||p.length<2)return h;return p.length>2&&p[0].length<=3?p[1]:p[0]}catch(e){return""}};
const toUrl=v=>{v=v.trim();return asUrl(v)||(/^[a-z][\w+.-]*:/i.test(v)?v:norm(v))};
const snapshot=()=>({links:S.links,logos:JSON.stringify(S.logos)});
function saveG(G,msg,snap){S.links=ser(G);persist();renderLinks();if(msg)toast(msg,snap)}
function renderLinks(){const G=groups();L_.innerHTML="";L_.classList.toggle("empty",!G.length);
  G.forEach((g,gi)=>{const d=document.createElement("div");d.className="grp";d.dataset.g=gi;
    if(editing&&editing.g===gi&&editing.ren)d.appendChild(groupEditor(gi));
    else{const h=document.createElement("h3");h.textContent=g.name;h.draggable=true;h.tabIndex=0;h.title="drag to move this group, right-click for options";d.appendChild(h)}
    g.items.forEach((b,i)=>{if(editing&&editing.g===gi&&editing.i===i){d.appendChild(linkEditor(b));return}
      const a=document.createElement("a");a.href=b.url;a.target=S.newTab?"_blank":"_self";a.rel="noopener noreferrer";a.title=b.url+"\nright-click to edit, drag to move";
      a.draggable=true;Object.assign(a.dataset,{u:b.url,n:b.name,g:gi,i});a.append(logo(b),b.name);d.appendChild(a)});
    if(editing&&editing.g===gi&&editing.i===-1)d.appendChild(linkEditor(null));
    else{const ad=document.createElement("button");ad.type="button";ad.className="add";ad.textContent="+ add link";ad.onclick=()=>{editing={g:gi,i:-1};renderLinks()};d.appendChild(ad)}
    L_.appendChild(d)});
  if(editing&&editing.g===-1||!G.length){const ng=document.createElement("div");ng.className="grp ng";
    if(editing&&editing.g===-1)ng.appendChild(groupEditor(-1));
    else{const b=document.createElement("button");b.type="button";b.className="add";b.textContent="+ add your first link";
      b.onclick=()=>{editing={g:0,i:-1};saveG([{name:"links",items:[]}])};ng.appendChild(b)}
    L_.appendChild(ng)}
  const f=L_.querySelector("form input");if(f)f.focus();
  if(typeof hint==="function"&&$("hn"))hint()}
/* small inline form: address + name. Enter saves, Esc cancels, clicking away saves. */
function linkEditor(b){const f=document.createElement("form");f.className="le";f.autocomplete="off";
  f.innerHTML='<input name="u" placeholder="address, e.g. github.com" spellcheck="false" aria-label="link address"><input name="n" placeholder="name" spellcheck="false" aria-label="link name"><div class="lb"><button type="submit">[ok]</button><button type="button" data-x>[cancel]</button></div>';
  const U=f.elements.u,N=f.elements.n;if(b){U.value=b.url;N.value=b.name}
  const ph=()=>{N.placeholder=autoName(U.value)||"name"};U.addEventListener("input",ph);ph();
  const cancel=()=>{editing=null;renderLinks();fq()};
  f.onsubmit=e=>{e.preventDefault();commitLink(f)};f.querySelector("[data-x]").onclick=cancel;
  f.addEventListener("keydown",e=>{if(e.key==="Escape"){e.preventDefault();e.stopPropagation();cancel()}});
  f.addEventListener("focusout",()=>setTimeout(()=>{if(editing&&f.isConnected&&!f.contains(document.activeElement)){if(U.value.trim())commitLink(f);else cancel()}},0));
  return f}
function commitLink(f){const E=editing;if(!E)return;const raw=f.elements.u.value.trim();editing=null;
  if(!raw){renderLinks();return}
  const url=toUrl(raw),name=(f.elements.n.value.trim()||autoName(url)||"link").replace(/\s+/g," "),G=groups(),snap=snapshot();
  if(!G[E.g]){renderLinks();return}
  if(E.i>=0){const old=G[E.g].items[E.i];if(old&&old.url!==url&&S.logos[old.url]&&!S.logos[url]){S.logos[url]=S.logos[old.url];delete S.logos[old.url]}
    G[E.g].items[E.i]={name,url};saveG(G,"saved "+name,snap)}
  else{G[E.g].items.push({name,url});saveG(G,"added "+name,snap)}
  fq()}
function groupEditor(gi){const f=document.createElement("form");f.className="le ge";f.autocomplete="off";
  f.innerHTML='<input name="g" placeholder="group name" spellcheck="false" aria-label="group name">';
  const I=f.elements.g;if(gi>=0)I.value=groups()[gi].name;
  const done=()=>{if(!editing)return;editing=null;const v=I.value.trim().replace(/^#+\s*/,""),G=groups();
    if(!v){renderLinks();return}
    if(gi>=0){G[gi].name=v;saveG(G)}else{G.push({name:v,items:[]});editing={g:G.length-1,i:-1};saveG(G)}};
  f.onsubmit=e=>{e.preventDefault();done()};
  f.addEventListener("keydown",e=>{if(e.key==="Escape"){e.preventDefault();e.stopPropagation();editing=null;renderLinks()}});
  f.addEventListener("focusout",()=>setTimeout(()=>{if(f.isConnected&&!f.contains(document.activeElement))done()},0));
  return f}
const newGroup=()=>{editing={g:-1};renderLinks();const f=L_.querySelector(".ng");if(f)f.scrollIntoView({block:"nearest"})};
function delLink(g,i){const G=groups(),snap=snapshot(),it=G[g].items.splice(i,1)[0];if(!it)return;
  if(!G.some(x=>x.items.some(y=>y.url===it.url)))delete S.logos[it.url];saveG(G,"deleted "+it.name,snap)}
function delGroup(g){const G=groups(),snap=snapshot(),gr=G.splice(g,1)[0];saveG(G,"deleted group "+gr.name+(gr.items.length?" ("+gr.items.length+" links)":""),snap)}
function moveGroup(g,d){const G=groups(),t=g+d;if(t<0||t>=G.length)return;[G[g],G[t]]=[G[t],G[g]];saveG(G)}

/* toast with undo */
const TS=document.createElement("div");TS.id="toast";TS.setAttribute("role","status");document.body.appendChild(TS);let tsT=0;
const hideToast=()=>TS.classList.remove("on");
function toast(t,snap){TS.textContent="";const sp=document.createElement("span");sp.textContent=t;TS.appendChild(sp);
  if(snap){const b=document.createElement("button");b.type="button";b.textContent="[undo]";
    b.onclick=()=>{if(snap.all){S=JSON.parse(snap.all);persist();render();vset(!!S.viz);loadWx()}else{S.links=snap.links;S.logos=JSON.parse(snap.logos);persist();renderLinks()}hideToast();fq()};TS.appendChild(b)}
  TS.classList.add("on");clearTimeout(tsT);tsT=setTimeout(hideToast,snap?6000:2500)}

/* right-click (or long-press) menu */
const CM=document.createElement("div");CM.id="cm";CM.setAttribute("role","menu");CM.hidden=true;document.body.appendChild(CM);
const hideMenu=()=>{CM.hidden=true};
function menu(x,y,items){CM.textContent="";
  items.forEach(([t,fn])=>{const b=document.createElement("button");b.type="button";b.setAttribute("role","menuitem");b.textContent=t;b.onclick=()=>{hideMenu();fn()};CM.appendChild(b)});
  CM.hidden=false;const r=CM.getBoundingClientRect();CM.style.left=Math.max(4,Math.min(x,innerWidth-r.width-8))+"px";CM.style.top=Math.max(4,Math.min(y,innerHeight-r.height-8))+"px";CM.firstChild.focus()}
CM.addEventListener("keydown",e=>{const b=[...CM.children],i=b.indexOf(document.activeElement);
  if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();b[(i+(e.key==="ArrowDown"?1:b.length-1))%b.length].focus()}
  else if(e.key==="Escape"||e.key==="Tab"){e.preventDefault();hideMenu();fq()}});
addEventListener("pointerdown",e=>{if(!CM.hidden&&!CM.contains(e.target))hideMenu()},true);
addEventListener("resize",hideMenu);addEventListener("blur",hideMenu);
function openMenu(el,x,y){if(x==null){const r=el.getBoundingClientRect();x=r.left+12;y=r.bottom}
  if(el.tagName==="A"){const g=+el.dataset.g,i=+el.dataset.i;
    menu(x,y,[["edit",()=>{editing={g,i};renderLinks()}],["change logo",()=>openLogo(el)],["delete",()=>delLink(g,i)],["new group",newGroup]])}
  else{const g=+el.parentElement.dataset.g,n=groups().length;
    menu(x,y,[["add link",()=>{editing={g,i:-1};renderLinks()}],["rename group",()=>{editing={g,ren:1};renderLinks()}]]
      .concat(g>0?[["move left",()=>moveGroup(g,-1)]]:[],g<n-1?[["move right",()=>moveGroup(g,1)]]:[],[["delete group",()=>delGroup(g)],["new group",newGroup]]))}}
L_.addEventListener("contextmenu",e=>{const el=e.target.closest("a[data-i],h3");if(!el)return;e.preventDefault();openMenu(el,e.clientX||null,e.clientY||null)});
L_.addEventListener("dblclick",e=>{const h=e.target.closest("h3");if(h){editing={g:+h.parentElement.dataset.g,ren:1};renderLinks()}});
L_.addEventListener("keydown",e=>{const h=e.target.closest&&e.target.closest("h3");if(h&&(e.key==="Enter"||e.key==="F2")){e.preventDefault();openMenu(h)}});
let lp=0,lpDone=false;
L_.addEventListener("touchstart",e=>{const el=e.target.closest("a[data-i],h3");if(!el)return;lpDone=false;clearTimeout(lp);const t=e.touches[0];
  lp=setTimeout(()=>{lpDone=true;openMenu(el,t.clientX,t.clientY)},550)},{passive:true});
["touchmove","touchend","touchcancel"].forEach(t=>L_.addEventListener(t,()=>clearTimeout(lp),{passive:true}));
L_.addEventListener("click",e=>{if(lpDone){e.preventDefault();lpDone=false}});

/* drag to reorder links and groups; drop a link from another tab, the address bar or bookmarks to add it */
let drag=null;
const clearDrop=()=>L_.querySelectorAll(".drop-b,.drop-a,.drop-g,.drop-ga,.drop-gb").forEach(x=>x.classList.remove("drop-b","drop-a","drop-g","drop-ga","drop-gb"));
function dropAt(e){const grp=e.target.closest&&e.target.closest(".grp");if(!grp||!L_.contains(grp))return null;
  const ng=grp.classList.contains("ng");
  if(drag&&drag.t==="g"){if(ng)return null;const r=grp.getBoundingClientRect(),after=e.clientX>r.left+r.width/2;return{g:+grp.dataset.g+(after?1:0),el:grp,cls:after?"drop-ga":"drop-gb"}}
  if(ng)return{g:-1,i:0,el:grp,cls:"drop-g"};
  const g=+grp.dataset.g,as=[...grp.querySelectorAll("a[data-i]")];
  for(const a of as){const r=a.getBoundingClientRect();if(e.clientY<r.top+r.height/2)return{g,i:+a.dataset.i,el:a,cls:"drop-b"}}
  return{g,i:as.length,el:as[as.length-1]||grp.querySelector("h3")||grp,cls:"drop-a"}}
L_.addEventListener("dragstart",e=>{const a=e.target.closest&&e.target.closest("a[data-i]"),h=!a&&e.target.closest&&e.target.closest("h3");hideMenu();
  if(a){drag={t:"l",g:+a.dataset.g,i:+a.dataset.i};e.dataTransfer.effectAllowed="copyMove";e.dataTransfer.setData("text/uri-list",a.href);e.dataTransfer.setData("text/plain",a.href);setTimeout(()=>a.classList.add("dragging"),0)}
  else if(h){drag={t:"g",g:+h.parentElement.dataset.g};e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain",h.textContent);setTimeout(()=>h.parentElement.classList.add("dragging"),0)}});
L_.addEventListener("dragend",()=>{drag=null;clearDrop();L_.querySelectorAll(".dragging").forEach(x=>x.classList.remove("dragging"))});
L_.addEventListener("dragover",e=>{const ext=!drag&&[...e.dataTransfer.types].some(t=>t==="text/uri-list"||t==="text/plain"||t==="text/x-moz-url");
  if(!drag&&!ext)return;const t=dropAt(e);clearDrop();if(!t)return;e.preventDefault();e.dataTransfer.dropEffect=drag?"move":"copy";t.el.classList.add(t.cls)});
L_.addEventListener("dragleave",e=>{if(!L_.contains(e.relatedTarget))clearDrop()});
L_.addEventListener("drop",e=>{const t=dropAt(e);clearDrop();if(!t)return;e.preventDefault();const G=groups(),d=drag;drag=null;
  if(t.g===-1&&!(d&&d.t==="g")){G.push({name:"links",items:[]});t.g=G.length-1;t.i=0}
  if(d&&d.t==="l"){const it=G[d.g].items.splice(d.i,1)[0];let i=t.i;if(t.g===d.g&&d.i<i)i--;G[t.g].items.splice(i,0,it);saveG(G)}
  else if(d&&d.t==="g"){if(t.g===d.g||t.g===d.g+1)return;const gr=G.splice(d.g,1)[0];G.splice(t.g>d.g?t.g-1:t.g,0,gr);saveG(G)}
  else{const moz=(e.dataTransfer.getData("text/x-moz-url")||"").split(/\r?\n/),
      u=(moz[0]||(e.dataTransfer.getData("text/uri-list")||"").split(/\r?\n/).find(l=>l&&l[0]!=="#")||e.dataTransfer.getData("text/plain")||"").trim(),
      url=/^https?:\/\/\S+$/i.test(u)?u:asUrl(u);
    if(!url){toast("drop a link or web address here");return}
    const ti=(moz[1]||"").trim(),name=ti&&ti.length<=24?ti:autoName(url),snap=snapshot();
    G[t.g].items.splice(t.i,0,{name,url});saveG(G,"added "+name,snap)}});

/* ---------- sync settings through the helper ---------- */
const LOCAL_ONLY=["helper","music"];  /* how this copy finds the helper: never shared */
let syncOn=null;
async function push(){try{const o=Object.assign({},S);LOCAL_ONLY.forEach(k=>delete o[k]);
    const r=await fetch(helperBase()+"/settings",{method:"POST",body:JSON.stringify(o),cache:"no-store"});syncOn=r.ok}
  catch(e){syncOn=false}syncNote()}
async function pull(force){if(editing||(!force&&CFG.open))return;
  try{const r=await fetch(helperBase()+"/settings",{cache:"no-store"});if(!r.ok)throw 0;const R=(await r.json()).settings;syncOn=true;
    const lt=HAD?(S.ts||1):0,rt=R&&typeof R==="object"&&typeof R.links==="string"?(R.ts||1):0;
    if(rt>lt&&!editing&&(force||!CFG.open)){S=migrate(Object.assign({},DEF,R,localKeep()));
      HAD=true;store();render();vset(!!S.viz);loadWx();if(CFG.open)refreshForm()}
    else if(HAD&&lt>rt)push()}
  catch(e){syncOn=false}
  syncNote();L_.classList.remove("wait")}
document.addEventListener("visibilitychange",()=>{if(!document.hidden)pull()});

/* geocoding: "archdale", "archdale, nc", "archdale north carolina", zip codes */
const ST=Object.fromEntries("al alabama,ak alaska,az arizona,ar arkansas,ca california,co colorado,ct connecticut,de delaware,dc district of columbia,fl florida,ga georgia,hi hawaii,id idaho,il illinois,in indiana,ia iowa,ks kansas,ky kentucky,la louisiana,me maine,md maryland,ma massachusetts,mi michigan,mn minnesota,ms mississippi,mo missouri,mt montana,ne nebraska,nv nevada,nh new hampshire,nj new jersey,nm new mexico,ny new york,nc north carolina,nd north dakota,oh ohio,ok oklahoma,or oregon,pa pennsylvania,ri rhode island,sc south carolina,sd south dakota,tn tennessee,tx texas,ut utah,vt vermont,va virginia,wa washington,wv west virginia,wi wisconsin,wy wyoming".split(",").map(x=>{const i=x.indexOf(" ");return[x.slice(0,i),x.slice(i+1)]}));
async function geo(q){const t=q.split(/[\s,]+/).filter(Boolean);
  for(let k=t.length;k>0;k--){
    const hint=t.slice(k).map(x=>(ST[x.toLowerCase()]||x).toLowerCase());
    const j=await(await fetch("https://geocoding-api.open-meteo.com/v1/search?count=20&name="+encodeURIComponent(t.slice(0,k).join(" ")))).json();
    const g=(j.results||[]).find(g=>hint.every(h=>[g.admin1,g.admin2,g.country,g.country_code].some(v=>v&&v.toLowerCase().includes(h))));
    if(g)return{name:g.name+(g.admin1?", "+g.admin1:""),lat:g.latitude,lon:g.longitude}}
  const n=(await(await fetch("https://nominatim.openstreetmap.org/search?format=json&limit=1&addressdetails=1&q="+encodeURIComponent(q))).json())[0];
  if(!n)return null;const a=n.address||{};
  return{name:(a.city||a.town||a.village||a.hamlet||n.name||q)+(a.state||a.country?", "+(a.state||a.country):""),lat:+n.lat,lon:+n.lon}}

/* weather */
const WMO={0:"clear",1:"mostly clear",2:"partly cloudy",3:"overcast",45:"fog",48:"fog",51:"light drizzle",53:"drizzle",55:"heavy drizzle",56:"freezing drizzle",57:"freezing drizzle",61:"light rain",63:"rain",65:"heavy rain",66:"freezing rain",67:"freezing rain",71:"light snow",73:"snow",75:"heavy snow",77:"snow grains",80:"showers",81:"showers",82:"heavy showers",85:"snow showers",86:"snow showers",95:"thunderstorm",96:"thunderstorm, hail",99:"thunderstorm, hail"};
let wxAt=0;
async function loadWx(){const w=S.wx;if(!w)return;const c=S.unit==="c";wxAt=Date.now();
  try{const r=await fetch("https://api.open-meteo.com/v1/forecast?latitude="+w.lat+"&longitude="+w.lon+"&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m&temperature_unit="+(c?"celsius":"fahrenheit")+"&wind_speed_unit="+(c?"kmh":"mph"));
    const d=(await r.json()).current;
    const tp=String(Math.round(d.temperature_2m)).replace(/^-0$/,"0");$("wt").setAttribute("aria-label",tp+" degrees "+(c?"C":"F"));
    $("wt").innerHTML='<span class="ck">'+[...tp].map(digit).join("")+'<i class="dg"></i>'+digit(c?"C":"F")+"</span>";
    $("wd").textContent=(S.hideLoc?"location hidden":w.name)+"\n"+(WMO[d.weather_code]||"unknown")+"\nhum "+d.relative_humidity_2m+"%  wind "+Math.round(d.wind_speed_10m)+(c?" kmh":" mph")+"\nfeels "+Math.round(d.apparent_temperature)+"\u00b0"}
  catch(e){$("wt").innerHTML="";$("wd").textContent="weather unavailable.\ncheck your connection."}}

/* moon */
function moon(){const SYN=29.530588853,age=(((Date.now()-Date.UTC(2000,0,6,18,14))/864e5)%SYN+SYN)%SYN,p=age/SYN,k=Math.cos(2*Math.PI*p),pre=$("moon");
  pre.textContent="";const pr=document.createElement("span");pr.textContent="@".repeat(20);pre.appendChild(pr);
  const cw=pr.getBoundingClientRect().width/20||7.2,lh=parseFloat(getComputedStyle(pre).lineHeight)||12.6,
    D=Math.max(120,Math.min(pre.parentElement.clientWidth-48,250)),cols=Math.round(D/cw),rows=Math.round(D/lh);
  let out="";
  for(let j=0;j<rows;j++){const y=(j+.5)/rows*2-1,r=Math.sqrt(Math.max(0,1-y*y));let cls="",line="";
    for(let i=0;i<cols;i++){const x=(i+.5)/cols*2-1;let c,t;
      if(x*x+y*y>1){c=" ";t=""}else{const lit=p<.5?x>k*r:x<-k*r;c=lit?"@":"\u00b7";t=lit?"":"d"}
      if(t!==cls){if(cls)line+="</span>";if(t)line+='<span class="'+t+'">';cls=t}
      line+=c}
    if(cls)line+="</span>";out+=line+"\n"}
  pre.innerHTML=out;
  const n=p<.03||p>=.97?"new moon":p<.22?"waxing crescent":p<.28?"first quarter":p<.47?"waxing gibbous":p<.53?"full moon":p<.72?"waning gibbous":p<.78?"last quarter":"waning crescent";
  const full=Math.round(((.5-p+1)%1)*SYN),nw=Math.round(((1-p)%1)*SYN);
  $("mi").textContent=n+", "+Math.round((1-k)/2*100)+"% lit\nfull in "+full+"d, new in "+nw+"d";$("mi").style.whiteSpace="pre-line"}
addEventListener("resize",()=>{clearTimeout(moon.t);moon.t=setTimeout(moon,150)});

/* stats */
const bar=(v,n=14)=>{v=Math.max(0,Math.min(100,v||0));const f=Math.round(v/100*n);return"\u2588".repeat(f)+"\u2591".repeat(n-f)};
const pct=v=>String(Math.round(v)).padStart(3)+"%";
async function poll(){let wait=2000;if(document.hidden)return setTimeout(poll,1000);
  const row=(l,v)=>{v=Math.max(0,Math.min(100,v||0));return'<div class="sr"><b>'+l+'</b><div class="sb"><span style="--v:'+v+'"></span></div><u>'+Math.round(v)+'%</u></div>'},
    note=t=>'<div class="hint">'+t.replace(/[<>&]/g,"")+'</div>';
  try{const d=await(await fetch(statsUrl(),{cache:"no-store"})).json(),L=[];
    L.push(d.cpu==null?note("cpu: install psutil"):row("cpu",d.cpu));
    L.push(d.ram==null?note("ram: install psutil"):row("ram",d.ram));
    if(d.gpu){const g=d.gpu;window.gpuU=g.util;$("gn").textContent=g.name.replace(/^NVIDIA\s+/,"")+"  "+Math.round(g.temp)+"\u00b0C";L.push(row("gpu",g.util),row("vram",g.mem_used/g.mem_total*100))}
    else{window.gpuU=null;$("gn").textContent="";L.push(note("gpu: none found (nvidia-smi)"))}
    $("st").innerHTML=L.join("")}
  catch(e){window.gpuU=null;$("gn").textContent="";$("st").innerHTML=note("helper not running")+note(EXT?"run the tyke helper on this pc for cpu, gpu and music":"is the server running?");wait=6000}
  setTimeout(poll,wait)}

/* music */
const MB=()=>S.music||helperBase();
const mt=s=>{s=Math.max(0,Math.round(s||0));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")};
let artSrc="";
async function mupdate(){let ok=true;
  try{const d=await(await fetch(MB()+"/media",{cache:"no-store"})).json(),img=$("artimg");
    if(!d.active){setPlay(false);$("trk").textContent=d.supported===false&&!d.starting?"no track info":"nothing playing";
      $("ar").textContent=d.supported===false&&!d.starting?"set a music address in settings":"";$("tm").textContent="";$("pp").textContent="[play]";
      img.style.display="none";$("artph").style.display="flex";artSrc="";return ok}
    $("trk").textContent=d.title||"unknown";$("trk").title=d.title||"";
    $("ar").textContent=[d.artist,d.album].filter(Boolean).join(" - ");
    $("pp").textContent=d.playing?"[pause]":"[play]";setPlay(!!d.playing);
    $("tm").textContent=d.dur>0?bar(d.pos/d.dur*100,22)+"\n"+mt(d.pos)+" / "+mt(d.dur):"";
    if(d.art){const u=MB()+d.art;if(u!==artSrc){artSrc=u;img.src=u;vcolor(u)}img.style.display="block";$("artph").style.display="none"}
    else{img.style.display="none";$("artph").style.display="flex";artSrc="";VZ.col=null}}
  catch(e){ok=false;setPlay(false);$("trk").textContent="no music info";$("ar").textContent="helper not running";$("tm").textContent=""}
  return ok}
(async function loop(){if(document.hidden)return setTimeout(loop,1000);const ok=await mupdate();setTimeout(loop,ok?2000:6000)})();
/* visualizer: click the cover. Real audio bands from the helper's /spectrum (Windows), otherwise a simulated animation. */
const VZ={n:28,v:new Array(28).fill(0),t:new Array(28).fill(0),pk:new Array(28).fill(0),real:false,next:0,busy:false,playing:false,raf:0};
VZ.col=null;
const setPlay=p=>{VZ.playing=p;$("art").classList.toggle("spin",p)};
async function vcolor(u){VZ.col=null;
  try{const b=await(await fetch(u)).blob(),bm=await createImageBitmap(b),c=document.createElement("canvas");c.width=c.height=24;
    const g=c.getContext("2d",{willReadFrequently:true});g.drawImage(bm,0,0,24,24);bm.close();const d=g.getImageData(0,0,24,24).data;
    let R=0,G=0,B=0,W=0,L=0;
    for(let i=0;i<d.length;i+=4){const r=d[i]/255,gg=d[i+1]/255,bb=d[i+2]/255,mx=Math.max(r,gg,bb),mn=Math.min(r,gg,bb),sat=mx?(mx-mn)/mx:0,wt=sat*sat*(.25+mx)+.001;
      R+=r*wt;G+=gg*wt;B+=bb*wt;W+=wt;L+=(r+gg+bb)/3}
    const r=R/W,g2=G/W,b2=B/W,mx=Math.max(r,g2,b2),mn=Math.min(r,g2,b2),l=(mx+mn)/2,dl=mx-mn;let h=0,sa=0;
    if(dl>.04){sa=dl/(1-Math.abs(2*l-1));h=mx===r?((g2-b2)/dl+(g2<b2?6:0)):mx===g2?(b2-r)/dl+2:(r-g2)/dl+4;h*=60}
    else{VZ.col="hsl(0,0%,"+Math.round(Math.max(.6,Math.min(.92,L/(d.length/4)+.3))*100)+"%)";return}
    VZ.col="hsl("+Math.round(h)+","+Math.round(Math.min(.9,Math.max(.45,sa))*100)+"%,66%)"}
  catch(e){VZ.col=null}}
const vcv=$("viz"),vx=vcv.getContext("2d");
async function vpoll(){if(VZ.busy||Date.now()<VZ.next)return;VZ.busy=true;
  try{const d=await(await fetch(MB()+"/spectrum",{cache:"no-store"})).json();
    if(d&&d.ok&&d.bands){VZ.real=true;VZ.next=Date.now()+40;for(let i=0;i<VZ.n;i++)VZ.t[i]=Math.max(0,Math.min(1,+d.bands[i]||0))}
    else{VZ.real=false;VZ.next=Date.now()+(d&&d.starting?2000:30000)}}
  catch(e){VZ.real=false;VZ.next=Date.now()+30000}
  VZ.busy=false}
function vframe(ts){VZ.raf=0;if(!$("art").classList.contains("on")||document.hidden)return;
  const n=VZ.n,t=ts/1000;
  if(VZ.playing)vpoll();
  if(!(VZ.real&&VZ.playing)){
    for(let i=0;i<n;i++){const f=i/(n-1),env=VZ.playing?(.82-.5*f):0;
      VZ.t[i]=Math.max(0,env*(.5+.5*Math.sin(t*(2.1+i*.37)+i*1.7)*Math.sin(t*(.9+i*.11)+i*.6)+.22*Math.sin(t*7.3+i*2.1)))}}
  const d=Math.min(devicePixelRatio||1,2),w=vcv.clientWidth,h=vcv.clientHeight;
  if(vcv.width!==Math.round(w*d)||vcv.height!==Math.round(h*d)){vcv.width=Math.round(w*d);vcv.height=Math.round(h*d)}
  vx.setTransform(d,0,0,d,0,0);vx.clearRect(0,0,w,h);
  const A=$("art").classList,pad=A.contains("s-cd")||A.contains("s-vinyl")?Math.round(w*.16):14,gap=3,bw=(w-pad*2-gap*(n-1))/n,seg=6,sg=2,mh=h-pad*2,col=S.artc==="original"?(VZ.col||"#ececec"):pc(S.artc);
  vx.fillStyle=col;
  for(let i=0;i<n;i++){const a=VZ.t[i]>VZ.v[i]?.5:.14;VZ.v[i]+=(VZ.t[i]-VZ.v[i])*a;
    if(VZ.v[i]>VZ.pk[i])VZ.pk[i]=VZ.v[i];else VZ.pk[i]=Math.max(0,VZ.pk[i]-.006);
    const x=pad+i*(bw+gap),k=Math.floor(VZ.v[i]*mh/(seg+sg));
    for(let j=0;j<k;j++)vx.fillRect(x,h-pad-(j+1)*(seg+sg)+sg,bw,seg);
    const pj=Math.floor(VZ.pk[i]*mh/(seg+sg));if(pj>k){vx.globalAlpha=.55;vx.fillRect(x,h-pad-(pj+1)*(seg+sg)+sg,bw,seg);vx.globalAlpha=1}}
  VZ.raf=requestAnimationFrame(vframe)}
function vset(on){$("art").classList.toggle("on",on);if(on&&!VZ.raf)VZ.raf=requestAnimationFrame(vframe)}
const vtog=()=>{S.viz=!S.viz;persist();vset(S.viz)};
$("art").onclick=vtog;$("art").onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();vtog()}};
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&S.viz)vset(true)});
const mctl=c=>fetch(MB()+"/media/"+c,{method:"POST"}).then(()=>setTimeout(mupdate,400)).catch(()=>{});
$("pv").onclick=()=>mctl("prev");$("pp").onclick=()=>mctl("play_pause");$("nx").onclick=()=>mctl("next");

/* globe: dotted orthographic Earth, spinning. Continent outlines are coarse hand-drawn polygons. */
(function(){const cv=$("cv"),x=cv.getContext("2d");
const LAND=[[-168,65.5,-165,68.5,-156,71.3,-141,69.6,-128,70,-115,68.5,-108,68,-95,68.5,-90,69,-85,69.5,-82,67,-87,64,-94,60,-93,57,-88,56.5,-82,55,-79,52,-79,57,-77,60,-78,62.5,-72,61.5,-65,60,-62,57,-56,53,-60,50,-66,50,-71,47,-64,48,-61,46,-66,44.5,-70,43,-70,41.7,-74,40.5,-76,38,-76,35,-78,33.5,-81,31,-80,27,-80,25.2,-82,26.5,-83,29.5,-85,29.7,-89,30.2,-90,29,-94,29.5,-97,27,-97.5,22,-96,19,-94.5,18.2,-91,18.8,-90.5,21,-87,21.5,-88,18,-88.5,16,-84,15.8,-83.3,12,-83.7,10.5,-82,9,-79.5,9.5,-77.5,8.5,-78.2,7.2,-80,7.4,-81,8.2,-83.5,8.5,-85.7,10,-87.5,13,-91,14,-94,16,-97,15.8,-101,17.3,-105.5,20,-105.5,22.5,-109,25.5,-112.5,29.5,-114.7,31.7,-117,32.5,-120.5,34.5,-122.5,37.5,-124,40.5,-124,46,-124.5,48.5,-123,49,-127,51,-130,54.5,-133,57,-137,58.5,-141,60,-148,60.5,-152,59,-157,57.5,-162,55,-158,58.5,-162,59.5,-165,61,-166,63,-161,64.5],[-80,73,-72,71.5,-67,69,-62,66.5,-65,63,-72,62.5,-78,64.5,-74,67,-80,70,-90,73],[-90,76.5,-75,78.5,-62,82,-80,83,-92,81],[-118,72,-105,73,-100,70,-110,68.5,-118,70],[-73,78,-60,82,-35,83.5,-20,82,-18,76,-20,70,-22,68.5,-32,68,-40,65,-43,60,-48,61,-52,64.5,-54,68,-58,75.5,-68,76],[-59,47.6,-55,49.5,-53,47,-53.5,46.6],[-84.9,21.9,-82,23.2,-79,22.6,-77,21.5,-74.2,20.2,-77.5,19.9,-80,21.6],[-74.4,18.4,-72,19.9,-69,19.2,-68.4,18.5,-71,17.8],[-77.5,8.5,-76,9.5,-74.5,11,-71.5,12,-70,11.5,-68,10.5,-64,10.7,-61.5,10.5,-60,8.5,-57,6,-54,5.8,-51.5,4.5,-50,1.8,-48,-0.5,-44.5,-2.5,-40,-3,-37,-5,-35,-7,-35,-9.5,-37.5,-12,-39,-14,-39,-18,-41,-22,-44,-23,-48,-26,-48.5,-28.5,-51,-31,-53.5,-34,-57,-35,-57,-37.5,-62,-39,-62.5,-41,-65,-41,-64,-43,-67.5,-46,-66,-47.5,-68.5,-50,-69,-52.5,-68.5,-54,-72,-54,-74.5,-51,-75.5,-47,-73.5,-42.5,-73.5,-37,-71.5,-30,-70.5,-23,-70.2,-18.5,-76,-14,-78,-10,-80.5,-6,-81,-4,-80,-2,-80.5,0,-78.8,1.5,-77.5,4,-77.4,6.5],[-17,21,-16,24,-13,27.5,-10,29.5,-9.5,32,-6,35.8,-2,35,3,36.8,10,37.3,11,35,10.2,33.5,15,32.3,19.5,30.3,20,32.5,25,32,29,30.8,32.3,31.2,32.5,30,33.5,27.5,35.5,23.5,37.2,19,39,15.5,41.5,13.5,43.2,11.8,44,10.5,48,11.2,51.2,11.8,51,10.2,49,6,46,2,43,-1,41,-2,39.5,-5,39,-8,40.5,-11,40.5,-15,36,-19,35,-22,35.5,-24,33,-26,32.8,-28.5,30,-31.5,27,-33.5,22,-34.2,19,-34.5,18,-32,16.5,-28.5,15,-26,14.5,-22.5,12,-18,13.5,-12,13,-9,12,-6,9,-1,9.5,3.5,8.5,4.5,6,4.3,4,6.3,1,6,-2,4.8,-5,5.2,-8,4.5,-11,6.5,-13.2,9,-15,11,-16.8,13.5,-17.5,15,-16.5,18],[49.3,-12,50.3,-15.5,49.5,-18,47.5,-24.5,45,-25.3,43.5,-22.5,44,-17,46,-15.8,48,-13.5],[-9,37,-9.5,39,-8.8,42,-9.3,43,-2,43.4,-1.5,46,-4.5,48,-1.5,48.7,1.5,50.5,4,51.5,8,53.5,8.5,56.5,10.5,57.7,10.5,55,12,54.2,14,54,19,54.5,21,57,24,57.3,24,59.3,30,60,23,60.2,21.5,61.2,21.5,63,25,65,22,65.8,17.5,62.5,17,60.5,19,59.8,16.5,57,14,55.5,12.5,56.2,11.5,59,8,58,5.5,59,5,62,10,64,14,67.5,19,70,26,71,31,70,40,68,44,68.5,53,68.8,60,69.5,68,71.5,73,72.5,80,73,87,75.5,100,77,105,77.7,113,74,128,73,140,72.5,150,71.5,160,70,170,69.8,180,68.8,180,65.2,177,62.5,171,60.2,164,59.8,162,56.5,157,51,156,54,156,57.5,159,61,154,59.4,150,59.5,143,59.2,141,54,138,54,140.5,51,140.5,48,135,43.5,131,42.5,129.7,41,128,38.7,129.4,36,129,35,126.5,34.5,126.3,37,125,39.5,121.5,39,122,40.5,119.5,39.5,118,38.5,119,37.2,122.5,37.3,120,36,119,34.5,121.5,32,122,30.5,121,28,119.5,25.5,117,23.5,114,22.3,110.5,21,109.5,21.7,108,21.5,106.7,20,105.8,19,106.5,17.5,108.5,15,109.3,13,109,11.5,107,10.3,105,8.6,104.8,10,103,10.8,102.5,12.2,100.9,13.4,99.8,11.5,99.2,9.2,100.4,7.2,101.8,6.7,103.4,5,103.5,2.4,104.2,1.4,102.3,2.2,100.5,4.5,98.6,8,98.5,10.5,98.5,13.2,97.5,16.5,95.5,15.8,94.2,16.2,94.4,18.5,92.5,20.8,91.5,22.5,89.5,21.8,87,21.5,86.5,19.8,84.5,18.2,82.2,16.5,80.3,15.8,80,13,79.8,10.5,78.2,8.9,77.5,8.1,76.3,9.5,74.8,12.8,73.5,16,72.8,19,72.8,21.2,70.5,20.8,69,22.2,70,23.2,68.5,23.5,66.5,25.4,62,25.2,58,25.6,57,27,54,26.7,51.5,27.9,50,30,48.5,30,48,29.5,50,26.5,51.5,25.2,51.3,24.2,54,24.2,56,26,56.5,24.5,58.5,23.5,59.8,22.3,58,20.4,55,17.1,52,16,48,14,43.5,12.7,42.8,15,40,19,38.5,22,37,24.5,35,28,34.9,29.5,34.2,31.3,34.9,32.8,35.8,34.8,36.2,36.6,34,36.2,32,36.5,30,36.3,28,36.7,27.3,37.8,26.5,39.5,26.2,40.2,26,40.8,24,40.8,23,40.2,22.8,38,24,37.8,23,36.5,21.5,36.8,21.2,38.3,20.2,39.7,19.5,41.5,18.5,42.5,16,43.5,14,45,12.5,45.5,12.3,44.5,13.5,43.6,14.7,42,16,41.8,18.5,40.2,17.2,39.2,16.5,38.2,15.7,37.9,15.8,39,15.5,40,14,40.8,12,41.5,10.5,43,9,44.3,7.5,43.8,5,43.3,3.5,43.2,3,42,0.5,40.5,-0.5,38.8,-2,36.8,-5,36,-6.2,36.8,-7.5,37.2],[-180,69,-174,67.5,-169.5,66.2,-171.5,64.6,-178,65.3,-180,65.2],[-5.5,50,1.4,51.2,1.6,52.8,-0.2,53.6,-1.6,55.3,-2.5,56.2,-1.8,57.6,-3.5,58.6,-5,58.6,-6,56.8,-5,55.3,-3.5,54.8,-3,53.4,-4.7,52.5,-4.2,51.6,-5.2,51.8,-3.2,51.4],[-10,51.8,-6,52.2,-6,54,-5.7,54.7,-7.5,55.2,-10,54],[-24,65.5,-22,66.4,-16,66.5,-13.5,65,-18,63.4,-22.5,63.8],[130.8,33.9,132,34.5,135,35.5,137,37,139.5,38.5,140,40.5,141.5,41.5,142,39.5,141,37,140.8,35.5,139.8,35,137,34.5,135.2,33.6,133,34],[140,42,141.5,45.4,145.5,43.4,143,42],[129.8,33,131.5,34,132,31.5,130.5,31],[142,46,143.5,49,143,53.5,142,54,142,50],[120.2,23,121.5,25,122,24.5,121,22],[108.7,19.2,110.5,20.1,111,19.6,109.5,18.3],[79.8,9.5,81.8,7.5,81.5,6.2,80,6],[120,18.5,122.3,18.5,122,16,121.5,14,124,13,123,14,120.7,14.3,120,16],[122,7,125.5,9.5,126.5,7,125.5,5.8,123.5,7.5],[95.3,5.6,98.5,3.8,103.5,-0.7,106,-3,105.8,-5.8,102.2,-4,99.5,-0.5,96,3],[105.2,-6.8,108.5,-6.4,111,-6.5,114.5,-7.8,114,-8.7,108,-7.8],[109,1.5,111,2,113,3.2,115.5,5.2,117.8,7,119,5.2,117.8,1.5,118.5,0.8,117.5,-1.5,116,-3.8,114,-4,111,-3,110,-1.5,109,0],[119.4,-5.5,119.5,-2.5,119.8,0.5,121,1,124.5,1.2,122.5,-0.5,123.2,-1.5,121.5,-1.5,121.8,-4.5,120.5,-5.5],[131,-0.8,134,-0.8,138,-1.6,141,-2.6,145,-4.5,147.5,-6,147.8,-8,150.5,-10.5,147,-10,144,-7.8,141,-9,138,-8.3,137.5,-5.5,133.5,-4,132,-2.8],[113.5,-22,114,-26,115,-34,118,-35,123.5,-34,126,-32.5,131,-31.5,134,-32.8,135.5,-35,137.5,-33.5,138,-35.5,140,-38,144,-38.5,146.5,-39,150,-37.5,153,-31,153.5,-27,152,-24.5,149,-21,146,-18.8,145.3,-15,143.5,-14,142.5,-10.8,141.5,-13.5,141.5,-17,139,-17.5,136.5,-15.5,136,-12,132.5,-11.5,130,-12.5,129.2,-15,126,-14,123,-17,122,-18,119,-20,116,-20.7],[145,-40.8,148,-41,148,-43,146,-43.6,145,-42],[172.8,-34.5,175,-37,178.5,-37.7,177,-39.5,175,-41.5,174.5,-39.5,173.8,-36.5],[172.5,-40.5,174,-41.5,171,-44.3,169,-46.6,166.5,-46,168,-44]];
function inside(lo,la,p){let c=false;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){const xi=p[i],yi=p[i+1],xj=p[j],yj=p[j+1];
  if((yi>la)!==(yj>la)&&lo<(xj-xi)*(la-yi)/(yj-yi)+xi)c=!c}return c}
const isLand=(lo,la)=>la<-72||LAND.some(p=>inside(lo,la,p));
const SA=[],CA=[],LO=[],LD=[],step=4,rad=Math.PI/180;
for(let la=-86;la<=86;la+=step){const c=Math.cos(la*rad),n=Math.max(1,Math.round(360*c/step));
  for(let i=0;i<n;i++){const lo=-180+(i+.5)*360/n;SA.push(Math.sin(la*rad));CA.push(c);LO.push(lo*rad);LD.push(isLand(lo,la)?1:0)}}
const TILT0=18*rad,LA=[.4,.62,.85,1],OA=[.07,.12,.18,.26];
let w,h,d,th=90,tilt=TILT0,drag=null,last=0,vel=7;
function size(){d=Math.min(devicePixelRatio||1,2);const r=cv.getBoundingClientRect();w=r.width;h=r.height;
  cv.width=Math.round(w*d);cv.height=Math.round(h*d);x.setTransform(d,0,0,d,0,0);draw()}
const MODES=["earth","solar","saturn","blackhole"];let mode=MODES.includes(S.globe)?S.globe:"earth";
const tilt0=()=>mode==="saturn"?.42:mode==="blackhole"?.3:mode==="solar"?.8:TILT0;
/* saturn: banded dotted sphere + ring particles (gaps like the Cassini division) */
const RG=[];for(let r=1.32;r<2.3;r+=.04){if((r>1.76&&r<1.84)||(r>2.05&&r<2.08))continue;
  const n=Math.round(6.2832*r/.05),a0=Math.random()*6.2832,sh=.35+.65*(.5+.5*Math.sin(r*37));for(let i=0;i<n;i++)RG.push(r,a0+i/n*6.2832,sh*(.7+Math.random()*.3))}
function drawSaturn(){x.clearRect(0,0,w,h);
  const R=Math.min(w,h)*.2,cx=w/2,cy=h/2,t=th*rad,ct=Math.cos(tilt),st=Math.sin(tilt),P=[[],[],[],[]],Q=[[],[],[],[]];
  for(let i=0;i<SA.length;i++){const a=LO[i]+t,x0=CA[i]*Math.sin(a),y0=SA[i],z0=CA[i]*Math.cos(a),z1=y0*st+z0*ct;if(z1<=0)continue;
    const y1=y0*ct-z0*st,band=.5+.5*Math.sin(y0*7+.8*Math.sin(y0*19)),b=Math.min(3,Math.floor(band*Math.min(1,z1*1.6)*3.99));P[b].push(cx+R*x0,cy-R*y1)}
  for(let k=0;k<RG.length;k+=3){const r=RG[k],a=RG[k+1]+t*.35*Math.pow(1.32/r,1.5),X=r*Math.cos(a),Z=r*Math.sin(a),y1=-Z*st,z1=Z*ct;
    if(z1<=0&&X*X+y1*y1<1)continue;Q[Math.min(3,Math.floor(RG[k+2]*(z1>0?1:.75)*3.99))].push(cx+R*X,cy-R*y1)}
  const PA=[.22,.42,.68,.95],QA=[.18,.32,.5,.75],rp=Math.max(.7,R*.017),rr=Math.max(.6,R*.011);
  const fillB=(B,A,r,br)=>{for(let b=0;b<4;b++){const q=B[b];if(!q.length)continue;x.fillStyle=ac(A[b],0,br);x.beginPath();
    for(let k=0;k<q.length;k+=2){x.moveTo(q[k]+r,q[k+1]);x.arc(q[k],q[k+1],r,0,6.2832)}x.fill()}};
  fillB(P,PA,rp,1);fillB(Q,QA,rr,0);
  x.font="11px monospace";x.fillStyle=ac(.6);x.textBaseline="alphabetic";x.fillText("saturn  tilt "+Math.round(tilt/rad)+"\u00b0",14,h-12)}
/* black hole: shadow, photon ring, accretion disk with the far side lensed over and under the hole */
const BD=[];for(let r=1.7;r<4;r+=.07){const n=Math.round(6.2832*r/.15),a0=Math.random()*6.2832;for(let i=0;i<n;i++)BD.push(r+(Math.random()-.5)*.03,a0+i/n*6.2832,Math.random())}
function drawBH(){x.clearRect(0,0,w,h);
  const Rh=Math.min(w,h)*.1,cx=w/2,cy=h/2,f=Math.sin(Math.max(.05,Math.abs(tilt))),ph=th*rad*5,B=[[],[],[],[]],U=[[],[],[],[]],F=[[],[],[],[]];
  const put=(A,v,X,Y)=>A[Math.min(3,Math.floor(Math.max(0,Math.min(.999,v))*4))].push(X,Y);
  for(let k=0;k<BD.length;k+=3){const rd=BD[k],a=BD[k+1]+ph*Math.pow(1.7/rd,1.5),c=Math.cos(a),sn=Math.sin(a),
      v=Math.pow(1.7/rd,.9)*(.6+.4*c)*(.7+BD[k+2]*.5),X=cx+Rh*rd*c;
    if(sn>0)put(F,v,X,cy+Rh*rd*sn*f);
    else{const ra=1.35+(rd-1.7)/2.3*1.05;put(B,v,X,cy+Rh*ra*sn);put(U,v*.5,X,cy-Rh*ra*.92*sn)}}
  x.fillStyle="#040405";x.beginPath();x.arc(cx,cy,Rh,0,6.2832);x.fill();
  x.lineWidth=1.5;x.strokeStyle=ac(.9,0,1);x.beginPath();x.arc(cx,cy,Rh*1.03,0,6.2832);x.stroke();
  x.lineWidth=1;x.strokeStyle=ac(.22,0,1);x.beginPath();x.arc(cx,cy,Rh*1.12,0,6.2832);x.stroke();
  const A=[.16,.38,.68,1],r=Math.max(.6,Rh*.024);
  for(const [S_,al] of [[U,.7],[B,1],[F,1]])for(let b=0;b<4;b++){const q=S_[b];if(!q.length)continue;x.fillStyle=ac(A[b]*al,0,1);
    for(let k=0;k<q.length;k+=2)x.fillRect(q[k]-r,q[k+1]-r,2*r,2*r)}
  x.font="11px monospace";x.fillStyle=ac(.6);x.textBaseline="alphabetic";x.fillText("gargantua  incl "+Math.round(Math.asin(f)/rad)+"\u00b0",14,h-12)}
/* solar system: dotted orbits (compressed spacing), planets moving at roughly kepler-ish relative speeds */
const PL=[["mercury",.14,.24,1.5,.6],["venus",.23,.62,2.2,2.1],["earth",.32,1,2.4,4],["mars",.41,1.88,2,5.2],["jupiter",.56,11.9,4.6,1],["saturn",.71,29.5,4,3.3],["uranus",.85,84,3.1,5.8],["neptune",.97,165,3.1,2.5]];
function drawSolar(){x.clearRect(0,0,w,h);
  const cx=w/2,cy=h/2,f=Math.sin(Math.max(.05,Math.abs(tilt))),Rm=Math.min(w*.45,h*.42/f),sc=Math.max(.8,Math.min(1.5,Rm/160)),t=th*rad,rs=Math.max(5,Rm*.045),pts=[];
  x.fillStyle=ac(.45,0,1);x.beginPath();
  for(const p of PL){const r=Rm*p[1],n=Math.max(24,Math.round(6.2832*r/6));for(let i=0;i<n;i++){const a=i/n*6.2832,X=cx+r*Math.cos(a),Y=cy+r*f*Math.sin(a);x.moveTo(X+.7,Y);x.arc(X,Y,.7,0,6.2832)}
    const a=p[4]+t*3.2*Math.pow(1/p[2],.6);pts.push({n:p[0],X:cx+r*Math.cos(a),Y:cy+r*f*Math.sin(a),s:p[3]*sc,b:Math.sin(a)<0})}
  x.fill();
  const planet=q=>{x.fillStyle=ac(1,0,1);x.beginPath();x.arc(q.X,q.Y,q.s,0,6.2832);x.fill();
    if(q.n==="saturn"){x.lineWidth=1;x.strokeStyle=ac(.7,0,1);x.beginPath();x.ellipse(q.X,q.Y,q.s*2.1,q.s*2.1*Math.max(.25,f*.8),-.25,0,6.2832);x.stroke()}};
  pts.filter(q=>q.b).forEach(planet);
  for(const [m,a] of [[1.9,.18],[1.4,.35]]){x.fillStyle=ac(a,0,1);x.beginPath();const n=Math.round(6.2832*rs*m/4);for(let i=0;i<n;i++){const g=i/n*6.2832,X=cx+rs*m*Math.cos(g),Y=cy+rs*m*Math.sin(g);x.moveTo(X+.8,Y);x.arc(X,Y,.8,0,6.2832)}x.fill()}
  x.fillStyle=ac(1,0,1);x.beginPath();x.arc(cx,cy,rs,0,6.2832);x.fill();
  pts.filter(q=>!q.b).forEach(planet);
  x.font="11px monospace";x.fillStyle=ac(.6);x.textBaseline="alphabetic";x.fillText("solar system  incl "+Math.round(Math.asin(f)/rad)+"\u00b0",14,h-12)}
function draw(){if(mode==="solar")return drawSolar();if(mode==="saturn")return drawSaturn();if(mode==="blackhole")return drawBH();drawEarth()}
window.setGlobe=()=>{const m=MODES.includes(S.globe)?S.globe:"earth";if(m!==mode){mode=m;tilt=tilt0()}draw()};
cv.addEventListener("dblclick",()=>{S.globe=MODES[(MODES.indexOf(mode)+1)%MODES.length];persist();setGlobe()});
function drawEarth(){x.clearRect(0,0,w,h);
  const R=Math.min(w,h)*.42,cx=w/2,cy=h/2,t=th*rad,ct=Math.cos(tilt),st=Math.sin(tilt),B=[[],[],[],[],[],[],[],[]];
  x.lineWidth=1;x.strokeStyle=ac(.45);x.beginPath();x.arc(cx,cy,R,0,6.2832);x.stroke();
  for(let i=0;i<SA.length;i++){const a=LO[i]+t,x0=CA[i]*Math.sin(a),y0=SA[i],z0=CA[i]*Math.cos(a),
      z1=y0*st+z0*ct;if(z1<=0)continue;
    const y1=y0*ct-z0*st,b=LD[i]*4+Math.min(3,Math.floor(z1*4));B[b].push(cx+R*x0,cy-R*y1)}
  const rl=Math.max(1,R*.017),ro=Math.max(.55,R*.006);
  for(let b=0;b<8;b++){const q=B[b];if(!q.length)continue;const land=b>3,r=land?rl:ro;
    x.fillStyle=land?ac(LA[b-4],0,1):ac(OA[b]);x.beginPath();
    for(let k=0;k<q.length;k+=2){x.moveTo(q[k]+r,q[k+1]);x.arc(q[k],q[k+1],r,0,6.2832)}x.fill()}
  const c=((-th%360)+540)%360-180;x.font="11px monospace";x.fillStyle=ac(.6);x.textBaseline="alphabetic";
  x.fillText("lon "+(c<0?"-":"+")+Math.abs(c).toFixed(1).padStart(5,"0"),14,h-12)}
function loop(ts){const dt=Math.min(.1,(ts-last)/1000||0);last=ts;if(!drag){vel+=(7-vel)*Math.min(1,dt*1.1);th=((th+vel*dt)%360+360)%360;tilt+=(tilt0()-tilt)*Math.min(1,dt*.8)}draw();requestAnimationFrame(loop)}
const rm=matchMedia("(prefers-reduced-motion:reduce)").matches;
cv.style.cursor="grab";cv.style.touchAction="pan-y";
cv.addEventListener("pointerdown",e=>{drag={x:e.clientX,y:e.clientY,t:performance.now(),v:0};vel=0;cv.setPointerCapture(e.pointerId);cv.style.cursor="grabbing"});
cv.addEventListener("pointermove",e=>{if(!drag)return;const R=Math.min(w,h)*.42;
  const dth=(e.clientX-drag.x)/R/rad,now=performance.now(),dtm=(now-drag.t)/1000;if(dtm>0)drag.v=drag.v*.5+dth/dtm*.5;drag.t=now;
  th=((th+dth)%360+360)%360;tilt=Math.max(-1.5,Math.min(1.5,tilt+(e.clientY-drag.y)/R));
  drag.x=e.clientX;drag.y=e.clientY;if(rm)draw()});
const end=()=>{if(drag){vel=(performance.now()-drag.t)>120?7:Math.max(-900,Math.min(900,drag.v))}drag=null;cv.style.cursor="grab"};
cv.addEventListener("pointerup",end);cv.addEventListener("pointercancel",end);
tilt=tilt0();size();addEventListener("resize",size);if(window.ResizeObserver)new ResizeObserver(()=>{const r=cv.getBoundingClientRect();if(Math.round(r.width*d)!==cv.width||Math.round(r.height*d)!==cv.height)size()}).observe(cv.parentElement);
if(!rm)requestAnimationFrame(loop)})();
/* rtx 3060: dotted 3d graphics card, same style/accent colour as the globe. fans speed up with gpu load. */
(function(){const cv=$("gc"),x=cv.getContext("2d");if(!cv||!x)return;
const rad=Math.PI/180,body=[],F=[[-.5,0],[.5,0]],FN=9,FR=.37,Z=.14;
const ln=(a,b,sp,w)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],n=Math.max(1,Math.round(Math.hypot(dx,dy,dz)/sp));for(let i=0;i<=n;i++)body.push(a[0]+dx*i/n,a[1]+dy*i/n,a[2]+dz*i/n,w)};
const rect=(x0,y0,x1,y1,z,sp,w)=>{ln([x0,y0,z],[x1,y0,z],sp,w);ln([x1,y0,z],[x1,y1,z],sp,w);ln([x1,y1,z],[x0,y1,z],sp,w);ln([x0,y1,z],[x0,y0,z],sp,w)};
/* shroud box: front + back outline, joined at the corners */
rect(-1,-.45,1,.45,Z,.05,1);rect(-1,-.45,1,.45,-Z,.05,.5);
for(const X of[-1,1])for(const Y of[-.45,.45])ln([X,Y,-Z],[X,Y,Z],.05,.7);
/* front face dot grid (skips the fan circles) and sparser backplate grid */
for(let i=-9;i<=9;i++)for(let j=-3;j<=3;j++){const X=i*.105,Y=j*.125;if(F.some(f=>Math.hypot(X-f[0],Y-f[1])<FR+.05))continue;body.push(X,Y,Z,.45)}
for(let i=-6;i<=6;i++)for(let j=-3;j<=3;j++)body.push(i*.15,j*.125,-Z,.3);
/* fan rings + hubs */
for(const f of F){const n=44;for(let i=0;i<n;i++){const a=i/n*6.2832;body.push(f[0]+FR*Math.cos(a),f[1]+FR*Math.sin(a),Z,1);body.push(f[0]+(FR+.06)*Math.cos(a),f[1]+(FR+.06)*Math.sin(a),Z,.5)}
  for(let i=0;i<12;i++){const a=i/12*6.2832;body.push(f[0]+.075*Math.cos(a),f[1]+.075*Math.sin(a),Z+.01,1)}}
/* io bracket on the left end with port slots */
rect(-1.04,-.5,-1.04,.58,0,.05,1);ln([-1.04,-.5,-Z],[-1.04,-.5,Z],.05,1);ln([-1.04,.58,-Z],[-1.04,.58,Z],.05,1);ln([-1.04,-.5,Z],[-1.04,.58,Z],.05,1);ln([-1.04,-.5,-Z],[-1.04,.58,-Z],.05,1);
for(const y of[-.28,-.08,.12,.32])ln([-1.05,y,-.07],[-1.05,y,.07],.03,.9);
/* pcie edge connector (bottom) and 8-pin power plug (top) */
ln([-.8,-.52,-.02],[.1,-.52,-.02],.035,.9);ln([-.8,-.52,.02],[.1,-.52,.02],.035,.9);ln([-.8,-.45,0],[-.8,-.52,0],.03,.9);ln([.1,-.45,0],[.1,-.52,0],.03,.9);
rect(.55,.45,.9,.55,0,.04,.9);ln([.55,.55,-.05],[.9,.55,-.05],.04,.9);ln([.55,.55,.05],[.9,.55,.05],.04,.9);
const NB=body.length/4;
let w,h,d,th=-35,vel=12,drag=null,last=0,fa=0,fv=2;
const rm=matchMedia("(prefers-reduced-motion:reduce)").matches;
function size(){d=Math.min(devicePixelRatio||1,2);const r=cv.getBoundingClientRect();w=r.width;h=r.height;if(!w||!h)return;cv.width=Math.round(w*d);cv.height=Math.round(h*d);x.setTransform(d,0,0,d,0,0);draw()}
const B=[[[],[]],[[],[]],[[],[]],[[],[]]];
function draw(){if(!w)return;x.clearRect(0,0,w,h);
  const t=th*rad,cy_=Math.cos(t),sy=Math.sin(t),p=-.28,cp=Math.cos(p),sp=Math.sin(p),sc=Math.min(w*.41,h*.5)/1.05,cx=w/2,cy=h/2-4;
  for(const q of B){q[0].length=0;q[1].length=0}
  const put=(X,Y,Zz,wt)=>{const x1=X*cy_-Zz*sy,z1=X*sy+Zz*cy_,y2=Y*cp-z1*sp,z2=Y*sp+z1*cp,k=1/(1-z2*.16),v=(z2+1.3)/2.6,b=Math.max(0,Math.min(3,Math.floor(v*4)));
    B[b][wt>.6?1:0].push(cx+x1*sc*k,cy-y2*sc*k,k)};
  for(let i=0;i<NB;i++)put(body[i*4],body[i*4+1],body[i*4+2],body[i*4+3]);
  /* fan blades: curved spokes that sweep, rotating with fa */
  for(const f of F)for(let k=0;k<FN;k++){const a0=fa+k/FN*6.2832;
    for(let r=.1;r<FR-.02;r+=.03){const a=a0+(r-.1)*2.6;put(f[0]+r*Math.cos(a),f[1]+r*Math.sin(a),Z+.005,1);
      const a2=a+.2+(r-.1)*.5;if(r>.14)put(f[0]+r*Math.cos(a2),f[1]+r*Math.sin(a2),Z+.005,.5)}}
  const A=[[.08,.2],[.16,.38],[.3,.62],[.5,.95]],rr=Math.max(.7,sc*.011);
  for(let b=0;b<4;b++)for(let c=0;c<2;c++){const q=B[b][c];if(!q.length)continue;x.fillStyle=ac(A[b][c],0,c);x.beginPath();
    for(let k=0;k<q.length;k+=3){const r=rr*q[k+2];x.moveTo(q[k]+r,q[k+1]);x.arc(q[k],q[k+1],r,0,6.2832)}x.fill()}
}
function loop(ts){const dt=Math.min(.1,(ts-last)/1000||0);last=ts;
  if(!drag){vel+=(12-vel)*Math.min(1,dt*1.1);th=((th+vel*dt)%360+360)%360}
  const u=window.gpuU==null?0:window.gpuU;fv+=((2+u*.14)-fv)*Math.min(1,dt*2);fa=(fa+fv*dt)%6.2832;
  draw();requestAnimationFrame(loop)}
cv.addEventListener("pointerdown",e=>{drag={x:e.clientX,t:performance.now(),v:0};vel=0;cv.setPointerCapture(e.pointerId);cv.style.cursor="grabbing"});
cv.addEventListener("pointermove",e=>{if(!drag)return;const dth=(e.clientX-drag.x)*.8,now=performance.now(),dtm=(now-drag.t)/1000;if(dtm>0)drag.v=drag.v*.5+dth/dtm*.5;drag.t=now;th=((th+dth)%360+360)%360;drag.x=e.clientX;if(rm)draw()});
const end=()=>{if(drag){vel=Math.max(-600,Math.min(600,drag.v))}drag=null;cv.style.cursor="grab"};
cv.addEventListener("pointerup",end);cv.addEventListener("pointercancel",end);
size();addEventListener("resize",size);if(document.fonts)document.fonts.ready.then(size);if(window.ResizeObserver)new ResizeObserver(()=>{const r=cv.getBoundingClientRect();if(Math.round(r.width*d)!==cv.width||Math.round(r.height*d)!==cv.height)size()}).observe(cv.parentElement);
if(!rm)requestAnimationFrame(loop)})();
/* tab title: types "Tyke" out, holds, erases back to "T", and loops */
(function(){const W="Tyke";let n=1,up=true;
  function tick(){document.title=W.slice(0,n);let d=up?220:130;
    if(up){if(n===W.length){up=false;d=1600}else n++}else{if(n===1){up=true;d=500}else n--}
    setTimeout(tick,d)}
  tick()})();
/* background: drifting grey dots that part around the cursor */
(function(){const cv=$("bg"),x=cv.getContext("2d"),m={x:-9999,y:-9999},P=[];let w,h,t=0;
  /* drawn at 1x even on high-res screens: soft dots don't need more, and a full-screen canvas at 2x takes 4x the memory */
  function size(){w=innerWidth;h=innerHeight;cv.width=w;cv.height=h;
    const n=Math.min(140,Math.round(w*h/14000));
    while(P.length<n){const a=Math.random()*6.283,s=.08+Math.random()*.18;P.push({x:Math.random()*w,y:Math.random()*h,bx:Math.cos(a)*s,by:Math.sin(a)*s,vx:0,vy:0,r:.6+Math.random()*1.1})}P.length=n}
  function frame(){x.clearRect(0,0,w,h);t+=.01;
    for(const p of P){const dx=p.x-m.x,dy=p.y-m.y,d=Math.hypot(dx,dy);
      if(d<170&&d>.1){const f=(1-d/170)*.12;p.vx+=dx/d*f;p.vy+=dy/d*f}
      p.vx+=(p.bx+Math.sin(t+p.y*.004)*.05-p.vx)*.03;p.vy+=(p.by+Math.cos(t+p.x*.004)*.05-p.vy)*.03;
      p.x+=p.vx;p.y+=p.vy;if(p.x<-10)p.x=w+10;else if(p.x>w+10)p.x=-10;if(p.y<-10)p.y=h+10;else if(p.y>h+10)p.y=-10}
    x.lineWidth=1;
    for(let i=0;i<P.length;i++){const a=P[i];
      for(let j=i+1;j<P.length;j++){const b=P[j],d=Math.hypot(a.x-b.x,a.y-b.y);
        if(d<130){x.strokeStyle=ac((1-d/130)*.2,(a.x+b.x)/2/w*360);x.beginPath();x.moveTo(a.x,a.y);x.lineTo(b.x,b.y);x.stroke()}}
      const d=Math.hypot(a.x-m.x,a.y-m.y);
      if(d<200){x.strokeStyle=ac((1-d/200)*.4,a.x/w*360,1);x.beginPath();x.moveTo(a.x,a.y);x.lineTo(m.x,m.y);x.stroke()}
      x.fillStyle=ac(d<200?.75:.45,a.x/w*360);x.beginPath();x.arc(a.x,a.y,a.r,0,6.283);x.fill()}
    if(!still)requestAnimationFrame(frame)}
  const still=matchMedia("(prefers-reduced-motion:reduce)").matches;
  size();addEventListener("resize",()=>{size();if(still)frame()});
  addEventListener("mousemove",e=>{m.x=e.clientX;m.y=e.clientY});
  document.addEventListener("mouseleave",()=>{m.x=m.y=-9999});
  frame()})();
/* links title: the braille text art in #logo, drawn dot by dot. At the size that fits the panel
   a font smears braille into blurry blobs; drawing each dot itself keeps the same art sharp. */
var LOGO=(function(){ /* var, not const: applyAccent may run before this line */ const L=$("logo");if(!L)return null;const lines=L.textContent.replace(/\n+$/,"").split("\n"),D=[];
  const cols=Math.max(...lines.map(l=>l.length)),BITS=[[0,0,1],[0,1,2],[0,2,4],[1,0,8],[1,1,16],[1,2,32],[0,3,64],[1,3,128]];
  lines.forEach((l,r)=>{for(let c=0;c<l.length;c++){const v=l.charCodeAt(c)-0x2800;if(v<=0||v>255)continue;
    for(const[dx,dy,b]of BITS)if(v&b)D.push(c*2+dx,r*4+dy)}});
  const cv=document.createElement("canvas");cv.id="logoc";cv.setAttribute("aria-hidden","true");L.after(cv);L.hidden=true;
  const x=cv.getContext("2d"),GW=cols*2,GH=lines.length*4;
  return{cv,x,D,GW,GH}})();
function fitLogo(){if(!LOGO)return;const{cv,x,D,GW,GH}=LOGO,w=cv.clientWidth;if(!w)return;
  const p=Math.min(3,w/GW),d=Math.min(devicePixelRatio||1,2),h=Math.round(p*GH);
  if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d);cv.style.height=h+"px"}
  x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);const ox=(w-p*GW)/2,r=Math.max(.5,p*.4),rainbow=S.accent==="rainbow";
  x.shadowBlur=p*2.5;x.shadowColor=ac(.45,0,1);
  if(!rainbow){x.fillStyle=ac(1,0,1);x.beginPath()}
  for(let i=0;i<D.length;i+=2){const cx=ox+(D[i]+.5)*p,cy=(D[i+1]+.5)*p;
    if(rainbow){x.fillStyle=x.shadowColor=ac(1,D[i]/GW*360,1);x.beginPath();x.arc(cx,cy,r,0,6.2832);x.fill()}
    else{x.moveTo(cx+r,cy);x.arc(cx,cy,r,0,6.2832)}}
  if(!rainbow)x.fill();x.shadowBlur=0}
addEventListener("resize",fitLogo);
vset(!!S.viz);
if(matchMedia("(hover:none)").matches)$("q").blur();
if(!HAD){L_.classList.add("wait");setTimeout(()=>L_.classList.remove("wait"),1500)}
render();fitLogo();loadWx();pull();setInterval(()=>{if(!document.hidden)loadWx()},9e5);
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&Date.now()-wxAt>9e5)loadWx()});
moon();setInterval(moon,36e5);poll();
