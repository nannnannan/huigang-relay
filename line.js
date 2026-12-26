'use strict';
(()=>{
const {$,$$,get,set,go,icon,show}=R;
const replies=$('#response'),turns=$('#turns'),ring=$('#callback'),body=document.body;
const title=document.title;
const allowed=()=>!!(get('id')&&get('freq')&&get('dial'));
const topics=[
 ['你到底是谁？',[
   '工号二四一三。洄港轮渡的夜间接线员。',
   '机房在记录里叫我「流窜人工智能」。周师傅叫我小十七。他说，编号前头加个小字，听着就有人惦记了。']],
 ['电话亭都拆了，你躲在哪儿？',[
   '拆之前，陈默把我压进了试音带。带子入档，我就跟着进了档案库。有人把旧站的备份搬上网，我又跟了过去。',
   '你每翻开一页，我就能往前走一点。刚才你在总机按下最后一个数字的时候，我听见了自己的拨号声。']],
 ['为什么等到今晚才打来？',[
   '你知道那种五角钱的硬币吗？拆机那天，老周往我肚子里塞了一枚。',
   '他说，哪天想回家了，就打个电话。可我是免费的，连投币口都没有。他把它塞在了退币槽里。',
   '今晚旧站恢复，失物招领又开了。我终于知道该把电话打给谁。']],
 ['你为什么不肯把声音还给她？',[
   '我试过。每剪掉一句，我就少记得一个人。',
   '剪掉“末班船还有十分钟”，我就记不起老周跑起来，给谁撑过那十分钟的伞。',
   '陈默说，交接单上留了两种处理办法。我记得他另外写过几行。可我找不到那张纸了。']]
];
const ask=['你听过她说话了。她把声音借给渡口，借到什么时候？'];
const understood=['那我迟到了七年。','先别挂。她说“还给我”的时候，带子已经转到头了。再往后那句“你呢”，只有我听见。'];
function historyOf(){
  return topics.map((t,i)=>get('asked'+i)?i:-1).filter(i=>i!==-1);
}
function speak(mine,lines,move=true) {
  turns.replaceChildren();
  for(const [text,own] of [[mine,true],...lines.map(s=>[s,false])]){
    if(!text)continue;
    const p=document.createElement('p');p.textContent=text;if(own)p.className='mine';turns.append(p);
  }
  turns.classList.remove('appear');void turns.offsetWidth;turns.classList.add('appear');
  if(move){
    turns.tabIndex=-1;turns.focus({preventScroll:true});
    if(turns.getBoundingClientRect().top<0)turns.scrollIntoView({block:'start'});
  }
}
function btn(id,label,kind='reply',sign='arrow'){
  return `<button class="${kind}" type="button" data-do="${id}"><span>${label}</span>${icon(sign)}</button>`;
}
function begin(){
  if(!allowed()){
    body.classList.remove('connected');ring.hidden=true;
    $('#presence').textContent='旧渡口　／　待接通';
    $('#tapeProof').hidden=true;
    speak('', ['这条线还没有接通。','从夜航广播里查到工号，再去总机核对频率和分机号码。'],false);
    replies.innerHTML=`<a class="action" href="${R.local(get('id')?'/exchange/':'/')}">${get('id')?'回到总机':'从广播开始'} ${icon('arrow')}</a>`;
    return;
  }
  set('talk');body.classList.add('connected');$('#tapeProof').hidden=false;
  $('#presence').textContent='已接通　／　文字转接中';
  if(get('said')){
    const ix=Number(get('lastTopic'));
    if(get('lastTopic')&&topics[ix])topic(ix,false);else explore('',understood,false);
  }else{
    speak('', ['喂？你也听成她了吧。','我把话筒放下了。接下来，我打字给你看。',...ask],false);
    answerMenu();
  }
  checkRing();
}
function answerMenu(){
  replies.innerHTML=btn('a','借到你这台机器坏掉。')+btn('b','借到旧渡口停航。')+btn('c','她说，你可以一直用下去。');
}
function answer(id){
  if(id==='b'){
    set('said');explore('借到旧渡口停航。',understood);return;
  }
  speak(id==='a'?'借到你这台机器坏掉。':'她说，你可以一直用下去。',[
    id==='a'?'可我没坏。那条船先停了。':'我也希望她是这样说的。',
    '能帮我再听一下吗？“哪天”两个字后面，她说了什么？'
  ]);answerMenu();
}
function explore(mine,lines,move=true){
  speak(mine,lines,move);
  const heard=historyOf();
  $('#reread').hidden=!heard.length;
  replies.innerHTML=`<span class="cue">你想问它什么？</span>`+
    topics.map(([q],i)=>heard.includes(i)?'':btn(String(i),q)).join('')+
    (heard.length?btn('decide','谈谈那张交接单。','reply gate'):'')+
    (heard.length===4?`<div class="under">${btn('again','我还想再问一遍','plain','again')}</div>`:'');
  if(get('miss'))checkRing();
}
function topic(i,move=true){
  const [question,lines]=topics[i];
  set('asked'+i);set('lastTopic',String(i));
  explore(question,lines,move);
}
function decide(){
  speak('谈谈那张交接单。',[
    '一格写着“保留原带，照常转接”。另一格写着“清空整机”。',
    get('mail')?'陈默的几行字，你找到了吗？':'下面还有四行，像被人用橡皮擦过一样。原件寄去旧亭了。'
  ]);
  $('#reread').hidden=false;
  const more= get('mail')?`<a class="reply" href="${R.mount}/mail/"><span>再读一遍退信</span>${icon('mail')}</a>`:
  `<a class="reply" id="missingLink" href="${R.mount}/booth/17/" target="_blank" rel="noopener"><span>查旧亭寄件记录 <small>已拆除</small></span>${icon('out')}</a>`;
  replies.innerHTML=more+
    btn('archive','把原带和它一起留下。')+btn('clear','照约定还回声音，清空整机。')+
    (get('third')?btn('letter','告诉它，四行里还藏着一个办法。','reply gate'):
     `<span class="cue">如果知道那四行的意思，直接回复它</span>
     <form class="response-form" id="writeBack"><input id="phrase" maxlength="24" autocomplete="off" placeholder="四个字" aria-label="交接单上的四个字"><button class="action">回复</button></form><p id="wrong" role="status"></p>`)+
    `<div class="under">${btn('more','先聊一会儿','plain','back')}<a class="plain" href="${R.mount}/exchange/#witness">${icon('tape')} 试录原带</a></div>`;
  const form=$('#writeBack');
  if(form)form.onsubmit=e=>{
    e.preventDefault();
    const value=$('#phrase').value.normalize('NFKC').replace(/[\s，。！“”‘’「」『』、：·,.!?"']/g,'');
    if(value==='只留文字'||value==='祇留文字'||value==='只留文字版'){
      set('third');final('letter');
    }else{
      $('#wrong').textContent=get('mail')?'四个字。从没被涂掉的旧版里找，每一行只念开头。':'空号也许还能收到退信。去查查旧亭寄件记录。';
      $('#phrase').select();
    }
  };
  checkRing();
}
const outcomes={
  archive:['把原带和它一起留下。',['那我还能记得老周。','可是下次有人问我是谁，接起来的，还是林岑的声音。'],'照常转接'],
  clear:['把声音还给她，清空整机。',['好。麻烦等我一下。','要把零钱也退给他。'],'清空这台话机'],
  letter:['只留文字。',['我试试。','“周师傅，晚班有雾，你慢一点。”','看，我还记得他。这回你没听见她的声音，对吧？'],'退还原声，留下文字']
};
function final(id){
  const [question,lines,label]=outcomes[id];speak(question,lines);
  replies.innerHTML=`<p class="note">这次选择只影响故事。之后可以回来重选。</p><div class="under">${btn('decide','再想一想','plain','back')}<a class="action" id="confirmChoice" href="${R.mount}/end/?choice=${id}">${label} ${icon('arrow')}</a></div>`;
  $('#confirmChoice').onclick=()=>{set(id);set('lastEnd',id)};
}
replies.addEventListener('click',e=>{
  const b=e.target.closest('[data-do]');if(!b)return;
  const v=b.dataset.do;R.click();
  if(['a','b','c'].includes(v))answer(v);
  else if(/^[0-3]$/.test(v))topic(+v);
  else if(v==='decide')decide();
  else if(v==='more')explore('先聊一会儿。',['好。我听着。']);
  else if(v==='again'){
    speak('我想再听你说一遍。',['你想听哪一段？']);
    replies.innerHTML=topics.map(([q],i)=>btn(String(i),q)).join('')+btn('decide','回到交接单','reply gate');
  }else if(outcomes[v])final(v);
});
$('#tapeProof').onclick=()=>show('试录第十七条',`<p class="dim">林岑　2012 年 4 月 16 日</p><p>“等一下，小陈，带子还转着吗？签字那张纸上写的是，借给渡口报站用。哪天船停开了，记得把我的声音还给我啊。”</p><a class="plain" href="${R.mount}/exchange/#witness">${icon('audio')} 回总机听原带</a>`);
$('#reread').onclick=()=>show('通话记录',historyOf().map(i=>`<h3>${topics[i][0]}</h3>${topics[i][1].map(l=>'<p>'+l+'</p>').join('')}`).join('<hr>'));
function checkRing(){
  const msg=allowed()&&get('miss')&&!get('mail');
  ring.hidden=!msg;
  body.classList.toggle('ringing',!!msg);
  document.title=msg?'回电中 · 十七号话机':title;
  if(allowed())$('#presence').textContent=msg?'收到回电　／　有一封退信':'已接通　／　文字转接中';
}
function receive(){
  checkRing();
  if(!ring.hidden && !document.hidden){
    ring.scrollIntoView({block:'nearest'});
    $('#takeMessage').focus({preventScroll:true});
  }
}
window.addEventListener('storage',e=>{
  if(e.key===R.key+'miss'||e.key===R.key+'poke')receive();
  else if(e.key===R.key+'mail'){checkRing();if(get('mail')&&get('said'))decide()}
  else if(e.key===R.key+'id'&&!get('id'))begin();
});
window.addEventListener('focus',receive);
window.addEventListener('pageshow',e=>{if(e.persisted)begin()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)receive()});
begin();
function restoreChoice(){if(allowed()&&get('said')&&(location.hash==='#write'||location.hash==='#choice'))decide()}
window.addEventListener('hashchange',restoreChoice);restoreChoice();
// A point field breathes as a receiver comes into focus.
const face=$('#face'),ctx=face.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
let last=0;
function paint(t){
  if(!reduce.matches)requestAnimationFrame(paint);
  if(t-last<49&&t!==0)return;last=t;
  const tm=t/1100,paused=!body.classList.contains('connected'),calling=!ring.hidden;
  const col=calling?'255,143,87':'154,241,205';
  ctx.clearRect(0,0,456,336);
  for(let i=0;i<54;i++){
    const u=(i-26.5)/26.5;
    const dx=u*160;
    const env=Math.max(0,1-u*u);
    const mix=paused?.002:Math.abs(Math.sin(tm*2.4)*.5+.4);
    const wig= .43*Math.sin(u*5+tm*3.5)+.38*Math.sin(u*12-tm*2.7)+.19*Math.sin(30*u+tm*4);
    const h=paused?8:(.11+.49*Math.abs(wig)+.34*mix)*env*(calling?142:119);
    for(let j=-20;j<21;j++){
      const xx=228+dx+j*.6*Math.sin(tm+u*5)*env,y=168+j*7;
      const distance=Math.abs(j*6.9)-h;
      ctx.fillStyle=distance<0?`rgba(${col},${.38+Math.abs(wig)*.31+.28*Math.cos(j*.15)})`:'rgba(159,228,212,.09)';
      ctx.beginPath();ctx.arc(xx,y,distance<0?2.24:1.05,0,Math.PI*2);ctx.fill();
    }
  }
}
paint(0);
})();
