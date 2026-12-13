(() => {
  const D = window.SITE_DATA;
  const $ = (s,c=document) => c.querySelector(s);
  const $$ = (s,c=document) => [...c.querySelectorAll(s)];
  const fmt = n => n >= 10000 ? (n/10000).toFixed(1)+"万" : n.toLocaleString("en-US");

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

  /* timeline */
  const months={}; D.videos.forEach(v=>{const d=new Date(v.pubdate*1000);const key=d.getFullYear()+"."+String(d.getMonth()+1).padStart(2,"0");if(!months[key])months[key]=[];months[key].push(v);});
  const keys=Object.keys(months).sort().reverse().slice(0,8);
  $("#timelineBox").innerHTML=keys.map(k=>{const vs=months[k].sort((a,b)=>b.play-a.play);return '<div class="tl-item"><div class="tl-date">'+k+'</div><div class="tl-dot-col"><span class="tl-dot"></span></div><div class="tl-body"><strong>'+vs.length+' 条投稿</strong><span>最热：'+vs[0].title+'</span></div></div>';}).join("");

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