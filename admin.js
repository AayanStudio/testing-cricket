const $=s=>document.querySelector(s),esc=s=>String(s??"").replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;");
const SB=window.CFG.url.replace(/\/rest\/v1\/?$/,"").replace(/\/$/,""),KEY=window.CFG.key;
let D=structuredClone(window.DATA),TOKEN=sessionStorage.tk||"";
const _n=v=>String(v??"").trim().toLowerCase(),_yn=v=>v===true||/^(1|true|yes|y)$/i.test(String(v));
const YN=()=>[["","No"],["1","Yes"]];
/* role flags: saved value wins; if never set, show what the site infers (team captain / role text) */
const pf=(o,k)=>{const t=D.teams[o.team]||{},r=_n(o.role);if(o[k]!==undefined&&o[k]!==null)return _yn(o[k])?"1":"";
const v=k=="cap"?(!!_n(t.captain)&&_n(t.captain)==_n(o.name))||/captain/.test(r.replace(/vice[\s-]*captain/g,"")):k=="vc"?/vice[\s-]*captain|\bvc\b/.test(r):/wicket[\s-]*keeper|\bwk\b|keeper/.test(r);return v?"1":""};
const ids=()=>Object.keys(D.teams),TS=()=>ids().map(i=>[i,D.teams[i].name]);
const ST=[["upcoming","Upcoming"],["live","Live"],["completed","Completed"]];
const SC={
live:{l:"Live Score",list:()=>D.fixtures,t:o=>`Match ${o.no}: ${D.teams[o.home]?.name||"?"} vs ${D.teams[o.away]?.name||"?"}`,
 f:[["status","Match status","sel",()=>ST],["bat","Currently batting","sel",()=>[["","Not set"],...TS()]],["bwl","Currently bowling","sel",()=>[["","Not set"],...TS()]],["hr",o=>(D.teams[o.home]?.name||"Home")+" runs","num"],["hw",o=>(D.teams[o.home]?.name||"Home")+" wickets","num"],["ho",o=>(D.teams[o.home]?.name||"Home")+" overs (optional)","num"],["ar",o=>(D.teams[o.away]?.name||"Away")+" runs","num"],["aw",o=>(D.teams[o.away]?.name||"Away")+" wickets","num"],["ao",o=>(D.teams[o.away]?.name||"Away")+" overs (optional)","num"]]},
teams:{l:"Teams",list:()=>Object.values(D.teams),t:o=>o.name,f:[["name","Team name"],["short","Short code"],["captain","Captain"],["c1","Main colour","color"],["c2","Second colour","color"],["logo","Logo","img"],["desc","Description","area"]]},
players:{l:"Players",list:()=>D.players,t:o=>o.name,add:()=>({id:"p"+Date.now(),team:ids()[0],name:"New Player",jersey:"TBD",role:"Role TBD",bat:"TBD",bowl:"TBD",matches:"TBD",runs:"TBD",wickets:"TBD",ach:"TBD",cap:"",vc:"",wk:"",photo:""}),
 f:[["name","Name"],["team","Team","sel",TS],["jersey","Jersey number"],["role","Role"],["bat","Batting style"],["bowl","Bowling style"],["matches","Matches"],["runs","Runs"],["wickets","Wickets"],["ach","Achievements"],["cap","🏅 Captain?","sel",YN,o=>pf(o,"cap")],["vc","🥈 Vice Captain?","sel",YN,o=>pf(o,"vc")],["wk","🧤 Wicket Keeper?","sel",YN,o=>pf(o,"wk")],["photo","Photo","img"]]},
fixtures:{l:"Fixtures",list:()=>D.fixtures,t:o=>`Match ${o.no}`+(_yn(o.series)?` · SERIES${/^\d+$/.test(String(o.sno??"").trim())?" Match "+String(o.sno).trim():""}`:""),add:()=>({id:Date.now(),no:D.fixtures.length+1,home:ids()[0],away:ids()[1],start:"2026-12-03T14:00:00+05:00",venue:"Venue TBD",status:"upcoming",result:"",winner:"",toss:"TBD",series:"",sno:"",hs:"",as:"",bat:"",bwl:"",hr:"",hw:"",ho:"",ar:"",aw:"",ao:""}),
 f:[["no","Match number"],["series","Part of a SERIES?","sel",YN,o=>_yn(o.series)?"1":""],["sno","Series match number (1, 2, 3… — only used if SERIES = Yes)","num"],["home","Home","sel",TS],["away","Away","sel",TS],["start","Date & time (PKT)","dt"],["venue","Venue"],["status","Status","sel",()=>ST],["winner","Winner","sel",()=>[["","None yet"],...TS()]],["result","Result text"],["toss","Toss"]]},
standings:{l:"Standings",list:()=>D.standings,t:o=>D.teams[o.team]?.name,f:[["team","Team","sel",TS],["p","Played"],["w","Won"],["l","Lost"],["pts","Points"],["nrr","Net run rate"]]},
news:{l:"News",list:()=>D.news,t:o=>o.title,add:()=>({tag:"News",title:"New headline",text:"Details"}),f:[["tag","Tag"],["title","Headline"],["text","Text","area"]]}
};
let tab="live";let toastT;const msg=t=>{let el=$("#toast");if(!el){el=document.createElement("div");el.id="toast";el.setAttribute("role","status");document.body.appendChild(el)}
const bad=/fail|error|needs|expired/i.test(t);el.className=bad?"bad":"ok";el.textContent=(bad?"⚠ ":"✔ ")+t;el.style.display="block";clearTimeout(toastT);toastT=setTimeout(()=>el.style.display="none",bad?9000:4500)};
function fld(o,i,[k,lb,ty,op,gt]){if(typeof lb=="function")lb=lb(o);const v=gt?gt(o):o[k],a=`data-i="${i}" data-k="${k}"`;let h;
if(ty=="sel")h=`<select class="inp" ${a}>${op().map(([x,y])=>`<option value="${x}" ${x==v?"selected":""}>${esc(y)}</option>`).join("")}</select>`;
else if(ty=="area")h=`<textarea class="inp" ${a}>${esc(v)}</textarea>`;
else if(ty=="img")h=`${v?`<img class="th" src="${esc(v)}" alt="">`:""}<input type="file" accept="image/*" ${a} data-img="1">${v?`<button class="btn ghost" style="padding:4px 10px" data-clr="${i}|${k}">Remove</button>`:""}`;
else if(ty=="dt")h=`<input class="inp" type="datetime-local" ${a} data-dt="1" value="${esc(String(v).slice(0,16))}">`;
else h=`<input class="inp" ${ty=="color"?'type="color"':ty=="num"?'type="number" min="0" step="any" inputmode="decimal"':""} ${a} value="${esc(v)}">`;
return `<div><label>${lb}</label>${h}</div>`}
function draw(){const s=SC[tab];$("#tabs").innerHTML=Object.entries(SC).map(([k,x])=>`<button data-tab="${k}" class="${k==tab?"on":""}">${x.l}</button>`).join("");
$("#ed").innerHTML=(s.add?`<button class="btn" data-add="1" style="margin-bottom:16px">+ Add</button>`:"")+s.list().map((o,i)=>`<div class="card it"><div class="row" style="justify-content:space-between"><h3 style="font-size:1.5rem">${esc(s.t(o))}</h3>${s.add?`<button class="btn dng" data-del="${i}">Delete</button>`:""}</div><div class="fs">${s.f.map(f=>fld(o,i,f)).join("")}</div></div>`).join("")}
const WEBP=(()=>{try{return document.createElement("canvas").toDataURL("image/webp").startsWith("data:image/webp")}catch(e){return false}})();
const MAXPX={logo:256,photo:500};/* logos are shown at most 120px wide; photos ~300px wide */
function enc(im,max,png){const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height,m=Math.min(1,max/Math.max(iw,ih)),w=Math.max(1,Math.round(iw*m)),h=Math.max(1,Math.round(ih*m)),c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");x.imageSmoothingQuality="high";x.drawImage(im,0,0,w,h);return WEBP?c.toDataURL("image/webp",.8):c.toDataURL(png?"image/png":"image/jpeg",.82)}
function small(file,cb,key){const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>cb(enc(im,MAXPX[key]||500,file.type=="image/png"));im.src=r.result};r.readAsDataURL(file)}
/* one-click: re-compress every saved logo/photo (smaller + WebP). Nothing is published until you click Save. */
async function optimizeAll(){const items=[];Object.values(D.teams).forEach(t=>t.logo&&items.push([t,"logo"]));D.players.forEach(p=>p.photo&&items.push([p,"photo"]));
let before=0,after=0,n=0;
for(const [o,k] of items){const old=o[k];if(String(old).slice(0,5)!=="data:")continue;before+=old.length;
const nu=await new Promise(res=>{const im=new Image();im.onload=()=>{try{const mx=MAXPX[k];if(/^data:image\/webp/.test(old)&&im.naturalWidth<=mx&&im.naturalHeight<=mx)return res(old);res(enc(im,mx,/^data:image\/png/.test(old)))}catch(e){res(old)}};im.onerror=()=>res(old);im.src=old});
if(nu.length<old.length*.95){o[k]=nu;after+=nu.length;n++}else after+=old.length}
draw();msg(before?`Optimized ${n} of ${items.length} images: ${(before/1048576).toFixed(2)} MB → ${(after/1048576).toFixed(2)} MB. Click Save to publish.`:"No saved images to optimize.")}

