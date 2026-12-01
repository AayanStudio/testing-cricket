const D=window.DATA,$=s=>document.querySelector(s),app=$("#app");
const T=id=>D.teams[id],TZ=D.tournament.tz;
const fmtD=s=>new Date(s).toLocaleDateString("en-GB",{timeZone:TZ,weekday:"short",day:"numeric",month:"long",year:"numeric"});
const fmtT=s=>new Date(s).toLocaleTimeString("en-US",{timeZone:TZ,hour:"numeric",minute:"2-digit"})+" PKT";
/* ---- image speed: decode every saved image only once (data: URL -> reusable blob: URL), so re-renders never re-parse or re-decode ---- */
const _bu=new Map();
const U=s=>{if(!s||s.slice(0,5)!=="data:")return s||"";let u=_bu.get(s);if(u)return u;try{const i=s.indexOf(",");if(i<0||s.slice(0,i).indexOf("base64")<0)return s;const m=/^data:([^;,]+)/.exec(s),b=atob(s.slice(i+1)),r=new Uint8Array(b.length);for(let k=0;k<b.length;k++)r[k]=b.charCodeAt(k);u=URL.createObjectURL(new Blob([r],{type:m?m[1]:"image/png"}));_bu.set(s,u);return u}catch(e){return s}};
let LOADED=false;/* true once real data (cache or Supabase) has been applied */
const SD={sm:[44,51],md:[80,93],lg:[120,139]};
const shield=(id,sz="md")=>{const t=T(id);if(!LOADED)return `<span class="shield sk ${sz}" aria-hidden="true"></span>`;const d=SD[sz]||SD.md;if(t.logo)return `<img class="shield ${sz}" style="--g:${t.c1}88;object-fit:contain" src="${U(t.logo)}" width="${d[0]}" height="${d[1]}" decoding="async"${sz=="lg"?' fetchpriority="high"':""} alt="${t.name} logo">`;return `<svg class="shield ${sz}" style="--g:${t.c1}88" viewBox="0 0 100 116" role="img" aria-label="${t.name} logo"><defs><linearGradient id="g${id}${sz}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${t.c1}"/><stop offset="1" stop-color="${t.c2}"/></linearGradient></defs><path d="M50 4 94 20v40c0 28-20 44-44 52C26 104 6 88 6 60V20z" fill="url(#g${id}${sz})" stroke="#fff" stroke-opacity=".6" stroke-width="3"/><path d="M50 14 84 26v34c0 22-15 36-34 43" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="2"/><text x="50" y="70" text-anchor="middle" font-family="Barlow Condensed,Impact" font-weight="800" font-size="42" fill="#fff">${t.short}</text></svg>`};
const cd=(t,c="")=>`<div class="cd ${c}" data-cd="${t}" role="timer"></div>`;
const status=f=>`<span class="pill ${f.status=="live"?"live":f.status=="completed"?"done":""}">${f.status=="live"?"LIVE":f.status[0].toUpperCase()+f.status.slice(1)}</span>`;
const nextF=()=>D.fixtures.find(f=>f.status=="live")||D.fixtures.find(f=>f.status=="upcoming")||D.fixtures[0];
/* ---- manual live score helpers ---- */
const hasOv=f=>String(f.overs??"")!=="";
const ovr=f=>hasOv(f)?` — ${f.overs} Overs`:"";
const lvs=(f,id)=>f.status!="live"?"":(f.bat==id?`<div class="lvs">${f.runs||0}/${f.wkts||0}<small>${ovr(f)}</small></div>`:`<div class="lvs yet">Yet to bat</div>`);
const scOf=(f,t)=>{const h=t==f.home,r=h?f.hr:f.ar,w=h?f.hw:f.aw,o=h?f.ho:f.ao,e=v=>String(v??"")==="";
if(e(r)&&e(w)&&e(o)&&t==f.bat&&(f.runs||f.wkts||f.overs))return{r:f.runs,w:f.wkts,o:f.overs};return{r,w,o}};
const other=(f,t)=>t==f.home?f.away:f.home;
const liveHero=f=>{const x=f.bat&&T(f.bat)?scOf(f,f.bat):null;return `<div class="lvhero">${status(f)}<p class="lvs">${x?T(f.bat).name+" "+(x.r||0)+"/"+(x.w||0)+(String(x.o??"")!==""?" — "+x.o+" Overs":""):"Score coming soon"}</p></div>`};
const liveBoard=f=>{const bt=f.bat&&T(f.bat)?f.bat:"",
side=t=>{const x=scOf(f,t),has=t==bt||String(x.r??"")!==""||String(x.w??"")!=="";return `<div class="lb-t">${shield(t,"md")}<b class="lb-n">${T(t).name}</b>${has?`<div class="lb-s">${x.r||0}/${x.w||0}</div>${String(x.o??"")!==""?`<div class="lb-o">${x.o} overs</div>`:""}`:`<div class="lb-s">—</div><div class="lb-o">Yet to bat</div>`}</div>`};
return `<div class="lb"><div class="lb-top"><i></i><b>LIVE</b></div><div class="lb-row">${side(f.home)}<span class="lb-vs">VS</span>${side(f.away)}</div><div class="lb-foot"><b>LIVE SCORECARD</b>${bt?`<span>${T(bt).name} are batting</span><em>${T(other(f,bt)).name} are bowling</em>`:""}</div></div>`};
const liveCard=f=>`<a class="card hv lbl" href="#/match/${f.id}">${liveBoard(f)}<div class="meta" style="padding:0 22px 16px"><span>${mlabel(f)}</span><span>${fmtD(f.start)}</span><span>${f.venue}</span></div></a>`;
const liveMatch=(f,h,a)=>phead(`${h.name} vs ${a.name}`,`${mlabel(f)} · ${fmtD(f.start)} · ${f.venue}`)+`<div class="wrap" style="max-width:760px">${liveBoard(f)}</div>`;
const fcard=f=>{const w=f.winner;if(f.status=="live")return liveCard(f);return `<a class="card hv mcard" href="#/match/${f.id}"><div class="meta"><span>${mlabel(f)}</span>${status(f)}</div>
<div class="mc"><div class="${w==f.home?"win":""}">${shield(f.home)}<b>${T(f.home).name}</b>${lvs(f,f.home)}</div><span class="big mut">VS</span><div class="${w==f.away?"win":""}">${shield(f.away)}<b>${T(f.away).name}</b>${lvs(f,f.away)}</div></div>
<div class="meta"><span>${fmtD(f.start)}</span><span>${fmtT(f.start)}</span><span>${f.venue}</span></div>
${f.hs||f.as?`<p class="big" style="text-align:center;font-size:1.7rem;margin-top:12px">${f.hs||"–"} <span class="mut">v</span> ${f.as||"–"}</p>`:""}${f.status=="completed"?`<p style="margin-top:12px;color:#19d3a2"><b>${f.result||"Result TBD"}</b></p>`:""}</a>`};
/* ---- player role badges: explicit flags (cap/vc/wk) win; otherwise inferred from team captain + role text ---- */
const _n=v=>String(v??"").trim().toLowerCase(),_yn=v=>v===true||/^(1|true|yes|y)$/i.test(String(v));
/* ---- series matches: gold SERIES label + series match number. Shown ONLY when the fixture is flagged series:"1"; the number only when sno is a positive whole number ---- */
const isSeries=f=>!!f&&_yn(f.series);
const sNo=f=>{const v=String(f.sno??"").trim();return /^\d+$/.test(v)&&+v>0?String(+v):""};
const mlabel=f=>{if(!isSeries(f))return `Match ${f.no}`;const n=sNo(f);return `<span class="mlabel"><span class="series-tag">SERIES</span>${n?`<span class="series-mno">Match ${n}</span>`:""}</span>`};
const pflags=p=>{const t=D.teams[p.team]||{},r=_n(p.role),has=k=>p[k]!==undefined&&p[k]!==null;
return{cap:has("cap")?_yn(p.cap):(!!_n(t.captain)&&_n(t.captain)==_n(p.name))||/captain/.test(r.replace(/vice[\s-]*captain/g,"")),
vc:has("vc")?_yn(p.vc):/vice[\s-]*captain|\bvc\b/.test(r),
wk:has("wk")?_yn(p.wk):/wicket[\s-]*keeper|\bwk\b|keeper/.test(r)}};
const RB={cap:["🏅","Captain"],vc:["🥈","Vice Captain"],wk:["🧤","Wicket Keeper"]};
const rbadges=(p,c="")=>{const f=pflags(p),l=["cap","vc","wk"].filter(k=>f[k]);return l.length?`<div class="rb ${c}">${l.map(k=>`<span class="rtag ${k}" title="${RB[k][1]}"><i aria-hidden="true">${RB[k][0]}</i><b>${RB[k][1]}</b></span>`).join("")}</div>`:""};
/* player profile avatar: the PLAYER's own photo (whole photo shown, never cropped); neutral silhouette if none. Never the team logo. */
const pavatar=p=>`<div class="pp-ph${p.photo?" has":""}">${p.photo?`<img class="pbg" src="${U(p.photo)}" alt="" aria-hidden="true" decoding="async"><img class="pfg" src="${U(p.photo)}" alt="${p.name}" decoding="async">`:`<svg viewBox="0 0 100 100" fill="#fff" role="img" aria-label="${p.name}"><circle cx="50" cy="34" r="20"/><path d="M12 100c0-26 16-40 38-40s38 14 38 40z"/></svg>`}</div>`;
const pcard=(p,i)=>{const t=T(p.team),ld=i<4?"eager":"lazy";return `<button class="card pc" data-p="${p.id}" style="--c1:${t.c1};--c2:${t.c2}"><div class="box"><div class="ph${p.photo?" has":""}">${p.photo?`<img class="pbg" src="${U(p.photo)}" alt="" aria-hidden="true" decoding="async" loading="${ld}"><img class="pfg" src="${U(p.photo)}" alt="${p.name}" decoding="async" loading="${ld}"${i<4?' fetchpriority="high"':""}>`:`<svg viewBox="0 0 100 100" fill="#fff"><circle cx="50" cy="34" r="20"/><path d="M12 100c0-26 16-40 38-40s38 14 38 40z"/></svg>`}${rbadges(p)}<span class="num">#${p.jersey}</span></div></div><div class="info"><h3>${p.name}</h3><span class="mut">${t.name} · ${p.role}</span></div></button>`};
const phead=(t,s)=>`<div class="wrap phead"><h1>${t}</h1><p class="mut">${s}</p></div>`;

