(() => {
  const D = window.SITE_DATA;
  const $ = (s, c=document) => c.querySelector(s);
  const $$ = (s, c=document) => [...c.querySelectorAll(s)];
  const fmt = n => n >= 10000 ? (n/10000).toFixed(1) + '万' : n.toLocaleString('en-US');

  /* ---------- clock ---------- */
  const clock = $('#clock');
  const tick = () => {
    const d = new Date();
    clock.textContent = [d.getHours(),d.getMinutes(),d.getSeconds()]
      .map(n => String(n).padStart(2,'0')).join(':');
  };
  tick(); setInterval(tick, 1000);

  /* ---------- cursor light ---------- */
  const light = $('#cursorLight');
  let mx=-999,my=-999,cx=-999,cy=-999;
  window.addEventListener('mousemove', e => { mx=e.clientX; my=e.clientY; light.style.opacity='1'; });
  (function follow(){
    cx += (mx-cx)*.08; cy += (my-cy)*.08;
    light.style.left=cx+'px'; light.style.top=cy+'px';
    requestAnimationFrame(follow);
  })();

  /* ---------- scroll progress + nav ---------- */
  const progress = $('#progress');
  const sections = $$('main section[id]');
  const navLinks = $$('.nav a');
  function onScroll(){
    const h = document.documentElement;
    const pct = h.scrollTop / (h.scrollHeight - h.clientHeight) * 100;
    progress.style.width = pct + '%';
    let current = '';
    sections.forEach(s => {
      if (s.getBoundingClientRect().top <= 120) current = s.id;
    });
    navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#'+current));
  }
  window.addEventListener('scroll', onScroll, {passive:true}); onScroll();

  /* ---------- mobile menu ---------- */
  $('#menuBtn').addEventListener('click', () => $('#nav').classList.toggle('open'));
  navLinks.forEach(a => a.addEventListener('click', () => $('#nav').classList.remove('open')));

  /* ---------- reveal ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
  }, {threshold:.12});
  $$('[data-reveal]').forEach(el => io.observe(el));

  /* ---------- ticker ---------- */
  const tickerItems = [
    'SYSTEM.ONLINE','赤石科技实验室','REDSTONE ENGINEERING','卡服机制造',
    'DEEPSEEK POWERED','我不是人类','394 ARCHIVES','1M+ TOTAL VIEWS','FAN CLUB 1015987132'
  ];
  const html = [...tickerItems,...tickerItems].map(t => '<span>◈</span> '+t).join('&nbsp;&nbsp;&nbsp;');
  $('#tickerTrack').innerHTML = html;

  /* ---------- skills ---------- */
  const skills = [
    {icon:'◈', name:'红石机械', desc:'红石电路 / 活塞门 / 自动农场 / 生存黑科技', val:96},
    {icon:'⌁', name:'卡服机工程', desc:'用最少的方块榨干服务器主线程', val:94},
    {icon:'⚡', name:'DeepSeek 实验', desc:'燃烧数亿 token 的 AI 辅助创作', val:88},
    {icon:'◉', name:'视频整活', desc:'赤石科技 / 地狱门 / 冰火艺术', val:92}
  ];
  $('#skillGrid').innerHTML = skills.map(s =>
    '<div class="skill-card" data-reveal><div class="skill-icon">'+s.icon+'</div>'+
    '<strong>'+s.name+'</strong><p>'+s.desc+'</p>'+
    '<div class="skill-bar"><i data-val="'+s.val+'"></i></div></div>'
  ).join('');
  const skillIO = new IntersectionObserver(es => {
    es.forEach(e => {
      if(e.isIntersecting){
        $$('.skill-bar i', e.target).forEach(i => i.style.transform='scaleX('+(i.dataset.val/100)+')');
        skillIO.unobserve(e.target);
      }
    });
  }, {threshold:.4});
  $$('.skill-card').forEach(el => skillIO.observe(el));
  $$('[data-reveal]').forEach(el => { if(!el.classList.contains('in')) io.observe(el); });

  /* ---------- works ---------- */
  const byViews = [...D.videos].sort((a,b) => b.play - a.play);
  let activeFilter = 'all';
  function classify(v){
    const t = v.title;
    if (/卡服机|TPS|卡服/.test(t)) return 'server';
    if (/赤石|镭射机|禁人塔|红石|赤石科技|EMP|地狱门/.test(t)) return 'redstone';
    return 'other';
  }
  function cardHTML(v, i){
    const cat = classify(v);
    const catLabel = cat==='server'?'卡服机':cat==='redstone'?'赤石科技':'其他实验';
    const hot = v.play >= 50000;
    const date = new Date(v.pubdate*1000);
    return '<a class="work-card" href="'+v.url+'" target="_blank" rel="noopener" data-cat="'+cat+'" data-reveal>'+
      '<div class="work-thumb"><img src="'+v.cover+'" alt="" loading="lazy">'+
      (hot?'<div class="work-top"><span class="work-chip hot">🔥 HOT</span></div>':'<div class="work-top"><span class="work-chip">'+catLabel+'</span></div>')+
      '<span class="work-dur">'+v.duration+'</span><span class="work-id">#'+String(i+1).padStart(2,'0')+'</span></div>'+
      '<div class="work-body"><div class="work-title">'+v.title+'</div>'+
      '<div class="work-meta"><span class="views">▶ <b>'+fmt(v.play)+'</b></span>'+
      '<span>弹幕 <b>'+fmt(v.danmaku)+'</b></span>'+
      '<span>'+date.getFullYear()+'.'+String(date.getMonth()+1).padStart(2,'0')+'</span></div></div></a>';
  }
  const grid = $('#cardGrid');
  function render(){
    const list = activeFilter==='all' ? byViews : byViews.filter(v=>classify(v)===activeFilter);
    grid.innerHTML = list.length ? list.map(cardHTML).join('') :
      '<div class="empty-state">// NO DATA FOUND</div>';
    $$('.work-card',grid).forEach(el => io.observe(el));
  }
  render();
  $('#filterTabs').addEventListener('click', e => {
    const btn = e.target.closest('button'); if(!btn) return;
    $$('#filterTabs button').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active'); activeFilter = btn.dataset.filter; render();
  });
  $('#cntAll').textContent = D.videos.length;

  /* ---------- stats counter ---------- */
  const statIO = new IntersectionObserver(es => {
    es.forEach(e => {
      if(!e.isIntersecting) return;
      const el = e.target, target = +el.dataset.count;
      const t0 = performance.now(), dur = 1400;
      (function step(t){
        const p = Math.min((t-t0)/dur,1);
        const ease = 1-Math.pow(1-p,3);
        el.textContent = Math.floor(target*ease).toLocaleString('en-US');
        if(p<1) requestAnimationFrame(step);
      })(t0);
      statIO.unobserve(el);
    });
  }, {threshold:.5});
  $$('.stat-num').forEach(el=>statIO.observe(el));

  /* ---------- chart ---------- */
  const top5 = byViews.slice(0,5);
  const max = top5[0].play;
  $('#chartBody').innerHTML = top5.map((v,i) =>
    '<div class="chart-row"><div class="chart-rank">0'+(i+1)+'</div>'+
    '<div class="chart-info"><span>'+v.title+'</span><div class="chart-bar"><i data-w="'+(v.play/max*100)+'"></i></div></div>'+
    '<div class="chart-val">'+fmt(v.play)+'</div></div>'
  ).join('');
  const chartIO = new IntersectionObserver(es => {
    es.forEach(e => {
      if(e.isIntersecting){
        $$('.chart-bar i', e.target).forEach(i => i.style.transform='scaleX('+(i.dataset.w/100)+')');
        chartIO.unobserve(e.target);
      }
    });
  }, {threshold:.3});
  chartIO.observe($('.chart-panel'));

  /* ---------- hero like number ---------- */
  $('#heroLikes').textContent = D.profile.likes.toLocaleString('en-US');
})();
