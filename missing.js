'use strict';
(()=>{
  const {$,set,get,icon}=R;
  // Only the clue path is part of the story. Other missing pages just offer the entrance.
  if(!/^\/booth\/17\/?$/.test(location.pathname.slice(R.mount.length))&&location.pathname!==R.local('/404.html')){
    document.title='页面未找到 · 洄港夜航';
    $('#missingTitle').textContent='查无此页';
    return;
  }
  $('#safe').hidden=true;$('#old').hidden=false;
  $('#dead').textContent='洄港旧渡口 / 17 号　已于 2019 年 11 月 7 日撤机。';
  function report(){
    $('#ring').innerHTML=icon('circle')+(get('mail')?'已取信':'已发出回拨信号');
    $('#sent').textContent=get('mail')?'这封信已在站内打开过。可以再读。':'切回刚才的通话页，看看有没有回电。只开了一个窗口，也可以在下面直接取信。';
    $('#same').className='plain';
  }
  $('#ring').onclick=()=>{
    set('miss');set('poke',Date.now());report();
  };
  $('#same').onclick=()=>set('miss');
  if(get('miss'))report();
  window.addEventListener('storage',e=>{if(e.key===R.key+'mail'&&get('mail'))report()});
})();
