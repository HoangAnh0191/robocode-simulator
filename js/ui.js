/* ===== ui.js: khởi tạo giao diện, ghim bảng, hướng dẫn, tên file, Make a Block ===== */
drawCats();
drawPalette();

/* Ghim / ẩn bảng khối lệnh */
$('#pin').addEventListener('click', () => {
  const unpin = $('.app').classList.toggle('unpin');
  $('#pin').classList.toggle('off', unpin);
  if (!unpin) $('.app').classList.remove('poff');
});
document.addEventListener('pointerdown', e => {
  if (!$('.app').classList.contains('unpin') || $('.app').classList.contains('poff')) return;
  if (e.target.closest('.pal,.cats,#dlg,#mbd,#menu')) return;
  $('.app').classList.add('poff');
});

/* Hướng dẫn */
$('#helpbtn').addEventListener('click', () => $('#hlp').classList.add('on'));
$('#hlpx').addEventListener('click', () => $('#hlp').classList.remove('on'));
$('#hlp').addEventListener('click', e => { if (e.target === $('#hlp')) $('#hlp').classList.remove('on'); });

/* Tên file hiển thị trên màn hình robot */
$('#fname').addEventListener('input', () => {
  $('.proj em').textContent = $('#fname').value.trim() || 'Project 1';
});

/* Chọn mô hình, cảm biến & cổng kết nối */
function drawWires() {
  const stg = $('#stage'), svg = $('#wires');
  if (!stg || !svg) return;
  const sr = stg.getBoundingClientRect();
  let d = '';
  const rel = el => { const r = el.getBoundingClientRect(); return { l: r.left - sr.left, r: r.right - sr.left, t: r.top - sr.top, b: r.bottom - sr.top, cx: r.left - sr.left + r.width / 2, cy: r.top - sr.top + r.height / 2 }; };
  if (!$('#fanModel').hidden && RT.motorPort) {
    const f = rel($('#fanModel')), m = rel($(`#portsM [data-m="${RT.motorPort}"]`)), y = Math.max(f.b, m.b) + 18;
    d += `<path d="M${f.cx},${f.b}V${y}H${m.cx}V${m.b}"/>`;
  }
  if (!$('#extBtn').hidden && RT.btnPort) {
    const b = rel($('#extBtn')), p = rel($(`#portsP [data-p="${RT.btnPort}"]`)), y = p.t - 18;
    d += `<path d="M${b.cx},${b.t}V${y}H${p.cx}V${p.t}"/>`;
  }
  svg.innerHTML = d;
}
$('#modelSel').addEventListener('change', () => {
  const on = $('#modelSel').value === 'fan';
  RT.motorPort = '';
  $('#fanModel').hidden = !on;
  $('#portsM').hidden = true;
  $('#portsM').querySelectorAll('button').forEach(x => x.classList.remove('on'));
  requestAnimationFrame(drawWires);
});
$('#sensorSel').addEventListener('change', () => {
  const on = $('#sensorSel').value === 'btn';
  RT.btnPort = '';
  $('#extBtn').hidden = !on;
  $('#portsP').hidden = true;
  $('#portsP').querySelectorAll('button').forEach(x => x.classList.remove('on'));
  requestAnimationFrame(drawWires);
});
$('#fanModel').addEventListener('click', () => {
  if (!$('#fanModel').hidden) $('#portsM').hidden = false;
});
$('#extBtn').addEventListener('click', () => {
  if (!$('#extBtn').hidden) $('#portsP').hidden = false;
});
$('#portsP').addEventListener('click', e => {
  const b = e.target.closest('button[data-p]'); if (!b) return;
  RT.btnPort = b.dataset.p;
  $('#portsP').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
  drawWires();
});
$('#portsM').addEventListener('click', e => {
  const b = e.target.closest('button[data-m]'); if (!b) return;
  RT.motorPort = b.dataset.m;
  $('#portsM').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
  drawWires();
});
if (window.ResizeObserver) new ResizeObserver(drawWires).observe($('#stage'));

