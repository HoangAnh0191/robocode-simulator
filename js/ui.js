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
  $('#mwarp').checked = false;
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
  const cb = { id: 'cb_' + Date.now().toString(36), warp: $('#mwarp').checked, parts };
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
