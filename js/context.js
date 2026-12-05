/* ===== context.js: ghi chú, menu chuột phải, nhấn giữ ===== */
const cl=document.createElementNS(NS,'svg');cl.id='cl';wsc.prepend(cl);
function updateComments(){
  cmList=cmList.filter(c=>{if(c.blk&&!c.blk.isConnected){c.el.remove();return false}return true});
  const wr=ws.getBoundingClientRect();let ln='';
  cmList.forEach(c=>{
    let L=c.x,T=c.y,vis=true;
    if(c.blk){
      const r=c.blk.getBoundingClientRect();vis=r.width>0;
      const bx=(r.left-wr.left-tx)/z,by=(r.top-wr.top-ty)/z,bw=r.width/z,bh=r.height/z;
      L=bx+bw+c.x;T=by+c.y;
      if(vis)ln+=`<line x1="${bx+bw}" y1="${by+bh/2}" x2="${L}" y2="${T+30}"/>`;
    }
    const e=c.el;e.style.display=vis?'':'none';
    e.style.left=L+'px';e.style.top=T+'px';e.style.width=c.w+'px';e.style.height=(c.min?22:c.h)+'px';
    e.classList.toggle('min',c.min);e.querySelector('.ca').textContent=c.min?'\u25B8':'\u25BE';
  });
  cl.innerHTML=ln;
}
function makeComment(blk,d){
  const c={blk,x:d.x,y:d.y,w:d.w,h:d.h,text:d.text||'',min:!!d.min};
  const el=document.createElement('div');el.className='cmt';
  el.innerHTML='<div class="ch"><span class="ca">\u25BE</span><span class="cx">\u2715</span></div><textarea placeholder="Say something..." spellcheck="false"></textarea><i class="cr"></i>';
  const ta=el.querySelector('textarea');ta.value=c.text;
  el.addEventListener('pointerdown',e=>e.stopPropagation());
  ta.addEventListener('input',()=>{c.text=ta.value});
  ta.addEventListener('blur',()=>commit());
  el.querySelector('.ca').addEventListener('click',()=>{c.min=!c.min;updateComments();commit()});
  el.querySelector('.cx').addEventListener('click',()=>removeComment(c));
  const drag=(h,fn)=>h.addEventListener('pointerdown',e=>{
    if(e.target.closest('.ca,.cx'))return;
    e.preventDefault();h.setPointerCapture(e.pointerId);
    const x0=e.clientX,y0=e.clientY,o={x:c.x,y:c.y,w:c.w,h:c.h};
    h.onpointermove=ev=>{fn(o,(ev.clientX-x0)/z,(ev.clientY-y0)/z);updateComments()};
    h.onpointerup=()=>{h.onpointermove=h.onpointerup=null;commit()};
  });
  drag(el.querySelector('.ch'),(o,dx,dy)=>{c.x=o.x+dx;c.y=o.y+dy});
  drag(el.querySelector('.cr'),(o,dx,dy)=>{c.w=Math.max(110,o.w+dx);c.h=Math.max(60,o.h+dy)});
  wsc.appendChild(el);c.el=el;cmList.push(c);if(blk)blk._cm=c;
  updateComments();return c;
}
function removeComment(c){c.el.remove();cmList=cmList.filter(x=>x!==c);if(c.blk)c.blk._cm=null;updateComments();commit()}
function addBlockComment(b){const c=makeComment(b,{x:70,y:-60,w:160,h:140,text:''});commit();c.el.querySelector('textarea').focus()}
function addFreeComment(x,y){
  const wr=ws.getBoundingClientRect();
  const c=makeComment(null,{x:(x-wr.left-tx)/z,y:(y-wr.top-ty)/z,w:160,h:140,text:''});commit();c.el.querySelector('textarea').focus();
}

