document.body.insertAdjacentHTML('afterbegin',"<div class=\"wrap\">\n  <header class=\"hero\"><h1 id=\"title\">SSL Gold Cup</h1><p id=\"subt\"></p><nav class=\"nav\" id=\"nav\"></nav></header>\n  <section class=\"panel\">\n    <div class=\"tabs\" id=\"tabs\"><button data-m=\"team\" class=\"on\">By team</button><button data-m=\"group\">By group</button><button data-m=\"folder\">By folder</button></div>\n    <div id=\"pick\"></div>\n    <div class=\"opts\">\n      <label id=\"lGroup\"><input type=\"checkbox\" id=\"optGroup\" checked> Include group footage &amp; graphics</label>\n      <label id=\"lGen\"><input type=\"checkbox\" id=\"optGen\"> Include general files (all teams)</label>\n      <input type=\"search\" id=\"q\" placeholder=\"Filter by file name…\">\n    </div>\n  </section>\n  <div id=\"out\"><div class=\"empty\">Select a team above.</div></div>\n  <p class=\"free\"><b>Free to use.</b> All materials on this page may be used free of charge by media, teams and partners to promote the teams and the SSL Gold Cup Rio 2026. Please credit: <i>© SSL Gold Cup</i>.</p>\n  <p class=\"foot\" id=\"foot\"></p>\n</div>");
const $=s=>document.querySelector(s);setTimeout(()=>document.body.classList.add('ready'),6000);
let CFG,DATA,team=null;
const T2G={};
const ICON=m=>m.startsWith('video')?['v','VID']:m.startsWith('image')?['i','IMG']:m.startsWith('text')||m.includes('octet')?['t','TXT']:['o','FILE'];
function esc(s){return s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function fmtDate(d){if(!d)return'';const t=new Date(d+':00Z');return t.toLocaleString('en-GB',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'America/Sao_Paulo'})}
let mode='team',grp=null,fold=null;
const PG=window.PAGE;
const RND=fetch('/teams/rounds.json?'+Date.now()).then(r=>{if(!r.ok)throw r.status;return r.json()}).then(d=>{try{localStorage.setItem('tf_rounds',JSON.stringify(d))}catch(e){}return d}).catch(()=>{try{return JSON.parse(localStorage.getItem('tf_rounds'))}catch(e){return null}});
const PGID=PG,NOGRP=()=>!Object.keys(CFG.groups||{}).length;

