(() => {
  const $ = (s,c=document) => c.querySelector(s);
  const $$ = (s,c=document) => [...c.querySelectorAll(s)];
  const fmt = n => n >= 10000 ? (n/10000).toFixed(1)+"万" : n.toLocaleString("en-US");

  /* ===== theme switch (light / dark) ===== */
  const root = document.documentElement;
  const themeBtn = $("#themeToggle");
  function setTheme(t){
    root.setAttribute("data-theme",t);
    themeBtn.setAttribute("aria-pressed",String(t==="dark"));
    themeBtn.title = t==="dark" ? "切换到浅色模式" : "切换到深色模式";
    const meta=$('meta[name="theme-color"]');
    if(meta) meta.setAttribute("content",t==="dark"?"#08090c":"#f5f5f7");
    try{ localStorage.setItem("c1101-theme",t); }catch(e){}
  }
  let saved=null; try{ saved=localStorage.getItem("c1101-theme"); }catch(e){}
  setTheme(saved==="dark"?"dark":"light");
  themeBtn.addEventListener("click",()=>setTheme(root.getAttribute("data-theme")==="dark"?"light":"dark"));

  /* clock */
  const clock = $("#clock");
  const tick = () => { const d=new Date(); clock.textContent=[d.getHours(),d.getMinutes(),d.getSeconds()].map(n=>String(n).padStart(2,"0")).join(":"); };
  tick(); setInterval(tick,1000);

  /* progress + nav spy + to-top */
  const sections = $$("main section[id]");
  const navLinks = $$(".links a");
  const toTop = $("#toTop");
  function onScroll(){
    const h=document.documentElement;
    const pct=h.scrollTop/(h.scrollHeight-h.clientHeight)*100;
    $("#progress").style.width=pct+"%";
    let cur=""; sections.forEach(s=>{ if(s.getBoundingClientRect().top<=120) cur=s.id; });
    navLinks.forEach(a=>a.classList.toggle("active",a.getAttribute("href")==="#"+cur));
    toTop.classList.toggle("show",h.scrollTop>500);
  }
  window.addEventListener("scroll",onScroll,{passive:true}); onScroll();
  toTop.addEventListener("click",()=>window.scrollTo({top:0,behavior:"smooth"}));

  /* mobile menu */
  $("#menuBtn").addEventListener("click",()=>$("#navLinks").classList.toggle("open"));
  navLinks.forEach(a=>a.addEventListener("click",()=>$("#navLinks").classList.remove("open")));

  /* reveal */
  const io = new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);}}),{threshold:.1});
  const observeReveals = r => $$(".reveal",r||document).forEach(el=>{if(!el.classList.contains("in"))io.observe(el);});
  observeReveals();

  /* marquee */
  const items=["SYSTEM ONLINE","赤石科技实验室","REDSTONE ENGINEERING","卡服机制造","DEEPSEEK POWERED","我不是人类","394 ARCHIVES","1M+ TOTAL VIEWS","FAN CLUB 1015987132"];
  $("#marqueeTrack").innerHTML=[...items,...items].map(t=>"<i>✦</i> "+t).join("&nbsp;&nbsp;&nbsp;&nbsp;");

  /* skills */
  const skills=[
    {icon:"◈",name:"红石机械",desc:"红石电路 / 活塞门 / 自动农场 / 生存黑科技",val:96},
    {icon:"⌁",name:"卡服机工程",desc:"用最少的方块榨干服务器主线程",val:94},
    {icon:"✦",name:"DeepSeek 实验",desc:"燃烧数亿 token 的 AI 辅助创作",val:88},
    {icon:"◉",name:"视频整活",desc:"赤石科技 / 地狱门 / 冰火艺术",val:92}
  ];
  $("#skillGrid").innerHTML=skills.map(s=>
    '<div class="glass skill-card reveal"><span class="skill-icon">'+s.icon+'</span><strong>'+s.name+'</strong><p>'+s.desc+'</p><div class="skill-bar"><i data-val="'+s.val+'"></i></div></div>'
  ).join("");
  const skillIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){$$(".skill-bar i",e.target).forEach(i=>i.style.transform="scaleX("+(i.dataset.val/100)+")");skillIO.unobserve(e.target);}}),{threshold:.4});
  $$(".skill-card").forEach(el=>skillIO.observe(el)); observeReveals();

  /* ===== DATA-DRIVEN STATE ===== */
  let D = window.SITE_DATA;
  let byViews=[] , yearData={} , years=[] , curYear=2026 , expanded=true;
  let activeFilter="all", activeSort="hot", worksExpanded=false;

  function classify(v){ const t=v.title; if(/卡服机|TPS|卡服/.test(t))return "server"; if(/赤石|镭射机|禁人塔|红石|赤石科技|EMP|地狱门/.test(t))return "redstone"; return "other"; }

  /* works */
  function list(){ let a=activeFilter==="all"?byViews:byViews.filter(v=>classify(v)===activeFilter); return activeSort==="new"?[...a].sort((x,y)=>y.pubdate-x.pubdate):a; }
  function cardHTML(v){
    const cat=classify(v), label=cat==="server"?"卡服机":cat==="redstone"?"赤石科技":"其他实验", hot=v.play>=50000;
    const date=new Date(v.pubdate*1000);
    return '<a class="glass work-card reveal" href="'+v.url+'" target="_blank" rel="noopener">' +
      '<div class="work-thumb"><img src="'+v.cover+'" alt="" loading="lazy">' +
      (hot?'<span class="work-chip hot">🔥 HOT</span>':'<span class="work-chip">'+label+'</span>') +
      '<span class="work-dur">'+v.duration+'</span></div>' +
      '<div class="work-body"><div class="work-title">'+v.title+'</div><div class="work-meta"><span class="views">▶ <b>'+fmt(v.play)+'</b></span><span>弹幕 <b>'+fmt(v.danmaku)+'</b></span><span>'+date.getFullYear()+"."+String(date.getMonth()+1).padStart(2,"0")+'</span></div></div></a>';
  }
  const grid=$("#cardGrid");
  const WORKS_PREVIEW=9, expandWrap=$("#worksExpand"), expandBtn=$("#worksExpandBtn");
  function renderWorks(){
    const L=list(), over=L.length-WORKS_PREVIEW, preview=worksExpanded?L:L.slice(0,WORKS_PREVIEW);
    grid.innerHTML=L.length?preview.map(cardHTML).join(""):'<div class="empty-state">// NO DATA FOUND</div>';
    expandWrap.style.display=over>0?"block":"none";
    expandBtn.textContent=worksExpanded?"收起视频 ↑":"展开其余 "+over+" 个视频 ↓";
    observeReveals(grid);
  }
  expandBtn.addEventListener("click",()=>{worksExpanded=!worksExpanded;renderWorks();});
  [$("#filterTabs"),$("#sortBtns")].forEach(el=>el.addEventListener("click",()=>{worksExpanded=false;}));
  $("#filterTabs").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;$$("#filterTabs button").forEach(x=>x.classList.remove("active"));b.classList.add("active");activeFilter=b.dataset.filter;renderWorks();});
  $("#sortBtns").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;$$("#sortBtns button").forEach(x=>x.classList.remove("active"));b.classList.add("active");activeSort=b.dataset.sort;renderWorks();});

  /* ===== GitHub-style contribution graph ===== */
  const MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const MON_EN=["January","February","March","April","May","June","July","August","September","October","November","December"];
  const ymd=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
  function buildYearData(){
    yearData={};
    D.videos.forEach(v=>{const d=new Date(v.pubdate*1000);(yearData[d.getFullYear()]=yearData[d.getFullYear()]||[]).push({...v,date:d});});
    years=[...new Set([...Object.keys(yearData).map(Number),2025,2024,2023])].sort((a,b)=>b-a);
    if(!years.includes(curYear))curYear=years[0];
  }
  const tabs=$("#yearTabs");
  function buildYearTabs(){
    tabs.innerHTML=years.map(y=>'<button class="year-tab'+(y===curYear?" on":"")+'" data-y="'+y+'">'+y+'</button>').join("");
  }
  tabs.addEventListener("click",e=>{
    const b=e.target.closest(".year-tab"); if(!b)return;
    $$(".year-tab",tabs).forEach(x=>x.classList.remove("on")); b.classList.add("on");
    curYear=+b.dataset.y; renderGraph(curYear); renderActivity(curYear);
  });

  function renderGraph(year){
    const vs=yearData[year]||[];
    $("#contribTotal").textContent=vs.length+" contributions in "+year;
    const byDay=new Map();
    vs.forEach(v=>{const k=ymd(v.date); if(!byDay.has(k))byDay.set(k,[]); byDay.get(k).push(v);});
    const jan1=new Date(year,0,1), dec31=new Date(year,11,31);
    const gridStart=new Date(year,0,1-jan1.getDay());
    const totalDays=Math.round((dec31-gridStart)/86400000)+1;
    const weeks=Math.ceil(totalDays/7);
    let cells="",labels="",lastM=-1;
    for(let c=0;c<weeks;c++){
      const ws=new Date(gridStart.getFullYear(),gridStart.getMonth(),gridStart.getDate()+c*7);
      if(ws.getMonth()!==lastM){lastM=ws.getMonth();if(!(c===0&&lastM===11))labels+='<span style="left:'+(c*14)+'px">'+MON[lastM]+'</span>';}
      for(let r=0;r<7;r++){
        const day=new Date(ws.getFullYear(),ws.getMonth(),ws.getDate()+r);
        if(day<jan1||day>dec31){cells+='<i class="cg-day cg-blank"></i>';continue;}
        const k=ymd(day),list=byDay.get(k)||[];
        const lv=list.length?Math.min(2+list.length,4):0;
        const tip=list.length?list.length+" contribution"+(list.length>1?"s":"")+" on "+k+" · "+list[0].title:"No contributions on "+k;
        cells+='<i class="cg-day'+(list.length?" has":"")+'" data-lv="'+lv+'" title="'+tip.replace(/"/g,"&quot;")+'"'+(list.length?' data-url="'+list[0].url+'"':"")+'></i>';
      }
    }
    $("#cgMonths").innerHTML=labels;
    $("#cgGrid").innerHTML=cells;
  }
  $("#cgGrid").addEventListener("click",e=>{
    const c=e.target.closest(".cg-day.has"); if(c&&c.dataset.url)window.open(c.dataset.url,"_blank","noopener");
  });

  let maxPlay=Math.max(1,...D.videos.map(v=>v.play));

  /* activity: every single video as its own commit-style row */
  function renderActivity(year){
    const vs=(yearData[year]||[]).slice().sort((a,b)=>b.pubdate-a.pubdate);
    const groups=new Map();
    vs.forEach(v=>{const k=v.date.getFullYear()+"-"+v.date.getMonth();if(!groups.has(k))groups.set(k,[]);groups.get(k).push(v);});
    const keys=[...groups.keys()];
    const shown=expanded?keys:keys.slice(0,3);
    const max=Math.max(1,...keys.map(k=>groups.get(k).length));
    const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
    let html=shown.map(k=>{
      const [y,m]=k.split("-").map(Number),list=groups.get(k);
      const rows=list.map((v,i)=>{
        const d=new Date(v.pubdate*1000);
        const day=(d.getMonth()+1)+"月"+d.getDate()+"日";
        const w=Math.min(1,v.play/maxPlay);
        return '<div class="act-row"><span class="act-ic">⑂</span><div class="act-txt">投稿 <a href="'+v.url+'" target="_blank" rel="noopener">'+esc(v.title)+'</a><span class="lang">'+day+'</span></div><div class="act-side"><div class="act-bar"><i data-w="'+w+'"></i></div><small>'+fmt(v.play)+' 播放</small></div></div>';
      }).join("");
      const repoRow=(year===2026&&m===11)?'<div class="act-row"><span class="act-ic">▤</span><div class="act-txt">Created 1 repository · <a href="https://github.com/Computer1101/Computer1101.github.io" target="_blank" rel="noopener">Computer1101/Computer1101.github.io</a><span class="lang">CSS</span></div><div class="act-side"><small>Dec 13</small></div></div>':"";
      return '<div class="act-group"><div class="act-month">'+MON_EN[m-1]+" "+y+' <span class="act-cnt">'+list.length+' 个视频</span></div>'+rows+repoRow+'</div>';
    }).join("");
    if(!html)html='<div class="act-group"><div class="act-txt" style="padding:16px 0">No contribution activity in '+year+'.</div></div>';
    $("#activityList").innerHTML=html;
    $("#showMore").textContent=expanded?"Show less activity":"Show more activity";
    $("#showMore").style.display=keys.length>3?"block":"none";
    requestAnimationFrame(()=>$$(".act-bar i",$("#activityList")).forEach(i=>i.style.transform="scaleX("+i.dataset.w+")"));
  }
  $("#showMore").addEventListener("click",()=>{expanded=!expanded;renderActivity(curYear);});

  /* stats counters */
  function renderStats(){
    const p=D.profile, dl=p.deltas||{};
    const targets={plays:p.plays,replies:p.replies,danmaku:p.danmaku,coins:p.coins,likes:p.likes,shares:p.shares,favs:p.favs,fans:p.fans,archives:p.archiveCount,following:p.following};
    $$(".stat-card .delta").forEach(el=>{
      const k=el.dataset.deltaKey, n=dl[k];
      if(n==null){el.style.display="none";return;}
      el.style.display=""; el.textContent="▲ "+Number(n).toLocaleString("en-US")+" 今日";
    });
    $$(".stat-card .num").forEach(el=>{
      const key=el.dataset.key;
      if(key&&targets[key]!=null){el.dataset.count=targets[key];el.textContent=(+targets[key]).toLocaleString("en-US");}
    });
    $("#cntAll").textContent=D.videos.length;
  }
  let statsAnimated=false;
  let statsFallback=null;
  function paintFinalStats(){
    $$(".stat-card .num").forEach(el=>{el.textContent=(+el.dataset.count||0).toLocaleString("en-US");});
  }
  function observeStats(){
    if(statsAnimated)return; statsAnimated=true;
    const reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if(reduce){paintFinalStats();return;}
    $$(".stat-card .num").forEach(el=>{
      const target=+el.dataset.count,t0=performance.now(),dur=1400;
      el.textContent="0";
      (function step(t){const p=Math.min((t-t0)/dur,1),ez=1-Math.pow(1-p,3);el.textContent=Math.floor(target*ez).toLocaleString("en-US");if(p<1)requestAnimationFrame(step);else el.textContent=target.toLocaleString("en-US");})(t0);
    });
    clearTimeout(statsFallback); statsFallback=setTimeout(paintFinalStats,1700);
  }

  /* chart */
  function renderChart(){
    const top5=byViews.slice(0,5),max=top5[0]?.play||1;
    $("#chartBody").innerHTML=top5.map((v,i)=>'<div class="chart-row"><div class="chart-rank">0'+(i+1)+'</div><div class="chart-info"><span>'+v.title+'</span><div class="chart-bar"><i data-w="'+(v.play/max*100)+'"></i></div></div><div class="chart-val">'+fmt(v.play)+'</div></div>').join("");
    requestAnimationFrame(()=>$$(".chart-bar i",$("#chartBody")).forEach(i=>i.style.transform="scaleX("+(i.dataset.w/100)+")"));
  }

  /* hero numbers */
  function renderHero(){
    const p=D.profile, dl=p.deltas||{};
    $("#heroLikes").textContent=(p.likes||0).toLocaleString("en-US");
    $("#heroFans").textContent=(p.fans||0).toLocaleString("en-US");
    const hd=$("#heroLikesDelta"), fd=$("#heroFansDelta");
    if(hd) hd.textContent=dl.likes!=null?"▲ 今日 "+dl.likes:"";
    if(fd) fd.textContent=dl.fans!=null?"▲ 今日 "+dl.fans:"";
    const ia=$("#infoArchives"), ip=$("#infoPlays"), wt=$("#worksTotal");
    if(wt&&p.archiveCount!=null) wt.textContent=p.archiveCount;
    if(ia&&p.archiveCount!=null) ia.textContent=p.archiveCount;
    if(ip&&p.plays!=null) ip.textContent=fmt(p.plays);
    const sq=$("#statsUpdated");
    if(sq) sq.textContent=p.syncedAt?"更新于 "+new Date(p.syncedAt).toLocaleString("zh-CN",{hour12:false}):"";
  }

  /* build everything from current data */
  function renderAll(){
    byViews=[...D.videos].sort((a,b)=>b.play-a.play);
    maxPlay=Math.max(1,...D.videos.map(v=>v.play));
    buildYearData();
    buildYearTabs();
    renderWorks(); renderGraph(curYear); renderActivity(curYear); renderStats(); renderChart(); renderHero();
  }
  renderAll(); observeStats();

  /* ===== LIVE SYNC ===== */
  const syncBtn=$("#syncBtn"), toast=$("#toast"), syncLabel=$(".sync-label",syncBtn);
  let liveBadge=$("#statsUpdated");
  function showToast(msg,ok=true){
    toast.textContent=msg; toast.className="toast show"+(ok?"":" err");
    clearTimeout(showToast._t); showToast._t=setTimeout(()=>toast.classList.remove("show"),3200);
  }
  function paintLive(){
    renderAll(); paintFinalStats(); paintSync();
  }
  function paintSync(){
    const s=D.profile.syncedAt;
    if(liveBadge){
      if(s){
        const d=new Date(s), hh=String(d.getHours()).padStart(2,"0"), mm=String(d.getMinutes()).padStart(2,"0");
        liveBadge.textContent="LIVE · 数据更新于 "+hh+":"+mm;
      } else liveBadge.textContent="LIVE · BILIBILI API";
    }
    if(syncLabel){
      const d=s?new Date(s):null;
      syncLabel.textContent=d?String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0"):"同步";
    }
  }
  async function pullLive(manual){
    const r=await fetch("data.json?v="+Date.now(),{cache:"no-store"});
    if(!r.ok) throw new Error("HTTP "+r.status);
    const fresh=await r.json();
    if(!fresh||!Array.isArray(fresh.videos)||!fresh.videos.length) throw new Error("bad data");
    const before=fresh.profile&&fresh.profile.plays;
    window.SITE_DATA=fresh; D=fresh; paintLive();
    if(manual) showToast(before?"✓ 已同步 · 总播放 "+fmt(before):"✓ 已同步最新数据");
  }
  paintSync();
  syncBtn.addEventListener("click",async()=>{
    if(syncBtn.classList.contains("busy"))return;
    syncBtn.classList.add("busy"); syncBtn.disabled=true; syncBtn.classList.add("spin");
    syncLabel.textContent="同步中";
    try{ await pullLive(true); }
    catch(e){ showToast("同步失败："+e.message,false); }
    finally{ syncBtn.classList.remove("busy","spin"); syncBtn.disabled=false; paintSync(); }
  });
  /* auto live refresh: cheap poll of data.json (CDN-busted) every 90s */
  let autoTimer=0,lastSig="";
  async function pollLive(){
    if(document.hidden) return;
    try{
      const r=await fetch("data.json?v="+Date.now(),{cache:"no-store"});
      if(!r.ok) return;
      const fresh=await r.json();
      if(!fresh||!fresh.profile) return;
      const sig=JSON.stringify([fresh.profile.plays,fresh.profile.likes,fresh.profile.fans,fresh.profile.syncedAt]);
      if(sig===lastSig) return;
      lastSig=sig;
      window.SITE_DATA=fresh; D=fresh; paintLive();
      toast.textContent="⚡ 实时数据已更新"; toast.className="toast show";
      clearTimeout(showToast._t); showToast._t=setTimeout(()=>toast.classList.remove("show"),2600);
    }catch(e){}
  }
  lastSig=JSON.stringify([D.profile.plays,D.profile.likes,D.profile.fans,D.profile.syncedAt]);
  autoTimer=setInterval(pollLive,90000);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)pollLive();});
})();
