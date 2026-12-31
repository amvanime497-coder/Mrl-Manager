import {useEffect,useRef,useState} from 'react';
// {T} = nama salah satu tim. 40 komentar x 25 akhiran = 1.000 komentar berbeda.
const GOOD=['Gas {T}!','Semangat {T}, kalian bisa','{T} mainnya rapi banget','Draft {T} cakep','Percaya {T} sampai akhir','{T} juara nih','Roamer {T} gacor','Makronya {T} rapi','Jungler {T} dingin banget','Ayo {T}, jangan kasih kendor','Comeback is real, {T}','Mid {T} kelas dunia','{T} kompak parah','Rotasinya {T} enak ditonton','Respect buat {T}','Gold laner {T} farmingnya mulus','Dukung {T} dari Indonesia','{T} tenang banget mainnya','Calon MVP ada di {T}','Bangga sama {T}'];
const BAD=['{T} draftnya ngawur','{T} main apa tidur?','Pulang aja {T}','{T} kebanyakan gaya','Jungler {T} retrinya ke mana?','{T} war mulu gak mikir','Coach {T} ketiduran','{T} cuma jago di scrim','Koper {T} sudah siap tuh','Roamer {T} jalan-jalan doang','{T} takut sama Lord','Gold {T} beban hari ini','{T} overrated','Mana mentalnya {T}?','Rotasi {T} telat terus','{T} dikasih Turtle gratis pun bingung','Fans {T} masih aman?','{T} main kayak ranked subuh','Skill issue {T}','Yah, {T} lagi-lagi blunder'];
const TAIL=['',' 🔥',' 😂',' wkwk',' bang',' cuy',' !!!',' 😭',' 👏',' sih',' anjay',' fix',' parah',' 💀',' gaes',' nih',' loh',' 🙌',' 🤣',' dah',' woy',' beneran',' 😤',' jujur',' 🏆'];
const NAMES=['Budi','Sari','Agus','Dewi','Rizky','Putri','Andi','Nanda','Fajar','Intan','Bayu','Citra','Dimas','Eka','Gilang','Hana','Indra','Joko','Kiki','Lala','Maya','Nino','Oki','Pipit','Raka','Sinta','Tono','Ucup','Vina','Wawan','Yayan','Zaki','Arif','Bella','Candra','Dinda','Farhan','Gita','Iqbal','Juna'];
const HYPE=['SAVAGE DONG','War-nya gila','Merinding liat ini','Kill terus!','Siapa sangka'],OBJ=['LORD LORD LORD','Objektif aman?','Retri retri!','Ini penentuan','Jangan sampai kecolongan'];
const r=(n:number)=>Math.floor(Math.random()*n);
export type Msg={id:number;user:string;text:string;bad:boolean};
export default function Chat({teams,event}:{teams:string[];event?:{type:string}}){
 const [list,setList]=useState<Msg[]>([]),id=useRef(0),deck=useRef<number[]>([]);
 const add=(text:string,bad:boolean)=>{const m={id:id.current++,user:NAMES[r(40)]+'_'+(r(25)+1),text,bad};setList(l=>[m,...l].slice(0,40))};
 useEffect(()=>{const t=setInterval(()=>{if(!deck.current.length)deck.current=[...Array(1000).keys()].sort(()=>Math.random()-.5);const n=deck.current.pop()!,k=Math.floor(n/25),bad=k>=20;add((bad?BAD[k-20]:GOOD[k]).replace('{T}',teams[r(2)])+TAIL[n%25],bad)},650);return()=>clearInterval(t)},[teams[0],teams[1]]);
 useEffect(()=>{const pool=event&&(['fight','gank','base'].includes(event.type)?HYPE:['lord','lordPush','turtle'].includes(event.type)?OBJ:null);if(pool)for(let i=0;i<3;i++)add(pool[r(5)]+TAIL[r(25)],false)},[event]);
 return <section className="panel my-2" aria-label="Live chat"><b>Live chat</b>
  <div className="h-40 overflow-y-auto text-sm mt-1">{list.map(m=><p key={m.id}><b className={m.bad?'text-rose-400':'text-teal-300'}>{m.user}</b> {m.text}</p>)}</div></section>}
