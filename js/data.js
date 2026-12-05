/* ===== data.js: hằng số, icon, dữ liệu khối lệnh, danh mục ===== */
const $=q=>document.querySelector(q);
const NS='http://www.w3.org/2000/svg';
/* ===== Icon thanh danh mục ===== */
const I=b=>`<svg viewBox="0 0 20 20">${b}</svg>`;
const ICO={
 c6rcu:I('<rect width="20" height="20" rx="5" fill="#7b58e2"/><rect x="6" y="3.5" width="8" height="13" rx="2" fill="none" stroke="#fff" stroke-width="2"/>'),
 c6rcuA:I('<rect x="5" y="2" width="10" height="16" rx="2.6" fill="none" stroke="#7b58e2" stroke-width="2.4"/><path d="M7.6 14.6h4.8" stroke="#7b58e2" stroke-width="2" stroke-linecap="round"/>'),
 motor:I('<circle cx="10" cy="10" r="9" fill="#3d8bf5"/><circle cx="10" cy="10" r="3.2" fill="#fff"/><circle cx="10" cy="4.6" r="1.6" fill="#fff"/><circle cx="10" cy="15.4" r="1.6" fill="#fff"/><circle cx="4.6" cy="10" r="1.6" fill="#fff"/><circle cx="15.4" cy="10" r="1.6" fill="#fff"/>'),
 dmotor:I('<circle cx="10" cy="10" r="9" fill="#ff5fa0"/><g fill="#fff"><circle cx="6.5" cy="6.5" r="1.5"/><circle cx="13.5" cy="6.5" r="1.5"/><circle cx="10" cy="10" r="1.5"/><circle cx="6.5" cy="13.5" r="1.5"/><circle cx="13.5" cy="13.5" r="1.5"/></g>'),
 show:I('<path d="M1.5 10C4 5.5 16 5.5 18.5 10 16 14.5 4 14.5 1.5 10Z" fill="#9a67f5"/><circle cx="10" cy="10" r="3.4" fill="#fff"/><circle cx="10" cy="10" r="1.7" fill="#7b4fe0"/>'),
 play:I('<rect x="1.5" y="1.5" width="17" height="17" rx="4.5" fill="#f6b4ec"/><path d="M7.5 5.5 14 10 7.5 14.5Z" fill="#e458c8"/>'),
 sensor:I('<rect x="2" y="2" width="9" height="16" rx="2.5" fill="#2b8ae6"/><rect x="4.5" y="4.5" width="4" height="4" rx="1" fill="#fff"/><path d="M13.5 7.5q2 2.5 0 5M16 5.5q4 4.5 0 9" fill="none" stroke="#2b8ae6" stroke-width="1.6" stroke-linecap="round"/>'),
 wifi:I('<path d="M2 7.5q8-7 16 0M5 11q5-4.5 10 0M8 14.4q2-1.7 4 0" fill="none" stroke="#1fb6ee" stroke-width="2" stroke-linecap="round"/><circle cx="10" cy="17" r="1.4" fill="#1fb6ee"/>'),
 control:I('<circle cx="10" cy="10" r="9" fill="#ff9a1f"/><circle cx="10" cy="10" r="4.2" fill="none" stroke="#fff" stroke-width="2.2"/>'),
 ops:I('<rect x="1" y="1" width="18" height="18" rx="4" fill="#e1f5ea"/><path d="M4 6h5M6.5 3.5v5M11.5 6h5M4 14h5M11 12.5l5 3M16 12.5l-5 3" stroke="#3cc08a" stroke-width="1.6" stroke-linecap="round" fill="none"/>'),
 vars:I('<path d="M3 3l14 14M17 3 3 17" stroke="#ff7a1f" stroke-width="4.5" stroke-linecap="round"/>'),
 myb:I('<path d="M3 5h4a2.2 2.2 0 1 1 4.4 0H15v4a2.2 2.2 0 1 1 0 4.4V17H3Z" fill="#ee4b5e"/>'),
 track:I('<rect x="1.5" y="6" width="17" height="8" rx="2.5" fill="#1fb6ee"/><rect x="3" y="9" width="14" height="2.5" rx="1" fill="#fff"/>')
};
const EXT='<svg width="24" height="24" viewBox="0 0 24 24"><path d="M3 18h7M3 12h5M14 8h7" stroke="#7b58e2" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="18" r="2.6" fill="none" stroke="#7b58e2" stroke-width="2"/><path d="M17 12h4M14 4v8" stroke="#7b58e2" stroke-width="2.2" stroke-linecap="round"/></svg>';
const EYE='<svg viewBox="0 0 24 24"><path d="M1.5 12C5 6 19 6 22.5 12 19 18 5 18 1.5 12Z" fill="#fff"/><circle cx="12" cy="12" r="4.8" style="fill:var(--bc)"/><circle cx="12" cy="12" r="2" fill="#fff"/></svg>';

