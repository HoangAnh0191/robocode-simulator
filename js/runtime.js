/* ===== runtime.js: chạy mô phỏng chương trình trên robot ===== */
const RT = { on: false, id: 0, vars: {}, lists: {}, timer0: 0, btnL: false, btnR: false, osc: null, ac: null };
const wait = ms => new Promise(r => setTimeout(r, ms));
const NOTE_FREQ = [
  262, 294, 330, 349, 392, 440, 494,
  523, 587, 659, 698, 784, 880, 988,
  1047, 1175, 1319, 1397, 1568, 1760, 1976
];

/* Nút trái/phải trên robot */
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
    sp.style.cssText = 'position:absolute;visibility:hidden;white-space:pre';
    sp.textContent = '0000000000';
    scr.appendChild(sp);
    const cw = sp.getBoundingClientRect().width / 10 || 7;
    sp.remove();
    const cols = Math.max(8, Math.floor((row.clientWidth || scr.clientWidth - 10) / cw));
    const s = String(txt ?? ''), buf = row.textContent.padEnd(cols, ' ').slice(0, cols).split('');
    const start = right ? Math.max(0, cols - s.length) : 0;
    for (let i = 0; i < s.length && start + i < cols; i++) buf[start + i] = s[i];
    row.style.justifyContent = '';
    row.textContent = buf.join('');
  }
}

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
  if (t.includes('Timer')) return Math.round(performance.now() - RT.timer0);
  if (args.length === 2 && ch[1]) {
    const op = ch[1].textContent;
    if (op === '+') return num(0) + num(1);
    if (op === '-') return num(0) - num(1);
    if (op === '*') return num(0) * num(1);
    if (op === '/') return num(1) ? num(0) / num(1) : 0;
    if (op === '>') return num(0) > num(1);
    if (op === '<') return num(0) < num(1);
    if (op === '=') return str(0) === str(1);
    if (op === 'and') return Boolean(val(0)) && Boolean(val(1));
    if (op === 'or') return Boolean(val(0)) || Boolean(val(1));
    if (op === 'mod') return num(1) ? num(0) % num(1) : 0;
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
  if (t.includes('Converts the string')) return Number(str(0)) || 0;
  if (t.includes('Converts the number')) return String(num(0));
  if (t.startsWith('item # of')) { const l = RT.lists[str(1)] || []; const i = l.indexOf(str(0)); return i < 0 ? 0 : i + 1; }
  if (t.startsWith('item')) { const l = RT.lists[str(1)] || []; return l[(num(0) | 0) - 1] ?? ''; }
  return 0;
}

async function execChain(head, rid, scope) {
  for (let b = head; b && RT.on && RT.id === rid; b = b._next) {
    await execBlock(b, rid, scope);
  }
}

async function execBlock(b, rid, scope) {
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
        await execChain(defBlk._next, rid, sub);
      }
      return;
    }
    if (label.startsWith('wait until')) { while (RT.on && RT.id === rid && !val(0)) await wait(30); return; }
    if (label.startsWith('wait')) { await wait(Math.max(0, num(0) * 1000)); return; }
    if (label.startsWith('repeat until')) { while (RT.on && RT.id === rid && !val(0)) { await execChain(b._in && b._in[0], rid, scope); await wait(16); } return; }
    if (label.startsWith('repeat')) { const n = Math.max(0, num(0) | 0); for (let i = 0; i < n && RT.on && RT.id === rid; i++) { await execChain(b._in && b._in[0], rid, scope); await wait(16); } return; }
    if (label === 'forever') { while (RT.on && RT.id === rid) { await execChain(b._in && b._in[0], rid, scope); await wait(16); } return; }
    if (label.startsWith('if')) {
      const mouth = val(0) ? 0 : 1;
      if (b._in && b._in[mouth]) await execChain(b._in[mouth], rid, scope);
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
    if (label.startsWith('set')) { RT.vars[str(0)] = val(1); return; }
    if (label.startsWith('change')) { RT.vars[str(0)] = (Number(RT.vars[str(0)]) || 0) + num(1); return; }
    if (label.startsWith('add')) { (RT.lists[str(1)] = RT.lists[str(1)] || []).push(val(0)); return; }
    if (label.startsWith('delete all of')) { RT.lists[str(0)] = []; return; }
    if (label.startsWith('delete')) { const l = RT.lists[str(1)] || [], i = (num(0) | 0) - 1; if (i >= 0 && i < l.length) l.splice(i, 1); return; }
    if (label.startsWith('insert')) { const l = (RT.lists[str(2)] = RT.lists[str(2)] || []); l.splice(Math.max(0, (num(1) | 0) - 1), 0, val(0)); return; }
    if (label.startsWith('replace item')) { const l = RT.lists[str(1)] || [], i = (num(0) | 0) - 1; if (i >= 0 && i < l.length) l[i] = val(2); return; }
    await wait(16);
  } finally {
    b.classList.remove('glow');
  }
}

function stopRun() {
  RT.on = false; RT.id++;
  beep(0, false);
  document.body.classList.remove('running');
  $('.run').classList.remove('on');
  $('.lcd').classList.remove('on');
  $('#scr').innerHTML = ''; $('#scr').style.background = '';
  document.querySelectorAll('.blk.glow').forEach(b => b.classList.remove('glow'));
}

$('.run .go').addEventListener('click', () => {
  if (RT.on) return;
  RT.on = true; const rid = ++RT.id; RT.timer0 = performance.now();
  RT.vars = Object.fromEntries(vars.map(v => [v, 0]));
  RT.lists = Object.fromEntries(lists.map(l => [l, []]));
  document.body.classList.add('running');
  $('.run').classList.add('on');
  $('.lcd').classList.add('on');
  const hats = [...wsc.querySelectorAll(':scope>.blk')].filter(b => b.dataset.shape === 'hat' && b._def && !b._def.define);
  hats.forEach(h => execChain(h._next, rid, {}));
});
$('.run .stop').addEventListener('click', stopRun);
