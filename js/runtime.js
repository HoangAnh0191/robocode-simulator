/* ===== runtime.js: chạy mô phỏng chương trình trên robot ===== */
const RT = { on: false, id: 0, vars: {}, lists: {}, timer0: 0, btnL: false, btnR: false, extBtn: false, btnPort: '', motorPort: '', fanDeg: 0, fanRaf: 0, motors: {}, osc: null, ac: null };
const wait = ms => new Promise(r => setTimeout(r, ms));
const NOTE_FREQ = [
  262, 294, 330, 349, 392, 440, 494,
  523, 587, 659, 698, 784, 880, 988,
  1047, 1175, 1319, 1397, 1568, 1760, 1976
];

class RTError extends Error {
  constructor(msg, blk) { super(msg); this.blk = blk; }
}
function clearErr() {
  $('#errbox').hidden = true;
  document.querySelectorAll('.blk.err').forEach(b => b.classList.remove('err'));
}
function showErr(blk, msg) {
  clearErr();
  if (blk) blk.classList.add('err');
  $('#errmsg').textContent = msg;
  $('#errbox').hidden = false;
}
$('#errx').addEventListener('click', clearErr);

function renderWatchers() {
  const box = $('#watchers');
  if (!box) return;
  if (!vars.length && !lists.length) { box.hidden = true; box.innerHTML = ''; return; }
  box.hidden = false;
  let html = '';
  vars.forEach(v => {
    if (!(v in RT.vars)) RT.vars[v] = 0;
    html += `<div class="w-var"><span>${esc(v)}</span><b>${esc(RT.vars[v])}</b></div>`;
  });
  lists.forEach(l => {
    if (!(l in RT.lists)) RT.lists[l] = [];
    const arr = RT.lists[l];
    const rows = arr.map((x, i) => `<div class="wl-r"><i>${i + 1}</i><span>${esc(x)}</span></div>`).join('');
    html += `<div class="w-list"><div class="wl-h"><span>${esc(l)}</span><span>(${arr.length})</span></div><div class="wl-b">${rows || '<div class="wl-r"><i></i><span>(trống)</span></div>'}</div></div>`;
  });
  box.innerHTML = html;
}
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* Nút trái/phải trên robot & nút bấm ngoài */
function bindBtn(sel, key) {
  const el = $(sel);
  const set = v => { RT[key] = v; el.classList.toggle('down', v); };
  el.addEventListener('pointerdown', e => { e.preventDefault(); el.setPointerCapture(e.pointerId); set(true); });
  el.addEventListener('pointerup', () => set(false));
  el.addEventListener('pointercancel', () => set(false));
  el.addEventListener('lostpointercapture', () => set(false));
}
bindBtn('.btn.b1', 'btnL');
bindBtn('.btn.b3', 'btnR');
bindBtn('#extBtn', 'extBtn');

const clampSp = v => Math.max(-100, Math.min(100, Number(v) || 0));
function setMotor(p, sp, deg) {
  const m = RT.motors[p]; if (!m) return;
  m.speed = clampSp(sp);
  if (deg != null) {
    const a = Math.abs(Number(deg) || 0);
    if (!a || !m.speed) { m.speed = 0; m.target = false; m.rem = 0; return; }
    m.target = true; m.rem = a; m.dir = m.speed > 0 ? 1 : -1;
  } else {
    m.target = false; m.rem = 0;
  }
}
function spinFan() {
  const blade = $('#fanBlade');
  let prev = performance.now();
  const step = now => {
    if (!RT.on) { RT.fanRaf = 0; return; }
    const dt = Math.min(0.05, (now - prev) / 1000); prev = now;
    for (const p of ['M1', 'M2', 'M3']) {
      const m = RT.motors[p];
      if (!m || !m.speed) continue;
      let d = m.speed * 7.2 * dt;
      if (m.target) {
        if (Math.abs(d) >= m.rem) { d = m.dir * m.rem; m.rem = 0; m.speed = 0; m.target = false; }
        else m.rem -= Math.abs(d);
      }
      m.enc += d;
      if (p === RT.motorPort && !$('#fanModel').hidden && blade) {
        RT.fanDeg = (RT.fanDeg + d) % 360;
        blade.style.transform = `rotate(${RT.fanDeg}deg)`;
      }
    }
    RT.fanRaf = requestAnimationFrame(step);
  };
  cancelAnimationFrame(RT.fanRaf);
  RT.fanRaf = requestAnimationFrame(step);
}