document.addEventListener("click",e=>{const t=e.target,s=SC[tab];
if(t.dataset.tab){tab=t.dataset.tab;draw()}
if(t.dataset.add){s.list().unshift(s.add());draw()}
if(t.dataset.del&&confirm("Delete this item?")){s.list().splice(+t.dataset.del,1);draw()}
if(t.dataset.clr){const[i,k]=t.dataset.clr.split("|");s.list()[i][k]="";draw()}});
document.addEventListener("change",e=>{const t=e.target;if(!t.dataset.k)return;const o=SC[tab].list()[t.dataset.i];
if(t.dataset.img){if(t.files[0])small(t.files[0],u=>{o[t.dataset.k]=u;draw()},t.dataset.k)}
else o[t.dataset.k]=t.dataset.dt?t.value+":00+05:00":t.value;
if(tab=="live"&&(t.dataset.k=="bat"||t.dataset.k=="bwl")&&t.value){const k=t.dataset.k=="bat"?"bwl":"bat";o[k]=t.value==o.home?o.away:o.home;draw()}});
document.addEventListener("input",e=>{const t=e.target;if(!t.dataset.k||t.dataset.img||t.dataset.dt||t.tagName=="SELECT"||t.type=="file")return;SC[tab].list()[t.dataset.i][t.dataset.k]=t.value});

