/* ===== screenshot.js: chụp màn hình ===== */
const TOUCH=matchMedia('(pointer:coarse)').matches;
let tt;
function toast(m,ms=2200){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),ms)}
function prepCapture(){                                   // chuẩn bị SVG để html2canvas vẽ đúng màu/hình
  const undo=[];
  document.querySelectorAll('svg.sh').forEach(sv=>{const h=sv.getAttribute('height');sv.setAttribute('height',(+h)+8);undo.push(()=>sv.setAttribute('height',h))});
  document.querySelectorAll('svg [style*="var("]').forEach(n=>{
    const cs=getComputedStyle(n),old=n.getAttribute('style');
    n.style.fill=cs.fill;if(/stroke/.test(old))n.style.stroke=cs.stroke;
    undo.push(()=>n.setAttribute('style',old));
  });
  document.querySelectorAll('svg:not(.sh)').forEach(sv=>{                // SVG chỉ có kích thước từ CSS -> ghi rõ width/height
    if(!sv.hasAttribute('width')){const r=sv.getBoundingClientRect();sv.setAttribute('width',r.width);sv.setAttribute('height',r.height);undo.push(()=>{sv.removeAttribute('width');sv.removeAttribute('height')})}
  });
  document.querySelectorAll('img.bt').forEach(im=>{                    // biểu tượng Bluetooth: vẽ lại bằng canvas để chụp chính xác
    const r=im.getBoundingClientRect(),sc=Math.min(window.devicePixelRatio||1,2)*2;
    const cv=document.createElement('canvas');cv.className='bt';cv.width=Math.round(r.width*sc);cv.height=Math.round(r.height*sc);
    const c=cv.getContext('2d');c.scale(cv.width/20,cv.height/30);c.strokeStyle='#5fe0da';c.lineWidth=2.4;c.lineJoin='round';c.lineCap='round';
    c.beginPath();c.moveTo(3,9);c.lineTo(17,21);c.lineTo(10,27);c.lineTo(10,3);c.lineTo(17,9);c.lineTo(3,21);c.stroke();
    im.style.display='none';im.after(cv);
    undo.push(()=>{cv.remove();im.style.display=''});
  });
  document.querySelectorAll('body *').forEach(n=>{                 // html2canvas vẽ đổ bóng mờ thành khối đặc -> tắt tạm
    if(getComputedStyle(n).boxShadow!=='none'){const o=n.style.boxShadow;n.style.boxShadow='none';undo.push(()=>n.style.boxShadow=o)}
  });
  const wr=$('.bwrap').getBoundingClientRect();
  document.querySelectorAll('#blocks>.blk').forEach(b=>{const r=b.getBoundingClientRect();if(r.bottom<wr.top||r.top>wr.bottom){b.style.visibility='hidden';undo.push(()=>b.style.visibility='')}});
  return()=>undo.forEach(f=>f());
}
async function grab(rect){
  const restore=prepCapture();
  try{
    return await html2canvas(document.body,{
      backgroundColor:'#ffffff',scale:Math.min(window.devicePixelRatio||1,2),logging:false,useCORS:location.protocol!=='file:',
      x:rect?rect.x:0,y:rect?rect.y:0,width:rect?rect.w:innerWidth,height:rect?rect.h:innerHeight,
      windowWidth:innerWidth,windowHeight:innerHeight,scrollX:0,scrollY:0,
      ignoreElements:el=>['snap','shot','toast','pv','rot','helpbtn','hlp'].includes(el.id)
    });
  }finally{restore()}
}
const stamp=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return`robocode-${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}.png`};
function download(url,name){const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove()}
let lastShot=null;
async function toPngBlob(rect){
  const toBlob=cv=>new Promise((res,rej)=>{try{cv.toBlob(b=>b?res(b):rej(new Error('toBlob null')),'image/png')}catch(e){rej(e)}});
  try{
    return await toBlob(await grab(rect));
  }catch(e){
    const img=$('#brand img');
    if(location.protocol==='file:'&&img&&img.style.display!=='none'){
      const prev=img.style.display;img.style.display='none';
      try{return await toBlob(await grab(rect))}finally{img.style.display=prev}
    }
    throw e;
  }
}
async function capture(rect,fileHandle){
  toast('Đang chụp…',8000);
  try{
    const blob=await toPngBlob(rect);
    const name=fileHandle?fileHandle.name:stamp();
    if(TOUCH){                                              // điện thoại / iPad: hiện ảnh để lưu hoặc chia sẻ
      const url=URL.createObjectURL(blob);
      lastShot={blob,name,url};$('#pv img').src=url;$('#pv').classList.add('on');toast('Đã chụp toàn bộ màn hình');
    }else if(fileHandle){
      const w=await fileHandle.createWritable();await w.write(blob);await w.close();
      toast('Đã lưu ảnh: '+name,3000);
    }else{
      download(URL.createObjectURL(blob),name);toast('Đã lưu ảnh: '+name,3000);
    }
  }catch(err){toast('Không chụp được ảnh: '+(err&&err.message||err),4000)}
}
$('#pvClose').addEventListener('click',()=>$('#pv').classList.remove('on'));
$('#pvSave').addEventListener('click',async()=>{
  if(!lastShot)return;
  const f=new File([lastShot.blob],lastShot.name,{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:'RoboCode'});return}catch(e){if(e&&e.name==='AbortError')return}}
  download(lastShot.url,lastShot.name);toast('Đã lưu ảnh (nếu không thấy, nhấn giữ vào ảnh để lưu)',3500);
});
function startSelect(){                                     // laptop: chọn vùng cần chụp
  if($('#snap'))return;
  const ov=document.createElement('div');ov.id='snap';
  ov.innerHTML='<div class="hint">Kéo chuột để chọn vùng cần chụp · Nhấn Esc để hủy</div><div class="box" hidden><i></i></div>';
  document.body.appendChild(ov);
  const box=ov.querySelector('.box'),lab=box.querySelector('i');let a=null,r=null;
  const close=()=>{ov.remove();removeEventListener('keydown',onKey,true)};
  const onKey=e=>{if(e.key==='Escape'){e.stopPropagation();close()}};
  addEventListener('keydown',onKey,true);
  const draw=e=>{
    const x=Math.max(0,Math.min(innerWidth,e.clientX)),y=Math.max(0,Math.min(innerHeight,e.clientY));
    r={x:Math.min(a.x,x),y:Math.min(a.y,y),w:Math.abs(x-a.x),h:Math.abs(y-a.y)};
    Object.assign(box.style,{left:r.x+'px',top:r.y+'px',width:r.w+'px',height:r.h+'px'});
    lab.textContent=`${Math.round(r.w)} × ${Math.round(r.h)}`;
  };
  ov.addEventListener('pointerdown',e=>{ov.setPointerCapture(e.pointerId);a={x:e.clientX,y:e.clientY};ov.classList.add('sel');ov.querySelector('.hint').remove();box.hidden=false;draw(e)});
  ov.addEventListener('pointermove',e=>{if(a)draw(e)});
  ov.addEventListener('pointerup',async e=>{
    if(!a)return;draw(e);const sel=r;close();
    if(sel.w<10||sel.h<10){toast('Vùng chọn quá nhỏ, hãy thử lại');return}
    let handle=null;
    if(window.showSaveFilePicker){
      try{handle=await window.showSaveFilePicker({suggestedName:stamp(),types:[{description:'PNG Image',accept:{'image/png':['.png']}}]})}
      catch(err){if(err&&err.name==='AbortError'){toast('Đã hủy lưu ảnh');return}}
    }
    setTimeout(()=>capture(sel,handle),60);                 // chờ lớp phủ biến mất rồi mới chụp
  });
}
$('#shot').addEventListener('click',()=>{TOUCH?capture(null):startSelect()});
document.addEventListener('pointerdown',()=>{try{screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})}catch(_){}},{once:true});
