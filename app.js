(() => {
  const D = window.SITE_DATA;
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
  const observeReveals = root => $$(".reveal",root||document).forEach(el=>{if(!el.classList.contains("in"))io.observe(el);});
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

  /* works */
  const byViews=[...D.videos].sort((a,b)=>b.play-a.play);
  let activeFilter="all", activeSort="hot";
  function classify(v){ const t=v.title; if(/卡服机|TPS|卡服/.test(t))return "server"; if(/赤石|镭射机|禁人塔|红石|赤石科技|EMP|地狱门/.test(t))return "redstone"; return "other"; }
  function list(){ let a=activeFilter==="all"?byViews:byViews.filter(v=>classify(v)===activeFilter); return activeSort==="new"?[...a].sort((x,y)=>y.pubdate-x.pubdate):a; }
  function cardHTML(v,i){
    const cat=classify(v), label=cat==="server"?"卡服机":cat==="redstone"?"赤石科技":"其他实验", hot=v.play>=50000;
    const date=new Date(v.pubdate*1000);
    return '<a class="glass work-card reveal" href="'+v.url+'" target="_blank" rel="noopener">' +
      '<div class="work-thumb"><img src="'+v.cover+'" alt="" loading="lazy">' +
      (hot?'<span class="work-chip hot">🔥 HOT</span>':'<span class="work-chip">'+label+'</span>') +
      '<span class="work-dur">'+v.duration+'</span></div>' +
      '<div class="work-body"><div class="work-title">'+v.title+'</div><div class="work-meta"><span class="views">▶ <b>'+fmt(v.play)+'</b></span><span>弹幕 <b>'+fmt(v.danmaku)+'</b></span><span>'+date.getFullYear()+"."+String(date.getMonth()+1).padStart(2,"0")+'</span></div></div></a>';
  }
  const grid=$("#cardGrid");
  function render(){ const L=list(); grid.innerHTML=L.length?L.map(cardHTML).join(""):'<div class="empty-state">// NO DATA FOUND</div>'; observeReveals(grid); }
  render();
  $("#filterTabs").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;$$("#filterTabs button").forEach(x=>x.classList.remove("active"));b.classList.add("active");activeFilter=b.dataset.filter;render();});
  $("#sortBtns").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;$$("#sortBtns button").forEach(x=>x.classList.remove("active"));b.classList.add("active");activeSort=b.dataset.sort;render();});
  $("#cntAll").textContent=D.videos.length;

  /* ===== GitHub-style contribution graph ===== */
  const MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const MON_CN=["一月","二月","三月","四月","五月","六月","七月","八月","九月","十月","十一月","十二月"];
  const ymd=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
  const yearData={};
  D.videos.forEach(v=>{const d=new Date(v.pubdate*1000);(yearData[d.getFullYear()]=yearData[d.getFullYear()]||[]).push({...v,date:d});});
  const years=[...new Set([...Object.keys(yearData).map(Number),2025,2024,2023])].sort((a,b)=>b-a);
  let curYear=years[0], expanded=false;
  const tabs=$("#yearTabs");
  tabs.innerHTML=years.map(y=>'<button class="year-tab'+(y===curYear?" on":"")+'" data-y="'+y+'">'+y+'</button>').join("");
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

  const MON_EN=["January","February","March","April","May","June","July","August","September","October","November","December"];
  function renderActivity(year){
    const vs=(yearData[year]||[]).slice().sort((a,b)=>b.pubdate-a.pubdate);
    const groups=new Map();
    vs.forEach(v=>{const k=v.date.getFullYear()+"-"+v.date.getMonth();if(!groups.has(k))groups.set(k,[]);groups.get(k).push(v);});
    const keys=[...groups.keys()];
    const shown=expanded?keys:keys.slice(0,3);
    const max=Math.max(1,...keys.map(k=>groups.get(k).length));
    let html=shown.map((k,idx)=>{
      const [y,m]=k.split("-").map(Number),list=groups.get(k),best=[...list].sort((a,b)=>b.play-a.play)[0];
      const rows='<div class="act-row"><span class="act-ic">⑂</span><div class="act-txt">Created <b>'+list.length+' commit'+(list.length>1?"s":"")+'</b> in 1 repository · 最热：<a href="'+best.url+'" target="_blank" rel="noopener">'+best.title+'</a><span class="lang">'+MON[m-1]+'</span></div><div class="act-side"><div class="act-bar"><i data-w="'+(list.length/max)+'"></i></div><small>'+list.length+' commits</small></div></div>';
      const repoRow=(year===2026&&m===11)?'<div class="act-row"><span class="act-ic">▤</span><div class="act-txt">Created 1 repository · <a href="https://github.com/Computer1101/Computer1101.github.io" target="_blank" rel="noopener">Computer1101/Computer1101.github.io</a><span class="lang">CSS</span></div><div class="act-side"><small>Dec 13</small></div></div>':"";
      return '<div class="act-group"><div class="act-month">'+MON_EN[m-1]+" "+y+'</div>'+rows+repoRow+'</div>';
    }).join("");
    if(!html)html='<div class="act-group"><div class="act-txt" style="padding:16px 0">No contribution activity in '+year+'.</div></div>';
    $("#activityList").innerHTML=html;
    $("#showMore").textContent=expanded?"Show less activity":"Show more activity";
    $("#showMore").style.display=keys.length>3?"block":"none";
    requestAnimationFrame(()=>$$(".act-bar i",$("#activityList")).forEach(i=>i.style.transform="scaleX("+i.dataset.w+")"));
  }
  $("#showMore").addEventListener("click",()=>{expanded=!expanded;renderActivity(curYear);});
  renderGraph(curYear); renderActivity(curYear);

  /* stats counter */
  const statIO=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const el=e.target,target=+el.dataset.count,t0=performance.now(),dur=1400;(function step(t){const p=Math.min((t-t0)/dur,1),ez=1-Math.pow(1-p,3);el.textContent=Math.floor(target*ez).toLocaleString("en-US");if(p<1)requestAnimationFrame(step);})(t0);statIO.unobserve(el);}),{threshold:.5});
  $$(".stat-card .num").forEach(el=>statIO.observe(el));

  /* chart */
  const top5=byViews.slice(0,5),max=top5[0].play;
  $("#chartBody").innerHTML=top5.map((v,i)=>'<div class="chart-row"><div class="chart-rank">0'+(i+1)+'</div><div class="chart-info"><span>'+v.title+'</span><div class="chart-bar"><i data-w="'+(v.play/max*100)+'"></i></div></div><div class="chart-val">'+fmt(v.play)+'</div></div>').join("");
  const chartIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){$$(".chart-bar i",e.target).forEach(i=>i.style.transform="scaleX("+(i.dataset.w/100)+")");chartIO.unobserve(e.target);}}),{threshold:.3});
  chartIO.observe($(".chart-panel"));

  /* hero numbers */
  $("#heroLikes").textContent=D.profile.likes.toLocaleString("en-US");
  $("#heroFans").textContent=D.profile.fans.toLocaleString("en-US");
})();
