import {useState} from 'react';
import {Club} from './manage';
import {sponsorsOf} from './sponsors';
import {weekly,wage} from './manage';
// Rincian asal dan pemakaian uang klub.
export function Keuangan({c}:{c:any}){
 const s=c.deal??sponsorsOf(c.teams[c.me].name)[c.sponsor],lose=weekly(c,false),win=weekly(c,true),fans=Math.round(c.fans/500),salary=c.teams[c.me].players.reduce((n:number,p:any)=>n+wage(p),0),other=lose.cost-salary-c.facility*5;
 const row=(a:string,b:string)=><p className="flex justify-between gap-2"><span>{a}</span><b>{b}</b></p>;
 const log=(c.ligaLog??[]).filter((l:any)=>l.s===c.season);
 return <><section className="panel my-2 text-sm"><h2 className="!mt-0">Uang dari liga musim ini: {log.reduce((n:number,l:any)=>n+l.v,0)} juta</h2>
  {log.length?log.map((l:any,i:number)=><p key={i} className="flex justify-between gap-2"><span>Pekan {l.w} vs {l.t} ({l.sc})</span><b>+{l.v}</b></p>):<p>Belum ada. Muncul setelah pertandinganmu berikutnya.</p>}</section>
 <section className="panel my-2 text-sm"><h2 className="!mt-0">Keuangan per pekan (juta)</h2>
  {row('Sponsor tetap','+'+s.weekly)}{row('Bonus sponsor, hanya kalau menang','+'+s.win)}{row('Dari fans (1 juta tiap 500 fans)','+'+fans)}
  {row('Masuk per pekan kalau menang','+'+win.income)}{row('Masuk per pekan kalau kalah','+'+lose.income)}
  <h2>Dibayar saat liga berakhir</h2>
  {row('Gaji pemain','-'+salary)}{row('Pelatih','-'+other)}{row('Perawatan fasilitas','-'+c.facility*5)}{row('Total','-'+lose.cost)}
  <p className="mt-2"><b>Uang liga (di luar hitungan di atas):</b> menang 2-0 = 24, menang 2-1 = 14, kalah 1-2 = 7, kalah 0-2 = 0.</p>
  <p className="mt-2">Cara menambah uang: menangkan laga, tanda tangani sponsor lebih besar (butuh reputasi cukup), juara grand final (+1000), dan ikut turnamen internasional (+2000 kalau juara, +200 kalau tidak). Kalau minus, kurangi biaya pelatih atau pemain mahal.</p></section></>}
const roundOf=(c:any)=>(c.season-1)*9+Math.floor(c.week/3);
// Tawar kontrak sponsor baru.
export function Offer({c,id,save,close}:{c:any;id:number;save:(c:any)=>void;close:()=>void}){
 const s=sponsorsOf(c.teams[c.me].name,roundOf(c))[id],[tries,setTries]=useState(2),[msg,setMsg]=useState('');
 // Uang investasi hanya cair sekali per sponsor tiap musim.
 const key=`${c.season}-${s.name}`,paid=(c.paid??[]).includes(key),inv=(x:number)=>paid?0:Math.round(s.invest*x);
 const sign=(weekly:number,win:number,invest=inv(1))=>{save({...c,sponsor:id,deal:{name:s.name,weekly,win},money:c.money+invest,paid:[...(c.paid??[]),key],trust:70,target:null,news:[`Kontrak ${s.name}: investasi ${invest}, ${weekly}/pekan, +${win} tiap menang`,...c.news].slice(0,15)});close()};
 const ask=(up:number)=>{const chance=Math.max(.1,Math.min(.9,.45+(c.rep-s.rep)/50-up));
  if(Math.random()<chance)return sign(Math.round(s.weekly*(1+up)),Math.round(s.win*(1+up)));
  if(tries<=1){save({...c,blocked:{id,week:c.week+3,season:c.season},news:[`${s.name} membatalkan negosiasi`,...c.news].slice(0,15)});return close()}
  setTries(tries-1);setMsg(`${s.name}: "Terlalu mahal." Sisa ${tries-1} kali tawar.`)};
 return <section className="panel my-2"><p className="font-bold">Negosiasi dengan {s.name}</p>
  <button className="row" onClick={()=>sign(s.weekly,s.win)}>Seimbang: investasi {inv(1)}, {s.weekly}/pekan, +{s.win} menang</button>
  <button className="row" onClick={()=>sign(Math.round(s.weekly*.7),s.win,inv(2))}>Investasi besar: {inv(2)} di awal, {Math.round(s.weekly*.7)}/pekan, +{s.win} menang</button>
  <button className="row" onClick={()=>sign(Math.round(s.weekly*1.2),s.win,inv(.4))}>Pekanan besar: investasi {inv(.4)}, {Math.round(s.weekly*1.2)}/pekan, +{s.win} menang</button>
  <button className="row" onClick={()=>ask(.15)}>Minta naik 15%</button>
  <button className="row" onClick={()=>ask(.35)}>Minta naik 35% (berisiko)</button>
  <button className="row" onClick={close}>Batal</button><p role="status" className="text-amber-300">{msg}</p></section>}
