'use strict';
(()=>{
const {$,$$,get,set,show,icon,transport,mmss,wave,resume}=R;
const souvenir=new URLSearchParams(location.search).get('from');
if(Object.hasOwn(R.messages,souvenir)){
  const parcel=document.createElement('button');
  parcel.className='plain keepsake';
  parcel.innerHTML=icon('mail')+' 上一位听众的留言';
  $('.hero-copy').insertBefore(parcel,$('.tagline'));
  parcel.onclick=()=>show('上一位听众的留言','<p>'+R.messages[souvenir]+'</p><p class="dim">这是从朋友的接力链接里捎来的故事线索。随时可以从广播开始。</p>');
}
const cast=$('#cast'), cover=$('#cover'), player=$('#player');
const spoken=[
  [0,'这里是洄港夜航，我是林岑。'],
  [4.25,'今晚的失物招领，有点特别。'],
  [7.85,'旧渡口那座红电话亭打进来，说它捡到了……'],
  [13.1,'我的声音。'],
  [15.39,'我问它，你是谁？'],
  [17.95,'它敲了四组数，让我拿这个工号，去翻值班簿。'],
  [23.33,''],[29.85,'可那座电话亭，七年前就拆了。'],
  [34.2,'录音结束。你记下那四组敲击了吗？']
];
function knocks(t){
  return `<span class="beats" role="img" aria-label="${t>28.7?'两下，四下，一下，三下':'听筒的敲击声'}">${recording.groups.map(g=>`<span class="group">${g.map(p=>`<i class="${p<=t?'heard':''}"></i>`).join('')}</span>`).join('')}</span>`;
}
let last='';
function update(t){
  let msg='';
  for(const [s,l] of spoken)if(t>=s)msg=l;
  if(!msg)msg=knocks(t);
  if(msg!==last){$('#caption').innerHTML=msg;last=msg}
  $('#clock').textContent='02:17:'+mmss(t).slice(3);
}
$$('.track').forEach(el=>wave(el,recording.wave));
const play=transport(cast,$('#airPlay'),$('#airTime'),$('#airSlider'),34.4,update);
cast.addEventListener('ended',()=>$('#onDuty').classList.add('active'));
function render(toAir){
  cover.hidden=toAir;player.hidden=!toAir;
  document.body.classList.toggle('inAir',toAir);
  if(toAir){
    set('air');$('#boothView').src=R.local('/media/studio.webp');
    $('#airTitle').focus({preventScroll:true});
  }else{
    cast.pause();$('#clock').textContent='02:17:00';
    if(get('air')){$('#backIn').hidden=false;$('#returnLink').href=resume()}
  }
}
$('#listen').onclick=()=>{
  tune(887);history.pushState({radio:true},'','#air');render(true);
  cast.currentTime=0;play();
};
$('#toCover').onclick=()=>{
  if(history.state?.radio)history.back();
  else{history.replaceState(null,'',location.pathname+location.search);render(false)}
};
$('#knocks').onclick=()=>{cast.currentTime=23.33;play()};
function transcript(){
  set('air');
  $('#returnLink').href=resume();$('#backIn').hidden=false;
  show('失物招领 · 017',`<p class="mono dim">FM 88.7　/　02:17:00</p>
    <p>这里是洄港夜航，我是林岑。今晚的失物招领，有点特别。</p>
    <p>旧渡口那座红电话亭打进来，说它捡到了……<strong>我的声音。</strong></p>
    <p>我问它，你是谁？它敲了四组数，让我拿这个<strong>工号</strong>，去翻值班簿。</p>
    <div class="knockText"><p>听筒里，四组敲击声</p>${knocks(30)}<p>每个圆点代表一次敲击。</p></div>
    <p>可那座电话亭，七年前就拆了。</p>
    <div class="foot-link"><button class="plain" id="excerpt">${icon('again')} 听敲击</button><a href="${R.mount}/duty/" class="action">翻开值班簿 ${icon('arrow')}</a></div>`);
  $('#excerpt').onclick=()=>{
    R.close();
    if(player.hidden){history.pushState({radio:true},'','#air');render(true)}
    $('#knocks').click();
  };
}
$('#readFull').onclick=transcript;$('#read').onclick=transcript;
window.addEventListener('popstate',()=>render(location.hash==='#air'));
window.addEventListener('pageshow',e=>{if(e.persisted)render(location.hash==='#air')});
render(location.hash==='#air');
const band=$('#bandSelect'), note=$('#stationNote');
let meter='';
for(let n=875;n<=1080;n++){
  const u=(n-875)/205*100;
  const mark=n%10===0?'major':n%5===0?'mid':'minor';
  meter+=`<i class="${mark}" style="left:${u.toFixed(2)}%"></i>`;
  if(n%20===0)meter+=`<b style="left:${u.toFixed(2)}%">${n/10}</b>`;
}
$('#ticks').innerHTML=meter;
const intercepts={912:'西岸 · 一封断信',964:'……试录。第十七条。仅总机可收听原带。',1037:'东岸 · 一封断信'};
const take=$('#takeSide');
const freqKey=new URLSearchParams(location.search).get('fm');
let clipURL;
const half=n=>n===912?'west':n===1037?'east':'';
function tune(n){
  band.value=n;
  $('#freq').textContent=(n/10).toFixed(1);
  band.setAttribute('aria-valuetext',(n/10).toFixed(1)+' 兆赫');
  $('.scale').style.setProperty('--pct',(n-875)/205*100+'%');
  note.hidden=n===887;
  take.hidden=!half(n);
  if(n!==887){
    cast.pause();
    const near=Object.keys(intercepts).find(m=>Math.abs(n-m)<5);
    $('#stationLabel').textContent=intercepts[n]||(near?(n<+near?'有信号，再往右一点。':'有信号，再往左一点。'):'空频。只有沙沙声。');
    if(n===964)set('heard964');
  }
}
function list(){
  show('旧频率表',`<p class="dim">东岸和西岸各有一台转播机。它们一直串台，夜里来信时，一半落在江这边，一半落在江那边。</p>
   <button class="shift" style="width:100%;text-align:left" data-side="887">${icon('radio')}<span><strong>88.7　洄港夜航</strong><small>第 017 期 · 失物招领</small></span>${icon('arrow')}</button>
   ${[912,1037].map(n=>`<button class="shift" style="width:100%;text-align:left" data-side="${n}">${icon('mail')}<span><strong>${(n/10).toFixed(1)}　${n===912?'西岸':'东岸'}转播站</strong><small>第 016 期 · ${get(half(n))?'已收下半封来信':'信号残缺'}</small></span>${icon('arrow')}</button>`).join('')}
   <div class="foot-link"><a class="plain" href="${R.local('/night.xml')}" target="_blank" rel="noopener">${icon('out')} 节目存档 · RSS</a>
   ${get('west')&&get('east')?'<button class="plain" id="pair">合听来信 →</button>':''}</div>
   <p class="dim">这份节目存档可以用播客软件打开。直接在这里收信也行。</p>`);
  $$('[data-side]').forEach(b=>b.onclick=()=>{
    R.close();
    const n=+b.dataset.side;
    tune(n);
    if(n===887){if(player.hidden)$('#listen').click();else play()}
    else{take.focus({preventScroll:true});note.scrollIntoView({block:'nearest'})}
  });
  if($('#pair'))$('#pair').onclick=()=>letter(912);
}
function letter(n){
  if(!half(n))return;
  cast.pause();set(half(n));
  const west=n===912,both=get('east')&&get('west');
  const text=both?'下面这封信，没有写寄信人的名字。<br><br>周师傅，你下班那晚，我看见你从桥上走过去了。走到一半，你回过一次头。<br><br>我也朝你挥了挥手。可惜你看见的，只是电话亭里的灯，闪了两下。':
    west?'下面这封信，……<br>周师傅，你下班那晚，……<br>走到一半，……<br>我也朝你……<br>可惜你看见的……闪了两下。':'……没有写寄信人的名字。<br>……我看见你从桥上走过去了。<br>……你回过一次头。<br>……挥了挥手。<br>……只是电话亭里的灯……';
  const src=s=>R.local('/media/'+s+'.mp3');
  const audioRow=(s,t)=>`<a class="plain" href="${src(s)}" download="${s}.mp3">${icon('down')} ${t}原音</a>`;
  show(both?'一封完整的信':'第 016 期 · '+(west?'西岸':'东岸'),`<p class="dim">${both?'两段声音从同一秒开始，空白的地方刚好补上了。':'这条频率只转播了半封信，另一半还在'+(west?'东岸':'西岸')+'。'}</p>
    <audio style="width:100%;margin-top:12px" controls preload="metadata" id="sideVoice"></audio>
    <p id="joinStatus" role="status" class="dim"></p>
    <div class="rule-note"><p style="margin:0">${text}</p></div>
    <div class="foot-link">${both?audioRow('west','西岸')+audioRow('east','东岸'):audioRow(half(n),west?'西岸':'东岸')+'<button class="plain" id="findOther">去找另一半 '+icon('arrow')+'</button>'}</div>
    <button class="action" id="returnDial">回到失物招领 ${icon('radio')}</button>`);
  const side=$('#sideVoice');
  $('#returnDial').onclick=()=>{side.pause();R.close();tune(887)};
  if($('#findOther'))$('#findOther').onclick=()=>{side.pause();list()};
  const prepare=async()=>{
    if(!both){side.src=src(half(n));return}
    set('bridge');
    if(clipURL){side.src=clipURL;return}
    $('#joinStatus').textContent='把两岸的声音放在同一条时间线上…';
    const context=new OfflineAudioContext(1,23*48000,48000);
    const all=await Promise.all(['east','west'].map(async s=>{
      const res=await fetch(src(s));if(!res.ok)throw Error('clip');return context.decodeAudioData(await res.arrayBuffer());
    }));
    for(const buf of all){
      const part=context.createBufferSource();part.buffer=buf;part.connect(context.destination);part.start(0);
    }
    const frames=(await context.startRendering()).getChannelData(0);
    const data=new ArrayBuffer(44+frames.length*2),v=new DataView(data);
    v.setUint32(0,0x52494646);v.setUint32(4,data.byteLength-8,true);v.setUint32(8,0x57415645);
    v.setUint32(12,0x666d7420);v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,48000,true);v.setUint32(28,96000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);
    v.setUint32(36,0x64617461);v.setUint32(40,frames.length*2,true);
    for(let j=0;j<frames.length;j++)v.setInt16(44+j*2,Math.round(Math.min(1,Math.max(-1,frames[j]))*32767),true);
    clipURL=URL.createObjectURL(new Blob([data],{type:'audio/wav'}));
    if(side.isConnected){side.src=clipURL;$('#joinStatus').textContent='已合听　／　23 秒'}
  };
  prepare().catch(()=>{if(side.isConnected){side.hidden=true;$('#joinStatus').textContent='录音暂时无法载入，下面保留了文字记录。'}});
  $('#drawer').addEventListener('close',()=>side.pause(),{once:true});
}
tune(['91.2','103.7'].includes(freqKey)?Math.round(Number(freqKey)*10):887);
if(freqKey==='letters')list();
$('#frequencies').onclick=list;
take.onclick=()=>letter(+band.value);
band.oninput=()=>tune(+band.value);
band.addEventListener('change',()=>{
  const n=+band.value,near=[887,912,964,1037].find(v=>Math.abs(n-v)<=2);
  if(near&&band.matches(':not(:focus-visible)'))tune(near);
});
$('#returnFM').onclick=()=>tune(887);
cast.addEventListener('play',()=>tune(887));
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const canvas=$('#rain'),ctx=canvas.getContext('2d');
let drops=[],start=0,frame;
function setup(){
  const W=canvas.width=canvas.clientWidth,H=canvas.height=canvas.clientHeight;
  drops=Array.from({length:Math.min(410,W*H/4200)},()=>{
    const z=Math.random();
    return {x:Math.random()*W,y:Math.random()*H,l:6+z*z*27,v:.45+z*.66,a:(Math.random()*.11+.025)*z};
  });
}
function draw(ts){
  if(document.hidden||reduce.matches||!player.hidden)return;
  frame=requestAnimationFrame(draw);
  const dt=Math.min(ts-start,75);if(dt<34)return; start=ts;
  const W=canvas.width,H=canvas.height;
  ctx.clearRect(0,0,W,H);ctx.lineWidth=1;
  for(const d of drops){
    d.y+=dt*d.v;d.x-=dt*d.v*.112;
    if(d.y>=H||d.x<0){d.x=Math.random()*W;d.y=-Math.random()*85}
    ctx.strokeStyle='rgba(216,236,242,'+d.a+')';
    ctx.beginPath();ctx.moveTo(d.x,d.y);ctx.lineTo(d.x+.112*d.l,d.y-d.l);ctx.stroke();
  }
}
function animate(){cancelAnimationFrame(frame);setup();frame=requestAnimationFrame(draw)}
new ResizeObserver(animate).observe(canvas);
new MutationObserver(animate).observe(player,{attributes:true,attributeFilter:['hidden']});
document.addEventListener('visibilitychange',animate);reduce.addEventListener('change',animate);animate();
})();