/* ===== Dữ liệu khối lệnh theo từng mục ===== */
const IC={
 eye:EYE,
 dm:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#fff"/><g style="fill:var(--bc)"><circle cx="8" cy="8" r="1.8"/><circle cx="16" cy="8" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="8" cy="16" r="1.8"/><circle cx="16" cy="16" r="1.8"/></g></svg>',
 play:'<svg viewBox="0 0 24 24"><path d="M6 4.5 19.5 12 6 19.5Z" fill="#fff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>',
 sensor:'<svg viewBox="0 0 24 24"><rect x="3" y="2.5" width="11" height="19" rx="3" fill="#fff"/><circle cx="8.5" cy="7.5" r="1.7" style="fill:var(--bc)"/><circle cx="8.5" cy="12.5" r="1.7" style="fill:var(--bc)"/><circle cx="8.5" cy="17" r="1.2" style="fill:var(--bc)"/><path d="M16.5 9q2.4 3 0 6M19.5 6.5q4.4 5.5 0 11" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>',
 wifi:'<svg viewBox="0 0 24 24"><path d="M2.5 9q9.5-8 19 0M6 13q6-5 12 0M9.4 16.6q2.6-2 5.2 0" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="20" r="1.8" fill="#fff"/></svg>'
};
const ARW='<svg class="arw" viewBox="0 0 16 16"><path d="M3 13c0-5 2-7 8-7M8.5 3l3.5 3-3.5 3" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
/* khoảng cách giữa các khối được tính tự động từ toạ độ y (tâm khối) đo trên ảnh mẫu */
const heightOf=d=>d.h||({stack:40,round:38,bool:42,hat:56,c:d.m===2?132:84})[d.shape];
function place(list){let bot=40;list.forEach(d=>{const h=heightOf(d),top=d.shape==='c'?d.y-20:d.y-h/2;d.mt=Math.max(4,Math.round(top-bot));bot=top+h});return list}
const C6=[
 {shape:'hat',mt:13,parts:['C6RCU',{sel:'task 1',vk:'task'}]},
 {shape:'bool',mt:29,parts:['Is left button pressed?']},
 {shape:'bool',mt:6,parts:['Is right button pressed?']},
 {shape:'stack',mt:26,parts:['Reset timer']},
 {shape:'round',mt:15,parts:['Timer (ms)']}
];
const SHOW=[
 {shape:'stack',mt:12,parts:['Reset screen to',{sel:'red',vk:'color'}]},
 {shape:'stack',mt:15,parts:['Set font size to',{sel:'default',vk:'font'}]},
 {shape:'stack',mt:15,parts:['Show digit',{in:10},'on line',{in:1}]},
 {shape:'stack',mt:15,parts:['Show character',{in:'hello'},'on line',{in:1}]}
];
const P1={sel:'P1',t:'pl',vk:'P'};
const DMOTOR=place([
 {shape:'stack',y:73,parts:['Move',{sel:'forward',vk:'dir'},'at speed',{in:50},'for',{in:1},'secs']},
 {shape:'stack',y:127,parts:[{sel:'forward',vk:'dir'},'to move',{in:180},'degrees at',{in:50}]},
 {shape:'stack',y:182,parts:['Move',{sel:'forward',vk:'dir'},'at speed',{in:50}]},
 {shape:'stack',y:236,parts:['Stop moving']},
 {shape:'stack',y:310,parts:['Move at speed of left',{in:50},', right',{in:50},'for',{in:1},'secs']},
 {shape:'stack',y:364,parts:['Move at speed of left',{in:50},', right',{in:50}]},
 {shape:'stack',y:438,parts:['Start with',{in:50},'% left power,',{in:50},'% right power']},
 {shape:'stack',y:492,parts:['Set max power with M1',{in:100},'%, M2',{in:100},'%, M3',{in:100},'%, M4',{in:100},'%']},
 {shape:'stack',y:566,parts:['Set left',{sel:'M1',t:'pl',vk:'M'},'right',{sel:'M2',t:'pl',vk:'M'},'motor rotation to',{sel:'both clockwise',vk:'drot'}]}
]);
const PLAY=place([
 {shape:'stack',y:73,parts:['Play note',{sel:'High Do',vk:'note'},'Hz for',{in:1},'secs']},
 {shape:'stack',y:128,parts:['Buzzer',{sel:'ON',vk:'onoff'}]}
]);
const SENSOR=place([
 {shape:'stack',y:72,parts:['Set Color Lamp',P1,'to',{sel:'yellow',vk:'lamp'}]},
 {shape:'bool',y:146,parts:['Touch Sensor',P1,'pressed?']},
 {shape:'bool',y:213,parts:['Ultrasonic Sensor',P1,'distance',{sel:'<'},{in:10}]},
 {shape:'round',y:261,parts:['Ultrasonic Sensor',P1,'value']},
 {shape:'bool',y:328,parts:['Color Sensor',P1,'detects as',{sel:'red (1)',vk:'csense'}]},
 {shape:'round',y:376,parts:['Color Sensor',P1,'detects',{sel:'R-value'}]},
 {shape:'round',y:424,parts:['Color Sensor',P1,'value']}
]);

