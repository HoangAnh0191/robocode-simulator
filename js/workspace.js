/* ===== workspace.js: vùng lập trình, zoom, lịch sử, kéo thả, thanh chia ===== */
const ws=$('.ws'),wsc=$('#wsc'),pal=$('.pal'),cats=$('#cats'),layer=$('#layer');
let z=1,tx=0,ty=0;
function applyView(){
  wsc.style.transform=`translate(${tx}px,${ty}px) scale(${z})`;
  ws.style.backgroundSize=`${24*z}px ${24*z}px`;ws.style.backgroundPosition=`${tx}px ${ty}px`;
}
function zoomBy(f){
  const nz=Math.max(.5,Math.min(1.8,z*f));if(nz===z)return;
  const cx=ws.clientWidth/2,cy=ws.clientHeight/2,px=(cx-tx)/z,py=(cy-ty)/z;
  z=nz;tx=cx-px*z;ty=cy-py*z;applyView();
}
const SNAP=30,CW=16;
const kind=e=>e.dataset.shape;
const canTop=e=>kind(e)==='stack'||kind(e)==='c';                    // có rãnh phía trên
const canBot=e=>!e.dataset.end&&(kind(e)==='stack'||kind(e)==='hat'||kind(e)==='c');   // có mấu phía dưới
const pxv=v=>parseFloat(v)||0;
const hit=(el,x,y)=>{const r=el.getBoundingClientRect();return x>=r.left&&x<r.right&&y>=r.top&&y<r.bottom};
const delZone=(x,y)=>hit(pal,x,y)||hit(cats,x,y);
const link=(a,b)=>{a._next=b;b._prev=a};
/* --- Sắp xếp vị trí: khối nối tiếp + khối nằm trong miệng chữ C --- */
function placeChain(head,x,y,d){
  let b=head,yy=y;
  while(b){
    b.style.left=x+'px';b.style.top=yy+'px';b.style.zIndex=1+d;
    if(kind(b)==='c')cLayout(b,x,yy,d);
    yy+=b.offsetHeight;b=b._next;
  }
  return yy-y;
}
function cLayout(b,x,y,d){
  const hd=b.querySelector(':scope>.hd').offsetHeight,n=+b.dataset.mouths||1,mt=[],mh=[];
  let t=hd;
  for(let i=0;i<n;i++){
    mt[i]=t;const inner=b._in&&b._in[i];
    mh[i]=Math.max(22,inner&&!b._shrunk?placeChain(inner,x+CW,y+t,d+1):0);
    t+=mh[i]+(i<n-1?26:0);
  }
  if(b._shrunk){b._geo={hd,mt:[],mh:[],H:hd};b.style.height=hd+'px';reshape(b);return}
  b._geo={hd,mt,mh,H:t+22};b.style.height=b._geo.H+'px';
  const d2=b.querySelector(':scope>.hd2');if(d2)d2.style.top=(mt[0]+mh[0])+'px';
  reshape(b);
}
let cmList=[];
const layout=top=>{const h=placeChain(top,pxv(top.style.left),pxv(top.style.top),0);updateComments();return h};
function rootOf(el){
  let r=el;
  for(;;){
    const p=r.parentElement&&r.parentElement.closest('.blk');
    if(p){r=p;continue}
    if(r._prev){r=r._prev;continue}
    if(r._par){r=r._par;continue}
    return r;
  }
}
function reshape(b){const o=b.querySelector(':scope>svg.sh');if(o)o.remove();shape(b)}
function reshapeUp(b){while(b){reshape(b);const p=b.parentElement;b=p?p.closest('.blk'):null}}
function nestInto(head,slot){
  head.classList.remove('free');head.classList.add('nested');
  head.style.left=head.style.top=head.style.transform='';head.style.removeProperty('--mt');
  head._slot=slot;slot.classList.remove('hl');slot.replaceWith(head);
  reshapeUp(head);layout(rootOf(head));
}

