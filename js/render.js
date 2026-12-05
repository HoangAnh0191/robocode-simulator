/* ===== render.js: thanh danh mục, dựng khối lệnh, bảng khối lệnh ===== */
/* ===== Thanh danh mục: bấm để đổi mục ===== */
function drawCats(){
  $('#cats').innerHTML=CATS.map(c=>{
    const on=c.id===cur;
    return `<div class="cat${on?' on':''}${c.tall?' tall':''}" data-id="${c.id}" style="--cc:${c.row||c.color}"><i class="gi">${on&&c.act?c.act:c.ico}</i><span>${c.name}</span></div>`;
  }).join('');
}
$('#cats').addEventListener('click',e=>{
  const r=e.target.closest('.cat'); if(!r)return;
  $('.app').classList.remove('poff');
  cur=r.dataset.id; drawCats(); drawPalette();
});

/* ===== Dựng khối lệnh (HTML + hình SVG viền kiểu Blockly) ===== */
function outline(shape,w,h){
  const r=6,nx=30,hd=13;
  if(shape==='round')return `M${h/2},0H${w-h/2}A${h/2},${h/2} 0 0 1 ${w-h/2},${h}H${h/2}A${h/2},${h/2} 0 0 1 ${h/2},0Z`;
  if(shape==='bool'){const d=14;return `M${d+2},2H${w-d-2}L${w-2},${h/2}L${w-d-2},${h-2}H${d+2}L2,${h/2}Z`;}
  const hat=shape==='hat';
  const top=hat?`M0,${hd}C18,-4 62,-4 80,${hd}H${w-r}`:`M${r},0H${nx}L${nx+5},5L${nx+19},5L${nx+24},0H${w-r}`;
  return `${top}A${r},${r} 0 0 1 ${w},${(hat?hd:0)+r}V${h-r}A${r},${r} 0 0 1 ${w-r},${h}H${nx+24}L${nx+19},${h+5}L${nx+5},${h+5}L${nx},${h}H${r}A${r},${r} 0 0 1 0,${h-r}V${hat?hd:r}${hat?'':`A${r},${r} 0 0 1 ${r},0`}Z`;
}
/* khối chữ C: g = {hd: cao phần đầu, mt: [đỉnh mỗi miệng], mh: [cao mỗi miệng]} */
function outlineC(w,H,g,end){
  const r=6,nx=30,BW=16,ms=g.mt.map((t,i)=>({t,h:g.mh[i]}));
  let d=`M${r},0H${nx}L${nx+5},5L${nx+19},5L${nx+24},0H${w-r}A${r},${r} 0 0 1 ${w},${r}V${g.hd-r}A${r},${r} 0 0 1 ${w-r},${g.hd}`;
  ms.forEach((m,i)=>{
    d+=`H${BW+nx+24}L${BW+nx+19},${m.t+5}L${BW+nx+5},${m.t+5}L${BW+nx},${m.t}H${BW+r}A${r},${r} 0 0 0 ${BW},${m.t+r}V${m.t+m.h-r}A${r},${r} 0 0 0 ${BW+r},${m.t+m.h}`;
    const nb=ms[i+1]?ms[i+1].t:H;
    d+=`H${w-r}A${r},${r} 0 0 1 ${w},${m.t+m.h+r}V${nb-r}A${r},${r} 0 0 1 ${w-r},${nb}`;
  });
  const bot=end?`H${r}`:`H${nx+24}L${nx+19},${H+5}L${nx+5},${H+5}L${nx},${H}H${r}`;
  return d+bot+`A${r},${r} 0 0 1 0,${H-r}V${r}A${r},${r} 0 0 1 ${r},0Z`;
}
function mkArg(a){
  const el=document.createElement('div');el.className='blk argsrc';el.dataset.shape=a.k==='b'?'bool':'round';el.dataset.cat='myblocks';
  el.style.setProperty('--bc',CBA);el._def={shape:el.dataset.shape,color:CBA,rep:'arg',k:a.k,owner:a.owner,parts:[a.name]};
  const sp=document.createElement('span');sp.textContent=a.name;el.appendChild(sp);return el;
}
function mk(def,cat,i){
  if(def.btn){const b=document.createElement('div');b.className='pbtn';b.dataset.act=def.act;b.textContent=def.btn;b.style.setProperty('--mt',def.mt+'px');return b}
  const el=document.createElement('div');
  el.className='blk';el.dataset.shape=def.shape;el.dataset.cat=cat.id;el.dataset.idx=i;
  el.style.setProperty('--bc',def.color||cat.color);
  if(def.mt!=null)el.style.setProperty('--mt',def.mt+'px');
  if(def.h)el.style.minHeight=def.h+'px';
  let host=el;
  if(def.shape==='c'){el.dataset.mouths=def.m||1;if(def.end)el.dataset.end='1';host=document.createElement('div');host.className='hd';el.appendChild(host)}
  const ik=def.icon||cat.icon;
  if(ik==='none')el.dataset.noic='1';
  else host.insertAdjacentHTML('beforeend',IC[ik]?`<span class="ic eye">${IC[ik]}</span>`:'<span class="ic"></span>');
  let first=false;
  def.parts.forEach(p=>{
    if(p&&p.arg){host.appendChild(mkArg(p.arg));return}
    const n=document.createElement('span');
    if(typeof p==='string'){n.textContent=p;if(!first){n.className='t0';first=true}}
    else if(p.in!==undefined){n.className='in';n.textContent=p.in;n.dataset.t=((typeof p.in==='number'||p.n)&&!p.s)?'n':'s'}
    else if(p.bs){n.className='bs'}
    else if(p.mx){n.className='sel mx';const pat='0101001010000001000101110';n.innerHTML='<span class="g">'+[...pat].map(v=>`<i${v==='1'?' class="o"':''}></i>`).join('')+'</span>'}
    else{n.className='sel '+(p.t||'');n.textContent=p.sel;if(p.vk)n.dataset.vk=p.vk}
    host.appendChild(n);
  });
  if(def.shape==='c'){
    if(def.m===2){const d2=document.createElement('div');d2.className='hd2';d2.textContent='else';el.appendChild(d2)}
    if(def.arrow)el.insertAdjacentHTML('beforeend',ARW);
  }
  return el;
}
function defaultGeo(el){
  const hd=el.querySelector(':scope>.hd').offsetHeight,n=+el.dataset.mouths||1,mt=[],mh=[];let t=hd;
  if(el._shrunk){el._geo={hd,mt:[],mh:[],H:hd};el.style.height=hd+'px';return}
  for(let i=0;i<n;i++){mt[i]=t;mh[i]=22;t+=22;if(i<n-1)t+=26}
  el._geo={hd,mt,mh,H:t+22};el.style.height=el._geo.H+'px';
  const d2=el.querySelector(':scope>.hd2');if(d2)d2.style.top=(mt[0]+mh[0])+'px';
}
function shape(el){
  const k=el.dataset.shape;
  if(k==='c'&&!el._geo)defaultGeo(el);
  const w=el.offsetWidth,h=el.offsetHeight;
  const svg=document.createElementNS(NS,'svg');svg.setAttribute('class','sh');svg.setAttribute('width',w);svg.setAttribute('height',h);
  const p=document.createElementNS(NS,'path');p.setAttribute('d',k==='c'&&!el._shrunk?outlineC(w,h,el._geo,el.dataset.end):outline(k==='c'?'stack':k,w,h));p.style.fill='var(--bc)';
  p.style.stroke='rgba(0,0,0,.25)';p.setAttribute('stroke-width',el.classList.contains('nested')?'1.5':'1.2');p.setAttribute('stroke-linejoin','round');
  svg.appendChild(p);el.prepend(svg);
}
function drawPalette(keep){
  const c=CATS.find(x=>x.id===cur);
  $('#ptitle').textContent=c.name;
  const box=$('#blocks');box.innerHTML='';
  (c.dyn?c.dyn():c.blocks).forEach((d,i)=>{const el=mk(d,c,i);el._def=d;box.appendChild(el)});
  [...box.children].forEach(el=>{if(el.classList.contains('blk'))shape(el)});
  scrollPalTo(keep?ps:0);
}
