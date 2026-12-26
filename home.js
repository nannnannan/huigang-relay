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
const intercepts={912:'轮渡停航通知。末班船只往东岸。',964:'……试录。第十七条。仅总机可收听原带。',1037:'雾里，记得留一盏灯。'};
function tune(n){
  band.value=n;
  $('#freq').textContent=(n/10).toFixed(1);
  band.setAttribute('aria-valuetext',(n/10).toFixed(1)+' 兆赫');
  $('.scale').style.setProperty('--pct',(n-875)/205*100+'%');
  note.hidden=n===887;
  if(n!==887){
    cast.pause();
    const near=Object.keys(intercepts).find(m=>Math.abs(n-m)<5);
    $('#stationLabel').textContent=intercepts[n]||(near?(n<+near?'有信号，再往右一点。':'有信号，再往左一点。'):'空频。只有沙沙声。');
    if(n===964)set('heard964');
  }
}
tune(887);
band.oninput=()=>tune(Number(band.value));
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