/* ---------- Supabase ---------- */
const H=()=>({apikey:KEY,"Content-Type":"application/json",...(TOKEN?{Authorization:"Bearer "+TOKEN}:{})});
async function refresh(){
  const rt=sessionStorage.rt;if(!rt)return false;
  try{const r=await fetch(`${SB}/auth/v1/token?grant_type=refresh_token`,{method:"POST",headers:{apikey:KEY,"Content-Type":"application/json"},body:JSON.stringify({refresh_token:rt})});
  const j=await r.json();
  if(j.access_token){TOKEN=j.access_token;sessionStorage.tk=TOKEN;if(j.refresh_token)sessionStorage.rt=j.refresh_token;return true}}catch(e){}
  return false;
}
function relogin(){TOKEN="";sessionStorage.removeItem("tk");sessionStorage.removeItem("rt");window.KEEP=1;
  $("#gate").hidden=false;$("#panel").hidden=true;$("#bar").hidden=true;$("#er").textContent="Session expired. Sign in again; your edits are kept, then click Save."}
async function save(){
  msg("Saving...");
  try{
    const send=()=>fetch(`${SB}/rest/v1/site_data`,{method:"POST",headers:{...H(),Prefer:"resolution=merge-duplicates"},body:JSON.stringify({id:1,data:D})});
    let r=await send();
    if(r.status==401&&await refresh())r=await send();
    if(r.ok){msg("Saved successfully! Live on all devices now.");return}
    if(r.status==401){relogin();return}
    const t=await r.text();
    msg("Save failed "+r.status+": "+t.slice(0,150));
  }catch(e){msg("Error: "+e.message)}
}
$("#sv").onclick=save;
$("#op").onclick=async()=>{if(!confirm("Re-compress all saved logos and player photos so the site loads faster? Nothing is published until you click Save."))return;const b=$("#op");b.disabled=true;try{await optimizeAll()}finally{b.disabled=false}};
$("#ex").onclick=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["window.DATA="+JSON.stringify(D,null,1)+";"],{type:"text/javascript"}));a.download="data.js";a.click()};
$("#im").onchange=e=>{const r=new FileReader();r.onload=()=>{try{D=JSON.parse(r.result.replace(/^\s*window\.DATA\s*=\s*/,"").replace(/;\s*$/,""));draw();msg("Imported. Click Save to publish.")}catch(x){msg("Import needs an exported data.js")}};r.readAsText(e.target.files[0])};
async function loadRemote(){
  try{const r=await fetch(`${SB}/rest/v1/site_data?id=eq.1&select=data`,{headers:H()});
  const j=await r.json();if(j[0]?.data?.teams)D=j[0].data}catch(e){}
}
$("#rs").onclick=async()=>{if(confirm("Reload last published version? Unsaved edits will be lost.")){await loadRemote();draw()}};
async function openAdmin(){
  if(!window.KEEP)await loadRemote();
  $("#gate").hidden=true;$("#panel").hidden=false;$("#bar").hidden=false;draw();
}
async function login(){
  $("#er").textContent="Signing in...";
  try{
    const r=await fetch(`${SB}/auth/v1/token?grant_type=password`,{method:"POST",
      headers:{apikey:KEY,"Content-Type":"application/json"},
      body:JSON.stringify({email:$("#em").value.trim(),password:$("#pw").value})});
    const j=await r.json();
    if(j.access_token){TOKEN=j.access_token;sessionStorage.tk=TOKEN;if(j.refresh_token)sessionStorage.rt=j.refresh_token;$("#er").textContent="";openAdmin()}
    else $("#er").textContent =
  "Error " + r.status + ": " +
  (j.message || j.error_description || j.msg || JSON.stringify(j));
  }catch(e){$("#er").textContent="Error: "+e.message}
}
$("#go").onclick=login;
$("#pw").onkeydown=e=>{if(e.key=="Enter")login()};
if(TOKEN)refresh().then(ok=>ok?openAdmin():relogin());