function beep(freq, on) {
  try {
    if (!RT.ac) RT.ac = new (window.AudioContext || window.webkitAudioContext)();
    if (RT.osc) { RT.osc.stop(); RT.osc.disconnect(); RT.osc = null; }
    if (!on) return;
    const o = RT.ac.createOscillator(), g = RT.ac.createGain();
    o.type = 'square'; o.frequency.value = freq || 440; g.gain.value = 0.06;
    o.connect(g); g.connect(RT.ac.destination); o.start(); RT.osc = o;
  } catch (_) {}
}

function scrLine(line, txt, right) {
  const scr = $('#scr'), n = Math.max(1, Math.min(10, (+line | 0) || 1));
  let rows = scr.querySelectorAll('.sr');
  if (!rows.length) {
    scr.style.setProperty('--n', 8);
    for (let i = 0; i < 8; i++) { const d = document.createElement('div'); d.className = 'sr'; scr.appendChild(d); }
    rows = scr.querySelectorAll('.sr');
  }
  const row = rows[n - 1];
  if (row) {
    const sp = document.createElement('span');
    sp.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;letter-spacing:0';
    sp.textContent = '0000000000';
    scr.appendChild(sp);
    const cw = sp.getBoundingClientRect().width / 10 || 7;
    sp.remove();
    const w = row.clientWidth || scr.clientWidth - 4;
    const cols = Math.max(8, Math.floor(w / cw));
    const s = String(txt ?? ''), buf = (right ? '' : row.textContent).padEnd(cols, ' ').slice(0, cols).split('');
    const start = right ? Math.max(0, cols - s.length) : 0;
    for (let i = 0; i < s.length && start + i < cols; i++) buf[start + i] = s[i];
    row.style.letterSpacing = ((w - cols * cw) / cols).toFixed(2) + 'px';
    row.textContent = buf.join('');
  }
}

const MATH_OPS = {
  abs: x => Math.abs(x),
  floor: x => Math.floor(x),
  ceiling: x => Math.ceil(x),
  sqrt: x => { if (x < 0) throw new RTError('Lỗi phép toán: Không thể lấy căn bậc hai (sqrt) của số âm.'); return Math.sqrt(x); },
  sin: x => Math.sin(x * Math.PI / 180),
  cos: x => Math.cos(x * Math.PI / 180),
  tan: x => Math.tan(x * Math.PI / 180),
  asin: x => { if (x < -1 || x > 1) throw new RTError('Lỗi phép toán: Giá trị cho asin phải nằm trong khoảng -1 đến 1.'); return Math.asin(x) * 180 / Math.PI; },
  acos: x => { if (x < -1 || x > 1) throw new RTError('Lỗi phép toán: Giá trị cho acos phải nằm trong khoảng -1 đến 1.'); return Math.acos(x) * 180 / Math.PI; },
  atan: x => Math.atan(x) * 180 / Math.PI,
  ln: x => { if (x <= 0) throw new RTError('Lỗi phép toán: Giá trị cho ln phải lớn hơn 0.'); return Math.log(x); },
  log: x => { if (x <= 0) throw new RTError('Lỗi phép toán: Giá trị cho log phải lớn hơn 0.'); return Math.log10(x); },
  'e ^': x => Math.exp(x),
  '10 ^': x => Math.pow(10, x)
};

