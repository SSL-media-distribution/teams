document.body.insertAdjacentHTML('afterbegin',"<div class=\"wrap\">\n  <header class=\"hero\"><h1 id=\"title\">SSL Gold Cup</h1><p id=\"subt\"></p><nav class=\"nav\" id=\"nav\"></nav></header>\n  <div class=\"cols\">\n  <section class=\"panel\">\n    <div class=\"tabs\" id=\"tabs\"><button data-m=\"team\" class=\"on\">By team</button><button data-m=\"group\">By group</button><button data-m=\"folder\">By folder</button></div>\n    <div id=\"pick\"></div>\n    <div class=\"opts\">\n      <label id=\"lGroup\"><input type=\"checkbox\" id=\"optGroup\" checked> Include group footage &amp; graphics</label>\n      <label id=\"lGen\"><input type=\"checkbox\" id=\"optGen\"> Include general files (all teams)</label>\n      <input type=\"search\" id=\"q\" placeholder=\"Filter by file name…\">\n    </div>\n  </section>\n  <aside class=\"news\" id=\"news\" hidden></aside>\n  <div id=\"out\"><div class=\"empty\">Select a team above.</div></div>\n  <p class=\"free\"><b>Free to use.</b> All materials on this page may be used free of charge by media, teams and partners to promote the teams and the SSL Gold Cup Rio 2026. Please credit: <i>© SSL Gold Cup</i>.</p>\n  </div>\n</div><footer class=\"sitefoot\" id=\"sitefoot\"><div id=\"cl\" hidden></div><div class=\"sf\"><span>© SSL Gold Cup</span><span id=\"foot\"></span><span id=\"ver\"></span></div></footer>");
const $=s=>document.querySelector(s);
// "Recently uploaded" box: hidden since 10 Dec 2026 (user decision). Set to true to bring it back; the layout follows (body.nonews).
const SHOW_NEWS=false;document.body.classList.toggle('nonews',!SHOW_NEWS);setTimeout(()=>document.body.classList.add('ready'),6000);
let CFG,DATA,team=null;
const T2G={};
const ICON=m=>m.startsWith('video')?['v','VID']:m.startsWith('image')?['i','IMG']:m.startsWith('text')||m.includes('octet')?['t','TXT']:['o','FILE'];
function esc(s){return s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function fmtDate(d){if(!d)return'';const t=new Date(d+':00Z');return t.toLocaleString('en-GB',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'America/Sao_Paulo'})}
// Footer: version from the shared /teams/changelog.json; the changelog itself is shown only on dev / local servers
const DEVHOST=/^(dev\.|localhost$|127\.)/.test(location.hostname);
fetch('/teams/changelog.json?'+Date.now()).then(r=>{if(!r.ok)throw r.status;return r.json()}).then(L=>{
  const v=$('#ver');if(!L||!L.version)return;
  if(!DEVHOST){v.innerHTML=`<span class="vb">v${esc(L.version)}</span>`;return}
  const li=n=>`<li>${(n.area||[]).map(a=>`<span class="clt">${esc(a)}</span>`).join('')}${esc(n.text)}</li>`;
  const un=L.unreleased||[];
  $('#cl').innerHTML=`<div class="clw"><h3>Changelog <span class="cld">· visible on dev only</span></h3>`+
    `<div class="clr"><p><b>Browser data on this device</b> · ${localStorage.length} items (saved file lists, last selection, sign-up). Clearing makes the page behave like a first visit.</p><button type="button" id="clrb">Reset browser data</button></div>`+
    (un.length?`<h3>On dev, not in production <span class="clu">unreleased</span></h3><ul>${un.map(li).join('')}</ul>`:'')+
    (L.releases||[]).map(r=>`<h3>v${esc(r.version)} <span class="cld">· ${esc(r.date||'')}</span></h3><ul>${(r.notes||[]).map(li).join('')}</ul>`).join('')+'</div>';
  v.innerHTML=`<button type="button" class="vb dev" aria-expanded="false" aria-controls="cl">v${esc(L.version)} <span class="vd">dev</span> <span class="va">▴</span></button>`;
  // dev only: clear everything this site saved in the browser (localStorage, sessionStorage; the sm_dev cookie and the password login stay), reload without #selection
  $('#clrb').onclick=e=>{const n=localStorage.length;try{localStorage.clear();sessionStorage.clear()}catch(x){}e.target.disabled=true;e.target.previousElementSibling.innerHTML=`<b>Cleared ${n} items.</b> Reloading the page…`;setTimeout(()=>{location.href=location.pathname},800)};
  const b=v.querySelector('button');b.onclick=()=>{const c=$('#cl'),open=c.hidden;c.hidden=!open;b.setAttribute('aria-expanded',String(open));if(open)c.scrollIntoView({block:'nearest',behavior:'smooth'})};
}).catch(()=>{});
let mode='team',grp=null,fold=null;
const PG=window.PAGE;
const RND=fetch('/teams/rounds.json?'+Date.now()).then(r=>{if(!r.ok)throw r.status;return r.json()}).then(d=>{try{localStorage.setItem('tf_rounds',JSON.stringify(d))}catch(e){}return d}).catch(()=>{try{return JSON.parse(localStorage.getItem('tf_rounds'))}catch(e){return null}});
// Old links: a finished round opened from outside the site (mail, chat, bookmark) goes to the current round, keeping #selection.
// Opened from a sailors.media page (round menu, admin) it stays, so the archive is still reachable.
RND.then(R=>{try{const me=PG.replace(/^(media|teams)-/,''),cur=R&&R.current,r=R&&R.rounds&&R.rounds[me];let ref='';try{ref=document.referrer?new URL(document.referrer).hostname:''}catch(e){}
  const inSite=ref===location.hostname||/(^|\.)sailors\.media$/.test(ref);
  if(r&&r.status==='done'&&cur&&cur!==me&&R.rounds[cur]&&!inSite)location.replace('../'+cur+'/'+location.hash)}catch(e){}});
