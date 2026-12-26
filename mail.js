'use strict';
(()=>{
const {$,get,set,icon}=R;
set('miss');set('mail');
const versions=[["01  最后一班离岸后切断外线。","02  〔此行未列入移交清单〕","03  棚顶有漏水，记得取下灯管。","04  〔此行未列入移交清单〕","05  铁壳连底座交回仓库。","06  〔此行未列入移交清单〕","07  机器的工牌夹在报纸里。","08  〔此行未列入移交清单〕"],["01  最后一班离岸后切断外线。","02  只撤掉她的录音，别碰值班的那一个。","03  棚顶有漏水，记得取下灯管。","04  留在词库里的问答是它自己写的。","05  铁壳连底座交回仓库。","06  文字占不了几个地方，票背面就能放下。","07  机器的工牌夹在报纸里。","08  字写得不好也算它签过名。"]];
function display(old){
  $('#newer').setAttribute('aria-pressed',String(!old));$('#older').setAttribute('aria-pressed',String(old));
  $('#comparison').innerHTML=versions[+old].map((ln,i)=>`<p class="${versions[0][i]===versions[1][i]?'':'redact'}"><span>${ln.slice(0,2)}</span>${ln.slice(4)}</p>`).join('');
  $('#rawDoc').href=old?R.local('/log/original.txt'):R.local('/log/17.txt');
  $('#rawDoc').innerHTML=(old?'打开原始版文件':'打开移交版文件')+' '+icon('out');
}
$('#newer').onclick=()=>display(false);
$('#older').onclick=()=>display(true);
display(false);
if(!get('talk')){
  $('#goBack').href=R.resume();$('#goBack').innerHTML='回到调查 '+icon('arrow');
  $('.mail-back').href=R.resume();$('.mail-back').innerHTML=icon('back')+' 回到调查';
}
})();