function evalNode(el, scope) {
  if (!el) return '';
  if (el.classList.contains('in')) {
    const v = el.textContent.replace(/\u00a0/g, ' ');
    return el.dataset.t === 'n' ? (Number(v.trim()) || 0) : v;
  }
  if (el.classList.contains('bs')) return false;
  if (!el.classList.contains('blk')) return el.textContent.trim();
  const def = el._def || {}, ch = [...hostOf(el).children].filter(c => !c.classList.contains('ic') && c.tagName !== 'svg');
  if (def.rep === 'arg') return scope && def.parts[0] in scope ? scope[def.parts[0]] : 0;
  if (def.rep === 'var') return RT.vars[def.parts[0]] ?? 0;
  if (def.rep === 'list') return (RT.lists[def.parts[0]] || []).join(' ');
  const t = ch.filter(c => c.classList.contains('t0') || (!c.className && c.tagName === 'SPAN')).map(c => c.textContent).join(' ');
  const args = ch.filter(c => c.classList.contains('in') || c.classList.contains('bs') || c.classList.contains('nested') || c.classList.contains('sel'));
  const val = i => evalNode(args[i], scope), num = i => Number(val(i)) || 0, str = i => String(val(i) ?? '');
  if (t.includes('left button')) return RT.btnL;
  if (t.includes('right button')) return RT.btnR;
  if (t.includes('Touch Sensor')) return !$('#extBtn').hidden && str(0) === RT.btnPort ? RT.extBtn : false;
  if (t.includes('encoder value')) return Math.round((RT.motors[str(0)] || {}).enc || 0);
  if (t.includes('Timer')) return Math.round(performance.now() - RT.timer0);
  if (args.length === 2 && ch[1]) {
    const op = ch[1].textContent;
    if (op === '+') return num(0) + num(1);
    if (op === '-') return num(0) - num(1);
    if (op === '*') return num(0) * num(1);
    if (op === '/') { const d = num(1); if (!d) throw new RTError('Lỗi chia cho 0: Không thể thực hiện phép chia cho 0.', el); return num(0) / d; }
    if (op === '>') return num(0) > num(1);
    if (op === '<') return num(0) < num(1);
    if (op === '=') return val(0) === val(1);
    if (op === 'and') return Boolean(val(0)) && Boolean(val(1));
    if (op === 'or') return Boolean(val(0)) || Boolean(val(1));
    if (op === 'mod') { const d = num(1); if (!d) throw new RTError('Lỗi chia cho 0: Không thể lấy phần dư (mod) cho 0.', el); return num(0) % d; }
  }
  if (t.startsWith('not')) return !val(0);
  if (t.startsWith('pick random')) { const a = Math.ceil(num(0)), b = Math.floor(num(1)); return Math.floor(Math.random() * (b - a + 1)) + a; }
  if (t.startsWith('join')) return str(0) + str(1);
  if (t.startsWith('letter')) return str(1)[(num(0) | 0) - 1] || '';
  if (t.startsWith('length of') && args[0] && args[0].dataset && args[0].dataset.vk === 'list') return (RT.lists[str(0)] || []).length;
  if (t.startsWith('length of')) return str(0).length;
  if (t.includes('contains')) {
    if (args[0] && args[0].dataset && args[0].dataset.vk === 'list') return (RT.lists[str(0)] || []).includes(str(1));
    return str(0).includes(str(1));
  }
  if (t.startsWith('round')) return Math.round(num(0));
  if (args[0] && args[0].dataset && args[0].dataset.vk === 'math') {
    const fn = MATH_OPS[str(0)] || MATH_OPS.abs;
    try { return fn(num(1)); } catch (e) { throw new RTError(e.message, el); }
  }
  if (t.includes('Converts the string')) {
    const raw = str(0).trim(), n = Number(raw);
    if (raw === '' || Number.isNaN(n)) throw new RTError(`Lỗi chuyển kiểu: Chuỗi "${str(0)}" không thể chuyển thành số.`, el);
    return n;
  }
  if (t.includes('Converts the number')) return String(num(0));
  if (t.startsWith('item # of')) { const l = RT.lists[str(1)] || []; const i = l.indexOf(str(0)); return i < 0 ? 0 : i + 1; }
  if (t.startsWith('item')) {
    const l = RT.lists[str(1)] || [], idx = num(0) | 0;
    if (idx < 1 || idx > l.length) throw new RTError(`Lỗi danh sách: Vị trí ${idx} nằm ngoài phạm vi danh sách "${str(1)}".`, el);
    return l[idx - 1];
  }
  return 0;
}

