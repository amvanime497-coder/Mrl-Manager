import {useState} from 'react';
import {ovr,Player} from './data';
import {Renew} from './Season';
import {Prestasi} from './Prestasi';
import Transfer from './Transfer';
import CoachTab from './CoachTab';
import {SponsorTab} from './Sponsor';
import {Club,sign,renew,build,upCost,weekly,wage,price} from './manage';
export default function Manage<T extends Club>({c,save}:{c:T;save:(x:T)=>void}){
 const [tab,setTab]=useState('Transfer'),[from,setFrom]=useState(-1),[msg,setMsg]=useState('');
 const f=weekly(c,null);
 const apply=(x:T|string,ok:string)=>{if(typeof x==='string')setMsg(x);else{save(x);setMsg(ok)}};
 const info=(p:Player)=><span>{p.name}, {p.role}<small className="block">OVR {ovr(p)}, pot {p.pot}, {p.age} th, kontrak {p.years} musim, gaji {wage(p)}</small></span>;
 return <>
  <p className="my-2">Kas {c.money} juta. Masuk per pekan {f.income}. Dibayar di akhir liga {f.cost}.</p>
  <div className="flex gap-1">{['Transfer','Kontrak','Sponsor','Klub'].map(t=><button key={t} className={`row justify-center! ${tab===t?'sel':''}`} onClick={()=>{setTab(t);setMsg('')}}>{t}</button>)}</div>
  <p role="status" className="text-amber-300 min-h-7">{msg}</p>
  {tab==='Transfer'&&<Transfer c={c} save={save}/>}
  {tab==='Kontrak'&&<Renew c={c} save={save}/>}
  {tab==='Sponsor'&&<SponsorTab c={c} save={save}/>}
  {tab==='Klub'&&<><CoachTab c={c} save={save}/>
   <h2>Fasilitas latihan, level {c.facility}</h2><button className="btn" disabled={c.facility>=5} onClick={()=>apply(build(c),'Fasilitas ditingkatkan.')}>Tingkatkan ({upCost(c.facility)} juta)</button>
   <Prestasi awards={(c as any).awards} history={(c as any).history}/></>}
 </>}