const PGID=PG,NOGRP=()=>!Object.keys(CFG.groups||{}).length;
// Round menu (like Media), only the rounds listed in TEAMS_NAV that exist in rounds.json; 'soon' rounds dashed.
const TEAMS_NAV=['1-4','1-2','final'];
let ROUNDS=[];
function drawNav(){const cur=PG.replace(/^teams-/,'');$('#nav').innerHTML=ROUNDS.map(([k,l,soon])=>`<a href="../${k}/" class="${k===cur?'on':soon?'soon':''}">${esc(l)}${soon&&k!==cur?' · soon':''}</a>`).join('')}
RND.then(R=>{if(R&&R.rounds){ROUNDS=TEAMS_NAV.filter(k=>R.rounds[k]).map(k=>[k,R.rounds[k].label,R.rounds[k].status==='soon']);drawNav()}});

const VID=(()=>{try{let v=localStorage.getItem('tf_vid');if(!v){v=Math.random().toString(36).slice(2)+Date.now().toString(36);localStorage.setItem('tf_vid',v)}return v}catch(e){return 'anon'}})();
// No stats from dev.sailors.media or a local dev server (they would mix with real clicks in the stats sheet).
const NOSTATS=/^(dev\.|localhost$|127\.)/.test(location.hostname);
function track(ev,o){try{if(NOSTATS||!CFG||!CFG.dataUrl)return;const b=JSON.stringify(Object.assign({ev,v:VID,mode,pg:PGID},o||{}));if(!(navigator.sendBeacon&&navigator.sendBeacon(CFG.dataUrl,new Blob([b],{type:'text/plain'}))))fetch(CFG.dataUrl,{method:'POST',body:b,mode:'no-cors',keepalive:true})}catch(e){}}
function curKey(){return mode==='team'?team:mode==='group'?(grp?'Group '+grp:''):(fold!==null?CFG.folders[fold].label:'')}
// Drive links and inline icons (inline SVG, so they never depend on an icon font)
const VIEW=id=>'https://drive.google.com/file/d/'+encodeURIComponent(id)+'/view';
const DL=id=>'https://drive.usercontent.google.com/download?id='+encodeURIComponent(id)+'&export=download';
const FOLDER=id=>'https://drive.google.com/drive/folders/'+encodeURIComponent(id);
const SVG=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const SV={dl:SVG('M12 4v11M7 10l5 5 5-5M5 20h14'),ln:SVG('M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1'),fo:SVG('M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'),dn:SVG('M6 9l6 6 6-6')};
const fdata=f=>`data-fid="${esc(f.id)}" data-fn="${esc(f.n)}" data-fc="${esc(f.c)}"`;
// Copy/share link + download, for files only (never folders). Order as on Media: copy link left, download right
function acts(f){return `<span class="acts"><button type="button" class="fs" ${fdata(f)} title="Copy link" aria-label="Copy link to ${esc(f.n)}">${SV.ln}</button><a class="fa" ${fdata(f)} href="${DL(f.id)}" target="_blank" rel="noopener" title="Download" aria-label="Download ${esc(f.n)}">${SV.dl}</a></span>`}
// Copy folder link + open folder in Drive (sections and subfolders), same order as file actions
function facts(id,name,cat){if(!id)return '';const d=`data-fid="${esc(id)}" data-fn="${esc(name)}" data-fc="${esc(cat)}" data-url="${FOLDER(id)}" data-k="folder"`;
  return `<span class="acts"><button type="button" class="fs" ${d} title="Copy folder link" aria-label="Copy link to folder ${esc(name)}">${SV.ln}</button><a class="fa" ${d} href="${FOLDER(id)}" target="_blank" rel="noopener" title="Open folder in Google Drive" aria-label="Open folder ${esc(name)} in Google Drive">${SV.fo}</a></span>`}