async function execChain(head, rid, scope, depth = 0) {
  if (depth > 200) throw new RTError('Lỗi gọi khối tự tạo: Gọi lồng nhau quá sâu (có thể bị lặp vô tận).', head);
  for (let b = head; b && RT.on && RT.id === rid; b = b._next) {
    await execBlock(b, rid, scope, depth);
  }
}

async function execBlock(b, rid, scope, depth = 0) {
  if (!RT.on || RT.id !== rid) return;
  b.classList.add('glow');
  try {
    const def = b._def || {}, ch = [...hostOf(b).children];
    const args = ch.filter(c => c.classList.contains('in') || c.classList.contains('bs') || c.classList.contains('nested') || c.classList.contains('sel'));
    const val = i => evalNode(args[i], scope), num = i => Number(val(i)) || 0, str = i => String(val(i) ?? '');
    const label = ch.filter(c => c.tagName === 'SPAN' && !c.classList.contains('ic') && !c.classList.contains('in') && !c.classList.contains('bs') && !c.classList.contains('sel')).map(c => c.textContent).join(' ');

    if (def.cb) {
      const defBlk = [...wsc.querySelectorAll(':scope>.blk')].find(x => x._def && x._def.define === def.cb);
      if (defBlk && defBlk._next) {
        const sub = {};
        (def.argNames || []).forEach((nm, i) => sub[nm] = val(i));
        await execChain(defBlk._next, rid, sub, depth + 1);
      }
      return;
    }
    if (label.startsWith('wait until')) { while (RT.on && RT.id === rid && !val(0)) await wait(30); return; }
    if (label.startsWith('wait')) { await wait(Math.max(0, num(0) * 1000)); return; }
    if (label.startsWith('repeat until')) { while (RT.on && RT.id === rid && !val(0)) { await execChain(b._in && b._in[0], rid, scope, depth); await wait(16); } return; }
    if (label.startsWith('repeat')) { const n = Math.max(0, num(0) | 0); for (let i = 0; i < n && RT.on && RT.id === rid; i++) { await execChain(b._in && b._in[0], rid, scope, depth); await wait(16); } return; }
    if (label === 'forever') { while (RT.on && RT.id === rid) { await execChain(b._in && b._in[0], rid, scope, depth); await wait(16); } return; }
    if (label.startsWith('if')) {
      const mouth = val(0) ? 0 : 1;
      if (b._in && b._in[mouth]) await execChain(b._in[mouth], rid, scope, depth);
      return;
    }
    if (label === 'Reset timer') { RT.timer0 = performance.now(); return; }
    if (label.startsWith('Reset screen to')) { $('#scr').style.background = str(0); $('#scr').innerHTML = ''; return; }
    if (label.startsWith('Set font size to')) {
      const sz = { default: '11px', medium: '13px', large: '16px', 'extra large': '20px', 'super large': '24px' }[str(0)] || '11px';
      $('#scr').style.fontSize = sz; return;
    }
    if (label.startsWith('Show digit')) { scrLine(num(1), val(0), true); return; }
    if (label.startsWith('Show character')) { scrLine(num(1), val(0), false); return; }
    if (label.startsWith('Play note')) {
      const idx = NOTE_NAMES.indexOf(str(0));
      beep(NOTE_FREQ[idx >= 0 ? idx : 7], true);
      await wait(Math.max(0, num(1) * 1000));
      if (RT.id === rid) beep(0, false);
      return;
    }
    if (label.startsWith('Buzzer')) { beep(880, str(0) === 'ON'); return; }
    if (label.startsWith('set')) { RT.vars[str(0)] = val(1); renderWatchers(); return; }
    if (label.startsWith('change')) { RT.vars[str(0)] = (Number(RT.vars[str(0)]) || 0) + num(1); renderWatchers(); return; }
    if (label.startsWith('add')) { (RT.lists[str(1)] = RT.lists[str(1)] || []).push(val(0)); renderWatchers(); return; }
    if (label.startsWith('delete all of')) { RT.lists[str(0)] = []; renderWatchers(); return; }
    if (label.startsWith('delete')) {
      const l = RT.lists[str(1)] || [], i = (num(0) | 0) - 1;
      if (i < 0 || i >= l.length) throw new RTError(`Lỗi danh sách: Không thể xóa vị trí ${i + 1} trong danh sách "${str(1)}".`, b);
      l.splice(i, 1); renderWatchers(); return;
    }
    if (label.startsWith('insert')) {
      const l = (RT.lists[str(2)] = RT.lists[str(2)] || []), i = (num(1) | 0) - 1;
      if (i < 0 || i > l.length) throw new RTError(`Lỗi danh sách: Không thể chèn vào vị trí ${i + 1} của danh sách "${str(2)}".`, b);
      l.splice(i, 0, val(0)); renderWatchers(); return;
    }
    if (label.startsWith('replace item')) {
      const l = RT.lists[str(1)] || [], i = (num(0) | 0) - 1;
      if (i < 0 || i >= l.length) throw new RTError(`Lỗi danh sách: Không thể thay thế vị trí ${i + 1} của danh sách "${str(1)}".`, b);
      l[i] = val(2); renderWatchers(); return;
    }
    if (label === 'Motor stops') { setMotor(str(0), 0); return; }
    if (label === 'runs at speed for secs') { const p = str(0); setMotor(p, num(1)); await wait(Math.max(0, num(2) * 1000)); if (RT.id === rid) setMotor(p, 0); return; }
    if (label === 'runs at angle speed') { const p = str(0); setMotor(p, num(2), num(1)); while (RT.on && RT.id === rid && RT.motors[p] && RT.motors[p].target) await wait(16); return; }
    if (label === 'Set to run at angle speed') { setMotor(str(0), num(2), num(1)); return; }
    if (label === 'runs at speed') { setMotor(str(0), num(1)); return; }
    if (label === 'Reset encoder value') { if (RT.motors[str(0)]) RT.motors[str(0)].enc = 0; return; }
    await wait(16);
  } catch (e) {
    if (e instanceof RTError) {
      showErr(e.blk || b, e.message);
      stopRun(true);
      return;
    }
    throw e;
  } finally {
    b.classList.remove('glow');
  }
}