const CONTROL=place([
 {shape:'stack',y:75,parts:['wait',{in:1},'seconds']},
 {shape:'c',m:1,arrow:1,y:148,parts:['repeat',{in:10}]},
 {shape:'c',m:1,arrow:1,end:1,y:247,parts:['forever']},
 {shape:'c',m:1,y:360,parts:['if',{bs:1},'then']},
 {shape:'c',m:2,y:459,parts:['if',{bs:1},'then']},
 {shape:'stack',y:601,parts:['wait until',{bs:1}]},
 {shape:'c',m:1,arrow:1,y:657,parts:['repeat until',{bs:1}]}
]);
const O=(shape,y,parts)=>({shape,y,h:34,parts});
const OPERATORS=place([
 O('round',72,[{in:'',n:1},'+',{in:'',n:1}]),O('round',113,[{in:'',n:1},'-',{in:'',n:1}]),O('round',155,[{in:'',n:1},'*',{in:'',n:1}]),O('round',196,[{in:'',n:1},'/',{in:'',n:1}]),
 O('round',257,['pick random',{in:1},'to',{in:10}]),
 O('bool',318,[{in:'',n:1},'>',{in:50}]),O('bool',360,[{in:'',n:1},'<',{in:50}]),O('bool',401,[{in:'',n:1},'=',{in:50}]),
 O('bool',462,[{bs:1},'and',{bs:1}]),O('bool',503,[{bs:1},'or',{bs:1}]),O('bool',545,['not',{bs:1}]),
 O('round',606,['join',{in:'apple'},{in:'banana'}]),O('round',648,['letter',{in:1},'of',{in:'apple'}]),O('round',689,['length of',{in:'apple'}]),
 O('bool',731,[{in:'apple'},'contains',{in:'a'},'?']),
 O('round',792,[{in:'',n:1},'mod',{in:'',n:1}]),O('round',833,['round',{in:'',n:1}]),O('round',895,[{sel:'abs',t:'lt'},'of',{in:'',n:1}]),
 O('round',936,['Converts the string',{in:''},'to a number']),O('round',977,['Converts the number',{in:'',n:1},'to a string'])
]);
IC.motor='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#fff"/><g style="fill:var(--bc)"><circle cx="12" cy="12" r="3"/><circle cx="12" cy="5.8" r="1.9"/><circle cx="12" cy="18.2" r="1.9"/><circle cx="5.8" cy="12" r="1.9"/><circle cx="18.2" cy="12" r="1.9"/></g></svg>';
const M1={sel:'M1',t:'pl',vk:'M'};
const MOTOR=place([
 {shape:'stack',y:71,parts:[M1,'runs at speed',{in:50},'for',{in:1},'secs']},
 {shape:'stack',y:126,parts:[M1,'runs at angle',{in:180},'speed',{in:50}]},
 {shape:'stack',y:181,parts:[M1,'runs at speed',{in:50}]},
 {shape:'stack',y:236,parts:['Motor',M1,'stops']},
 {shape:'stack',y:309,parts:[M1,'runs at constant speed',{in:50}]},
 {shape:'stack',y:364,parts:['Set',M1,'to run at angle',{in:180},'speed',{in:50}]},
 {shape:'stack',y:437,parts:['Set',M1,'to run',{sel:'clockwise',vk:'rot'}]},
 {shape:'stack',y:511,parts:['Reset',M1,'encoder value']},
 {shape:'round',y:566,parts:[M1,'encoder value']}
]);
/* ===== Biến & danh sách (giống Scratch) ===== */
const vars=[],lists=[],LCOL='#ff661a';
function varDefs(){
  const o=[{btn:'Make a Variable',act:'var',mt:14}];
  vars.forEach((n,i)=>o.push({shape:'round',h:30,rep:'var',mt:i?6:9,parts:[n]}));
  if(vars.length){
    const f=vars[0],V={sel:f,vk:'var',t:'vr'};
    o.push({shape:'stack',mt:20,parts:['set',V,'to',{in:0,s:1}]});
    o.push({shape:'stack',mt:13,parts:['change',V,'by',{in:1}]});
  }
  o.push({btn:'Make a List',act:'list',mt:vars.length?16:10});
  lists.forEach((n,i)=>o.push({shape:'round',h:30,rep:'list',color:LCOL,mt:i?6:9,parts:[n]}));
  if(lists.length){
    const L={sel:lists[0],vk:'list',t:'vr'},c=LCOL;
    o.push({shape:'stack',color:c,mt:20,parts:['add',{in:'thing'},'to',L]});
    o.push({shape:'stack',color:c,mt:33,parts:['delete',{in:1},'of',L]});
    o.push({shape:'stack',color:c,mt:14,parts:['delete all of',L]});
    o.push({shape:'stack',color:c,mt:14,parts:['insert',{in:'thing'},'at',{in:1},'of',L]});
    o.push({shape:'stack',color:c,mt:14,parts:['replace item',{in:1},'of',L,'with',{in:'thing'}]});
    o.push({shape:'round',h:34,color:c,mt:31,parts:['item',{in:1},'of',L]});
    o.push({shape:'round',h:34,color:c,mt:4,parts:['item # of',{in:'thing'},'in',L]});
    o.push({shape:'round',h:34,color:c,mt:4,parts:['length of',L]});
    o.push({shape:'bool',h:34,color:c,mt:4,parts:[L,'contains',{in:'thing'},'?']});
  }
  return o;
}
const CBS=[],CBC='#ff6680',CBA='#ff3355';
function cbDefs(){
  const o=[{btn:'Make a Block',act:'block',mt:14}];
  CBS.forEach(cb=>o.push({shape:'stack',color:CBC,cb:cb.id,warp:cb.warp,argNames:cb.parts.filter(p=>p.k!=='l').map(p=>p.t),mt:14,
    parts:cb.parts.map(p=>p.k==='l'?p.t:p.k==='n'?{in:''}:{bs:1})}));
  return o;
}
const defineDef=cb=>({shape:'hat',color:CBC,define:cb.id,parts:['define',...cb.parts.map(p=>p.k==='l'?p.t:{arg:{k:p.k,name:p.t,owner:cb.id}})]});
const CATS=[
 {id:'c6rcu',name:'C6RCU',color:'#7c54e0',row:'#7b58e2',ico:ICO.c6rcu,act:ICO.c6rcuA,icon:'phone',blocks:C6},
 {id:'motor',name:'Motor',color:'#4c97ff',ico:ICO.motor,icon:'motor',blocks:MOTOR},
 {id:'dmotor',name:'Double Motor',color:'#f5439b',ico:ICO.dmotor,tall:1,icon:'dm',blocks:DMOTOR},
 {id:'show',name:'Show',color:'#9a67f5',ico:ICO.show,icon:'eye',blocks:SHOW},
 {id:'play',name:'Play',color:'#d65cd6',ico:ICO.play,icon:'play',blocks:PLAY},
 {id:'sensor',name:'Sensor',color:'#10b4ee',ico:ICO.sensor,icon:'sensor',blocks:SENSOR},
 {id:'control',name:'Control',color:'#ffab19',ico:ICO.control,icon:'none',blocks:CONTROL},
 {id:'operators',name:'Operators',color:'#59c059',ico:ICO.ops,icon:'none',blocks:OPERATORS},
 {id:'variables',name:'Variables',color:'#ff8c1a',ico:ICO.vars,icon:'none',dyn:varDefs,blocks:[]},
 {id:'myblocks',name:'My Blocks',color:'#ff6680',ico:ICO.myb,icon:'none',dyn:cbDefs,blocks:[]}
];
let cur='c6rcu';