const R={
home(){const f=nextF(),pl=D.players.filter((_,i)=>i%6<2);return `<section class="hero"><div class="beam a"></div><div class="beam b"></div><div class="pitch"></div><div class="wrap in">
<h1>THE ULTIMATE CRICKET SHOWDOWN</h1><p class="sub">Two Teams. One Battle. One Winner.</p>
<div class="vs"><div class="t">${shield("storm","lg")}<b>Storm Riders</b></div><span class="x">VS</span><div class="t">${shield("blaze","lg")}<b>Blaze XI</b></div></div>
${f.status=="live"?liveHero(f):cd(f.start)}<p class="mut" style="margin-top:16px">${fmtD(f.start)} · ${fmtT(f.start)} · ${f.venue}</p>
<p style="margin-top:22px" class="row" style="justify-content:center"><a class="btn" href="#/match/${f.id}">Match Center</a> <a class="btn ghost" href="#/fixtures">All fixtures</a></p></div></section>
<section class="sec"><div class="wrap"><h2>Next match</h2><p class="lead">Kick-off details, updated from data.js.</p><div class="grid g2">${fcard(f)}<div class="card mcard"><h3>Match details</h3><dl style="margin-top:14px"><dt>Date</dt><dd>${fmtD(f.start)}</dd><dt>Time</dt><dd>${fmtT(f.start)}</dd><dt>Venue</dt><dd>${f.venue}</dd><dt>Toss</dt><dd>${f.toss}</dd><dt>Format</dt><dd>${isSeries(f)?mlabel(f):"TBD"}</dd></dl></div></div></div></section>
<section class="sec"><div class="wrap"><h2>The teams</h2><p class="lead">Two identities. One trophy.</p><div class="grid g2">${["storm","blaze"].map(i=>{const t=T(i);return `<a class="card hv" href="#/teams" style="border-color:${t.c1}66;background:linear-gradient(135deg,${t.c1}33,var(--card) 55%)"><div class="row">${shield(i)}<div><h3 style="font-size:2rem">${t.name}</h3><p class="mut">${t.captain}</p></div></div><p style="margin-top:14px" class="mut">${t.desc}</p></a>`}).join("")}</div></div></section>
<section class="sec"><div class="wrap"><h2>Featured players</h2><p class="lead">Placeholders until squads are confirmed.</p><div class="grid">${pl.map(pcard).join("")}</div></div></section>
<section class="sec"><div class="wrap"><h2>Tournament stats</h2><br><div class="stats card">${[["Teams",2],["Matches played",0],["Runs scored","TBD"],["Wickets","TBD"]].map(s=>`<div class="stat"><div class="big">${s[1]}</div><span class="mut">${s[0]}</span></div>`).join("")}</div></div></section>
<section class="sec"><div class="wrap"><h2>Latest updates</h2><br><div class="grid">${D.news.map(n=>`<div class="card hv"><span class="pill">${n.tag}</span><h3 style="margin:12px 0 8px;font-size:1.5rem">${n.title}</h3><p class="mut">${n.text}</p></div>`).join("")}</div></div></section>`},
fixtures(){return phead("Fixtures & Results","All times in Pakistan Standard Time.")+`<div class="wrap"><div class="card row" style="justify-content:space-between"><b>Next match starts in</b>${cd(nextF().start,"sm")}</div>
<div class="tabs" id="ft">${["all","upcoming","completed"].map((t,i)=>`<button data-f="${t}" class="${i?"":"on"}">${t[0].toUpperCase()+t.slice(1)}</button>`).join("")}</div><div class="grid g2" id="fl"></div></div>`},
fixturesInit(){const draw=k=>{const l=D.fixtures.filter(f=>k=="all"||f.status==k);$("#fl").innerHTML=l.length?l.map(fcard).join(""):`<div class="empty"><b>No ${k} matches yet</b>Results will appear here after each match.</div>`};draw("all");
$("#ft").onclick=e=>{const b=e.target.closest("button");if(!b)return;document.querySelectorAll("#ft button").forEach(x=>x.classList.toggle("on",x==b));draw(b.dataset.f)}},
teams(){return phead("Teams","Two squads, two identities.")+`<div class="wrap">${["storm","blaze"].map(i=>{const t=T(i);return `<section class="sec" style="padding:30px 0"><div class="teamhero" style="--c1:${t.c1}"><div>${shield(i,"lg")}</div><div style="flex:1;min-width:240px"><h2 style="font-size:3rem">${t.name}</h2><p class="mut">${t.desc}</p><p style="margin-top:8px"><b>Captain:</b> ${t.captain}</p></div></div>
<div class="stats" style="margin:18px 0">${Object.entries(t.stats).map(([k,v])=>`<div class="card stat"><div class="big" style="color:${t.c1}">${v}</div><span class="mut">${k}</span></div>`).join("")}</div>
<h3 style="font-size:1.8rem;margin-bottom:14px">Squad</h3><div class="grid">${D.players.filter(p=>p.team==i).map(pcard).join("")}</div></section>`}).join("")}</div>`},
players(){return phead("Players","Search the squads and open a profile.")+`<div class="wrap"><div class="row"><input class="inp" id="q" placeholder="Search players" aria-label="Search players"><div class="tabs" id="pt" style="margin:0">${["all","storm","blaze"].map((t,i)=>`<button data-t="${t}" class="${i?"":"on"}">${t=="all"?"All teams":T(t).name}</button>`).join("")}</div></div><br><div class="grid" id="pl"></div></div>`},
playersInit(){let tm="all";const draw=()=>{const q=$("#q").value.toLowerCase(),l=D.players.filter(p=>(tm=="all"||p.team==tm)&&(p.name+p.role+T(p.team).name).toLowerCase().includes(q));$("#pl").innerHTML=l.length?l.map(pcard).join(""):`<div class="empty" style="grid-column:1/-1"><b>No players found</b>Try another name or team.</div>`};draw();
$("#q").oninput=draw;$("#pt").onclick=e=>{const b=e.target.closest("button");if(!b)return;tm=b.dataset.t;document.querySelectorAll("#pt button").forEach(x=>x.classList.toggle("on",x==b));draw()}},
match(id){const f=D.fixtures.find(x=>x.id==id)||D.fixtures[0],h=T(f.home),a=T(f.away),done=f.status=="completed";
const xi=t=>`<div class="card"><h3 style="color:${T(t).c1};font-size:1.6rem">${T(t).name} XI</h3><ol style="margin:12px 0 0 20px" class="mut">${Array.from({length:11},(_,i)=>`<li>Player TBD</li>`).join("")}</ol></div>`;
const sc=t=>`<div class="card tw"><h3 style="margin-bottom:10px">${T(t).name} Batting</h3><table class="tbl"><tr><th>Batter</th><th>R</th><th>B</th><th>4s</th><th>6s</th></tr><tr><td>TBD</td><td>—</td><td>—</td><td>—</td><td>—</td></tr></table><br><h3 style="margin-bottom:10px">Bowling</h3><table class="tbl"><tr><th>Bowler</th><th>O</th><th>R</th><th>W</th><th>Econ</th></tr><tr><td>TBD</td><td>—</td><td>—</td><td>—</td><td>—</td></tr></table></div>`;
if(f.status=="live")return liveMatch(f,h,a);
return phead(`${h.name} vs ${a.name}`,`${mlabel(f)} · ${fmtD(f.start)} · ${fmtT(f.start)} · ${f.venue}`)+`<div class="wrap"><div class="card"><div class="mc">${shield(f.home,"lg")[0]?`<div>${shield(f.home,"lg")}<b>${h.name}</b></div>`:""}<div>${status(f)}<br><br>${done?`<b class="big">${f.result}</b>`:cd(f.start,"sm")}</div><div>${shield(f.away,"lg")}<b>${a.name}</b></div></div></div>
<section class="sec" style="padding:30px 0"><div class="grid g2"><div class="card"><h3>Toss</h3><p class="mut" style="margin-top:8px">${f.toss}</p></div><div class="card"><h3>Live score</h3>${f.hs||f.as?`<p style="margin-top:8px"><b>${h.name}</b> ${f.hs||"–"}<br><b>${a.name}</b> ${f.as||"–"}</p>`:`<p class="mut" style="margin-top:8px">Match Yet to Begin</p>`}</div></div></section>
<h2 style="margin-bottom:14px">Playing XI</h2><div class="grid g2">${xi(f.home)}${xi(f.away)}</div>
<h2 style="margin:36px 0 14px">Scorecard</h2><div class="grid g2">${sc(f.home)}${sc(f.away)}</div>
<h2 style="margin:36px 0 14px">Result & highlights</h2><div class="empty"><b>${done?f.result:"Match Yet to Begin"}</b>Result and highlights will appear after the match.</div></div>`},
standings(){const l=[...D.standings].sort((a,b)=>b.pts-a.pts);return phead("Points Table","Updates as matches are played.")+`<div class="wrap"><div class="card tw"><table class="tbl"><tr><th>Pos</th><th>Team</th><th>P</th><th>W</th><th>L</th><th>Pts</th><th>NRR</th></tr>${l.map((r,i)=>`<tr><td>${i+1}</td><td><span class="tn">${shield(r.team,"sm")}${T(r.team).name}</span></td><td>${r.p}</td><td>${r.w}</td><td>${r.l}</td><td><b>${r.pts}</b></td><td>${r.nrr}</td></tr>`).join("")}</table></div></div>`},
gallery(){const c=[["Team photos","Squad portraits will go here."],["Training","Practice sessions will go here."],["Match photos","Action shots arrive after kick-off."],["Videos","Match videos will go here."],["Highlights","Highlight reels follow each match."]];return phead("Gallery","Photos and videos from the tournament.")+`<div class="wrap"><div class="grid">${c.map(x=>`<div class="empty"><b>${x[0]}</b>${x[1]}</div>`).join("")}</div></div>`}
};
function tick(){document.querySelectorAll("[data-cd]").forEach(e=>{let s=Math.floor((new Date(e.dataset.cd)-Date.now())/1000);
if(s<=0){e.innerHTML=`<div class="go">MATCH TIME!</div>`;return}
const v=[["Days",Math.floor(s/86400)],["Hours",Math.floor(s%86400/3600)],["Minutes",Math.floor(s%3600/60)],["Seconds",s%60]];
e.innerHTML=v.map(x=>`<div><b>${String(x[1]).padStart(2,"0")}</b><span>${x[0]}</span></div>`).join("")})}
function route(keep){const [,r="",a]=location.hash.slice(1).split("/");const k=R[r||"home"]?(r||"home"):"home";
app.innerHTML=`<div class="page${keep?" still":""}">${R[k](a)}</div>`;R[k+"Init"]&&R[k+"Init"]();if(!keep)window.scrollTo(0,0);
document.querySelectorAll("#menu a").forEach(l=>l.classList.toggle("on",l.dataset.r==(k=="home"?"":k=="match"?"fixtures":k)));
$("#menu").classList.remove("on");$("#burger").setAttribute("aria-expanded","false");tick()}
document.body.insertAdjacentHTML("beforeend",`<div id="modal"><div class="card" id="mb"></div></div>`);
document.addEventListener("click",e=>{const b=e.target.closest("[data-p]"),m=$("#modal");
if(b){const p=D.players.find(x=>x.id==b.dataset.p),t=T(p.team);$("#mb").innerHTML=`<button class="x" aria-label="Close">×</button><div class="pp-head" style="--c1:${t.c1};--c2:${t.c2}">${pavatar(p)}<div class="pp-id"><h2>${p.name}</h2><div class="pp-team">${shield(p.team,"sm")}<span><b>${t.name}</b> · #${p.jersey}</span></div>${rbadges(p,"inline")}</div></div><dl style="margin-top:20px"><dt>Role</dt><dd>${p.role}</dd><dt>Batting</dt><dd>${p.bat}</dd><dt>Bowling</dt><dd>${p.bowl}</dd><dt>Matches</dt><dd>${p.matches}</dd><dt>Runs</dt><dd>${p.runs}</dd><dt>Wickets</dt><dd>${p.wickets}</dd><dt>Achievements</dt><dd>${p.ach}</dd></dl>`;m.classList.add("on")}
else if(e.target==m||e.target.closest(".x"))m.classList.remove("on")});
document.addEventListener("keydown",e=>e.key=="Escape"&&$("#modal").classList.remove("on"));
$("#burger").onclick=()=>{const o=$("#menu").classList.toggle("on");$("#burger").setAttribute("aria-expanded",o)};
/* ---- boot: show last-known data (real logos/photos) instantly from this device, then refresh from Supabase ---- */
const CK="ucs_site_data_v1";
function ready(){const l=$("#loader");l&&l.classList.add("off")}
function apply(n,s){window.__last=s;Object.assign(D,n)}
try{const raw=localStorage.getItem(CK),n=raw&&JSON.parse(raw);if(n&&n.teams){apply(n,raw);LOADED=true}}catch(e){}
addEventListener("hashchange",()=>route());route();setInterval(tick,1000);
if(LOADED)requestAnimationFrame(ready);else setTimeout(ready,2500);/* first-ever visit: wait briefly for real data instead of flashing placeholders */