// Sponsor mau pergi: kesempatan terakhir untuk menahannya.
export function Risk({c,save}:{c:any;save:(c:any)=>void}){
 const base=sponsorsOf(c.teams[c.me].name)[c.sponsor],pay=c.deal??base,s={...base,name:c.deal?.name??base.name};
 const out=(why:string)=>save({...c,sponsor:0,deal:null,trust:60,target:null,risk:false,rep:Math.max(0,c.rep-5),blocked:{id:c.sponsor,week:c.week+4,season:c.season},news:[`${s.name} mencabut sponsor. ${why}`,...c.news].slice(0,15)});
 const stay=(extra:object,note:string)=>save({...c,risk:false,...extra,news:[`${s.name} bertahan: ${note}`,...c.news].slice(0,15)});
 return <section className="panel my-2"><p className="font-bold">{s.name}: "Tim sering kalah. Kami berniat mencabut sponsor."</p><p className="text-sm">Kepercayaan sponsor {c.trust}/100</p>
  <button className="row" onClick={()=>stay({trust:45,target:{wins:2,left:3}},'janji 2 menang dari 3 laga')}>Janjikan 2 kemenangan dari 3 laga berikutnya</button>
  <button className="row" onClick={()=>stay({trust:65,deal:{name:s.name,weekly:Math.round(pay.weekly*.7),win:pay.win}},'nilai kontrak turun 30%')}>Tawarkan potong nilai kontrak 30%</button>
  <button className="row" onClick={()=>Math.random()<(c.rep-s.rep)/60+.25?stay({trust:45},'percaya reputasi klub'):out('Argumen Anda ditolak.')}>Bertahan di nilai lama, andalkan reputasi</button>
  <button className="row" onClick={()=>out('Kontrak diakhiri baik-baik.')}>Lepas sponsor ini</button></section>}
// Dipanggil setiap pekan. Sponsor dasar (indeks 0) tidak pernah pergi.
export function sponsorWeek(x:any,won:boolean|null){
 let trust=x.trust??70,target=x.target??null,risk=false,sponsor=x.sponsor,deal=x.deal??null,note='',blocked=x.blocked??null;
 if(won===null||!sponsor)return {trust,target,risk:!!x.risk,sponsor,deal,blocked,note};
 trust=Math.max(0,Math.min(100,trust+(won?8:-14)));
 if(target){target={wins:target.wins-(won?1:0),left:target.left-1};
  if(target.wins<=0){target=null;trust=75;note='Target sponsor tercapai'}
  else if(target.left<target.wins){note=`${deal?.name??sponsorsOf(x.teams[x.me].name)[sponsor].name} pergi karena target gagal`;blocked={id:sponsor,week:x.week+4,season:x.season};sponsor=0;deal=null;target=null;trust=60}}
 else if(!won&&trust<40)risk=true;
 return {trust,target,risk,sponsor,deal,blocked,note}}

// Halaman sponsor: tawaran masuk, negosiasi, dan kontrak berjalan.
export function SponsorTab({c,save}:{c:any;save:(c:any)=>void}){
 const [nego,setNego]=useState(0),list=sponsorsOf(c.teams[c.me].name,roundOf(c)),cur=c.sponsor>0?{name:c.deal?.name??list[c.sponsor].name}:null,deal=c.deal??list[c.sponsor];
 const blocked=(i:number)=>c.blocked?.id===i&&c.blocked.season===c.season&&c.week<c.blocked.week;
 return <>
  {cur?<section className="panel my-2"><b>Sponsor aktif: {cur.name}</b><p className="text-sm">{deal.weekly}/pekan, +{deal.win} tiap menang. Kepercayaan {c.trust??70}/100.</p>
   <button className="row" onClick={()=>save({...c,sponsor:0,deal:null,target:null,risk:false,blocked:{id:c.sponsor,week:c.week+4,season:c.season},news:[`Kontrak ${cur.name} diakhiri`,...c.news].slice(0,15)})}>Akhiri kontrak</button></section>
  :<><h2>Tawaran sponsor masuk</h2><p className="text-sm">Pilih satu untuk dibicarakan. Sponsor besar baru mau menawar kalau reputasimu cukup (sekarang {c.rep}). Tawaran baru masuk di pekan {(Math.floor(c.week/3)+1)*3+1}.</p>
   {nego>0&&<Offer key={nego+'-'+roundOf(c)} c={c} id={nego} save={save} close={()=>setNego(0)}/>}
   {list.map((s,i)=>i===0?null:<button key={i} className="row" disabled={c.rep<s.rep||blocked(i)} onClick={()=>setNego(i)}><span>{s.name}<small className="block">{blocked(i)?`Baru mau bicara pekan ${c.blocked.week+1}`:c.rep<s.rep?`Terkunci, butuh reputasi ${s.rep}`:'Siap dibicarakan'}</small></span><span>investasi {s.invest}, {s.weekly}/pekan</span></button>)}</>}
  <Keuangan c={c}/>
  <details className="panel my-2"><summary>Sponsor tim lain</summary>{c.teams.map((t:any)=><p key={t.name} className="text-sm mt-1"><b>{t.name}</b>: {sponsorsOf(t.name).slice(1).map(s=>s.name).join(', ')}</p>)}</details></>}
