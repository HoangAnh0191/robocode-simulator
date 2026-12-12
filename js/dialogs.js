/* ===== dialogs.js: hộp thoại biến/list, menu chọn, thao tác tên, nhập liệu ===== */
let dk=null,dold=null;
function openDlg(kind,old){
  dk=kind;dold=old;
  const isR=kind[0]==='r',k=kind.replace(/^r/,''),nm=k==='var'?'variable':'list',cap=nm[0].toUpperCase()+nm.slice(1);
  $('#dt').textContent=(isR?'Rename ':'New ')+cap;
  $('#dl').textContent=isR?`Rename ${nm} "${old}" to:`:`New ${nm} name:`;
  $('#di').value=isR?old:'';$('#dmsg').textContent='';$('#dlg').classList.add('on');
  setTimeout(()=>{$('#di').focus();$('#di').select()},30);
}
function closeDlg(){$('#dlg').classList.remove('on');dk=null}
function okDlg(){
  const name=$('#di').value.trim(),k=dk.replace(/^r/,''),arr=k==='var'?vars:lists;
  if(!name){$('#dmsg').textContent='Please enter a name.';return}
  if(dk[0]==='r'){
    if(name!==dold&&arr.includes(name)){$('#dmsg').textContent='That name already exists.';return}
    const old=dold;closeDlg();if(name!==old){renameName(k,old,name);commit()}return;
  }
  if(arr.includes(name)){$('#dmsg').textContent='That name already exists.';return}
  arr.push(name);closeDlg();if(cur==='variables')drawPalette(true);if(window.renderWatchers)renderWatchers();
}
$('#blocks').addEventListener('click',e=>{const b=e.target.closest('.pbtn');if(!b)return;if(b.dataset.act==='block')openMB();else openDlg(b.dataset.act)});
$('#dok').addEventListener('click',okDlg);$('#dc').addEventListener('click',closeDlg);$('#dx').addEventListener('click',closeDlg);
$('#di').addEventListener('keydown',e=>{if(e.key==='Enter')okDlg();else if(e.key==='Escape')closeDlg()});
/* ===== Menu chọn (cổng, màu, hướng quay, biến, list...) ===== */
const NOTE_NAMES=['Low','Mid','High'].flatMap(o=>['Do','Re','Mi','Fa','Sol','La','Si'].map(n=>o+' '+n));
const OPTS={
 M:['M1','M2','M3'],P:['P1','P2','P3','P4'],
 dir:['forward','back','left','right'],rot:['clockwise','counterclockwise'],
 drot:['left motor counterclockwise','right motor counterclockwise','both counterclockwise','both clockwise'],
 color:['red','green','blue','yellow','purple','cyan','white','black','grey'],
 font:['default','medium','large','extra large','super large'],onoff:['ON','OFF'],
 lamp:['red','green','blue','yellow','purple','cyan','white','off'],
 task:['task 1','task 2','task 3','task 4'],note:NOTE_NAMES,
 csense:['red (1)','green (2)','blue (3)','yellow (4)','black (5)','white (6)'],
 math:['abs','floor','ceiling','sqrt','sin','cos','tan','asin','acos','atan','ln','log','e ^','10 ^']
};
const optsOf=k=>k==='var'?vars:k==='list'?lists:OPTS[k]||[];
const inWs=el=>!!el.closest('.ws');
function relayout(el){const b=el.closest('.blk');if(!b)return;reshapeUp(b);if(inWs(b))layout(rootOf(b))}
/* gỡ một khối khỏi chuỗi và nối lại phần còn lại */
function removeHeal(b){
  if(b.classList.contains('nested')){const slot=b._slot,pb=b.parentElement.closest('.blk');b.replaceWith(slot);reshapeUp(pb);return pb}
  const prev=b._prev,next=b._next,par=b._par;
  if(prev){prev._next=next;if(next)next._prev=prev}
  else if(par){par._in[b._mi]=next;if(next){next._par=par;next._mi=b._mi;next._prev=null}}
  else if(next){next._prev=null;next.style.left=b.style.left;next.style.top=b.style.top}
  b.remove();return prev||par||next;
}
const wsBlocks=()=>[...wsc.querySelectorAll('.blk')];

// Lưu block Define đang được làm nổi bật
let gotoDefineTarget = null;

// Xóa viền vàng của block Define
function clearGoToDefine(){
  if(gotoDefineTarget){
    gotoDefineTarget.classList.remove('goto-define');
    gotoDefineTarget = null;
  }
}

// Tìm và di chuyển đến block Define tương ứng
function goToDefine(id){

  // Tìm block Define có ID trùng với block My Blocks
  const defineBlock = wsBlocks().find(
    b => b._def && b._def.define === id
  );

  if(!defineBlock) return;

  // Xóa viền vàng cũ nếu có
  clearGoToDefine();

  // Đánh dấu block Define hiện tại
  gotoDefineTarget = defineBlock;
  defineBlock.classList.add('goto-define');

  // Lấy vị trí của block và vùng lập trình
  const blockRect = defineBlock.getBoundingClientRect();
  const wsRect = ws.getBoundingClientRect();

  // Di chuyển để block Define nằm giữa vùng lập trình
  tx += (wsRect.left + wsRect.width / 2)
      - (blockRect.left + blockRect.width / 2);

  ty += (wsRect.top + wsRect.height / 2)
      - (blockRect.top + blockRect.height / 2);

  // Cập nhật lại giao diện
  applyView();
}

// Click sang vị trí khác thì xóa viền vàng
document.addEventListener('pointerdown', e => {
  if(
    gotoDefineTarget &&
    !gotoDefineTarget.contains(e.target)
  ){
    clearGoToDefine();
  }
}, true);