// Folder a set of files sits in (most common p)
function pidOf(items){const n={};items.forEach(f=>{if(f.p)n[f.p]=(n[f.p]||0)+1});return Object.keys(n).sort((a,b)=>n[b]-n[a])[0]||''}
// Circles: a team is dark in its group's colour, a group is light; no group known -> neutral
function dot(code,g,isTeam,title){
  const st=isTeam?(g?`background:var(--g${g}3);border-color:var(--g${g}3);color:#fff`:'background:#374151;border-color:#374151;color:#fff'):`background:var(--g${g}1);border-color:var(--g${g}2);color:var(--g${g}3)`;
  return `<span class="dot" style="${st}" title="${esc(title||code)}">${esc(code)}</span>`;
}
function tagFor(f){
  const h=f.t.map(t=>dot(t,T2G[t],1,CFG.names[t]||t)).concat(f.g.map(g=>dot(g,g,0,'Group '+g)));
  return h.length?h.join(''):'<span class="tag gen">All teams</span>';
}
function drawPicker(){
  document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.m===mode));
  $('#lGroup').style.display=mode==='team'?'':'none';$('#lGen').style.display=mode==='folder'?'none':'';
  let h='';
  if(mode==='team'){
    h='<p class="lbl">Choose a team</p><div class="grps">'+Object.entries(CFG.groups).map(([g,ts])=>`<div class="grp"><div class="gt" style="color:var(--g${g}3)">GROUP ${g}</div><div class="chips">${
      ts.slice().sort().map(t=>{const on=t===team;return `<button class="chip${on?' on':''}" data-t="${t}" style="background:var(--g${g}${on?3:1});border-color:var(--g${g}2);color:var(--g${g}3)">${t}<small>${CFG.names[t]||''}</small></button>`}).join('')}</div></div>`).join('')+'</div>';
  }else if(mode==='group'){
    h='<p class="lbl">Choose a group</p><div class="gchips">'+Object.entries(CFG.groups).map(([g,ts])=>{const on=g===grp;return `<button class="gchip" data-g="${g}" style="background:var(--g${g}${on?3:1});border-color:var(--g${g}2);color:${on?'#fff':`var(--g${g}3)`}"><b>Group ${g}</b><small>${ts.slice().sort().join(' · ')}</small></button>`}).join('')+'</div>';
  }else{
    h='<p class="lbl">Choose a folder</p><div class="fchips">'+CFG.folders.map((f,i)=>{const n=DATA.files.filter(x=>x.c===f.label).length;if(!n&&fold!==i)return '';return `<button class="fchip${fold===i?' on':''}" data-f="${i}"><b>${esc(f.label)}</b><small>${esc(f.orig)} · ${n} files</small></button>`}).join('')+'</div>';
  }
  $('#pick').innerHTML=(NOGRP()?'<p class="note">Team and group view opens once the line-up for this round is confirmed.</p>':'')+h;
  document.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{team=b.dataset.t;go();track('team',{key:team})});
  document.querySelectorAll('.gchip').forEach(b=>b.onclick=()=>{grp=b.dataset.g;go();track('group',{key:'Group '+grp})});
  document.querySelectorAll('.fchip').forEach(b=>b.onclick=()=>{fold=+b.dataset.f;go();track('folder',{key:CFG.folders[fold].label})});
}
function go(){const k=mode==='team'?team:mode==='group'&&grp?'group-'+grp:mode==='folder'&&fold!==null?'folder-'+(fold+1):'';history.replaceState(null,'','#'+(k||mode));try{localStorage.setItem('tf_last_'+PGID,k||mode)}catch(e){}drawPicker();render()}
function section(fo,fs,tagFn,shut){
  fs.sort((a,b)=>b.d.localeCompare(a.d)||a.n.localeCompare(b.n));
  const subs=[...new Set(fs.map(f=>f.s||''))].sort().reverse();
  let html=`<section class="card${shut?' closed':''}" data-l="${esc(fo.label)}"><div class="ch tg" title="Click to show / hide"><h2>${esc(fo.label)} <span class="o">(${esc(fo.orig)})</span></h2><span class="chr"><span class="cnt">${fs.length} files</span>${facts(fo.id,fo.label,fo.label)}</span></div><div class="cb">`;
  const fold=mode==='folder';
  for(const s of subs){
    const items=fs.filter(x=>(x.s||'')===s);
    const rows=items.map(f=>{const [ic,lab]=ICON(f.m);
      return `<div class="row"><span class="ic ${ic}">${lab}</span><a class="fn" ${fdata(f)} href="${VIEW(f.id)}" target="_blank" rel="noopener">${esc(f.n)}<small>${fmtDate(f.d)}</small></a><span class="tags">${tagFn(f)}</span>${acts(f)}</div>`}).join('');
    const FL=s?(window.FileRules?FileRules.folderLabel(s):{name:s.replace(/_/g,' '),drive:''}):{name:'Main folder',drive:''},name=esc(FL.name)+(FL.drive?` <span class="fo-o">(${esc(FL.drive)})</span>`:''),fa=facts(s?pidOf(items):fo.id,s?(window.FileRules?FileRules.folderName(s.split('/').pop()):s.split('/').pop().replace(/_/g,' ')):fo.label,fo.label);
    if(fold&&subs.length===1&&!s)html+=rows; // only the main folder: the section header already has its links
    else if(fold)html+=`<details class="dsub"${subs.length===1?" open":""}><summary><span class="fo">&#128193;</span><span>${name}</span><span class="cnt">${items.length} files</span>${fa}</summary>${rows}</details>`;
    else{if(subs.length>1||s)html+=`<div class="sub"><span>${name}</span>${fa}</div>`;html+=rows}
  }
  return html+'</div></section>';
}
function renderList(){
  const q=$('#q').value.trim().toLowerCase(),incGen=$('#optGen').checked,qf=f=>!q||f.n.toLowerCase().includes(q);
  let hits=[],head='';
  if(mode==='team'){
    if(!team){$('#out').innerHTML='<div class="empty">Select a team above.</div>';return}
    const g=T2G[team],incG=$('#optGroup').checked;
    hits=DATA.files.filter(f=>f.t.includes(team)||(incG&&f.g.includes(g)&&!f.t.length)||(incGen&&!f.t.length&&!f.g.length)).filter(qf);
    const own=hits.filter(f=>f.t.includes(team)).length,gr=hits.filter(f=>!f.t.length&&f.g.length).length;
    head=`<b>${team}</b> · ${esc(CFG.names[team]||'')} · Group ${g} — <b>${hits.length}</b> files <span class="hint">(${own} with ${team} in the name, ${gr} from Group ${g}${incGen?', plus general files':''})</span>`;
  }else if(mode==='group'){
    if(!grp){$('#out').innerHTML='<div class="empty">Select a group above.</div>';return}
    const ts=CFG.groups[grp];
    hits=DATA.files.filter(f=>f.g.includes(grp)||f.t.some(t=>ts.includes(t))||(incGen&&!f.t.length&&!f.g.length)).filter(qf);
    head=`<b>Group ${grp}</b> · ${ts.slice().sort().join(', ')} — <b>${hits.length}</b> files`;
  }else{
    if(fold===null){$('#out').innerHTML='<div class="empty">Select a folder above.</div>';return}
    const fo=CFG.folders[fold];hits=DATA.files.filter(f=>f.c===fo.label).filter(qf);
    head=`<b>${esc(fo.label)}</b> <span class="hint">(${esc(fo.orig)})</span> — <b>${hits.length}</b> files`;
  }
  let html=`<p class="sum">${head}</p>`;
  if(!hits.length)html+='<div class="empty">No files yet for this selection.</div>';
  for(const fo of CFG.folders){const fs=hits.filter(h=>h.c===fo.label);if(fs.length)html+=section(fo,fs,tagFor,mode!=='folder')}
  $('#out').innerHTML=html;
  return hits;
}
// The news box shows exactly the files of the current view (same team/group/folder, checkboxes and name filter);
// with nothing selected yet it shows every file of the page.
let NSRC=null,NKEY='';
function render(){
  const hits=renderList();
  NSRC=hits||null;
  const k=mode+'|'+(curKey()||'');if(k!==NKEY){NKEY=k;NEWSX=0}
  if(DATA){buildNews();drawNews()}
}
// ---- Recently uploaded: files of the same folder uploaded within 15 min form one series ----
const GAP=15*60000,TZR='America/Sao_Paulo';
let NEWS=[],NEWSX=0;const newsN=()=>(matchMedia('(min-width:900px)').matches?8:4)+NEWSX;
const tOf=f=>Date.parse(f.d+':00Z');
function buildNews(){
  const by={};
  (NSRC||DATA.files).forEach(f=>{if(!f.d)return;const k=f.c+'|'+(f.s||'');(by[k]=by[k]||[]).push(f)});
  const out=[];
  Object.values(by).forEach(fs=>{fs.sort((a,b)=>b.d.localeCompare(a.d)||a.n.localeCompare(b.n));let cur=null,prev=0;
    fs.forEach(f=>{const t=tOf(f);if(!cur||prev-t>GAP){cur={c:f.c,s:f.s||'',t,files:[]};out.push(cur)}cur.files.push(f);prev=t})});
  NEWS=out.sort((a,b)=>b.t-a.t);
}
function ago(t){const m=Math.round((Date.now()-t)/60000);if(m<1)return 'just now';if(m<60)return m+' min';const h=Math.round(m/60);if(h<24)return h+' h';return new Date(t).toLocaleDateString('en-GB',{day:'2-digit',month:'short',timeZone:TZR})}
// type of material (not file format) for the circle when a series has no single team or group
const TYPES={'Interviews':'ITV','Onboard Cameras':'ONB','Broadcast Footage – Selects':'SEL','Broadcast Footage':'BRC','Social Media Clips':'SOC','Highlights':'HL','Rough Cuts':'RC','VNR':'VNR','Results and graphics':'GFX','Anthems':'ANT','Athlete Portraits':'PHO','Photo':'PHO'};
function typeOf(s){if(/(^|\/)ITVs?$/i.test(s.s))return 'ITV';if(TYPES[s.c])return TYPES[s.c];const w=s.c.replace(/[^A-Za-z ]/g,' ').trim().split(/\s+/);return (w.length>1?w.map(x=>x[0]).join(''):w[0].slice(0,3)).slice(0,3).toUpperCase()}
const dayOf=t=>new Date(t).toLocaleDateString('en-GB',{timeZone:TZR});
function newsItem(s){
  const ts=[...new Set(s.files.flatMap(f=>f.t))].sort(),gs=[...new Set(s.files.flatMap(f=>f.g.concat(f.t.map(t=>T2G[t]).filter(Boolean))))].sort();
  // circle: one team -> team; else one group -> group; else type of material
  const circ=ts.length===1?dot(ts[0],T2G[ts[0]],1,CFG.names[ts[0]]||ts[0]):gs.length===1?dot(gs[0],gs[0],0,'Group '+gs[0]):`<span class="dot ty" title="${esc(s.c)}">${esc(typeOf(s))}</span>`;
  const head=`<div class="nm"><b>${esc(s.c)}${s.s?' › '+esc(s.s.replace(/\//g,' › ').replace(/_/g,' ')):''}</b> · ${ago(s.t)}</div>`;
  if(s.files.length===1){const f=s.files[0];
    return `<div class="ni">${circ}<div class="nb">${head}<a class="nn" ${fdata(f)} href="${VIEW(f.id)}" target="_blank" rel="noopener">${esc(f.n)}</a></div>${acts(f)}</div>`}
  const cnt={};s.files.forEach(f=>{if(f.p)cnt[f.p]=(cnt[f.p]||0)+1});
  const fo=CFG.folders.find(x=>x.label===s.c),pid=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0]||(fo&&fo.id);
  const what=s.files.length+' files'+(ts.length&&ts.length<=6?' · '+ts.join(' '):gs.length?(gs.length>1?' · Groups ':' · Group ')+gs.join(', '):'');
  const link=pid?`<a class="nl" href="${FOLDER(pid)}" target="_blank" rel="noopener" data-pid="${esc(pid)}" data-fc="${esc(s.c)}">${SV.fo}<span>${esc(what)}</span></a>`:`<span class="nl">${esc(what)}</span>`;
  const files=s.files.map(f=>`<div class="nf"><a class="nn" ${fdata(f)} href="${VIEW(f.id)}" target="_blank" rel="noopener">${esc(f.n)}</a>${acts(f)}</div>`).join('');
  return `<div class="ni">${circ}<div class="nb">${head}${link}</div><button type="button" class="nt" aria-expanded="false" aria-label="Show files">${SV.dn}</button></div><div class="nfs" hidden>${files}</div>`;
}
function drawNews(){
  const el=$('#news');if(!el||!SHOW_NEWS)return;
  el.hidden=false;
  const ctx=NSRC?(mode==='team'?team:mode==='group'?'Group '+grp:CFG.folders[fold].label):'All files';
  if(!NEWS.length){el.innerHTML=`<div class="nh"><h2><span class="live"></span>Recently uploaded</h2><span class="nw">${esc(ctx)}</span></div><div class="nempty">No files for this selection yet.</div>`;return}
  const last=NEWS[0].t,o={hour:'2-digit',minute:'2-digit',timeZone:TZR};if(dayOf(last)!==dayOf(Date.now())){o.day='2-digit';o.month='short'}
  el.innerHTML=`<div class="nh"><h2><span class="live"></span>Recently uploaded</h2><span class="nw">${esc(ctx)} · last file ${new Date(last).toLocaleString('en-GB',o)} · Rio time</span></div><div class="nlist">${NEWS.slice(0,newsN()).map(newsItem).join('')}</div>${NEWS.length>newsN()?'<button type="button" class="nmore">Show more</button>':''}`;
}
function toast(m){let t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';t.setAttribute('role','status');document.body.appendChild(t)}t.textContent=m;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),1600)}
function shareLink(b){
  const fol=b.dataset.k==='folder',url=fol?b.dataset.url:VIEW(b.dataset.fid),n=b.dataset.fn;
  track('share',{key:b.closest('#news')?'news':curKey(),file:fol?'[folder] '+n:n,cat:b.dataset.fc,fid:b.dataset.fid});
  if(navigator.share&&matchMedia('(pointer:coarse)').matches){navigator.share({title:n,url}).catch(()=>{});return}
  const old=()=>{const t=document.createElement('textarea');t.value=url;t.setAttribute('readonly','');t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}t.remove();if(ok)toast('Link copied');else prompt('Copy this link:',url)};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(url).then(()=>toast('Link copied'),old);else old();
}
// one listener for file links, downloads, share buttons and the news box
document.addEventListener('click',e=>{
  const inSum=!!e.target.closest('summary .acts'); // icons in a folder row must not open / close it
  const fs=e.target.closest('button.fs');if(fs){if(inSum)e.preventDefault();shareLink(fs);return}
  const inNews=!!e.target.closest('#news'),key=inNews?'news':(CFG?curKey():'');
  const fa=e.target.closest('a.fa');if(fa){
    if(fa.dataset.k==='folder')track('folder',{key,cat:fa.dataset.fc,fid:fa.dataset.fid});else track('download',{key,file:fa.dataset.fn,cat:fa.dataset.fc,fid:fa.dataset.fid});
    if(inSum){e.preventDefault();window.open(fa.href,'_blank','noopener')}return}
  const fn=e.target.closest('a.fn,a.nn');if(fn){track('file',{key,file:fn.dataset.fn,cat:fn.dataset.fc,fid:fn.dataset.fid});return}
  const nl=e.target.closest('a.nl');if(nl){track('folder',{key:'news',cat:nl.dataset.fc,fid:nl.dataset.pid});return}
  const nt=e.target.closest('button.nt');if(nt){const box=nt.parentElement.nextElementSibling,open=nt.getAttribute('aria-expanded')==='true';box.hidden=open;nt.setAttribute('aria-expanded',String(!open));nt.setAttribute('aria-label',open?'Show files':'Hide files');return}
  if(e.target.closest('button.nmore')){NEWSX+=8;drawNews()}
});
function applyHead(c){$('#title').textContent=c.title;document.title=c.title+' · SSL Gold Cup';if(c.sub)$('#subt').textContent=c.sub;if(c.theme)Object.entries(c.theme).forEach(([k,v])=>document.documentElement.style.setProperty('--'+k,v));drawNav()}
function folderFallback(c){CFG=c;applyHead(c);document.body.classList.add('ready');document.querySelector('.panel').style.display='none';
  $('#out').innerHTML='<p class="sum"><b>Folders</b> <span class="hint">— the file list is temporarily unavailable, open the folders directly in Google Drive</span></p><div class="fchips" style="margin-top:10px">'+c.folders.map(f=>`<a class="fchip" style="text-decoration:none" target="_blank" rel="noopener" data-fid="${esc(f.id)}" href="https://drive.google.com/drive/folders/${encodeURIComponent(f.id)}"><b>${esc(f.label)}</b><small>${esc(f.orig)} · open in Google Drive ↗</small></a>`).join('')+'</div>';
  $('#foot').textContent='Basic view · live file list temporarily unavailable';
  track('view',{key:'fallback'});$('#out').addEventListener('click',e=>{const a=e.target.closest('a.fchip');if(a)track('folder',{key:'fallback',cat:a.querySelector('b').textContent,fid:a.dataset.fid})})}
