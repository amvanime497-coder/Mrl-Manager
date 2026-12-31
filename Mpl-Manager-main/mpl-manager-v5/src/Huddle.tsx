// Ruang ganti (jeda antar game). Semua pertanyaan diambil dari game yang baru dimainkan.
import {useState} from 'react';
import {HEROES} from './data';
import {counters,Ev} from './engine';
export type Plan={orders:string[];plan:number[];weak:number;alt:number;threat:number;tactic:number};
// say = pendapat + pertanyaan pemain. opts[0] = jawaban yang dia mau.
// tags = perintah yang dijalankan tim di game berikutnya, sesuai urutan opts.
type Q={who:string;say:string;opts:string[];no:string;tags?:string[]};
type P={label:string;mine:number[];theirs:number[];players:string[];lost:boolean;events:Ev[];onNext:(p:Plan)=>void};

function build({mine,theirs,players,lost,events}:P){
 const used=[...mine,...theirs];
 const weak=[...mine].sort((a,b)=>HEROES[a].power-HEROES[b].power)[0],W=HEROES[weak];
 const alt=HEROES.map((_,i)=>i).filter(i=>HEROES[i].role===W.role&&!used.includes(i)).sort((a,b)=>HEROES[b].power-HEROES[a].power)[0]??-1;
 const threat=[...theirs].sort((a,b)=>HEROES[b].power-HEROES[a].power)[0],T=HEROES[threat].name,hit=mine.find(i=>counters(HEROES[threat],HEROES[i]));
 const count=(f:(e:Ev)=>boolean)=>events.filter(f).length;
 const last=events[events.length-1],lordUs=count(e=>e.type==='lord'&&e.side===0),lordThem=count(e=>e.type==='lord'&&e.side===1),ambush=count(e=>!!e.ambush&&e.side===1);
 const [k,ek]=last.kills;
 const macro:Q=lordThem>lordUs?{who:players[1],tags:['lord','skiplord','skiplord'],say:`Tadi Lord mereka ambil ${lordThem} kali, kita cuma ${lordUs}. Game depan kita jaga pit lebih awal, ya?`,opts:['Iya, kumpul di pit sebelum Lord muncul.','Biarkan Lord, fokus farming.','Lord tidak penting, kejar kill saja.'],no:'Kalau Lord dibiarkan lagi, turret kita habis. Kumpul di pit duluan, bang.'}
  :lordUs>0?{who:players[1],tags:['lord','skiplord','lord'],say:`Lord kita dapat ${lordUs} kali tadi. Pola objektifnya dipertahankan, kan?`,opts:['Pertahankan, set vision lalu ambil Lord.','Ganti, tidak usah ambil Lord.','Lord sendirian saja biar cepat.'],no:'Cara tadi sudah jalan, bang. Set vision dulu baru ambil Lord bareng.'}
  :{who:players[1],tags:['turtle','noturtle','noturtle'],say:'Tadi tidak sempat dapat Lord. Game depan Turtle kita jadikan prioritas biar unggul gold?',opts:['Prioritaskan Turtle, semua siap rotasi.','Turtle kasih saja ke lawan.','Jungler ambil sendiri, yang lain farming.'],no:'Kalau Turtle lepas lagi, gold kita ketinggalan. Rotasi bareng saja, bang.'};
 const other:Q=ambush>0?{who:players[3],tags:['guard','',''],say:`Saya kena sergap dari semak ${ambush} kali tadi. Boleh Roamer jaga saya lebih sering?`,opts:['Boleh, Roamer temani dan cek semak.','Jaga diri sendiri saja.','Kamu pindah ke jungle lawan.'],no:'Sendirian saya gampang diculik, bang. Minta Roamer cek semak dulu.'}
  :lost?{who:players[3],say:`Kill kita ${k}, mereka ${ek}. Jujur saya masih kepikiran. Kita santai dulu sebentar, ya?`,opts:['Tarik napas. Game tadi sudah lewat.','Pikirkan terus kesalahanmu.','Kalau begini lagi kamu dicadangkan.'],no:'Kalau ditekan saya tambah tegang, bang. Kasih saya tenang sebentar.'}
  :{who:players[3],say:`Menang kill ${k}-${ek}! Tapi serinya belum selesai. Kita tetap serius, kan?`,opts:['Tetap fokus, anggap skor masih kosong.','Santai, mereka sudah habis.','Coba hero aneh buat hiburan.'],no:'Jangan remehkan mereka, bang. Fokus seperti game pertama.'};
 const list:Q[]=[
  {who:players[W.role]??players[0],say:`Bang, ${W.name} tadi kurang terasa. Game depan ${alt>=0?`ganti ${HEROES[alt].name}`:'ganti hero lain'}, boleh?`,opts:[alt>=0?`Boleh, pakai ${HEROES[alt].name}.`:'Boleh, ganti hero.',`Tidak, tetap ${W.name}.`,'Terserah saja nanti di draft.'],no:`Saya tidak nyaman pakai ${W.name} lagi, bang. ${alt>=0?`${HEROES[alt].name} lebih pas.`:'Ganti saja.'}`},
  {who:players[4],say:`${T} mereka bahaya${hit!==undefined?`, meng-counter ${HEROES[hit].name} kita`:''}. Kita ban atau ambil duluan?`,opts:[`Ban atau ambil ${T}.`,`Biarkan ${T} lepas.`,'Fokus hero kita saja.'],no:`Kalau ${T} lepas lagi kita repot, bang. Ban atau ambil duluan.`},
  lost?{who:players[2],tags:['ambush','',''],say:'Tadi kita sering masuk satu-satu. Gimana kalau pakai taktik Ambush, sembunyi di semak lalu war bareng?',opts:['Setuju, Ambush dan war bareng.','Tetap masuk satu-satu yang agresif.','Split push sendiri-sendiri.'],no:'Masuk sendiri-sendiri itu yang bikin kalah, bang. Ambush saja.'}
   :{who:players[2],say:'Rotasi kita tadi sudah jalan. Lanjut pakai 1-2-2 standar, ya?',opts:['Lanjut 1-2-2 standar.','Ubah total ke 4-1 split push.','Semua kumpul di satu lane terus.'],no:'Jangan diubah dulu, bang. 1-2-2 tadi sudah enak.'},
  macro,other,
  {who:players[2],say:'Kalau base lawan sudah terbuka, kita langsung fokus hancurkan base, ya?',opts:['Hancurkan base.','Kejar kill dulu.','Farming camp dulu.'],tags:['base','kill','farm'],no:'Kalau ditunda mereka bisa bertahan lagi, bang. Langsung base saja.'}];
 return {weak,alt,threat,list:list.map(q=>({...q,order:[0,1,2].sort(()=>Math.random()-.5)}))}}

export default function Huddle(p:P){
 const [{weak,alt,threat,list}]=useState(()=>build(p));
 const [plan,setPlan]=useState<number[]>([]),[orders,setOrders]=useState<string[]>([]),[reply,setReply]=useState('');
 const n=plan.length,q=list[n];
 return <><h2>Ruang ganti</h2>
  <p role="status" className="text-amber-300 my-2">{reply}</p>
  {q?<section className="panel"><small>Pertanyaan {n+1} dari {list.length}</small><p className="my-1"><b>{q.who}:</b> "{q.say}"</p>
   {q.order.map(k=><button key={n+'-'+k} className="row" onClick={()=>{setPlan([...plan,k?-1:1]);setOrders([...orders,q.tags?.[k]??'']);setReply(`${q.who}: "${k?q.no:'Oke bang, setuju. Sesuai yang saya mau.'}"`)}}>{q.opts[k]}</button>)}</section>
  :<button className="btn" onClick={()=>p.onNext({orders:orders.filter(Boolean),plan,weak,alt,threat,tactic:p.lost?3:1})}>{p.label}</button>}</>}
