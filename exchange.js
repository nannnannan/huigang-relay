'use strict';
(()=>{
const {$,$$,get,set,icon,transport,wave}=R;
let frequency=get('freq')?964:887;
const slider=$('#dialSlider'),readout=$('#tuning'),field=$('#number'),knob=$('#crown'),lockNote=$('#lockNote'),phoneNote=$('#phoneNote');
const permit=$('#witnessAudio'),witness=$('#witness');
let subdivisions='';
for(let n=875;n<=1080;n+=2.5) {
  const left=(n-875)/205*100;
  subdivisions+=`<b style="left:${left}%" class="${n%20===0?'tall':n%10===0?'med':''}"></b>`;
  if(n%20===0)subdivisions+=`<span style="left:${left}%">${n/10}</span>`;
}
$('#ruler').innerHTML=subdivisions;
function led(name,ok){
  $(name).classList.toggle('ok',ok);$(name+' .lamp').classList.toggle('on',ok);
}
function freq(n,keep=false){
  frequency=Math.max(875,Math.min(1080,Math.round(n)));
  slider.value=frequency;slider.setAttribute('aria-valuetext',(frequency/10).toFixed(1)+'兆赫');
  if(!keep)readout.value=(frequency/10).toFixed(1);
  $('#dialRange').style.setProperty('--v',((frequency-875)/205)*100+'%');
  knob.style.setProperty('--rotation',(-145+(frequency-875)/205*290)+'deg');
  const ok=get('freq')&&frequency===964;
  led('#tune',!!ok);
  lockNote.className='tuning-note';
  lockNote.textContent=ok?'原带已找到。下方可收听或阅读。':Math.abs(frequency-964)<4?'收到微弱的人声，试着锁定。':'可拖动频标，也可点数字输入频率。';
  $('#lock').textContent=ok?'已锁定':'锁定信号';
}
function parseFreq(){
  const s=readout.value.normalize('NFKC').trim().replace(/[。·,]/g,'.');
  if(!/^\d{2,4}(?:\.\d)?$/.test(s))return 0;
  const n=s.includes('.')||Number(s)<109?Math.round(Number(s)*10):Number(s);
  return n<875||n>1080?0:n;
}
readout.addEventListener('focus',()=>readout.select());
readout.addEventListener('input',()=>{
  const n=parseFreq();led('#tune',false);$('#lock').textContent='锁定信号';
  if(n)freq(n,true);
});
slider.oninput=()=>freq(+slider.value);
$('#inc').onclick=()=>{R.click();freq(frequency+1)};
$('#dec').onclick=()=>{R.click();freq(frequency-1)};
let hold,drag=false;
knob.addEventListener('pointerdown',e=>{
  hold=[e.clientX,e.clientY,frequency];drag=false;
  knob.setPointerCapture(e.pointerId);
});
knob.addEventListener('pointermove',e=>{
  if(!hold)return;
  const d=e.clientX-hold[0]+hold[1]-e.clientY;
  if(Math.abs(d)>2)drag=true;
  if(drag)freq(hold[2]+Math.round(d*.7));
});
for(const event of ['pointerup','pointercancel','lostpointercapture'])knob.addEventListener(event,()=>{hold=null});
knob.onclick=e=>{if(!drag||!e.detail){readout.focus();readout.select()}drag=false};
knob.onkeydown=e=>{
  const d=({ArrowUp:1,ArrowDown:-1,ArrowLeft:-1,ArrowRight:1})[e.key];
  if(d){e.preventDefault();freq(frequency+d)}
};
function status(){
  const ok=get('freq')&&get('dial');
  const allowed=ok&&get('id');
  $('#connect').hidden=!allowed;
  $('#lostStep').hidden=!(ok&&!get('id'));
  const node=$('#status');
  if(allowed)node.textContent='两路接通了。先听听原带最后那句话，再接电话。';
  else if(ok)node.textContent='信号接通了。还差一件事，回值班簿弄清它的工号。';
  else if(get('freq'))node.innerHTML=`信号已锁定。去 <a href="${R.mount}/paper/#grid">晚报夹页</a> 找分机号码。`;
  else if(get('dial'))node.innerHTML=`分机已接入。去 <a href="${R.mount}/tape/">双轨录音</a> 找频率。`;
  else node.textContent='收音机和电话可以先接通任意一路。';
  witness.hidden=!get('freq');
}
let last='';
const quotes=[[0,'我是林岑。今天试录，第十七条。'],[3.8,'如果你在江边找不到回家的船，请拨零，我帮你问。'],[10.52,'等一下，小陈，带子还转着吗？'],[14.22,'签字那张纸上写的是，借给渡口报站用。'],[19.16,'哪天船停开了，记得把我的声音还给我啊。']];
$$('.track').forEach(t=>wave(t,recording.witness));
const play=transport(permit,$('#listenPermit'),$('#permitTime'),$('#seekPermit'),24,t=>{
  let s=quotes[0][1];for(const [at,q] of quotes)if(t>=at)s=q;
  if(last!==s){$('#speaking').textContent='“'+s+'”';last=s}
});
$('#freqForm').onsubmit=e=>{
  e.preventDefault();R.click();
  const n=parseFreq();
  if(n)freq(n);
  if(n===964){
    set('freq');freq(964);status();
    witness.scrollIntoView({block:'center'});
    if(!$('#permitText').open)$('#permitText').open=true;
    $('#listenPermit').focus({preventScroll:true});
  }else{
    lockNote.className='tuning-note failed';
    lockNote.textContent=!n?'调频范围 87.5 到 108.0，保留一位小数。':n===887?'这是夜航直播。要找的是磁带里藏着的另一个频率。':Math.abs(n-964)<=4?'差一点，向'+(n>964?'低':'高')+'处微调。':'这儿没有原带。回录音室看看右边的声道。';
  }
};
function number(s){
  field.value=R.digits(s).slice(0,4);
  const ok=get('dial')&&field.value==='5374';
  led('#phone',!!ok);
  $('#dial span').textContent=ok?'接通':'拨号';
  phoneNote.className='tuning-note';
  phoneNote.textContent=ok?'十七号话机在等你。':'仅连接游戏中的虚构分机。';
}
field.addEventListener('input',e=>{if(!e.isComposing)number(field.value)});
$$('[data-n]').forEach(b=>b.onclick=()=>{
  R.click();number((field.value.length>=4?'':field.value)+b.dataset.n);
});
$('#erase').onclick=()=>{R.click();number(field.value.slice(0,-1))};
$('#phoneForm').onsubmit=e=>{
  e.preventDefault();R.click();
  const val=R.digits(field.value);
  if(val==='5374'){
    set('dial');number(val);status();
    if(get('freq'))$('.next-switch').scrollIntoView({block:'nearest'});
  }else{
    phoneNote.className='tuning-note failed';
    phoneNote.textContent=val.length!==4?'这部总机使用四位分机号。':val==='7543'?'这四位都在。请按亮灯先后重排。':val==='2413'?'这是接线员的工号。分机号夹在报纸里。':'空号。红三角朝江，再按亮灯次序读。';
    field.select();
  }
};
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.target.closest('input,button,textarea,a,dialog,summary')||$('#drawer').open)return;
  if(/^\d$/.test(e.key)){e.preventDefault();$('[data-n="'+e.key+'"]').click()}
  if(e.key==='Backspace'){e.preventDefault();$('#erase').click()}
  if(e.key==='Enter'&&field.value){e.preventDefault();$('#dial').click()}
});
function restore(){
  freq(get('freq')?964:frequency);
  number(get('dial')?'5374':field.value);status();
}
$('#connect').addEventListener('click',()=>set('talk'));
window.addEventListener('pageshow',restore);
window.addEventListener('storage',e=>{if(e.key&&[R.key+'freq',R.key+'dial',R.key+'id'].includes(e.key))restore()});
restore();
})();