/* --- Lịch sử (hoàn tác / làm lại) bằng ảnh chụp trạng thái --- */
const hostOf=el=>el.querySelector(':scope>.hd')||el;
const isSlot=c=>c.classList.contains('in')||c.classList.contains('bs');
function serBlock(el){
  const slots=[];
  for(const ch of hostOf(el).children){if(isSlot(ch))slots.push(ch.classList.contains('in')?{v:ch.textContent}:null);else if(ch.classList.contains('nested'))slots.push(serBlock(ch))}
  const o={cat:el.dataset.cat,idx:+el.dataset.idx,slots};
  if(el.dataset.cat==='variables'||el.dataset.cat==='myblocks')o.def=el._def;
  const sl=[...hostOf(el).children].filter(c=>c.dataset&&c.dataset.vk).map(c=>c.textContent);if(sl.length)o.sels=sl;
  if(el._in)o.inner=el._in.map(h=>h?serChain(h):null);
  if(el._shrunk)o.shrunk=1;
  if(el._cm){const c=el._cm;o.cm={x:c.x,y:c.y,w:c.w,h:c.h,text:c.text,min:c.min}}
  return o;
}
function serChain(h){const a=[];for(let x=h;x;x=x._next)a.push(serBlock(x));return a}
function snapshot(){
  const st0=[...wsc.querySelectorAll(':scope>.blk:not(.ghost)')].filter(e=>!e._prev&&!e._par).map(top=>({l:top.style.left,t:top.style.top,chain:serChain(top)}));
  const fc=cmList.filter(c=>!c.blk).map(c=>({x:c.x,y:c.y,w:c.w,h:c.h,text:c.text,min:c.min}));
  return JSON.stringify({s:st0,c:fc});
}
function build(n){
  const c=CATS.find(x=>x.id===n.cat),def=n.def||c.blocks[n.idx],el=mk(def,c,n.idx);el._def=def;
  el.classList.add('free');el._next=el._prev=el._par=null;el.style.removeProperty('--mt');
  if(n.shrunk){el._shrunk=true;el.classList.add('shrunk')}
  const slots0=[...hostOf(el).children].filter(isSlot);n.slots.forEach((sub,i)=>{if(sub&&sub.v!==undefined)slots0[i].textContent=sub.v});
  if(n.sels)[...hostOf(el).children].filter(c=>c.dataset&&c.dataset.vk).forEach((c,i)=>c.textContent=n.sels[i]);
  wsc.appendChild(el);el.querySelectorAll('.argsrc').forEach(shape);shape(el);
  const slots=[...hostOf(el).children].filter(isSlot);
  n.slots.forEach((sub,i)=>{if(sub&&sub.cat)nestInto(build(sub),slots[i])});
  if(n.inner){el._in=n.inner.map(c=>c?buildChain(c):null);el._in.forEach((h,i)=>{if(h){h._par=el;h._mi=i}})}
  if(n.shrunk){applyVis(el,true);setSk(el);reshape(el)}
  if(n.cm)makeComment(el,n.cm);
  return el;
}
function buildChain(arr){let prev=null,first=null;arr.forEach(n=>{const el=build(n);if(prev)link(prev,el);else first=el;prev=el});return first}
function restoreAll(json){
  wsc.querySelectorAll(':scope>.blk').forEach(e=>e.remove());
  cmList.forEach(c=>c.el.remove());cmList=[];
  const d=JSON.parse(json);
  d.s.forEach(g=>{const first=buildChain(g.chain);first.style.left=g.l;first.style.top=g.t;layout(first)});
  d.c.forEach(c=>makeComment(null,c));
  updateComments();
}
let hist=['{"s":[],"c":[]}'],hi=0;
function updHist(){
  $('[data-act=undo]').classList.toggle('dis',hi===0);
  $('[data-act=redo]').classList.toggle('dis',hi===hist.length-1);
}
function commit(){updateComments();const c=snapshot();if(c===hist[hi])return;hist.length=hi+1;hist.push(c);hi++;updHist()}
function undo(){if(hi>0){hi--;restoreAll(hist[hi]);updHist()}}
function redo(){if(hi<hist.length-1){hi++;restoreAll(hist[hi]);updHist()}}
$('.tools').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  ({undo,redo,zin:()=>zoomBy(1.15),zout:()=>zoomBy(1/1.15)})[b.dataset.act]();
});
addEventListener('keydown',e=>{
  if(RT.on||!(e.ctrlKey||e.metaKey)||(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'||e.target.isContentEditable)))return;const k=e.key.toLowerCase();
  if(k==='z'&&!e.shiftKey){e.preventDefault();undo()}
  else if(k==='y'||(k==='z'&&e.shiftKey)){e.preventDefault();redo()}
});

/* ===== Kéo thả + ghép khối ===== */
let st=null,pan=null,pscroll=null;
let ps=0;
function scrollPalTo(v){const box=$('#blocks'),wrap=$('.bwrap');const max=Math.max(0,box.offsetHeight+24-wrap.clientHeight);ps=Math.max(0,Math.min(max,v));box.style.transform=ps?`translateY(${-ps}px)`:''}
pal.addEventListener('wheel',e=>{e.preventDefault();scrollPalTo(ps+e.deltaY)},{passive:false});
document.addEventListener('pointerdown',e=>{
  const ed=document.querySelector('.in[contenteditable=true]');
  if(ed){if(ed.contains(e.target))return;ed.blur()}
  if(e.button!==0)return;
  const b=e.target.closest('.blk');
  if(!b&&e.pointerType==='touch'&&pal.contains(e.target)){pscroll={y0:e.clientY,ps0:ps};return}
  if(!b){                                                   // kéo nền để di chuyển vùng lập trình
    if(ws.contains(e.target)&&!e.target.closest('.tools')&&!e.target.closest('.cmt')){pan={x0:e.clientX,y0:e.clientY,tx0:tx,ty0:ty};document.body.classList.add('panning');e.preventDefault();armLP(e,null)}
    return;
  }
  const fromWs=!!b.closest('.ws'); if(!fromWs&&!b.closest('.pal'))return;
  e.preventDefault();
  const r=b.getBoundingClientRect(),sc=fromWs?z:1;
  st={src:b,fromWs,touch:e.pointerType==='touch',clone:b.classList.contains('argsrc'),dx0:(e.clientX-r.left)/sc,dy0:(e.clientY-r.top)/sc,x0:e.clientX,y0:e.clientY,on:false,chain:null,all:null,off:null,h0:null,hs:null,k:1,home:{},cand:null,slot:null,ghosts:[],shifted:[]};
  if(fromWs)armLP(e,b);
});
function setK(k){st.k=k;st.hs=st.h0.map(h=>h*k);st.all.forEach(e=>e.style.transform=k===1?'':`scale(${k})`)}
function startDrag(){
  st.on=true;document.body.classList.add('dragging');
  const b=st.src;let chain,all,reroot=null;
  if(!st.fromWs||st.clone){                                           // kéo từ bảng lệnh / từ ô tham số: tạo bản sao
    const c=b.cloneNode(true);c.classList.remove('argsrc');c._next=c._prev=c._par=c._in=c._geo=null;c._def=b._def;chain=[c];all=[c];st.off=[[0,0]];
  }else if(b.classList.contains('nested')){                 // kéo khối ra khỏi ô nhập
    const slot=b._slot,pb=b.parentElement.closest('.blk');
    st.home={slot};b.replaceWith(slot);b.classList.remove('nested');b._slot=null;
    chain=[b];all=[b];st.pb=pb;st.off=[[0,0]];
  }else{                                                    // kéo khối + khối bên dưới + khối trong miệng chữ C
    chain=[];for(let x=b;x;x=x._next)chain.push(x);
    all=[];const walk=h=>{for(let x=h;x;x=x._next){all.push(x);if(x._in)x._in.forEach(c=>c&&walk(c))}};walk(b);
    const hx=pxv(b.style.left),hy=pxv(b.style.top);
    st.off=all.map(e=>[pxv(e.style.left)-hx,pxv(e.style.top)-hy]);
    st.home={l:b.style.left,t:b.style.top,prev:b._prev,par:b._par,mi:b._mi};
    if(b._prev){reroot=b._prev;b._prev._next=null;b._prev=null}
    if(b._par){reroot=b._par;b._par._in[b._mi]=null;b._par=null}
    if(reroot)layout(rootOf(reroot));
  }
  st.chain=chain;st.all=all;
  all.forEach(e=>{e.classList.add('free');e.style.transform='';layer.appendChild(e)});
  if(st.pb){reshape(chain[0]);reshapeUp(st.pb);layout(rootOf(st.pb))}
  st.h0=chain.map(e=>e.offsetHeight);
  const k=kind(chain[0]);
  if(k==='stack'||k==='hat'||k==='c')st.ghosts=chain.map(e=>{const g=e.cloneNode(true);g.classList.remove('free');g.classList.add('ghost');g.style.transform='';g.style.zIndex='';return g});
  setK(st.fromWs?z:1);
}
function clearShift(s){s.shifted.forEach(x=>x.style.transform='');s.shifted=[]}
function setTargets(hx,hy){
  const s=st,head=s.chain[0],tail=s.chain[s.chain.length-1],hk=kind(head);
  const total=s.hs.reduce((a,b)=>a+b,0),total0=s.h0.reduce((a,b)=>a+b,0);
  let best=null,slot=null;
  if((hk==='round'||hk==='bool')&&s.chain.length===1){      // khối bo tròn -> ô nhập, khối lục giác -> ô điều kiện
    const qx=hx,qy=hy+s.hs[0]/2;let bd=1e9;
    ws.querySelectorAll(hk==='round'?'.in':'.bs,.in').forEach(el=>{
      if(el.closest('.ghost'))return;
      const r=el.getBoundingClientRect(),p=12;
      if(qx>=r.left-p&&qx<=r.right+p&&qy>=r.top-p&&qy<=r.bottom+p){
        const d=Math.hypot(qx-(r.left+r.width/2),qy-(r.top+r.height/2));if(d<bd){bd=d;slot=el}}
    });
  }else if(canTop(head)||canBot(tail)){                     // khối có rãnh -> ghép trên / dưới / vào miệng chữ C
    wsc.querySelectorAll(':scope>.blk:not(.ghost)').forEach(T=>{
      const r=T.getBoundingClientRect();
      if(canTop(head)&&canBot(T)){const d=Math.hypot(hx-r.left,hy-r.bottom);if(d<SNAP&&(!best||d<best.d))best={type:'below',T,d,cx:pxv(T.style.left),cy:pxv(T.style.top)+T.offsetHeight}}
      if(canBot(tail)&&canTop(T)&&!T._prev&&!T._par){const d=Math.hypot(hx-r.left,hy+total-r.top);if(d<SNAP&&(!best||d<best.d))best={type:'above',T,d,cx:pxv(T.style.left),cy:pxv(T.style.top)-total0}}
      if(canTop(head)&&kind(T)==='c'&&T._geo)T._geo.mt.forEach((mt,i)=>{
        const d=Math.hypot(hx-(r.left+CW*z),hy-(r.top+mt*z));
        if(d<SNAP&&(!best||d<best.d))best={type:'mouth',T,i,d,cx:pxv(T.style.left)+CW,cy:pxv(T.style.top)+mt}
      });
    });
  }
  if(s.slot!==slot){if(s.slot)s.slot.classList.remove('hl');if(slot)slot.classList.add('hl');s.slot=slot}
  const same=best&&s.cand&&best.type===s.cand.type&&best.T===s.cand.T&&best.i===s.cand.i;
  if(same||(!best&&!s.cand))return;
  clearShift(s);s.cand=best;s.ghosts.forEach(g=>g.remove());
  if(!best)return;
  let yy=best.cy;
  s.ghosts.forEach((g,i)=>{g.style.left=best.cx+'px';g.style.top=yy+'px';wsc.appendChild(g);yy+=s.h0[i]});
  const follow=best.type==='below'?best.T._next:best.type==='mouth'?(best.T._in&&best.T._in[best.i]):null;
  for(let x=follow;x;x=x._next){x.style.transform=`translateY(${total0}px)`;s.shifted.push(x)}
}
addEventListener('pointermove',e=>{
  if(lp&&Math.hypot(e.clientX-lp.x,e.clientY-lp.y)>8){clearTimeout(lp.t);lp=null}
  if(pan){tx=pan.tx0+e.clientX-pan.x0;ty=pan.ty0+e.clientY-pan.y0;applyView();return}
  if(pscroll){scrollPalTo(pscroll.ps0-(e.clientY-pscroll.y0));return}
  if(!st)return;
  if(!st.on){
    const ax=Math.abs(e.clientX-st.x0),ay=Math.abs(e.clientY-st.y0);
    if(st.touch&&!st.fromWs){                               // cảm ứng: vuốt dọc = cuộn bảng, vuốt ngang = kéo khối
      if(Math.max(ax,ay)<8)return;
      if(ay>ax){pscroll={y0:st.y0,ps0:ps};st=null;scrollPalTo(ps-(e.clientY-pscroll.y0));return}
    }else if(Math.hypot(ax,ay)<4)return;
    startDrag();
  }
  const k=(st.fromWs||hit(ws,e.clientX,e.clientY))?z:1;if(k!==st.k)setK(k);
  const hx=e.clientX-st.dx0*st.k,hy=e.clientY-st.dy0*st.k;
  st.all.forEach((c,i)=>{c.style.left=(hx+st.off[i][0]*st.k)+'px';c.style.top=(hy+st.off[i][1]*st.k)+'px'});
  pal.classList.toggle('del',st.fromWs&&delZone(e.clientX,e.clientY));
  setTargets(hx,hy);updateComments();
});
function endDrag(e,cancel){
  if(lp){clearTimeout(lp.t);lp=null}
  pscroll=null;
  if(pan){pan=null;document.body.classList.remove('panning')}
  if(!st)return;
  const s=st;st=null;
  document.body.classList.remove('dragging');pal.classList.remove('del');
  if(!s.on)return;
  s.ghosts.forEach(g=>g.remove());clearShift(s);
  if(s.slot)s.slot.classList.remove('hl');
  const head=s.chain[0],tail=s.chain[s.chain.length-1],total0=s.h0.reduce((a,b)=>a+b,0);
  const wr=ws.getBoundingClientRect(),x=e?e.clientX:-1,y=e?e.clientY:-1;
  const put=()=>s.all.forEach(c=>{c.style.transform='';wsc.appendChild(c)});
  if(!cancel&&s.slot){nestInto(head,s.slot)}                         // thả vào ô nhập / ô điều kiện
  else if(!cancel&&s.cand){                                          // ghép khối
    const c=s.cand,T=c.T;
    if(c.type==='below'){
      const old=T._next;link(T,head);tail._next=old;if(old)old._prev=tail;
      head.style.left=T.style.left;head.style.top=c.cy+'px';put();layout(rootOf(T));
    }else if(c.type==='mouth'){
      T._in=T._in||[null,null];const old=T._in[c.i];
      T._in[c.i]=head;head._par=T;head._mi=c.i;tail._next=old;if(old){old._par=null;old._prev=tail}
      head.style.left=c.cx+'px';head.style.top=c.cy+'px';put();layout(rootOf(T));
    }else{
      link(tail,T);head.style.left=T.style.left;head.style.top=(pxv(T.style.top)-total0)+'px';put();layout(head);
    }
  }else if(!cancel&&hit(ws,x,y)){                                    // đặt tự do trong vùng lưới
    const sx=Math.max(0,Math.min(x-s.dx0*s.k-wr.left,wr.width-40)),sy=Math.max(0,Math.min(y-s.dy0*s.k-wr.top,wr.height-30));
    head.style.left=((sx-tx)/z)+'px';head.style.top=((sy-ty)/z)+'px';put();layout(head);
  }

  else if(!s.fromWs||s.clone||(!cancel&&delZone(x,y))){ // kéo về khu vực lệnh -> xóa

    // Kiểm tra block đang xóa có phải Define không
    const defineId = head._def && head._def.define;

    if(defineId){
      // Xóa định nghĩa và block tương ứng trong My Blocks
      deleteCustom(defineId);
    }

    // Xóa các phần tử đang được kéo
    s.all.forEach(c=>c.remove());

  }else if(s.home.slot){
    nestInto(head,s.home.slot);
  }

  else{                                                              // trả về vị trí cũ
    head.style.left=s.home.l;head.style.top=s.home.t;put();
    if(s.home.prev)link(s.home.prev,head);
    if(s.home.par){s.home.par._in[s.home.mi]=head;head._par=s.home.par;head._mi=s.home.mi}
    layout(rootOf(head));
  }
  commit();
}
addEventListener('pointerup',e=>endDrag(e,false));
addEventListener('pointercancel',()=>endDrag(null,true));

/* ===== Thanh chia: kéo để mở rộng vùng lập trình / robot ===== */
const app=$('.app'),split=$('#split');
split.addEventListener('pointerdown',e=>{split.setPointerCapture(e.pointerId);split.classList.add('drag');document.body.classList.add('resizing');e.preventDefault()});
split.addEventListener('pointermove',e=>{
  if(!split.hasPointerCapture(e.pointerId))return;
  const r=app.getBoundingClientRect(),max=r.width-128-300-12-260;
  app.style.setProperty('--rw',Math.max(300,Math.min(max,r.right-e.clientX-6))+'px');
});
const endSplit=()=>{split.classList.remove('drag');document.body.classList.remove('resizing')};
split.addEventListener('pointerup',endSplit);split.addEventListener('pointercancel',endSplit);
split.addEventListener('dblclick',()=>app.style.removeProperty('--rw'));