/* ===== Menu chuột phải ===== */
function countTree(b){
  let n=1+b.querySelectorAll('.blk:not(.argsrc)').length;
  if(b._in)b._in.forEach(h=>{for(let x=h;x;x=x._next)n+=countTree(x)});
  return n;
}
function applyVis(b,hidden){
  if(!b._in)return;
  b._in.forEach(h=>{for(let x=h;x;x=x._next){x.style.display=hidden?'none':'';applyVis(x,hidden||!!x._shrunk)}});
}
/* chữ tóm tắt của khối: các phần chữ + giá trị ô nhập + khối lồng nhau + khối đầu tiên trong mỗi miệng chữ C */
function blockText(b){
  const out=[];
  for(const ch of hostOf(b).children){
    if(ch.tagName==='svg'||ch.classList.contains('ic')||ch.classList.contains('sk'))continue;
    if(ch.classList.contains('nested'))out.push(blockText(ch));
    else if(ch.classList.contains('in'))out.push(ch.textContent.trim()||'?');
    else if(ch.classList.contains('bs'))out.push('?');
    else if(ch.tagName==='SPAN'||ch.tagName==='DIV')out.push(ch.textContent.trim());
  }
  if(b._in)b._in.forEach((h,i)=>{if(!h)return;if(i>0)out.push('else');out.push(blockText(h))});
  return out.filter(Boolean).join(' ');
}
function setSk(b){
  const old=b.querySelector('.sk');if(old)old.remove();
  if(!b._shrunk)return;
  const sk=document.createElement('span');sk.className='sk';
  let t=blockText(b);if(t.length>60)t=t.slice(0,60)+'\u2026';
  sk.textContent=t;hostOf(b).appendChild(sk);
}
function toggleShrink(b){
  b._shrunk=!b._shrunk;b.classList.toggle('shrunk',b._shrunk);b._geo=null;
  setSk(b);applyVis(b,b._shrunk);reshapeUp(b);layout(rootOf(b));commit();
}
function deleteBlock(b){

  // Nếu là block Define thì xóa luôn block tự tạo tương ứng
  if(b._def && b._def.define){
    deleteCustom(b._def.define);
    return;
  }

  // Xóa block bình thường
  const kill=h=>{
    for(let x=h;x;){
      const nx=x._next;
      if(x._in)x._in.forEach(c=>c&&kill(c));
      x.remove();
      x=nx;
    }
  };

  if(b._in)b._in.forEach(c=>c&&kill(c));

  const aff=removeHeal(b);
  relayoutAll([aff]);
  commit();
}
function deleteAll(){wsc.querySelectorAll(':scope>.blk').forEach(e=>e.remove());commit()}
function dup(b,mod){
  const r=b.getBoundingClientRect(),wr=ws.getBoundingClientRect();
  const x=(r.left-wr.left-tx)/z+20,y=(r.top-wr.top-ty)/z+20;
  const first=buildChain(mod?serChain(b):[serBlock(b)]);
  first.style.left=x+'px';first.style.top=y+'px';layout(first);commit();
}
function switchVar(b,nw){
  b._def={...b._def,parts:[nw]};
  const sp=[...b.children].find(c=>c.tagName==='SPAN');if(sp)sp.textContent=nw;
  reshapeUp(b);layout(rootOf(b));commit();
}
function cleanUp(){
  const roots=[...wsc.querySelectorAll(':scope>.blk')].filter(e=>!e._prev&&!e._par);
  roots.sort((a,b)=>pxv(a.style.top)-pxv(b.style.top)||pxv(a.style.left)-pxv(b.style.left));
  const x=(12-tx)/z;let y=(12-ty)/z;
  roots.forEach(r=>{r.style.left=x+'px';r.style.top=y+'px';layout(r);let h=0;for(let b=r;b;b=b._next)h+=b.offsetHeight;y+=h+16});
  commit();
}
let ctx=null;
const closeCtx=()=>{if(ctx){ctx.remove();ctx=null}};
function showCtx(x,y,items){
  closeCtx();ctx=document.createElement('div');ctx.className='cm';
  items.forEach(it=>{const d=document.createElement('div');d.textContent=it.t;if(it.off)d.className='off';else d.onclick=()=>{closeCtx();it.f()};ctx.appendChild(d)});
  document.body.appendChild(ctx);
  ctx.style.left=Math.max(4,Math.min(innerWidth-ctx.offsetWidth-4,x))+'px';ctx.style.top=Math.max(4,Math.min(innerHeight-ctx.offsetHeight-4,y))+'px';
}
function blockItems(b){
  const n=countTree(b);
  const it=[
    {t:'Duplicate',f:()=>dup(b,true)},
    {t:'Duplicate a module',f:()=>dup(b,false)},
    {t:b._cm?'Remove Comment':'Add Comment',f:()=>b._cm?removeComment(b._cm):addBlockComment(b)},
    {t:b._shrunk?'Expand':'Shrink',f:()=>toggleShrink(b)},
    {t:n===1?'Delete Block':`Delete ${n} Blocks`,f:()=>deleteBlock(b)}
  ];

    // Nếu là block My Blocks thì thêm chức năng Go to Define
  if(b._def && b._def.cb){
    const customId = b._def.cb;

    it.unshift({
      t: 'Go to Define',
      f: () => goToDefine(customId)
    });
  }

  if(b._def&&b._def.rep){const cur0=b._def.parts[0];optsOf(b._def.rep).filter(v=>v!==cur0).forEach(v=>it.push({t:v,f:()=>switchVar(b,v)}))}
  return it;
}
function openCtx(x,y,target){
  if(RT.on)return;

  const b=target.closest&&target.closest('.blk');

  // Menu chuột phải của block trong vùng lập trình
  if(b&&b.closest('.ws')){

    const items=blockItems(b);

    return showCtx(x,y,items);
  }

  // Menu chuột phải trên vùng trống
  const n=wsc.querySelectorAll('.blk:not(.argsrc)').length;

  showCtx(x,y,[
    {t:'Undo',off:hi===0,f:undo},
    {t:'Redo',off:hi===hist.length-1,f:redo},
    {t:'Clean up Blocks',off:!n,f:cleanUp},
    {t:'Add Comment',f:()=>addFreeComment(x,y)},
    {t:n===1?'Delete Block':`Delete ${n} Blocks`,off:!n,f:deleteAll}
  ]);
}
document.addEventListener('contextmenu',e=>{
  if(!ws.contains(e.target)||e.target.closest('.tools')||e.target.closest('.cmt'))return;
  e.preventDefault();openCtx(e.clientX,e.clientY,e.target);
});
addEventListener('pointerdown',e=>{if(ctx&&!ctx.contains(e.target))closeCtx()},true);
addEventListener('keydown',e=>{if(e.key==='Escape')closeCtx()});
addEventListener('wheel',()=>closeCtx(),{passive:true});
/* nhấn giữ 0,5 giây (cảm ứng) = chuột phải */
let lp=null;
function armLP(e,b){
  if(e.pointerType!=='touch')return;
  const x=e.clientX,y=e.clientY,t=e.target;
  lp={x,y,t:setTimeout(()=>{
    lp=null;
    if(st&&!st.on)st=null;
    if(pan){pan=null;document.body.classList.remove('panning')}
    openCtx(x,y,t);
  },500)};
}
