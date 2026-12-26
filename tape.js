'use strict';
(()=>{
const {$,$$,icon,set}=R;
set('tape');
let channel=0, reverse=0, view='wave', raw, streams, lastSrc='', fallback=false;
const audio=$('#reelAudio'),play=$('#tapPlay'),scrub=$('#tapSlider'),screen=$('#signal'),ctx=screen.getContext('2d');
const full=8,rate=16000,fft=512;
const cosine=new Float64Array(fft/2),sine=new Float64Array(fft/2),win=new Float64Array(fft);
for(let k=0;k<fft;k++){if(k<fft/2){cosine[k]=Math.cos(2*Math.PI*k/fft);sine[k]=-Math.sin(2*Math.PI*k/fft)}win[k]=.5-.5*Math.cos(2*Math.PI*k/fft)}
const flip=new Uint16Array(fft);
for(let i=0;i<fft;i++){let v=i;for(let j=0;j<9;j++){flip[i]=(flip[i]<<1)|(v&1);v>>=1}}
// Unwindowed samples come directly from a two-channel PCM WAV, even when muted.
function stft(y){
  const W=401,H=193,amp=new Uint8Array(W*H),re=new Float64Array(fft),im=new Float64Array(fft);
  for(let x=0;x<W;x++){
    const start=(x*320)-(fft>>1);
    im.fill(0);
    for(let j=0;j<fft;j++)re[flip[j]]=(y[start+j]||0)/32768*win[j];
    for(let len=2;len<=fft;len*=2){
      const half=len>>1,step=fft/len;
      for(let p=0;p<fft;p+=len){
        for(let j=0;j<half;j++){
          const a=p+j,b=a+half,c=cosine[j*step],s=sine[j*step];
          const lr=re[b]*c-im[b]*s,li=re[b]*s+im[b]*c;
          re[b]=re[a]-lr;im[b]=im[a]-li;re[a]+=lr;im[a]+=li;
        }
      }
    }
    for(let i=0;i<H;i++){
      const db=20*Math.log10(Math.hypot(re[i],im[i])/256+.000001);
      amp[(H-1-i)*W+x]=Math.min(255,Math.max(0,(db+68)*255/27));
    }
  }
  return [W,H,amp];
}
function heat(w,h,a){
  const tmp=document.createElement('canvas');tmp.width=w;tmp.height=h;
  const tc=tmp.getContext('2d'),im=tc.createImageData(w,h);
  for(let j=0;j<a.length;j++){
    const v=a[j]/255, k=j*4;
    im.data[k]=6+204*v*v;im.data[k+1]=20+230*Math.pow(v,.7);im.data[k+2]=15+127*Math.pow(v,.86);im.data[k+3]=255;
  }
  tc.putImageData(im,0,0);ctx.imageSmoothingEnabled=true;ctx.drawImage(tmp,0,0,screen.width,screen.height);
}
function grid(){
  const W=screen.width,H=screen.height;ctx.lineWidth=1;ctx.strokeStyle='#96eebe35';ctx.beginPath();
  for(let j=0;j<=W;j+=W/16){ctx.moveTo(j,0);ctx.lineTo(j,H)}
  for(let j=0;j<=H;j+=H/6){ctx.moveTo(0,j);ctx.lineTo(W,j)}
  ctx.stroke();
}
function chart(input){
  const W=screen.width,H=screen.height;
  ctx.fillStyle='#071710';ctx.fillRect(0,0,W,H);
  if(view==='freq')heat(...stft(input));
  else{
    ctx.strokeStyle='#91ecb2';ctx.lineWidth=1.75;ctx.beginPath();
    const n=Math.floor(input.length/W);
    for(let x=0;x<W;x++){
      let hi=0,lo=0;
      for(let j=0;j<n;j++){const a=input[n*x+j]/32768;hi=Math.max(a,hi);lo=Math.min(a,lo)}
      const gain=channel?3.2:.63;
      ctx.moveTo(x,H*(.5+gain*hi)+1);ctx.lineTo(x,H*(.5+gain*lo)-1);
    }
    ctx.stroke();
  }
  grid();
}
function parseWav(bytes){
  const data=new DataView(bytes);
  if(data.getUint32(0)!==0x52494646||data.getUint16(20,true)!==1||data.getUint16(22,true)!==2||data.getUint16(34,true)!==16||data.getUint32(24,true)!==rate)throw Error('invalid PCM');
  let off=12;
  while(off+8<bytes.byteLength&&data.getUint32(off)!==0x64617461){
    const len=data.getUint32(off+4,true);off+=8+len+(len%2);
  }
  const len=data.getUint32(off+4,true)/4;
  if(len!==rate*full||off+8+len*4>bytes.byteLength)throw Error('truncated PCM');
  const L=new Int16Array(len),R=new Int16Array(len);
  for(let i=0;i<len;i++){L[i]=data.getInt16(off+8+4*i,true);R[i]=data.getInt16(off+10+4*i,true)}
  return [L,R];
}
function writeMono(samples){
  const buffer=new ArrayBuffer(44+samples.length*2),v=new DataView(buffer);
  v.setUint32(0,0x52494646);v.setUint32(4,buffer.byteLength-8,true);
  v.setUint32(8,0x57415645);v.setUint32(12,0x666d7420);v.setUint32(16,16,true);
  v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);
  v.setUint16(32,2,true);v.setUint16(34,16,true);v.setUint32(36,0x64617461);v.setUint32(40,samples.length*2,true);
  for(let i=0;i<samples.length;i++)v.setInt16(44+2*i,samples[i],true);
  return URL.createObjectURL(new Blob([buffer],{type:'audio/wav'}));
}
function sync(reset=true){
  for(const [key,k] of [['channel',channel],['view',view],['dir',reverse]]){
    $$('[data-'+key+']').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[key]===String(k))));
  }
  $('#scopeText').textContent=view==='wave'?'波形':'频谱';
  $('#trackText').textContent=(channel?'右':'左')+'声道 · '+(reverse?'倒放':'正放');
  const hit=channel&&reverse&&view==='freq';
  const msg=hit?'右边有一组调频数字。记下来，带去旧港总机。':
    !channel&&view==='wave'?'波形表示声音的强弱。换成频谱，可以把声音的高低画出来。':
    !channel?'左边的人声起伏不定，像是在给人指路。':
    view==='wave'?'右边出现了一串尖音。换一种显示方式看它们。':'字似乎是从右往左写的。';
  const desc=hit?'频谱上从左到右写着 FM 96.4。':
    channel?(view==='wave'?'由一段段高低不一的尖音组成，间隔规整。':'右声道的频谱中有一排横向翻转的字符。'):(reverse?'人的声音从尾到头播放，说话声倒了过来。':'林岑说，如果你在江边找不到回家的船，请拨零，我帮你问。');
  $('#description').textContent=desc;screen.setAttribute('aria-label',desc);
  $('#reading').textContent=msg;$('#reading').classList.toggle('found',!!hit);
  if(hit)set('readTape');
  $('#machine').classList.toggle('backwards',!!reverse);
  if(!streams)return;
  const y=streams[channel].slice();if(reverse)y.reverse();
  chart(y);
  if(!reset)return;
  const was=!audio.paused;
  audio.pause();
  if(lastSrc)URL.revokeObjectURL(lastSrc);
  lastSrc=writeMono(y);
  audio.src=lastSrc;audio.volume=channel?.46:.77;audio.load();
  if(was)playNow();
}
function playNow(){
  audio.play().catch(e=>{if(e.name!=='AbortError')R.toast('无法播放时，依然可以切换频谱和打开文字记录。')});
}
play.onclick=()=>audio.paused?playNow():audio.pause();
function updateTime(){
  const t=audio.currentTime||0;
  scrub.value=t;$('#tapeClock').textContent=R.mmss(t)+' / 00:08';
  $('#currentHead').style.left=(t*100/8)+'%';
  const playing=!audio.paused;$('#machine').classList.toggle('running',playing);
  play.innerHTML=icon(playing?'pause':'play');play.setAttribute('aria-label',playing?'暂停':'播放');
}
for(const op of ['timeupdate','play','pause','loadedmetadata','ended'])audio.addEventListener(op,updateTime);
scrub.oninput=()=>{audio.currentTime=+scrub.value;updateTime()};
$$('.bank button').forEach(b=>b.onclick=()=>{
  if(b.getAttribute('aria-pressed')==='true')return;
  R.click();
  if(b.dataset.view)view=b.dataset.view;
  else if(b.hasAttribute('data-channel'))channel=+b.dataset.channel;
  else reverse=+b.dataset.dir;
  sync(!b.dataset.view);
});
sync(false);
async function load(){
  try{
    const response=await fetch(R.local('/media/17-B.wav'));
    if(!response.ok)throw Error('WAV unavailable');
    raw=await response.arrayBuffer();streams=parseWav(raw);sync();play.disabled=false;$('#signalWait').hidden=true;
  }catch{
    fallback=true;streams=null;play.disabled=scrub.disabled=true;
    $$('.bank button').forEach(b=>b.disabled=true);
    channel=1;reverse=1;view='freq';sync(false);
    $('#info').textContent='存档副本';
    $('#reading').textContent='原带暂时无法打开，已改用右声道的频谱存档。也可以展开读图辅助。';
    const s=document.createElement('script');s.src=R.local('/media/strip.js');
    s.onload=()=>{
      const [w,h,b64]=window.preservedStrip;
      heat(w,h,Uint8Array.from(atob(b64),c=>c.charCodeAt(0)));grid();$('#signalWait').hidden=true;
    };
    s.onerror=()=>$('#signalWait').textContent='请用读图辅助';
    document.head.append(s);
  }
}
load();
})();