const VID=(()=>{try{let v=localStorage.getItem('tf_vid');if(!v){v=Math.random().toString(36).slice(2)+Date.now().toString(36);localStorage.setItem('tf_vid',v)}return v}catch(e){return 'anon'}})();
function track(ev,o){try{if(!CFG||!CFG.dataUrl)return;const b=JSON.stringify(Object.assign({ev,v:VID,mode,pg:PGID},o||{}));if(!(navigator.sendBeacon&&navigator.sendBeacon(CFG.dataUrl,new Blob([b],{type:'text/plain'}))))fetch(CFG.dataUrl,{method:'POST',body:b,mode:'no-cors',keepalive:true})}catch(e){}}
function curKey(){return mode==='team'?team:mode==='group'?(grp?'Group '+grp:''):(fold!==null?CFG.folders[fold].label:'')}
function tagFor(f){
  if(f.t.length)return f.t.map(t=>`<span class="tag" style="background:var(--g${T2G[t]}1);color:var(--g${T2G[t]}3)">${t}</span>`).join(' ');
  if(f.g.length)return f.g.map(g=>`<span class="tag" style="background:var(--g${g}1);color:var(--g${g}3)">Group ${g}</span>`).join(' ');
  return '<span class="tag gen">All teams</span>';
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
    h='<p class="lbl">Choose a folder</p><div class="fchips">'+CFG.folders.map((f,i)=>{const n=DATA.files.filter(x=>x.c===f.label).length;return `<button class="fchip${fold===i?' on':''}" data-f="${i}"><b>${esc(f.label)}</b><small>${esc(f.orig)} · ${n} files</small></button>`}).join('')+'</div>';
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
  let html=`<section class="card${shut?' closed':''}" data-l="${esc(fo.label)}"><div class="ch tg" title="Click to show / hide"><h2>${esc(fo.label)} <span class="o">(${esc(fo.orig)})</span></h2><span class="cnt">${fs.length} files</span></div><div class="cb">`;
  const fold=mode==='folder';
  for(const s of subs){
    const items=fs.filter(x=>(x.s||'')===s);
    const rows=items.map(f=>{const [ic,lab]=ICON(f.m);
      return `<a class="row" data-fid="${esc(f.id)}" data-fn="${esc(f.n)}" data-fc="${esc(f.c)}" href="https://drive.google.com/file/d/${encodeURIComponent(f.id)}/view" target="_blank" rel="noopener"><span class="ic ${ic}">${lab}</span><span class="fn">${esc(f.n)}<small>${fmtDate(f.d)}</small></span><span>${tagFn(f)}</span></a>`}).join('');
    const name=esc(s.replace(/_/g,' ')||'Main folder');
    if(fold)html+=`<details class="dsub"${subs.length===1?" open":""}><summary><span class="fo">&#128193;</span>${name}<span class="cnt">${items.length} files</span></summary>${rows}</details>`;
    else{if(subs.length>1||s)html+=`<div class="sub">${name}</div>`;html+=rows}
  }
  return html+'</div></section>';
}
function render(){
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
  const own=f=>mode==='team'&&f.t.includes(team)?`<span class="tag own">${team}</span>`:tagFor(f);
  for(const fo of CFG.folders){const fs=hits.filter(h=>h.c===fo.label);if(fs.length)html+=section(fo,fs,own,mode!=='folder')}
  $('#out').innerHTML=html;
}
function applyHead(c){$('#title').textContent=c.title;document.title=c.title+' · SSL Gold Cup';if(c.sub)$('#subt').textContent=c.sub;if(c.theme)Object.entries(c.theme).forEach(([k,v])=>document.documentElement.style.setProperty('--'+k,v));if(c.showNav&&c.nav)$('#nav').innerHTML=c.nav.map(n=>`<a href="?p=${n.p}" class="${n.p===PGID?'on':''}">${esc(n.label)}</a>`).join('')}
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
function withRounds(c,R){const r=R&&R.rounds&&R.rounds[PG.replace(/^(media|teams)-/,'')];if(r){if(r.theme)c.theme=r.theme;c.groups=r.groups||{};if(r.status==='soon'&&r.soon)c.soon=r.soon}c.groups=c.groups||{};c.names=Object.assign({},R&&R.names,c.names);return c}
let SRC='live';
fetch('../pages/'+PG+'.json?'+Date.now()).then(r=>{if(!r.ok)throw 'page';return r.json()}).then(c=>RND.then(R=>withRounds(c,R))).then(c=>{
  const live=c.dataUrl?fetch(c.dataUrl+'?p='+PG).then(r=>{if(!r.ok)throw r.status;return r.json()}).then(d=>{if(!d||!Array.isArray(d.files))throw 'bad';try{localStorage.setItem('tf_cache_'+PGID,JSON.stringify(d))}catch(e){}return d}):Promise.reject('no live url');
  return live.catch(()=>{SRC='saved';let d=null;try{d=JSON.parse(localStorage.getItem('tf_cache_'+PGID))}catch(e){}if(d&&Array.isArray(d.files))return d;SRC='static';return fetch('../data/'+PG+'.b64?'+Date.now()).then(r=>r.text()).then(t=>new Response(new Blob([Uint8Array.from(atob(t.trim()),ch=>ch.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).json()).then(d=>{if(!d||!Array.isArray(d.files))throw 'bad';return d}).catch(()=>null)}).then(d=>[c,d]);
}).then(([c,d])=>{
  if(!d){folderFallback(c);return}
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
  track('view',{key:location.hash.slice(1)||'home'});
  $('#out').addEventListener('click',e=>{const a=e.target.closest('a.row');if(a)track('file',{key:curKey(),file:a.dataset.fn,cat:a.dataset.fc,fid:a.dataset.fid})});
  $('#out').addEventListener('click',e=>{const t=e.target.closest('.ch.tg');if(!t)return;const sc=t.parentElement,l=sc.dataset.l;sc.classList.toggle('closed');try{localStorage.removeItem('tf_closed_'+PGID)}catch(e){}});
  ['#optGroup','#optGen'].forEach(s=>$(s).onchange=render);$('#q').oninput=render;
}).catch(e=>{document.body.classList.add('ready');$('#out').innerHTML='<div class="empty">Could not load the file list.</div>';console.error(e)});