/* ===== Hộp thoại Make a Block ===== */
let mbParts = [], mbSel = 0;
function renderMB() {
  const box = $('#mproto');
  box.innerHTML = '';
  const blk = document.createElement('div'); blk.className = 'pblk';
  const pin = document.createElement('div'); pin.className = 'pin';
  mbParts.forEach((p, i) => {
    const w = document.createElement('div');
    w.className = 'pp ' + p.k + (i === mbSel ? ' sel' : '');
    const inp = document.createElement('input');
    inp.type = 'text'; inp.value = p.t; inp.spellcheck = false;
    inp.style.width = Math.max(2, p.t.length + 1) + 'ch';
    inp.addEventListener('focus', () => { mbSel = i; syncMB(); });
    inp.addEventListener('input', () => {
      p.t = inp.value;
      inp.style.width = Math.max(2, p.t.length + 1) + 'ch';
      posMtr();
    });
    w.appendChild(inp); pin.appendChild(w);
  });
  blk.appendChild(pin); box.appendChild(blk);
  $('#mok').classList.toggle('dis', !mbParts.some(p => p.t.trim()));
  posMtr();
}
function syncMB() {
  [...$('#mproto').querySelectorAll('.pp')].forEach((el, i) => el.classList.toggle('sel', i === mbSel));
  posMtr();
}
function posMtr() {
  const tr = $('#mtr'), sel = $('#mproto .pp.sel');
  if (!sel || mbParts.length <= 1) { tr.style.display = 'none'; return; }
  const pr = $('.mpv').getBoundingClientRect(), sr = sel.getBoundingClientRect();
  tr.style.display = 'block';
  tr.style.left = (sr.left - pr.left + sr.width / 2 - 13) + 'px';
  tr.style.top = Math.max(4, sr.top - pr.top - 30) + 'px';
}
function openMB() {
  mbParts = [{ k: 'l', t: 'block name' }]; mbSel = 0;
  $('#mbd').classList.add('on');
  renderMB();
  setTimeout(() => { const i = $('#mproto input'); if (i) { i.focus(); i.select(); } }, 30);
}
function closeMB() { $('#mbd').classList.remove('on'); }
$('#mbclose').addEventListener('click', closeMB);
$('#mbcancel').addEventListener('click', closeMB);
$('#mtr').addEventListener('click', () => {
  if (mbParts.length <= 1) return;
  mbParts.splice(mbSel, 1);
  mbSel = Math.max(0, mbSel - 1);
  renderMB();
});
document.querySelectorAll('.mcard').forEach(c => c.addEventListener('click', () => {
  const k = c.dataset.k, def = k === 'l' ? 'label' : k === 'n' ? 'number or text' : 'boolean';
  mbParts.push({ k, t: def }); mbSel = mbParts.length - 1;
  renderMB();
  const ins = $('#mproto').querySelectorAll('input'), last = ins[ins.length - 1];
  if (last) { last.focus(); last.select(); }
}));
$('#mok').addEventListener('click', () => {
  const parts = mbParts.map(p => ({ k: p.k, t: p.t.trim() || (p.k === 'l' ? 'label' : 'arg') }));
  const cb = { id: 'cb_' + Date.now().toString(36), parts };
  CBS.push(cb);
  const def = defineDef(cb), cat = CATS.find(x => x.id === 'myblocks');
  const el = mk(def, cat, -1); el._def = def;
  el.classList.add('free'); el._next = el._prev = el._par = null; el.style.removeProperty('--mt');
  el.style.left = ((40 - tx) / z) + 'px'; el.style.top = ((40 - ty) / z) + 'px';
  wsc.appendChild(el); el.querySelectorAll('.argsrc').forEach(shape); shape(el); layout(el);
  closeMB();
  if (cur === 'myblocks') drawPalette(true);
  commit();
});

function deleteCustom(id) {
  const idx = CBS.findIndex(c => c.id === id);
  if (idx >= 0) CBS.splice(idx, 1);
  const touched = [];
  wsBlocks().forEach(b => {
    if (!b.isConnected || !b._def) return;
    if (b._def.define === id || b._def.cb === id) touched.push(removeHeal(b));
  });
  relayoutAll(touched);
  if (cur === 'myblocks') drawPalette(true);
  commit();
}
