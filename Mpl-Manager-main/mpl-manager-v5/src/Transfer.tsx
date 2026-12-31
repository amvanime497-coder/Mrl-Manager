import {useState} from 'react';
import {ovr,LEAGUES,Team} from './data';
import {LIGA2} from './liga2';
import {top,Stats} from './world';
import {Club,price,wage,sellValue} from './manage';
import {release} from './Offseason';
export default function Transfer<T extends Club>({c,save}:{c:T;save:(x:T)=>void}){
 const [src,setSrc]=useState('free'),[from,setFrom]=useState(-1),[idx,setIdx]=useState<number|null>(null),[stage,setStage]=useState('club'),[offer,setOffer]=useState(0),[ask,setAsk]=useState(0),[fee,setFee]=useState(0),[left,setLeft]=useState(3),[years,setYears]=useState(2),[starter,setStarter]=useState(true),[log,setLog]=useState<string[]>([]),[failed,setFailed]=useState<string[]>([]),[ask2,setAsk2]=useState(''),[sold,setSold]=useState('');
 const w=c as T&{week:number;league:string;world?:Record<string,Team[]>;l2?:Record<string,Stats>},pool:Team[]=src==='home'?c.teams:w.world?.[src]??[];
 if(w.week!==0)return <p className="panel">Jendela transfer ditutup selama liga berjalan. Dibuka lagi sebelum musim baru dimulai.</p>;
 const list=from<0?c.market:pool[from]?.players??[],p=idx===null?null:list[idx];
 const say=(t:string)=>setLog(l=>[...l,t]);
 const demand=(s:boolean)=>wage(list[idx!]);
 const open=(i:number)=>{const q=list[i],free=from<0,a=free?0:Math.round(price(q)*(LIGA2.some(l=>l.id===src)?.5:i<5?1.5:1.1));setIdx(i);setStage(free?'player':'club');setFee(free?wage(q)*4:0);setAsk(a);setOffer(free?wage(q):price(q));setLeft(3);
  setLog([free?`Agen ${q.name}: "Klien saya terbuka. Berapa gajinya?"`:`Manajer ${pool[from]?.name}: "${q.name} ${i<5?'pemain inti kami, tidak murah':'bisa dibicarakan'}. Kami minta ${a} juta."`])};
 const fail=(t:string)=>{const n=left-1;setLeft(n);say(n?t:'Negosiasi gagal. Pintu ditutup untuk jendela ini.');if(!n){setFailed([...failed,p!.name]);setStage('end')}};
 const send=()=>{if(!p)return;say(`Anda: ${offer} juta${stage==='player'?`/musim, ${years} musim, ${starter?'starter':'cadangan'}`:''}`);
  if(stage==='club'){if(offer>=ask){setFee(offer);setStage('player');setOffer(wage(p));setLeft(3);say(`Sepakat ${offer} juta. Sekarang bicara dengan ${p.name}.`)}
   else if(offer>=ask*.75){const n=Math.ceil((ask+offer)/2);setAsk(n);fail(`"Belum cukup. Paling rendah ${n} juta."`)}else fail('"Tawaran itu tidak serius."');return}
  if(!starter&&ovr(p)>=80)return fail(`${p.name}: "Saya mau jadi tim utama."`);const d=demand(starter);if(offer<d)return fail(`${p.name}: "Saya minta minimal ${d} juta per musim."`);
  if(c.money<fee)return say(`Kas kurang: butuh ${fee} juta.`);
  const mine=c.teams[c.me].players;let out=mine.findIndex((q,i)=>i>=5&&q.role===p.role);if(out<0||starter){const s=mine.findIndex((q,i)=>i<5&&q.role===p.role);if(s>=0&&(starter||out<0))out=s}
  if(out<0)return say('Tidak ada pemain di role ini untuk ditukar.');
  const old=mine[out],joined={...p,salary:wage(p),years,buy:fee};
  save({...c,money:c.money-fee,market:from<0?c.market.map((q,i)=>i===idx?old:q):c.market,teams:c.teams.map((t,k)=>k===c.me?{...t,players:t.players.map((q,i)=>i===out?joined:q)}:src==='home'&&k===from?{...t,players:t.players.map((q,i)=>i===idx?old:q)}:t),...(src!=='home'&&from>=0?{world:{...w.world,[src]:pool.map((t,k)=>k===from?{...t,players:t.players.map((q,i)=>i===idx?old:q)}:t)}}:{}),news:[`Transfer: ${p.name} bergabung (${fee} juta), ${old.name} dilepas`,...c.news].slice(0,15)});
  say(`${p.name} resmi bergabung. ${old.name} dilepas.`);setStage('end')};
 const mySquad=c.teams[c.me].players;
 const sell=(q:typeof mySquad[number])=>{if(ask2!==q.name){setAsk2(q.name);return}const v=sellValue(q);setAsk2('');setSold(`${q.name} dijual seharga ${v} juta.`);
  save({...c,money:c.money+v,teams:c.teams.map((t,k)=>k===c.me?{...t,players:release(t.players,q.name)}:t),news:[`Transfer: ${q.name} dijual (${v} juta)`,...c.news].slice(0,15)})};
 if(p)return <section className="panel">{stage!=='end'&&<b>{p.name}, {p.role}, OVR {ovr(p)}</b>}{log.map((t,i)=><p key={i} className="row">{t}</p>)}
  {stage!=='end'&&<><label className="block">{stage==='club'?'Biaya transfer (juta)':'Gaji per musim (juta)'}<input type="number" className="bg-slate-900 p-2 w-full rounded" value={offer} onChange={e=>setOffer(+e.target.value)}/></label>
  {stage==='player'&&<div className="flex gap-2 my-2"><select className="bg-slate-900 p-2 flex-1" value={years} onChange={e=>setYears(+e.target.value)}>{[1,2,3].map(y=><option key={y} value={y}>{y} musim</option>)}</select><select className="bg-slate-900 p-2 flex-1" value={+starter} onChange={e=>setStarter(!!+e.target.value)}><option value={1}>Janji starter</option><option value={0}>Cadangan</option></select></div>}
  <button className="btn mt-2" onClick={send}>Ajukan tawaran</button></>}
  <button className="row mt-2" onClick={()=>setIdx(null)}>Kembali ke daftar</button></section>;
 const choose=(v:string)=>{setSrc(v);setFrom(v==='free'?-1:v==='home'&&c.me===0?1:0)};
 return <><select aria-label="Liga" className="bg-slate-800 p-2 w-full" value={src} onChange={e=>choose(e.target.value)}><option value="free">Pemain bebas</option><option value="home">Liga kamu</option>{LIGA2.map(l=><option key={l.id} value={l.id}>{l.name}</option>)}{LEAGUES.filter(l=>l.id!==w.league).map(l=><option key={l.id} value={l.id}>{l.name}</option>)}</select>
  {src!=='free'&&<select aria-label="Tim" className="bg-slate-800 p-2 w-full mt-1" value={from} onChange={e=>setFrom(+e.target.value)}>{pool.map((t,i)=>(src!=='home'||i!==c.me)&&<option key={i} value={i}>{t.name}</option>)}</select>}
  {w.l2?.[src]&&<p className="panel my-1 text-xs">Bintang: {top(w.l2[src]).slice(0,5).map(p=>`${p.name} (${p.team}, ${p.pts} poin)`).join('; ')}</p>}
  {list.map((q,i)=><button key={i} className="row" disabled={failed.includes(q.name)} onClick={()=>open(i)}><span>{q.name}, {q.role}<small className="block">OVR {ovr(q)}, {q.age} th, gaji {wage(q)}</small></span><span>Nego</span></button>)}
  <h2>Jual pemain</h2>{sold&&<p role="status" className="text-amber-300">{sold}</p>}
  {mySquad.filter(q=>!q.name.startsWith('Akademi')).map(q=><div key={q.name} className="row"><span>{q.name}, {q.role}<small className="block">OVR {ovr(q)}</small></span><button className="text-rose-300" onClick={()=>sell(q)}>{ask2===q.name?'Ketuk lagi untuk jual':`Jual (${sellValue(q)} jt)`}</button></div>)}</>}