function drawPortraits(){const el=$('#por'),pid=CFG.portraits;if(!pid){el.innerHTML='';return}
  const pf=DATA.pf||{},gs=Object.entries(CFG.groups||{});
  const tile=(t,g)=>{const id=pf[t],st=g?`background:var(--g${g}1);border-color:var(--g${g}2);color:var(--g${g}3)`:'';return id?`<a class="ptile" style="${st}" target="_blank" rel="noopener" data-t="${t}" href="https://drive.google.com/drive/folders/${encodeURIComponent(id)}">&#128193; ${t}</a>`:`<span class="ptile off" style="${st}" title="No folder yet">${t}</span>`};
  let body;
  if(gs.length)body=gs.map(([g,ts])=>`<div class="pg"><div class="gt" style="color:var(--g${g}3)">&#9679; GROUP ${g}</div><div class="prow">${ts.slice().sort().map(t=>tile(t,g)).join('')}</div></div>`).join('');
  else{const ks=Object.keys(pf).sort();body=ks.length?`<div class="prow" style="margin-top:8px">${ks.map(t=>tile(t)).join('')}</div>`:'<div class="empty" style="padding:18px 0">Team folders will appear here once they are added.</div>'}
  el.innerHTML=`<section class="card"><div class="ch" style="background:#f2effa;border-left-color:#b4a7d6"><div><h2>Athlete Portraits</h2><span class="cnt">Photo portraits of athletes${gs.length?', grouped A–D':''}</span></div><a class="pop" target="_blank" rel="noopener" href="https://drive.google.com/drive/folders/${encodeURIComponent(pid)}">Open folder</a></div><div class="pbody">${body}</div></section>`}
