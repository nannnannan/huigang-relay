'use strict';
(()=>{
const {$,$$,set}=R;
const film=$('#film'),start=$('#beginClip'),details=$('#textFrames');
// If the host lacks byte range delivery, allow seeking into a locally buffered copy.
let replacing=false;
film.addEventListener('loadedmetadata',async()=>{
 if(replacing||film.src.startsWith('blob:')||(film.seekable.length&&film.seekable.end(0)>0))return;
 if(film.readyState<1)return;
 const src=film.src;replacing=true;
 try{
  const res=await fetch(src);if(!res.ok)return;
  const file=await res.blob();
  if(film.seekable.length&&film.seekable.end(0)>0)return;
  const t=film.currentTime,on=!film.paused;
  film.src=URL.createObjectURL(file);film.currentTime=t;if(on)play();
 }catch{/* The printed log still carries all four reports. */}
});
set('watch');
function unplayable(){start.hidden=true;details.open=true;R.toast('录像暂时无法播放，请看下方逐帧记录。')}
function play(){
  start.hidden=true;
  film.play().catch(e=>{if(e.name!=='AbortError')unplayable()});
}
start.onclick=play;
film.onplay=()=>start.hidden=true;
film.onended=()=>{start.hidden=false;start.setAttribute('aria-label','重新播放')};
film.onerror=unplayable;
if(film.error)unplayable();
$('#restart').onclick=()=>{film.currentTime=0;play()};
$$('#jump button').forEach(b=>b.onclick=()=>{film.pause();start.hidden=true;film.currentTime=+b.dataset.at});
film.ontimeupdate=()=>{
  const t=film.currentTime;
  $$('#jump button').forEach(b=>{
    const lit=t>=+b.dataset.at-.9 && t<+b.dataset.at+1.02;
    b.classList.toggle('active',lit);b.setAttribute('aria-pressed',String(lit));
  });
};
})();