function stopRun(keepErr) {
  RT.on = false; RT.id++;
  cancelAnimationFrame(RT.fanRaf); RT.fanRaf = 0;
  beep(0, false);
  document.body.classList.remove('running');
  $('.run').classList.remove('on');
  $('.lcd').classList.remove('on');
  $('#scr').innerHTML = ''; $('#scr').style.background = '';
  document.querySelectorAll('.blk.glow').forEach(b => b.classList.remove('glow'));
  if (!keepErr) clearErr();
}

$('.run .go').addEventListener('click', async () => {
  if (RT.on) return;
  clearErr();
  const hats = [...wsc.querySelectorAll(':scope>.blk')].filter(b => b.dataset.shape === 'hat' && b._def && !b._def.define);
  if (!hats.length) {
    showErr(null, 'Chưa có khối bắt đầu: Hãy kéo khối "C6RCU (task 1)" vào vùng lập trình.');
    return;
  }
  RT.on = true; const rid = ++RT.id; RT.timer0 = performance.now();
  vars.forEach(v => { if (!(v in RT.vars)) RT.vars[v] = 0; });
  lists.forEach(l => { if (!(l in RT.lists)) RT.lists[l] = []; });
  renderWatchers();
  RT.motors = { M1: { speed: 0, target: false, rem: 0, dir: 1, enc: 0 }, M2: { speed: 0, target: false, rem: 0, dir: 1, enc: 0 }, M3: { speed: 0, target: false, rem: 0, dir: 1, enc: 0 } };
  document.body.classList.add('running');
  $('.run').classList.add('on');
  $('.lcd').classList.add('on');
  spinFan();
  await Promise.all(hats.map(h => execChain(h._next, rid, {})));
  if (RT.on && RT.id === rid) {
    await wait(400);
    if (RT.id === rid) ['M1', 'M2', 'M3'].forEach(p => setMotor(p, 0));
  }
});
$('.run .stop').addEventListener('click', () => stopRun(false));