function withRounds(c,R){const r=R&&R.rounds&&R.rounds[PG.replace(/^(media|teams)-/,'')];if(r){if(r.theme)c.theme=r.theme;c.groups=r.groups||{};c.fileRules=r.fileRules||null;if(r.status==='soon'&&r.soon)c.soon=r.soon}c.groups=c.groups||{};c.names=Object.assign({},R&&R.names,c.names);return c}
let SRC='live';
fetch('../pages/'+PG+'.json?'+Date.now()).then(r=>{if(!r.ok)throw 'page';return r.json()}).then(c=>RND.then(R=>withRounds(c,R))).then(c=>{
  const live=c.dataUrl?fetch(c.dataUrl+'?p='+PG).then(r=>{if(!r.ok)throw r.status;return r.json()}).then(d=>{if(!d||!Array.isArray(d.files))throw 'bad';try{localStorage.setItem('tf_cache_'+PGID,JSON.stringify(d))}catch(e){}return d}):Promise.reject('no live url');
  return live.catch(()=>{SRC='saved';let d=null;try{d=JSON.parse(localStorage.getItem('tf_cache_'+PGID))}catch(e){}if(d&&Array.isArray(d.files))return d;SRC='static';return fetch('../data/'+PG+'.b64?'+Date.now()).then(r=>r.text()).then(t=>new Response(new Blob([Uint8Array.from(atob(t.trim()),ch=>ch.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).json()).then(d=>{if(!d||!Array.isArray(d.files))throw 'bad';return d}).catch(()=>null)}).then(d=>[c,d]);
}).then(([c,d])=>{
  if(!d){folderFallback(c);return}
  if(window.FileRules)d.files=FileRules.apply(d.files,{groups:c.groups,fileRules:c.fileRules}); // shared rules: /teams/filerules.js
  CFG=c;DATA=d;$('#title').textContent=c.title;document.title=c.title+' · SSL Gold Cup';
  if(c.sub)$('#subt').textContent=c.sub;
  if(c.theme)Object.entries(c.theme).forEach(([k,v])=>document.documentElement.style.setProperty('--'+k,v));
  if(c.showNav&&c.nav)$('#nav').innerHTML=c.nav.map(n=>`<a href="?p=${n.p}" class="${n.p===PGID?'on':''}">${esc(n.label)}</a>`).join('');
  if(c.tabs){const t=$('#tabs');c.tabs.forEach(m=>{const b=t.querySelector('[data-m="'+m+'"]');if(b)t.appendChild(b)})}
  if(c.defaultMode)mode=c.defaultMode;
  document.body.classList.add('ready');
  if(NOGRP()){mode='folder';document.querySelectorAll('#tabs button').forEach(b=>{if(b.dataset.m!=='folder')b.style.display='none'})}
  for(const [g,ts] of Object.entries(c.groups))ts.forEach(t=>T2G[t]=g);
  $('#foot').textContent='File list updated '+fmtDate(d.updated.replace('Z',''))+' (Rio time) · '+(SRC==='live'?'live from Google Drive':SRC==='saved'?'saved copy (live list temporarily unavailable)':'static copy (live list temporarily unavailable)');
  const h=location.hash.slice(1)||(()=>{try{return localStorage.getItem('tf_last_'+PGID)||''}catch(e){return ''}})();
  if(T2G[h.toUpperCase()]){mode='team';team=h.toUpperCase()}
  else if(/^group-[a-d]$/i.test(h)){mode='group';grp=h.slice(-1).toUpperCase()}
  else if(/^folder-\d+$/.test(h)&&CFG.folders[+h.split('-')[1]-1]){mode='folder';fold=+h.split('-')[1]-1}
  else if(['group','folder'].includes(h))mode=h;
  if(NOGRP())mode='folder';
  {const k=mode==='team'&&team?team:mode==='group'&&grp?'group-'+grp:mode==='folder'&&fold!==null?'folder-'+(fold+1):mode;try{localStorage.setItem('tf_last_'+PGID,k)}catch(e){}if(k!==mode)history.replaceState(null,'','#'+k)}
  document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>{mode=b.dataset.m;go()});
  drawPicker();render();
  {let w=innerWidth>=900;addEventListener('resize',()=>{const n=innerWidth>=900;if(n!==w){w=n;drawNews()}})}
  setInterval(()=>{if(!document.querySelector('#news .nt[aria-expanded=true]'))drawNews()},60000); // keep "N min" fresh
  track('view',{key:location.hash.slice(1)||'home'});
  $('#out').addEventListener('click',e=>{const t=!e.target.closest('.acts')&&e.target.closest('.ch.tg');if(!t)return;const sc=t.parentElement,l=sc.dataset.l;sc.classList.toggle('closed');try{localStorage.removeItem('tf_closed_'+PGID)}catch(e){}});
  ['#optGroup','#optGen'].forEach(s=>$(s).onchange=render);$('#q').oninput=render;
}).catch(e=>{document.body.classList.add('ready');$('#out').innerHTML='<div class="empty">Could not load the file list.</div>';console.error(e)});

// "Stay up to date" box above the footer (added 10 Dec 2026): email + consent -> Apps Script doPost (ev 'subscribe')
// -> stats sheet tab "Subscribers" (one row per address; rows sent from dev are marked "dev"). Hidden after a sign-up.
(function(){
  try{if(localStorage.getItem('sm_sub'))return}catch(e){}
  const w=document.querySelector('.wrap');if(!w)return;
  w.insertAdjacentHTML('beforeend',`<section class="subs" id="subs"><form id="subf" novalidate>
<h2>Stay up to date</h2><p class="sd">Leave your email and we'll let you know when new material is available.</p>
<div class="sr"><input type="email" id="sube" placeholder="name@company.com" autocomplete="email" aria-label="Email address"><button type="submit">Subscribe</button></div>
<label class="sc"><input type="checkbox" id="subc"><span>I agree that SSL Gold Cup stores my email address to send me updates about new material. I can unsubscribe at any time.</span></label>
<p class="se" id="suberr" role="alert"></p></form></section>`);
  const f=$('#subf'),em=$('#sube'),ok=$('#subc'),er=$('#suberr'),bt=f.querySelector('button');
  em.oninput=ok.onchange=()=>{er.textContent=''};
  f.onsubmit=ev=>{ev.preventDefault();const m=em.value.trim();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m)){er.textContent='Enter a valid email address.';em.focus();return}
    if(!ok.checked){er.textContent='Tick the box to agree.';return}
    if(!CFG||!CFG.dataUrl){er.textContent="Couldn't send right now. Try again in a moment.";return}
    er.textContent='';bt.disabled=true;bt.textContent='Sending…';
    fetch(CFG.dataUrl,{method:'POST',mode:'no-cors',body:JSON.stringify({ev:'subscribe',email:m,consent:true,pg:PGID,v:VID,dev:NOSTATS})})
      .then(()=>{try{localStorage.setItem('sm_sub','1')}catch(e){}$('#subs').innerHTML='<p class="sok">&#10003; Thanks, you\'re on the list.</p>'})
      .catch(()=>{bt.disabled=false;bt.textContent='Subscribe';er.textContent="Couldn't send right now. Try again in a moment."});
  };
})();