async function sync(first){const C=window.CFG;if(!C||!C.url){LOADED=true;route(1);ready();return}
const base=C.url.replace(/\/rest\/v1\/?$/,"").replace(/\/$/,"");let n=null;
try{let j;if(first===true&&window.__P){j=await window.__P;window.__P=null}else{const r=await fetch(`${base}/rest/v1/site_data?id=eq.1&select=data`,{headers:{apikey:C.key}});j=await r.json()}n=j&&j[0]&&j[0].data}catch(e){}
const ok=n&&n.teams,s=ok?JSON.stringify(n):"";
if(ok&&s!==window.__last){apply(n,s);try{localStorage.setItem(CK,s)}catch(e){try{localStorage.removeItem(CK)}catch(x){}}LOADED=true;route(1)}
else if(!LOADED){LOADED=true;route(1)}
ready()}
sync(true);setInterval(()=>{if(!document.hidden)sync()},10000);document.addEventListener("visibilitychange",()=>{if(!document.hidden)sync()});addEventListener("focus",()=>sync());

/* ---- Supabase Realtime: refetch instantly when site_data changes (30s polling above stays as fallback) ---- */
(function rt(){const C=window.CFG;if(!C||!C.url||!window.WebSocket)return;const base=C.url.replace(/\/rest\/v1\/?$/,"").replace(/\/$/,"");let ws,hb,n=0,wait=2000;
function open(){try{ws=new WebSocket(base.replace(/^http/,"ws")+"/realtime/v1/websocket?apikey="+encodeURIComponent(C.key)+"&vsn=1.0.0")}catch(e){return}
ws.onopen=()=>{wait=2000;ws.send(JSON.stringify({topic:"realtime:site-data",event:"phx_join",payload:{config:{postgres_changes:[{event:"*",schema:"public",table:"site_data"}]}},ref:String(++n)}));hb=setInterval(()=>ws.readyState==1&&ws.send(JSON.stringify({topic:"phoenix",event:"heartbeat",payload:{},ref:String(++n)})),25000)};
ws.onmessage=e=>{try{const m=JSON.parse(e.data);if(m.event=="postgres_changes")sync()}catch(x){}};
ws.onclose=()=>{clearInterval(hb);setTimeout(open,wait);wait=Math.min(wait*2,60000)};ws.onerror=()=>ws.close()}
open()})();
