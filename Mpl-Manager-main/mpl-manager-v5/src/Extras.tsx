import {useEffect,useState} from 'react';
export const TERRAIN=[{name:'Dangerous Grass',tac:1},{name:'Broken Walls',tac:1},{name:'Flying Cloud',tac:3},{name:'Expanding Rivers',tac:2}];
export function MapDraw({onDone}:{onDone:(t:number)=>void}){
 const [n,setN]=useState(0),[final]=useState(()=>Math.floor(Math.random()*4)),done=n>=16+final;
 useEffect(()=>{if(done)return;const t=setTimeout(()=>setN(n+1),60+n*9);return()=>clearTimeout(t)},[n]);
 return <><h2>Acak map</h2>{TERRAIN.map((t,i)=><p key={t.name} className={'row num text-3xl '+(n%4===i?'sel':'')}>{t.name}</p>)}
  <button className="btn mt-4" disabled={!done} onClick={()=>onDone(final)}>{done?'Lanjut ke draft':'Mengacak…'}</button></>}
// [jawaban, reputasi, fans, moral, blunder]
type A=[string,number,number,number,boolean?];
const Q=(win:boolean):[string,A[]][]=>[
 [win?'Kemenangan tadi terasa mudah?':'Kenapa tim Anda kalah?',win?[['Lawan tetap kuat, kami hanya lebih siap.',3,0,1],['Mudah sekali, seperti latihan.',-8,600,0,true],['Kredit untuk para pemain.',1,200,4]]:[['Itu tanggung jawab saya sebagai manajer.',3,0,3],['Pemain saya bermain sangat buruk.',-8,-300,-10,true],['Draft kami bisa lebih baik.',1,0,-1]]],
 ['Bagaimana performa pemain kunci Anda?',[['Konsisten, tapi masih bisa berkembang.',2,0,2],['Dia satu-satunya yang layak di tim ini.',-6,200,-8,true],['Ini kerja lima orang, bukan satu.',2,0,3]]],
 ['Ada pesan untuk lawan berikutnya?',[['Kami menghormati siapa pun lawannya.',3,0,0],['Siapkan alasan kalian dari sekarang.',-7,1200,1,true],['Sampai jumpa di Land of Down.',0,500,1]]]];
export function Interview({win,onDone}:{win:boolean;onDone:(rep:number,fans:number,morale:number,blunder:string)=>void}){
 const [picked,setPicked]=useState<A[]>([]),q=Q(win)[picked.length];
 const pick=(a:A)=>{const all=[...picked,a];if(all.length<3)return setPicked(all);onDone(all.reduce((n,x)=>n+x[1],0),all.reduce((n,x)=>n+x[2],0),all.reduce((n,x)=>n+x[3],0),all.find(x=>x[4])?.[0]??'')};
 return <><h2>Konferensi pers, pertanyaan {picked.length+1} dari 3</h2><p className="panel my-2 text-xl">{q[0]}</p>{q[1].map(a=><button key={a[0]} className="row" onClick={()=>pick(a)}>{a[0]}</button>)}</>}
