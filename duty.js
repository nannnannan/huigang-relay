'use strict';
(()=>{
const {get,set,$,icon,digits,show}=R;
const entry=$('#emp'),panel=$('#inquiry'),found=$('#log'),notice=$('#queryStatus');
const sound=new Audio();
sound.preload='none';
sound.src=R.local('/media/night-shift.mp3');
const original=$('#readAgain').innerHTML;
sound.onpause=()=>$('#readAgain').innerHTML=original;
sound.ontimeupdate=()=>{if(sound.currentTime>=29.58)sound.pause()};
$('#readAgain').onclick=()=>{
  if(!sound.paused){sound.pause();return}
  sound.currentTime=23.36;
  sound.play().then(()=>{$('#readAgain').innerHTML=icon('pause')+' 暂停'}).catch(()=>R.toast('录音未加载，请看敲击记录。'));
};
$('#seeAgain').onclick=()=>show('听筒里的声音',`<p>它敲了四组数，让我拿这个工号，去翻值班簿。</p><hr><p style="letter-spacing:.18em;color:#ffae83" aria-label="两下，四下，一下，三下">●●　 ●●●●　 ●　 ●●●</p><p class="dim">一声记一个点。空白处换到下一组。</p>`);
function openLog(focus){
  sound.pause();panel.hidden=true;found.hidden=false;
  $('#tapeCheck').textContent=get('freq')?'已核实':'';
  $('#paperCheck').textContent=get('dial')?'已核实':'';
  if(focus){$('#found').focus({preventScroll:true});$('.folio').scrollIntoView({block:'start'})}
}
let errors=0;
entry.addEventListener('input',e=>{
  if(!e.isComposing)entry.value=digits(entry.value).slice(0,4);
  entry.removeAttribute('aria-invalid');
  notice.className='';notice.textContent='每一组敲击对应一位数字。';
});
$('#lookup').onsubmit=e=>{
  e.preventDefault();
  if(digits(entry.value)==='2413'){
    set('air');set('id');history.replaceState(null,'',R.url('/duty/#log'));openLog(true);
  }else{
    notice.className='wrong';entry.setAttribute('aria-invalid','true');entry.focus();entry.select();
    notice.textContent=entry.value.length!==4?'先把四位工号填完整。':++errors>=2?'第一组两声，第二组四声。按停顿分开再数数。':'本月没有这个工号。停顿长的地方要换下一位。';
  }
};
if(get('id'))openLog(false);
window.addEventListener('pageshow',()=>{if(get('id'))openLog(false)});
window.addEventListener('pagehide',()=>sound.pause());
})();
