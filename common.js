'use strict';
/* 洄港夜航。每个封套单独保存，两个窗口里的调查互不覆盖。 */
window.R = (() => {
  const $ = sel => document.querySelector(sel);
  const $$ = sel => [...document.querySelectorAll(sel)];
  const page = document.body.dataset.page;
  const mount=new URL('.',document.currentScript.src).pathname.replace(/\/$/,'');
  function local(path){return mount+path}
  const key = 'huigang.relay.v1.';
  const flags = ['air','id','tape','paper','watch','freq','dial','talk','miss','mail','third','archive','clear','letter','said','asked0','asked1','asked2','asked3','east','west','bridge'];
  let storage, persistent=false, volatile={};
  for (const scope of ['localStorage','sessionStorage']) {
    try {
      const test=window[scope];
      test.setItem(key+'test','1'); test.removeItem(key+'test');
      storage=test; persistent=scope==='localStorage'; break;
    } catch {}
  }
  const args=new URLSearchParams(location.search);
  const messages={lamp:'有人留了一盏红灯。它亮的时候，别急着替电话那头的人说话。',coin:'有人留下五角钱。听筒里安静下来的时候，再多等一秒。',ticket:'有人给你留了一张票，背面只写着一个“到”字。'};
  if(!persistent) {
    const flow=(parseInt(args.get('flow')||'0',36)||0)|(history.state?.relayFlow||0);
    flags.forEach((f,i)=>{
      if(!((flow>>i)&1))return;
      try{if(storage)storage.setItem(key+f,'1');else volatile[f]='1'}catch{volatile[f]='1'}
    });
  }
  const progressBits=()=>flags.reduce((sum,k,i)=>sum+(get(k)?2**i:0),0);
  function get(k) {
    if(k in volatile)return volatile[k];
    try{return storage?.getItem(key+k)||''}catch{return ''}
  }
  function set(k,v='1') {
    const val=String(v);
    if(val===get(k))return;
    try{if(storage)storage.setItem(key+k,val);else volatile[k]=val}
    catch{volatile[k]=val}
    if(!persistent&&flags.includes(k)) {
      try{history.replaceState({...history.state,relayFlow:progressBits()},'')}catch{}
    }
    if(flags.includes(k)&&!['air','watch'].includes(k))$('.notice').hidden=false;
  }
  function url(to) {
    const u=new URL(to.startsWith('/')?local(to):to,location.href);
    if(!persistent&&u.origin===location.origin) {
      const flow=progressBits();
      u.searchParams.set('flow',flow.toString(36));
    }
    return u.href;
  }
  function go(to){location.href=url(to)}
  document.addEventListener('click',ev=>{
    const a=ev.target.closest('a[href]');
    if(a&&!persistent&&a.origin===location.origin&&!a.hasAttribute('download')&&!a.getAttribute('href').startsWith('#'))a.href=url(a.href);
    if(ev.target.closest('[data-hint]'))book(true);
    if(ev.target.closest('[data-book]'))book();
    if(ev.target.closest('[data-help]'))about();
    const clip=ev.target.closest('[data-copy]');
    if(clip)share(clip.dataset.copy);
  });
  const icon=name=>`<svg aria-hidden="true" class="ico"><use href="${mount}/icons.svg#${name}"/></svg>`;
  let timeout;
  function toast(text){
    const t=$('#toast'); t.textContent=text;t.hidden=false;
    clearTimeout(timeout);timeout=setTimeout(()=>{t.hidden=true},3300);
  }
  const ambient=new Audio();
  ambient.loop=true;ambient.preload='none';ambient.src=local('/media/riverside.mp3');
  let wantRain=get('rain')==='1';
  function ambState(){
    const playing=!ambient.paused;
    $('#amb').setAttribute('aria-pressed',String(playing));
    $('#amb').setAttribute('aria-label','环境音，'+(playing?'开启':'关闭'));
    $('#amb').title=playing?'关闭雨声':'开启雨声';
    $('#ambIcon').innerHTML=icon(playing?'audio':'muted');
  }
  function mix(){
    ambient.volume=$$('audio,video').some(a=>!a.paused&&!a.muted)?.12:.52;
  }
  function playRain(soft){
    mix();
    ambient.play().then(ambState).catch(()=>{ambState();if(!soft)toast('雨声未载入。其他线索仍然可以使用。')});
  }
  $('#amb').onclick=()=>{
    wantRain=ambient.paused;set('rain',wantRain?'1':'0');
    if(wantRain)playRain(false);else{ambient.pause();ambState()}
  };
  document.addEventListener('play',mix,true);document.addEventListener('pause',mix,true);
  if(wantRain){playRain(true);document.addEventListener('click',e=>{if(wantRain&&ambient.paused&&!e.target.closest('#amb'))playRain(true)},{once:true})}
  window.addEventListener('pagehide',()=>{ambient.pause();$$('audio,video').forEach(a=>a.pause())});
  window.addEventListener('pageshow',e=>{if(e.persisted&&wantRain)playRain(true);ambState()});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)ambient.pause();else if(wantRain)playRain(true);
  });
  let keyAudio;
  function click(){
    if(ambient.paused)return;
    if(!keyAudio){keyAudio=new Audio(local('/media/key.mp3'));keyAudio.volume=.26}
    keyAudio.currentTime=0;keyAudio.play().catch(()=>{});
  }
  const drawer=$('#drawer'),box=$('#drawerBody');
  function show(name,content) {
    $('#drawerName').textContent=name;box.innerHTML=content;
    if(!drawer.open)drawer.showModal();
    drawer.scrollTop=0;$('#closeDrawer').focus({preventScroll:true});
  }
  function close(){drawer.close()}
  $('#closeDrawer').onclick=close;
  drawer.addEventListener('click',e=>{
    if(e.target===drawer&&e.clientX<drawer.getBoundingClientRect().left)close();
  });
  async function share(path){
    const address=new URL(path?local(path):location.pathname,location.origin);
    if(address.origin!==location.origin)return;
    try{await navigator.clipboard.writeText(address.href);if(drawer.open&&$('#shareResult')){$('#shareResult').textContent='游戏网址已复制。'}else toast('已复制网址。你的手记不会随链接发送。')}
    catch{
      show('复制调查地址',`<p>长按或选中下面的链接，即可复制给朋友。</p><textarea readonly aria-label="调查地址"></textarea>`);
      $('#drawerBody textarea').value=address.href;$('#drawerBody textarea').select();
    }
  }
  function about(){
    show('玩法说明',`<p><strong>《流窜人工智能》</strong> 是一场虚构的网络解谜游戏（ARG）。你是偶然听到广播的听众。跟着线索，找出是谁在使用林岑的声音。</p>
    <p>从广播开始。听到有规律的声音就记下来，看看是谁留下的。你可以随时翻开「调查手记」找提示，或在手记里记下自己的推断。</p>
    <h3>可以和朋友分头查</h3><p>拿到工号后，录音室和旧报纸可以分头查。把线索页的网址发给朋友，交换你们看到的结果，再回到总机。一个人也能走完所有路线。</p>
    <p>喜欢翻旧档案的话，点开场下方的 FM 频率。上期节目还散在江的两岸。</p>
    <p>全程可以静音。录音有文字记录，录像有逐帧记录。故事里的时间不会催你，也不用等到半夜。</p>
    <p class="rule-note">故事中的人、机构和来电均为虚构。无需拨打电话、收发邮件、登录账号或执行文件。GitHub 上的档案可在站内对照。场景与播音使用了生成式工具。</p>
    <p class="dim">${persistent?'进度和笔记只保存在这个浏览器里。清除站点数据会丢失存档。':storage?'浏览器只允许本标签页临时保存，关闭后进度会消失。':'浏览器未开放存储。请沿页内链接继续，关闭后可能丢失进度。'}页面不索取个人信息。未接入在线模型。故事由 Nannlabs 制作。</p>
    <div class="foot-link"><button class="plain" data-copy="/">${icon('copy')} 分享开场</button><button class="plain" data-book>打开手记 ${icon('arrow')}</button></div><p id="shareResult" role="status" class="dim"></p>`);
  }
  $('#guide').onclick=about;
  const hints={
    air:['寻找工号','听听录音里那四组敲击。主持人说的工号就在这里。','从第 23 秒重新听。每一组里有几声敲击，就写下几。也可以看文字记录里的圆点。','按顺序数出 2、4、1、3。在失物值班簿中输入 2413。'],
    tracks:['调查两件遗留物','值班簿里有两份移交材料。先看任意一份都行。','从磁带找调频频率，从晚报找分机号码。两条线索都能在旧港总机验证。','选择「双轨录音」或「停航特刊」，到了那一页再翻手记，可以看到对应提示。'],
    tape:['磁带的另一面','人声在左边。换成右声道，再把声音画成频谱，看看高低不同的声音排出了什么。','如果字是反的，把走带方向换成「倒放」。竖直方向是音调高低，横向是时间。','右声道倒放时，频谱里能读到 FM 96.4。把旧港总机的频率调到 96.4，再锁定信号。'],
    paper:['船票与号码','把票覆盖在报纸下方的配号表上。票上的红三角需要指向江面。','让三角朝右。四个孔各露出一位数，再看信号回放，按亮灯次序抄下各处的号码。','对准后，钟楼、水塔、货栈、浮桥依次为 7、5、4、3。亮灯顺序是水塔、浮桥、钟楼、货栈，对应分机 5374。'],
    watch:['记下点灯顺序','这里记的是沿江各处亮灯的时间，先后顺序比位置重要。','可以暂停或读逐帧记录。把地点的先后顺序带回报纸。','水塔、浮桥、钟楼、货栈。按这个顺序读取票孔露出的数字。'],
    exchange:['接通两路信号','收音机用频率找到原带，电话用分机找到来电者。两路都要接通。','从磁带看右声道的倒放频谱。从报纸读取正确票面，再按渡口的亮灯顺序拨号。','锁定 96.4 MHz，拨 5374 接通。听完或读完试录，转入通话。'],
    line:['还有没有第三种选择','试着把谁在说话，和谁的声音分开想。问它以前的交接单在哪儿。','点开撤掉的话机，留意那个找不到的页面，等它给原来的窗口回电。也可以直接在那一页接收。','读回拨邮件，比较移交前后的版本。把被删的四行各取第一个汉字，得到「只留文字」。拿这句话回复。'],
    mail:['读被删掉的那几行','留意交接单里被划掉的编号。页面底部能翻到旧版。','找出旧版中编号为 02、04、06、08 的四行。邮件提到每行的开头。','这四行从上到下第一个汉字连起来是「只留文字」。在来电窗口输入。'],
    end:['另一种结局','可以回到通话重选。已经找到的材料会保留。','多问一句交接单的事。旧号码虽然撤掉了，留下的页面还能给出线索。','回到通话，打开拆除的话机页并取信。比较两个版本，向它输入「只留文字」。']
  };
  const current=()=>{
    if(page==='tape'||page==='paper'||page==='watch'||page==='mail'||page==='end')return page;
    if(page==='line'||page==='missing')return 'line';
    if(page==='exchange')return 'exchange';
    if(!get('id'))return 'air';
    if(get('talk'))return 'line';
    if(get('freq')&&!get('dial'))return 'paper';
    if(get('dial')&&!get('freq'))return 'tape';
    if(get('freq')&&get('dial'))return 'exchange';
    return 'tracks';
  };
  function resume(){
    if(get('talk'))return local(get('mail')?'/line/#write':'/line/');
    if(get('freq')||get('dial'))return local('/exchange/');
    if(get('id'))return local('/duty/#log');
    return local(get('air')?'/duty/':'/');
  }
  function book(first=false){
    const [task,...help]=hints[current()];
    let logs='';
    function row(link,pic,name,note){
      logs+=`<a href="${url(link)}" class="shift">${icon(pic)}<span><strong>${name}</strong><small>${note}</small></span>${icon('arrow')}</a>`;
    }
    row('/#air','audio','失物招领 · 017','林岑收到一通来自旧渡口的电话。');
    if(get('air')||get('id'))row('/duty/','book','洄港广播站 · 值班簿',get('id')?'工号 2413，夜间接线程序。':'四组敲击，四位工号。');
    if(get('id')||get('tape')||get('paper')||get('watch')||get('freq')||get('dial')){
      row('/tape/','tape','双轨录音',get('freq')?'已锁定 FM 96.4，试录原带找到了。':'一盘倒着装回去的磁带。');
      row('/paper/','paper','洄港晚报',get('dial')?'旧渡口分机 5374 已接通。':'报上夹着一张打过孔的船票。');
      if(get('watch'))row('/watch/','camera','渡口录像','最后四盏灯的次序。');
      row('/exchange/','phone','旧港总机',get('freq')&&get('dial')?'两路信号已接通。':'在这里核对频率和分机号。');
    }
    if(get('talk'))row('/line/','signal','十七号来电','它还在等你的答复。');
    if(get('miss')||get('mail'))row('/mail/','mail','未投递的邮件',get('third')?'找到了四个字的办法。':'交接单有不止一个版本。');
    if(get('east')||get('west'))row('/?fm=letters','mail','听众来信 · 016',get('west')&&get('east')?'两岸的声音合在了一起。':'另一半还在对岸。');
    const ways=[['archive','留在循环里的夜航'],['clear','清空的线路'],['letter','写字的接线员']].filter(([k])=>get(k));
    ways.forEach(([k,t])=>row('/end/?choice='+k,'circle',t,'重读这次结局'));
    const hs=`<h3 style="margin:0 0 13px">${icon('light')} ${task}</h3><div class="prompts">${help.map((x,i)=>`<details><summary>${['给我一点提示','再具体些','直接看解法（含剧透）'][i]}</summary><p>${x}</p></details>`).join('')}</div>`;
    show('调查手记',`${!persistent?'<p class="bad">当前为临时进度，关闭页面后可能丢失。</p>':''}
    ${hs}<h3>已取得的线索</h3>${logs}
    <label class="label" for="memo">我的笔记<small id="memoState">${persistent?'仅保存在此浏览器':'临时笔记'}</small></label>
    <textarea id="memo" maxlength="2500" placeholder="在这里记下听到的数字或你自己的推断。"></textarea>
    <div class="foot-link"><button class="plain" data-help>${icon('help')} 玩法说明</button><button class="plain clear" id="askReset">重新开始</button></div>
    <div class="rule-note" id="confirmReset" hidden><p>将清除本游戏在这个浏览器中的线索、笔记和所有结局。确定重新开始吗？</p>
    <div class="foot-link"><button class="plain" id="keep">保留进度</button><button class="action" id="reset">清除并重来</button></div></div>`);
    $('.notice').hidden=true;
    if(first)box.querySelector('details').open=true;
    $('#memo').value=get('memo');
    $('#memo').oninput=e=>{set('memo',e.target.value);$('#memoState').textContent=persistent&&!('memo'in volatile)?'已自动保存':'仅本页暂存'};
    $('#askReset').onclick=()=>{$('#confirmReset').hidden=false;$('#keep').focus()};
    $('#keep').onclick=()=>{$('#confirmReset').hidden=true;$('#askReset').focus()};
    $('#reset').onclick=()=>{
      if(storage){
        const keys=[];
        for(let i=0;i<storage.length;i++){const f=storage.key(i);if(f?.startsWith(key))keys.push(f)}
        keys.forEach(k=>storage.removeItem(k));
      }
      volatile={};location.replace(local('/'));
    };
  }
  $('#journal').onclick=()=>book();
  function digits(s){return s.normalize('NFKC').replace(/[^0-9]/g,'')}
  function mmss(s){s=Math.floor(s||0);return [Math.floor(s/60),s%60].map(i=>String(i).padStart(2,'0')).join(':')}
  function wave(node,arr){
    if(!node)return;
    node.innerHTML=`<svg viewBox="0 0 ${arr.length*4} 60" preserveAspectRatio="none" aria-hidden="true"><path stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none" d="${arr.map((v,i)=>'M'+(i*4+1)+' '+(30-Math.max(v*.29,.6))+'v'+Math.max(v*.58,1.2)).join(' ')}"/></svg>`;
  }
  function transport(el,btn,time,slider,dur,tick=()=>{}){
    function update(){
      const cur=el.currentTime;
      const full=Number.isFinite(el.duration)?el.duration:dur;
      if(time)time.textContent=mmss(cur)+' / '+mmss(full);
      if(slider){slider.value=cur;slider.setAttribute('aria-valuetext',mmss(cur));slider.parentElement.style.setProperty('--played',(cur/full*100)+'%')}
      tick(cur);
    }
    function state(){
      const paused=el.paused;
      btn.innerHTML=icon(paused?'play':'pause');
      btn.setAttribute('aria-label',paused?'播放':'暂停');
      update();
    }
    function play(){el.play().catch(()=>toast('录音暂时打不开，可以直接看文字记录。'))}
    btn.onclick=()=>el.paused?play():el.pause();
    if(slider){slider.max=dur;slider.step=.05;slider.oninput=()=>{el.currentTime=Number(slider.value);update()}}
    for(const e of ['timeupdate','loadedmetadata','ended','seeking'])el.addEventListener(e,update);
    for(const e of ['play','pause','ended'])el.addEventListener(e,state);
    state();return play;
  }
  return {mount,local,$,$$,get,set,go,url,flags,icon,key,toast,show,close,book,resume,messages,click,digits,mmss,share,transport,wave,page,persistent};
})();