function relayoutAll(els){
  new Set(els.filter(e=>e&&e.isConnected).map(e=>rootOf(e))).forEach(r=>layout(r));
}
function renameName(k,old,nw){
  const arr=k==='var'?vars:lists;arr[arr.indexOf(old)]=nw;const changed=[];
  wsBlocks().forEach(b=>{
    if(b._def&&b._def.rep===k&&b.textContent===old){
      b._def={...b._def,parts:[nw]};const sp=[...b.children].find(c=>c.tagName==='SPAN');if(sp)sp.textContent=nw;changed.push(b);
    }
  });
  wsc.querySelectorAll('.sel[data-vk="'+k+'"]').forEach(x=>{if(x.textContent===old){x.textContent=nw;changed.push(x.closest('.blk'))}});
  changed.forEach(reshapeUp);relayoutAll(changed);
  if(cur==='variables')drawPalette(true);
  if(k==='var'&&old in RT.vars){RT.vars[nw]=RT.vars[old];delete RT.vars[old]}
  if(k==='list'&&old in RT.lists){RT.lists[nw]=RT.lists[old];delete RT.lists[old]}
  if(window.renderWatchers)renderWatchers();
}
function deleteName(k,name){
  const arr=k==='var'?vars:lists;arr.splice(arr.indexOf(name),1);const touched=[];
  wsBlocks().forEach(b=>{
    if(!b.isConnected)return;
    if(b._def&&b._def.rep===k&&b.textContent===name){touched.push(removeHeal(b));return}
    const x=[...hostOf(b).children].find(c=>c.dataset&&c.dataset.vk===k&&c.textContent===name);
    if(x){
      if(arr.length){x.textContent=arr[0];reshapeUp(b);touched.push(b)}
      else touched.push(removeHeal(b));
    }
  });
  relayoutAll(touched);
  if(cur==='variables')drawPalette(true);
  if(k==='var')delete RT.vars[name];else delete RT.lists[name];
  if(window.renderWatchers)renderWatchers();
}
let mn=null;
const closeMenu=()=>{if(mn){mn.remove();mn=null}};
document.addEventListener('click',e=>{
  if(mn&&mn.contains(e.target))return;
  closeMenu();
  const s=e.target.closest('.sel[data-vk]');
  if(!s)return;
  const k=s.dataset.vk,names=optsOf(k),isV=k==='var'||k==='list';
  if(!names.length&&!isV)return;
  const blk=s.closest('.blk'),col=getComputedStyle(blk).getPropertyValue('--bc').trim()||'#4c97ff';
  mn=document.createElement('div');mn.id='menu';mn.style.setProperty('--mc',col);
  const add=(txt,cls,fn)=>{const it=document.createElement('div');it.textContent=txt;if(cls)it.className=cls;it.onclick=fn;mn.appendChild(it)};
  names.forEach(n=>add(n,n===s.textContent?'cur':'',()=>{s.textContent=n;closeMenu();relayout(s);if(inWs(s))commit()}));
  if(isV){
    const nm=k==='var'?'variable':'list',cur0=s.textContent;
    add('Rename '+nm,'',()=>{closeMenu();openDlg('r'+k,cur0)});
    add(`Delete the "${cur0}" ${nm}`,'',()=>{closeMenu();deleteName(k,cur0);commit()});
  }
  document.body.appendChild(mn);
  const r=s.getBoundingClientRect();
  mn.style.left=Math.max(4,Math.min(innerWidth-mn.offsetWidth-4,r.left+r.width/2-32))+'px';
  mn.style.top=(r.bottom+9)+'px';
});

/* ===== Nhập liệu vào ô nhập: ô số chỉ nhận số, ô chữ nhận chữ và số ===== */
function caretEnd(el){const r=document.createRange();r.selectNodeContents(el);r.collapse(false);const g=getSelection();g.removeAllRanges();g.addRange(r)}
function sanitize(el){
  let t=el.textContent.replace(/[\r\n]/g,'');
  if(el.dataset.t==='n'){
    t=t.replace(/[^0-9.\-]/g,'').replace(/(?!^)-/g,'');
    const d=t.indexOf('.');if(d>=0)t=t.slice(0,d+1)+t.slice(d+1).replace(/\./g,'');
    t=t.slice(0,12);
  }else t=t.slice(0,40);
  if(t!==el.textContent){el.textContent=t;caretEnd(el)}
}
function startEdit(el){
  el._old=el.textContent;el.contentEditable='true';
  if(el.dataset.t==='n')el.setAttribute('inputmode','decimal');
  el.focus();
  const r=document.createRange();r.selectNodeContents(el);const g=getSelection();g.removeAllRanges();g.addRange(r);
}
document.addEventListener('click',e=>{
  const el=e.target.closest('.in');
  if(!el||el.isContentEditable)return;
  startEdit(el);
});
document.addEventListener('input',e=>{
  const el=e.target;
  if(!(el.matches&&el.matches('.in[contenteditable=true]')))return;
  sanitize(el);relayout(el);
});
document.addEventListener('focusout',e=>{
  const el=e.target;
  if(!(el.matches&&el.matches('.in[contenteditable=true]')))return;
  if(el.dataset.t==='n'&&/^-?\.?$/.test(el.textContent))el.textContent='';
  el.removeAttribute('contenteditable');el.removeAttribute('inputmode');
  relayout(el);if(inWs(el))commit();
});
document.addEventListener('keydown',e=>{
  const el=e.target.closest&&e.target.closest('.in[contenteditable=true]');
  if(!el)return;
  if(e.key==='Enter'){e.preventDefault();el.blur()}
  else if(e.key==='Escape'){e.preventDefault();el.textContent=el._old;relayout(el);el.blur()}
});
