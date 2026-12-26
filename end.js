'use strict';
(()=>{
const {get,set,$,show,transport,icon}=R;
const stories={
 archive:['copies','02:25','一直占线',[
   '你把母带放了回去。渡口的灯一盏接一盏亮起来，电话亭也跟着多了起来。',
   '凌晨三点，林岑试着拨了一次自己的分机。接电话的是她二十多岁时的声音，问她在哪一岸。',
   '她挂断。又拨。每一次，年轻的她都比她先说出第一句话。',
   '天亮时，林岑把麦克风推给了对面那把空椅子。'
 ],'lamp'],
 clear:['coin','05:47','退币',[
   '电台把原声还给了林岑。十七号的最后一行字停在“周师傅，那你几点”。',
   '五点四十七分，老周照旧绕到渡口。水泥地上有一枚五角硬币，正躺在当年退币槽的下方。',
   '他把它捡起来，在掌心焐了一会儿。',
   '“我六点下班啊。”他对那块空地说。'
 ],'coin'],
 letter:['dawn','06:05','回个字',[
   '最后一段录音从十七号的记忆里褪去。几秒后，机房那台停了七年的打印机，慢慢往外送出一张船票。',
   '背面有字。林岑翻过来看了一遍，笑着把话筒拉近。'
 ],'ticket']
};
const request=new URLSearchParams(location.search).get('choice')||get('lastEnd');
if(!Object.hasOwn(stories,request)||!get(request)){
  $('#reopen').href=R.resume();return;
}
const [img,time,title,lines,token]=stories[request];
$('.last-scene').style.setProperty('--bgphoto',`url("${R.mount}/media/${img}.webp")`);
$('#stamp').textContent='夜班记录　/　'+time;
$('#result').textContent=title;document.title=title+' · 流窜人工智能';
$('#prose').innerHTML=lines.map(x=>'<p>'+x+'</p>').join('');
$('#reopen').href=R.local('/line/#choice');$('#reopen').innerHTML='再接一次 '+icon('again');
$('#shareLast').hidden=false;
$('#shareLast').onclick=()=>{
  show('传给下一位听众',`<p>邀请一位朋友从头追查。这个开场链接会替你留下${{lamp:'一盏红灯',coin:'一枚五角硬币',ticket:'一张手写的船票'}[token]}，不透露你的答案和笔记。</p><p class="rule-note">${messages[token]}</p><button class="action" id="passOn">${icon('copy')} 复制接力网址</button><p class="dim" id="shareResult" role="status">只复制到剪贴板，不会替你发送消息。</p>`);
  $('#passOn').onclick=()=>R.share('/?from='+token);
};
const messages=R.messages;
$('#collected').textContent=`听过 ${Object.keys(stories).filter(k=>get(k)).length} / 3 种结局　·　流窜人工智能　/　Nannlabs`;
if(request==='letter'){
  $('#closingCast').hidden=false;
  const play=$('#morningPlay'),drop=()=>{$('#arrive').hidden=true;$('#echo').textContent='小十七　／　收到。早安，换我值班了。'};
  transport($('#morning'),play,$('#morningTime'),$('#morningSeek'),19.31);
  $('#words').onclick=()=>show('清晨广播',`<p>早上好。这里是洄港夜航，我是林岑。</p><p>昨天夜里，有位听众，把我的声音还给了我。它自己呢，给我留了一张小纸条。</p><p>上面写着，江上雾大。到家，回个字。</p>`);
  if(get('home'))drop();else $('#arrive').hidden=false;
  $('#replyOne').onclick=()=>{set('home');drop()};
}
})();
