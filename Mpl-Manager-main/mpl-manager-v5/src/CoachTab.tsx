import {useState} from 'react';
import {COACHES} from './coaches';
import {ovr} from './data';
// Pelatih: rekrut lewat negosiasi, kontrak per musim, ada permintaan, bisa dipecat.
const makeReq=(c:any)=>{const five=c.teams[c.me].players.slice(0,5),p=[...five].sort((a:any,b:any)=>ovr(a)-ovr(b))[0];
 return Math.random()<.7?{role:p.role,min:Math.min(92,ovr(p)+3)}:{facility:Math.min(5,c.facility+1)}};
const reqText=(r:any)=>!r?'':r.facility?`Tingkatkan fasilitas latihan ke level ${r.facility}`:`Datangkan pemain ${r.role} dengan OVR minimal ${r.min}`;
const done=(c:any,r:any)=>!r||(r.facility?c.facility>=r.facility:c.teams[c.me].players.slice(0,5).some((p:any)=>p.role===r.role&&ovr(p)>=r.min));
export default function CoachTab({c,save}:{c:any;save:(c:any)=>void}){
 const [region,setRegion]=useState('ID'),[pick,setPick]=useState(0),[req,setReq]=useState<any>(null),[msg,setMsg]=useState(''),[sure,setSure]=useState(false);
 const id=c.teams[c.me].coach??0,d=c.coachDeal,old=d?.expired?d:null;
 const mine=c.games.filter((g:any)=>g.a===c.me||g.b===c.me).slice(-3),streak=mine.length===3&&mine.every((g:any)=>g.winner!==c.me);
 const set=(coach:number,extra:object,note:string)=>{save({...c,...extra,teams:c.teams.map((t:any,i:number)=>i===c.me?{...t,coach}:t),news:[note,...c.news].slice(0,15)});setPick(0);setSure(false);setMsg(note)};
 const hire=(n:number,salary:number,r:any)=>{const fee=salary*3;if(c.money<fee)return setMsg(`Kas kurang: butuh ${fee} juta.`);
  set(n,{money:c.money-fee,coachDeal:{id:n,salary,req:r,season:c.season}},`${COACHES[n].name} resmi jadi pelatih (tanda tangan ${fee} juta, gaji ${salary} juta)`)};
 const fire=()=>{const pay=streak?0:(d?.salary??COACHES[id].cost);set(0,{money:c.money-pay,coachDeal:null},`${COACHES[id].name} dipecat${pay?`, kompensasi ${pay} juta`:''}`)};
 const k=COACHES[pick];
 return <><h2>Pelatih</h2>
  {id>0&&<section className="panel my-2 text-sm"><b>{COACHES[id].name}</b><p>+{COACHES[id].boost} kekuatan, gaji {d?.salary??COACHES[id].cost} juta. Kontrak sampai akhir musim {d?.season??c.season}.</p>
   {d?.req&&<p>Permintaan: {reqText(d.req)} {done(c,d.req)?'(sudah dipenuhi)':'(belum dipenuhi)'}</p>}
   {streak&&<p className="text-amber-300">Kalah 3 kali beruntun. Pelatih bisa dipecat tanpa kompensasi.</p>}
   <button className="row" onClick={()=>sure?fire():setSure(true)}>{sure?`Yakin? Pecat (${streak?0:(d?.salary??COACHES[id].cost)} juta)`:'Pecat pelatih'}</button></section>}
  {old&&id===0&&(()=>{const ok=done(c,old.req),salary=old.salary+(ok?0:2);return <section className="panel my-2 text-sm"><b>Kontrak {COACHES[old.id].name} habis</b>
   <p>{ok?'"Permintaan saya sudah dipenuhi, saya mau lanjut."':`"Permintaan saya belum dipenuhi (${reqText(old.req)}). Saya minta gaji ${salary} juta."`}</p>
   <button className="row" onClick={()=>hire(old.id,salary,makeReq(c))}>Perpanjang 1 musim: gaji {salary}, tanda tangan {salary*3} juta</button>
   <button className="row" onClick={()=>set(0,{coachDeal:null},`${COACHES[old.id].name} dilepas`)}>Lepas</button></section>})()}
  {id===0&&<><div className="flex gap-1">{['ID','PH','MY'].map(r=><button key={r} className={`row justify-center! ${region===r?'sel':''}`} onClick={()=>{setRegion(r);setPick(0)}}>MRL {r}</button>)}</div>
   {pick>0&&<section className="panel my-2 text-sm"><b>{k.name}</b><p>"Saya mau bergabung, tapi ada permintaan: {reqText(req)} sebelum kontrak diperpanjang."</p>
    <button className="row" onClick={()=>hire(pick,k.cost,req)}>Setuju: gaji {k.cost}, tanda tangan {k.cost*3} juta</button>
    <button className="row" onClick={()=>hire(pick,k.cost+2,null)}>Tanpa permintaan: gaji {k.cost+2}, tanda tangan {(k.cost+2)*3} juta</button>
    <button className="row" onClick={()=>setPick(0)}>Batal</button></section>}
   {COACHES.map((x,i)=>x.region!==region?null:<button key={i} className="row" onClick={()=>{setPick(i);setReq(makeReq(c));setMsg('')}}><span>{x.name}{x.region!==String(c.league).toUpperCase()&&<small className="block">Impor</small>}</span><span>+{x.boost}, gaji {x.cost}</span></button>)}</>}
  {id>0&&<p className="text-sm">Untuk ganti pelatih, pecat dulu yang sekarang.</p>}
  <p role="status" className="text-amber-300">{msg}</p></>}
