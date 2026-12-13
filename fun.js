/* 娱乐区交互 · 赤石图鉴 / 卡服模拟器 / 热评墙 · 数据来自 fun-data.js */
(() => {
  const $ = (s,c=document) => c.querySelector(s);
  const $$ = (s,c=document) => [...c.querySelectorAll(s)];
  const fmt = n => n >= 10000 ? (n/10000).toFixed(1)+'万' : n.toLocaleString('en-US');
  const esc = s => String(s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const rnd = n => Math.floor(Math.random()*n);
  const pad = n => String(n).padStart(2,'0');

  /* ===== theme ===== */
  const docEl = document.documentElement;
  const themeBtn = $('#themeToggle');
  function setTheme(t){
    docEl.setAttribute('data-theme',t);
    themeBtn.setAttribute('aria-pressed',String(t==='dark'));
    themeBtn.title = t==='dark' ? '切换到浅色模式' : '切换到深色模式';
    const meta=$('meta[name="theme-color"]');
    if(meta) meta.setAttribute('content',t==='dark'?'#08090c':'#f5f5f7');
    try{ localStorage.setItem('c1101-theme',t); }catch(e){}
  }
  let saved=null; try{ saved=localStorage.getItem('c1101-theme'); }catch(e){}
  setTheme(saved==='dark'?'dark':'light');
  themeBtn.addEventListener('click',()=>setTheme(docEl.getAttribute('data-theme')==='dark'?'light':'dark'));

  /* ===== chrome ===== */
  const toTop=$('#toTop');
  function onScroll(){
    const h=document.documentElement;
    const pct=h.scrollTop/(h.scrollHeight-h.clientHeight||1)*100;
    $('#progress').style.width=pct+'%';
    toTop.classList.toggle('show',h.scrollTop>500);
  }
  window.addEventListener('scroll',onScroll,{passive:true}); onScroll();
  toTop.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));
  $('#menuBtn').addEventListener('click',()=>$('#navLinks').classList.toggle('open'));
  $$('#navLinks a').forEach(a=>a.addEventListener('click',()=>$('#navLinks').classList.remove('open')));
  const io = new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.08});
  const observeReveals = r => $$('.reveal',r||document).forEach(el=>{if(!el.classList.contains('in'))io.observe(el);});
  observeReveals();
  const toastEl=$('#toast'); let toastT=null;
  function toast(msg,err){ toastEl.textContent=msg; toastEl.classList.toggle('err',!!err); toastEl.classList.add('show');
    clearTimeout(toastT); toastT=setTimeout(()=>toastEl.classList.remove('show'),2400); }

  const F = window.FUN_DATA || {stats:{},victims:[],comments:[]};
  const V = F.victims || [], CM = F.comments || [];
  const snap = F.snapshot || '2026-12-13';
  $('#snapDate').textContent = snap;

  /* ===== hero ===== */
  const clockEl=$('#heroClock');
  const tickClock=()=>{const d=new Date();clockEl.textContent=pad(d.getHours())+':'+pad(d.getMinutes())+':'+pad(d.getSeconds());};
  tickClock(); setInterval(tickClock,1000);

  const heroStats=[
    ['受害人 / VICTIMS',V.length,'位'],
    ['收录视频 / VIDEOS',F.stats.videos||0,'条'],
    ['总播放 / PLAYS',fmt(F.stats.plays||0),''],
    ['热评 / COMMENTS',CM.length,'条']
  ];
  $('#funHeroStats').innerHTML=heroStats.map(s=>'<div class="fstat"><small>'+s[0]+'</small><b>'+s[1]+'<em>'+s[2]+'</em></b></div>').join('');

  const holoCode=$('#holoCode'), holoDanger=$('#holoDanger');
  const holoLines=[
    [0,'# 赤石科技 · 娱乐区控制台'],
    [1,'$ ./codex --load'],
    [0,'  victims  : '+V.length+' entries'],
    [0,'  videos   : '+(F.stats.videos||0)+' records'],
    [0,'  plays    : '+Number(F.stats.plays||0).toLocaleString('en-US')],
    [1,'$ sudo deploy --device 随机受害者'],
    [2,'  [warn] TPS 正在下滑 ...'],
    [2,'  [warn] 主线程已放弃挣扎'],
    [3,'  [fail] server crashed (意料之中)'],
    [0,'$ echo 后果自负'],
    [0,'  后果自负'],
    [1,'$ _']
  ];
  const clsOf=k=>k===3?'bad':k===2?'amber':k===1?'':'dim';
  let hi=0;
  function typeHolo(){
    if(hi>=holoLines.length){ setTimeout(()=>{ hi=0; holoCode.innerHTML=''; typeHolo(); },2600); return; }
    const [k,txt]=holoLines[hi++];
    const span=document.createElement('span');
    const c=clsOf(k); if(c) span.className=c;
    holoCode.appendChild(span);
    let i=0;
    const step=()=>{
      span.textContent=txt.slice(0,++i);
      if(i<txt.length){ setTimeout(step, txt.length>40?9:16); }
      else { holoCode.appendChild(document.createTextNode('\n')); setTimeout(typeHolo,92); }
    };
    step();
  }
  typeHolo();
  setInterval(()=>{ holoDanger.textContent = (20 - Math.random()*0.6).toFixed(1); },2200);

  /* ===== 图鉴 / CODEX ===== */
  let cTier='all', cCat='all', cQuery='';
  const codexGrid=$('#codexGrid'), codexEmpty=$('#codexEmpty'), codexCount=$('#codexCount');
  const tierEls={S:$('#tierS'),A:$('#tierA'),B:$('#tierB'),C:$('#tierC')};
  $('#tierAll').textContent=V.length;
  ['S','A','B','C'].forEach(t=>{ tierEls[t].textContent=V.filter(v=>v.tier===t).length; });

  const cats=[...new Set(V.map(v=>v.cat))];
  const catCounts={}; V.forEach(v=>{ catCounts[v.cat]=(catCounts[v.cat]||0)+1; });
  $('#codexCats').innerHTML=
    '<button class="active" data-cat="all">全部分类</button>' +
    cats.map(c=>'<button data-cat="'+esc(c)+'">'+esc(c)+' <em style="opacity:.55;font-size:10px">'+catCounts[c]+'</em></button>').join('');

  function codexList(){
    const q=cQuery.trim().toLowerCase();
    return V.filter(v=>{
      if(cTier!=='all' && v.tier!==cTier) return false;
      if(cCat!=='all' && v.cat!==cCat) return false;
      if(!q) return true;
      return (v.name+' '+v.cat+' '+v.kind+' '+v.tag+' '+v.id).toLowerCase().includes(q);
    });
  }

  const tierLabel={S:'S 级 · 服务器蒸发',A:'A 级 · 重灾区',B:'B 级 · 高频点名',C:'C 级 · 新晋受害'};
  function vcardHTML(v,idx){
    return '<article class="vcard reveal" data-tier="'+v.tier+'" data-id="'+v.id+'" tabindex="0" role="button" aria-label="查看 '+esc(v.name)+' 档案" style="transition-delay:'+(idx%9*40)+'ms">'+
      '<div class="vthumb"><img src="'+esc(v.best.cover)+'" alt="'+esc(v.name)+'" loading="lazy"></div>'+
      '<div class="vcard-top"><span class="vcard-id">'+v.id+'</span><span class="vbadge '+v.tier+'">'+v.tier+'</span></div>'+
      '<h3>'+esc(v.name)+'</h3>'+
      '<span class="vkind" data-kind="'+esc(v.kind)+'">'+esc(v.kind)+' · '+esc(v.cat)+'</span>'+
      '<p class="vtag">'+esc(v.tag)+'</p>'+
      '<div class="vnum"><span>'+fmt(v.plays)+'<small> 播放</small></span><span>'+v.likes.toLocaleString('en-US')+'<small> 获赞</small></span><span>点名 '+v.count+' 次</span></div>'+
    '</article>';
  }

  function renderCodex(){
    const L=codexList();
    codexGrid.innerHTML=L.map(vcardHTML).join('');
    codexEmpty.hidden=L.length>0;
    codexCount.textContent='共 '+L.length+' 位受害者 · 累计 '+fmt(L.reduce((a,v)=>a+v.plays,0))+' 播放';
    observeReveals(codexGrid);
  }

  $('#codexSearch').addEventListener('input',e=>{ cQuery=e.target.value; renderCodex(); });
  $('#tierPills').addEventListener('click',e=>{
    const b=e.target.closest('button'); if(!b) return;
    cTier=b.dataset.tier;
    $$('#tierPills button').forEach(x=>x.classList.toggle('active',x===b));
    renderCodex();
  });
  $('#codexCats').addEventListener('click',e=>{
    const b=e.target.closest('button'); if(!b) return;
    cCat=b.dataset.cat;
    $$('#codexCats button').forEach(x=>x.classList.toggle('active',x===b));
    renderCodex();
  });

  /* ===== 档案模态 ===== */
  const modal=$('#codexModal'), modalBody=$('#modalBody');
  function openModal(id){
    const v=V.find(x=>x.id===id); if(!v) return;
    const vids=v.videos.map(x=>
      '<a class="mb-video" href="'+esc(x.url)+'" target="_blank" rel="noopener">'+
        '<img src="'+esc(x.cover)+'" alt="" loading="lazy">'+
        '<span class="mv-t"><b>'+esc(x.title)+'</b><small>'+x.duration+' · '+new Date(x.pub*1000).toLocaleDateString('zh-CN')+'</small></span>'+
        '<span class="mv-p">'+fmt(x.play)+' 播放</span>'+
      '</a>').join('');
    modalBody.innerHTML=
      '<div class="mb-head"><div><h3>'+esc(v.name)+'</h3>'+
        '<div class="mb-sub">'+v.id+' · '+esc(tierLabel[v.tier])+' · 被点名 '+v.count+' 次</div></div>'+
        '<span class="vbadge '+v.tier+'" style="margin-left:auto">'+v.tier+'</span></div>'+
      '<p class="mb-tag">'+esc(v.tag)+'</p>'+
      '<div class="mb-stats">'+
        '<div class="mb-stat"><small>TOTAL PLAYS</small><b>'+fmt(v.plays)+'</b></div>'+
        '<div class="mb-stat"><small>LIKES</small><b>'+v.likes.toLocaleString('en-US')+'</b></div>'+
        '<div class="mb-stat"><small>VIDEOS</small><b>'+v.count+'</b></div>'+
        '<div class="mb-stat"><small>CATEGORY</small><b style="font-size:13px">'+esc(v.cat)+'</b></div>'+
      '</div>'+
      '<div class="mb-videos">'+vids+'</div>'+
      '<div class="mb-actions">'+
        '<button class="pill primary" data-deploy="'+v.id+'">投放进模拟器 ▸</button>'+
        '<a class="pill glassy" href="'+esc(v.best.url)+'" target="_blank" rel="noopener">去 B 站看 ↗</a>'+
      '</div>';
    modal.hidden=false; document.body.style.overflow='hidden';
  }
  function closeModal(){ modal.hidden=true; document.body.style.overflow=''; }
  codexGrid.addEventListener('click',e=>{
    const c=e.target.closest('.vcard'); if(!c) return;
    openModal(c.dataset.id);
  });
  codexGrid.addEventListener('keydown',e=>{
    if(e.key!=='Enter' && e.key!==' ') return;
    const c=e.target.closest('.vcard'); if(!c) return;
    e.preventDefault(); openModal(c.dataset.id);
  });
  modal.addEventListener('click',e=>{ if(e.target.closest('[data-close]')) closeModal(); });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && !modal.hidden) closeModal();
  });
  modalBody.addEventListener('click',e=>{
    const b=e.target.closest('[data-deploy]'); if(!b) return;
    pickDevice(b.dataset.deploy); closeModal(); deploy();
  });
  renderCodex();

  /* ===== 卡服模拟器 / SIM ===== */
  const simSel=$('#simDevice'), simInfo=$('#simDeviceInfo'), rack=$('.sim-rack'),
        tpsVal=$('#tpsVal'), mMain=$('#mMain'), mMem=$('#mMem'), mEnt=$('#mEnt'), mChunk=$('#mChunk'),
        mMainVal=$('#mMainVal'), mMemVal=$('#mMemVal'), mEntVal=$('#mEntVal'), mChunkVal=$('#mChunkVal'),
        rackLog=$('#rackLog'), rackDot=$('#rackDot'), spark=$('#spark'), crash=$('#crashOverlay'), crashReport=$('#crashReport');

  const powerOf = v => {
    const base = {S:26,A:18,B:12,C:8}[v.tier] || 8;
    return v.kind==='机关装置' ? base*1.25 : base;
  };
  const devices = V.map(v=>({id:v.id,name:v.name,tier:v.tier,cat:v.cat,kind:v.kind,power:powerOf(v),v}));
  simSel.innerHTML = devices.map(d=>
    '<option value="'+d.id+'">'+d.tier+' · '+esc(d.name)+'（'+esc(d.cat)+'）</option>').join('');

  function pickDevice(id){
    if(id) simSel.value=id;
    const d=devices.find(x=>x.id===simSel.value)||devices[0];
    if(!d) return;
    simInfo.innerHTML=
      '<div class="dv-row"><span>编号</span><b>'+d.id+'</b></div>'+
      '<div class="dv-row"><span>类型</span><b>'+esc(d.kind)+' / '+esc(d.cat)+'</b></div>'+
      '<div class="dv-row"><span>历史战绩</span><b>'+fmt(d.v.plays)+' 播放 · '+d.v.likes+' 赞</b></div>'+
      '<div class="dv-row"><span>预计杀伤</span><b>'+'▮'.repeat(Math.min(8,Math.round(d.power/4)))+'</b></div>';
    return d;
  }
  simSel.addEventListener('change',()=>pickDevice());
  pickDevice();

  const NUM = v => Math.round(v).toLocaleString('en-US');
  const S = { tps:20, main:6, mem:12, ent:84, chunk:169, dead:false, samples:[], auto:null, deployCount:0 };
  function stamp(){ const d=new Date(); return pad(d.getHours())+':'+pad(d.getMinutes())+':'+pad(d.getSeconds()); }
  function log(text, cls){
    const row=document.createElement('span');
    row.className='lg '+(cls||'');
    row.innerHTML='<i class="t">'+stamp()+'</i>'+esc(text);
    rackLog.appendChild(row);
    while(rackLog.children.length>80) rackLog.removeChild(rackLog.firstChild);
    rackLog.scrollTop=rackLog.scrollHeight;
  }
  function drawSpark(){
    const w=300,h=74,n=S.samples.length; if(!n){ spark.innerHTML=''; return; }
    const pts=S.samples.map((v,i)=>{
      const x=(i/Math.max(1,59))*w;
      const y=h-(Math.max(0,Math.min(20,v))/20)*(h-8)-4;
      return x.toFixed(1)+','+y.toFixed(1);
    }).join(' ');
    const col = S.dead ? '#ff375f' : S.tps<6 ? '#ff9f0a' : '#0071e3';
    spark.innerHTML='<svg viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none"><polyline points="'+pts+'" style="stroke:'+col+'"/></svg>';
  }
  function paint(){
    tpsVal.textContent=S.tps.toFixed(1);
    mMain.style.width=Math.min(100,S.main)+'%'; mMainVal.textContent=Math.round(S.main)+'%';
    mMem.style.width=Math.min(100,S.mem)+'%'; mMemVal.textContent=Math.round(S.mem)+'%';
    mEnt.style.width=Math.min(100,S.ent/60)+'%'; mEntVal.textContent=NUM(S.ent);
    mChunk.style.width=Math.min(100,S.chunk/9)+'%'; mChunkVal.textContent=NUM(S.chunk);
    mMain.classList.toggle('hot',S.main>80); mMem.classList.toggle('hot',S.mem>88);
    rack.classList.toggle('warn',S.tps<14 && !S.dead);
    rack.classList.toggle('danger',S.tps<6 && !S.dead);
    rack.classList.toggle('dead',S.dead);
    rackDot.style.background = S.dead ? '#8e9099' : S.tps<6 ? '#ff375f' : S.tps<14 ? '#ff9f0a' : '#30d158';
    rackDot.style.boxShadow = S.dead ? 'none' : '0 0 0 4px rgba(48,209,88,.15)';
    drawSpark();
  }

  function resetState(silent){
    S.tps=20; S.main=6; S.mem=12; S.ent=84; S.chunk=169; S.dead=false; S.samples=[20]; S.deployCount=0;
    rackLog.innerHTML='';
    if(!silent){ log('[sys] MC-SERVER-01 已重启 · 世界种子 1101','sys'); log('[ok] 主线程空闲 · TPS 20.0','ok'); log('[sys] 提示：别在真服上试',''); }
    crash.hidden=true; document.body.style.overflow='';
    paint();
  }

  function step(){
    if(S.dead) return;
    const target=20 - S.deployCount*1.6 - (S.ent>900?6:0) - (S.ent>2000?8:0) - (S.mem>85?5:0);
    S.tps += (Math.max(0,target)-S.tps)*0.22;
    S.main = Math.min(100, 6 + S.deployCount*7.5 + (S.ent>1200?18:0) + Math.random()*4);
    S.mem = Math.min(100, 12 + S.deployCount*8.5 + (S.ent/90));
    S.ent += S.deployCount>0 ? 6 + S.deployCount*4 + rnd(9) : 0;
    S.chunk += S.deployCount>0 ? rnd(3) : 0;
    if(S.main>97) S.tps=Math.min(S.tps,1.4);
    S.samples.push(Math.max(0,S.tps)); if(S.samples.length>60) S.samples.shift();
    paint();
    if(S.tps<0.6 || S.main>=99.6) crashout();
  }

  function crashout(){
    if(S.dead) return;
    S.dead=true; paint();
    if(S.auto){ clearInterval(S.auto); S.auto=null; }
    const autoBtnEl=$('#simAuto'); autoBtnEl.textContent='自动投放：关'; autoBtnEl.classList.remove('on');
    const d=devices.find(x=>x.id===simSel.value)||devices[0];
    log('[err] Can\'t keep up! Is the server overloaded?','err');
    log('[err] 主线程卡在 '+(d?d.name:'未知装置')+' 上','err');
    log('[fatal] java.lang.OutOfMemoryError','err');
    const rep=[
      '---- Minecraft Crash Report ----',
      '// 你不是第一个，也不是最后一个',
      '',
      'Time: '+new Date().toLocaleString('zh-CN'),
      'Description: Ticking entity ('+(d?d.name:'unknown')+')',
      '',
      'java.lang.StackOverflowError',
      '  at net.minecraft.world.entity.Entity.tick(Entity.java:889)',
      '  at net.minecraft.server.level.ServerLevel.tickNonPassenger(ServerLevel.java:720)',
      '  at com.redstone.'+((d&&d.id)||'V-000').replace('-','').toLowerCase()+'.apply(Device.java:1101)',
      '',
      '-- TPS --',
      '  TPS: 0.4, 0.4, 0.4',
      '  Entities: '+NUM(S.ent),
      '  Chunks loaded: '+NUM(S.chunk),
      '',
      '// 装置编号 '+((d&&d.id)||'V-000')+' · 快照 '+snap
    ].join('\n');
    crashReport.textContent=rep;
    crash.hidden=false; document.body.style.overflow='hidden';
    toast('服务器已崩溃 · 这就是视频素材');
  }

  const quips=['红石信号开始自激振荡','实体数量指数增长','区块加载器拒绝工作','主线程：我先走了','内存分配器开始怀疑人生','漏斗阵列已装满，还在装'];
  function deploy(){
    if(S.dead) return;
    const d=pickDevice(); if(!d) return;
    S.deployCount++;
    log('[cmd] /deploy '+d.name+' ('+d.id+')','sys');
    log('[warn] '+quips[rnd(quips.length)]+' · TPS -'+(d.power/4).toFixed(1),'warn');
    S.ent += Math.round(d.power*12);
    S.tps = Math.max(0.2, S.tps - d.power*0.16);
    paint();
    if(S.deployCount%3===0) toast('第 '+S.deployCount+' 台装置已投放，服务器还在撑');
  }

  $('#simDeploy').addEventListener('click',deploy);
  const autoBtn=$('#simAuto');
  autoBtn.addEventListener('click',()=>{
    if(S.auto){ clearInterval(S.auto); S.auto=null; autoBtn.textContent='自动投放：关'; autoBtn.classList.remove('on'); return; }
    autoBtn.textContent='自动投放：开'; autoBtn.classList.add('on');
    log('[sys] 自动投放已开启，坐稳','sys');
    S.auto=setInterval(deploy,1600);
  });
  $('#simReboot').addEventListener('click',()=>resetState(false));
  $('#crashReboot').addEventListener('click',()=>resetState(false));
  $('#crashClose').addEventListener('click',()=>{ crash.hidden=true; document.body.style.overflow=''; });
  document.addEventListener('keydown',e=>{
    const t=e.target;
    if(!modal.hidden) return;
    if(t && (t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT')) return;
    if(e.key===' '){ e.preventDefault(); deploy(); }
    else if(e.key==='r'||e.key==='R'){ resetState(false); }
  });
  resetState(false);
  setInterval(step,220);

  /* ===== 热评墙 / WALL ===== */
  const wallGrid=$('#wallGrid'), wallMore=$('#wallMore');
  const AVA=['#0071e3','#7d5cff','#ff375f','#ff9f0a','#30a14e','#12b5b0','#c22663','#5b6a8c'];
  const hava = u => AVA[[...String(u)].reduce((a,c)=>a+c.charCodeAt(0),0)%AVA.length];
  const initial = u => String(u).trim().charAt(0).toUpperCase();
  let wallSort='like', wallShown=30;

  function wallList(){
    const L=[...CM];
    if(wallSort==='like') L.sort((a,b)=>b.l-a.l);
    else if(wallSort==='reply') L.sort((a,b)=>((b.r&&b.r.length)||0)-((a.r&&a.r.length)||0)||b.l-a.l);
    else L.sort(()=>Math.random()-.5);
    return L;
  }
  function cmtHTML(c){
    const hot=c.l>=600;
    const r=c.r&&c.r.length?c.r[0]:null;
    const more=c.r&&c.r.length>1?c.r.length-1:0;
    return '<article class="cmt'+(hot?' hot':'')+(c.up?' by-up':'')+'">'+
      '<div class="cmt-top">'+
        '<span class="cmt-ava" style="background:'+hava(c.u)+'">'+esc(initial(c.u))+'</span>'+
        '<span class="cmt-who"><b>'+esc(c.u)+'</b><small>'+esc(c.vt||'')+'</small></span>'+
        '<span class="cmt-like">♥ <b>'+c.l.toLocaleString('en-US')+'</b></span>'+
      '</div>'+
      '<div class="cmt-body">'+esc(c.t)+'</div>'+
      (r? '<div class="cmt-reply"><i>'+esc(r.u)+'</i>：'+esc(r.t)+(more?' <span style="opacity:.6">…+'+more+' 条回复</span>':'')+'</div>' : '')+
      '<div class="cmt-src">◉ 出自 <a href="https://www.bilibili.com/video/'+esc(c.bv)+'/" target="_blank" rel="noopener">'+esc(c.vt||c.bv)+' ↗</a></div>'+
    '</article>';
  }
  function renderWall(reset){
    if(reset) wallShown=30;
    const L=wallList();
    wallGrid.innerHTML=L.slice(0,wallShown).map(cmtHTML).join('');
    const left=L.length-wallShown;
    wallMore.hidden = left<=0;
    wallMore.textContent='再看 '+Math.min(30,Math.max(0,left))+' 条 ↓';
    observeReveals(wallGrid);
  }
  $('#wallSort').addEventListener('click',e=>{
    const b=e.target.closest('button'); if(!b) return;
    wallSort=b.dataset.sort;
    $$('#wallSort button').forEach(x=>x.classList.toggle('active',x===b));
    renderWall(true);
  });
  wallMore.addEventListener('click',()=>{ wallShown+=30; renderWall(false); });
  renderWall(true);

  onScroll();
  observeReveals();
})();

