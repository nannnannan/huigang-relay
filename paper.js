'use strict';
(()=>{
 const {$,$$,get,set}=R;
 set('paper');
 const overlay=$('#ticket'),place=$('#place'),turn=$('#rotate');
 const nums=$$('.squares span').map(el=>el.textContent);
 const stations=$$('.landmarks span').map(el=>el.textContent);
 const holes=$$('#holes circle').map(p=>[Math.floor(+p.getAttribute('cy')/60),Math.floor(+p.getAttribute('cx')/60)]);
 const copy=overlay.querySelector('svg').outerHTML.replaceAll('holes','print-holes').replaceAll('rings','print-rings');
 $('#printTicket').innerHTML=copy;
 let placed=get('placed')==='1',angle=Number(get('turn'))%4||0;
 function apply(){
   turn.disabled=!placed;
   overlay.classList.toggle('placed',placed);overlay.style.setProperty('--angle',angle*90+'deg');
   place.textContent=placed?'揭开船票':'盖上船票';
   const direction=angle%4;
   const pos=holes.map(h=>{let [y,x]=h;for(let i=0;i<direction;i++) [y,x]=[x,3-y];return [y,x]});
   const numsNow=pos.sort((a,b)=>a[0]-b[0]).map(([y,x])=>stations[y]+nums[y*4+x]);
   const arrow=['向上','朝右，正对江面','向下','朝左'][direction];
   const text=placed?`红三角${arrow}。${numsNow.join('、')}。`:'先盖上船票，再转动它。右边是江面。';
   $('#ticketStatus').textContent=text;
   overlay.setAttribute('aria-label',text);
   overlay.setAttribute('aria-hidden',String(!placed));
   if(direction===1&&placed)set('readTicket');
 }
 function rotate(){
   if(!placed)return;
   angle++; R.click(); set('turn',String(angle%4));apply();
 }
 place.onclick=()=>{placed=!placed;set('placed',placed?'1':'0');apply();R.click()};
 turn.onclick=rotate;
 overlay.onclick=rotate;
 apply();
})();
