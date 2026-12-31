import {sponsorsOf} from './sponsors';
import {Team,Player,ROLES,ovr} from './data';
import {COACHES} from './coaches';
export {COACHES};
export type Club={teams:Team[];me:number;money:number;fans:number;rep:number;season:number;news:string[];market:Player[];sponsor:number;facility:number};
const r=(a:number,b:number)=>a+Math.floor(Math.random()*(b-a+1));
const NICK='Arvo,Bima,Cakra,Dewo,Elang,Fajar,Gilang,Hanz,Ivan,Jojo,Kenzo,Lukaz,Miko,Nando,Oscar,Panji,Qiu,Rafly,Satria,Tyo,Ucup,Vito,Wira,Xander,Yudha,Zayn,Azka,Bryan,Ciko,Dafa,Ega,Farrel,Ghani,Haikal,Iqbal,Jevan,Keanu,Levi,Marvel,Nathan'.split(',');
export function freshName(used:Set<string>=new Set()){let n=NICK[r(0,NICK.length-1)],k=2;const base=n;while(used.has(n))n=base+' '+k++;return n}
// Gaji dibayar sekali di akhir liga: maksimal 5 juta, superstar (OVR 85+) 10 juta.
export const wage=(p:Player)=>ovr(p)>=85?10:Math.min(5,Math.max(2,Math.round((ovr(p)-45)/8)+1));
export const price=(p:Player)=>Math.max(50,(ovr(p)-50)*20+Math.max(0,p.pot-ovr(p))*5);
// Nilai jual: pemain yang direkrut tidak bisa dijual lebih mahal dari biaya belinya (mencegah gandakan uang).
export const sellValue=(p:Player)=>Math.min(price(p),(p as Player&{buy?:number}).buy??Infinity);
export function rookie(role:string,base=r(48,68),age=r(16,22)):Player{const a=()=>Math.min(95,base+r(-6,6));
 const p={name:freshName(),role,mech:a(),sense:a(),team:a(),cons:a(),mental:a(),comm:a(),xp:a(),pot:r(base+6,97),age,years:r(1,3),salary:0};
 p.salary=wage(p);return p}
const fill=(p:Player):Player=>({...p,age:p.age??r(17,26),years:p.years??r(1,3),salary:wage(p)});
const newMarket=()=>ROLES.flatMap(role=>[rookie(role),rookie(role),rookie(role,r(65,78),r(21,29))]);
// Melengkapi karier lama tanpa menghapus progres.
export const upgrade=<T extends Club>(c:T):T=>({...c,sponsor:c.sponsor??0,facility:c.facility??1,market:c.market??newMarket(),teams:c.teams.map(t=>({...t,coach:t.coach??0,players:t.players.map(fill)}))});
const withPlayers=(t:Team,i:number,p:Player)=>({...t,players:t.players.map((q,k)=>k===i?p:q)});
// from = -1 untuk pemain bebas. Pemain menggantikan cadangan di role yang sama.
export function sign<T extends Club>(c:T,from:number,idx:number):T|string{
 const p=from<0?c.market[idx]:c.teams[from].players[idx],fee=from<0?wage(p)*4:price(p);
 if(c.rep<ovr(p)-35)return `${p.name} menolak: reputasi minimal ${ovr(p)-35}.`;
 if(c.money<fee)return `Kas kurang. Butuh ${fee} juta.`;
 const out=c.teams[c.me].players.findIndex((q,i)=>i>=5&&q.role===p.role);
 if(out<0)return 'Tidak ada cadangan di role ini. Taruh pemain yang ingin dilepas di bangku cadangan.';
 const old=c.teams[c.me].players[out];
 const teams=c.teams.map((t,k)=>k===c.me?withPlayers(t,out,{...p,years:2,salary:wage(p)}):k===from?withPlayers(t,idx,old):t);
 const market=from<0?c.market.map((q,i)=>i===idx?old:q):c.market;
 return {...c,teams,market,money:c.money-fee,news:[`Transfer: ${p.name} bergabung, ${old.name} dilepas`,...c.news].slice(0,15)}}
export function renew<T extends Club>(c:T,i:number):T|string{const p=c.teams[c.me].players[i],fee=wage(p)*6;
 if(c.money<fee)return `Kas kurang. Butuh ${fee} juta.`;
 return {...c,money:c.money-fee,teams:c.teams.map((t,k)=>k===c.me?withPlayers(t,i,{...p,years:Math.min(4,p.years+1),salary:wage(p)}):t)}}
// Biaya naik level: 25, 35, 45, 55 juta.
export const upCost=(level:number)=>Math.min(55,15+level*10);
export function build<T extends Club>(c:T):T|string{const cost=upCost(c.facility);
 if(c.facility>=5)return 'Fasilitas sudah maksimal.';if(c.money<cost)return `Kas kurang. Butuh ${cost} juta.`;
 return {...c,money:c.money-cost,facility:c.facility+1}}
export function weekly(c:Club,win:boolean|null){const t=c.teams[c.me],s=(c as any).deal??sponsorsOf(t.name)[c.sponsor];
 const income=s.weekly+(win?s.win:0)+Math.round(c.fans/500);
 const cost=t.players.reduce((n,p)=>n+wage(p),0)+((c as any).coachDeal?.salary??COACHES[t.coach??0].cost)*(t.coach?1:0)+c.facility*5;
 return {income,cost}}
export function train(p:Player,facility:number,focus=0):Player{if(ovr(p)>=p.pot||Math.random()>.12+facility*.07)return p;
 const k=(['mech','sense','team','cons','mental','comm','xp'] as const);const a=focus?k[[0,0,1,2,4][focus]]:k[r(0,6)],b=k[r(0,6)];const q={...p};q[a]=Math.min(99,q[a]+2);q[b]=Math.min(99,q[b]+1);return q}
export function endSeason<T extends Club>(c:T):T{const news:string[]=[];
 // Nama pemain tidak pernah diganti otomatis; kontrak yang habis diperpanjang.
 const teams=c.teams.map((t,k)=>({...t,players:t.players.map(old=>{let p={...old,age:old.age+1,years:old.years-1};
  if(p.age>27)p={...p,mech:p.mech-r(0,3),cons:p.cons-r(0,2),xp:Math.min(99,p.xp+1)};
  if(p.years<=0){p.years=k===c.me?1:2;if(k===c.me)news.push(`Kontrak ${p.name} diperpanjang otomatis 1 musim`)}return p})}));
 // Pemain pinjaman kembali.
 for(const p of ((c as any).loans??[]) as Player[]){teams[c.me]={...teams[c.me],players:[...teams[c.me].players,{...p,age:p.age+1}]};news.push(`${p.name} kembali dari masa pinjaman`)}
 // Kontrak pelatih habis tiap akhir musim.
 const d=(c as any).coachDeal,id=c.teams[c.me].coach??0;if(id){teams[c.me]={...teams[c.me],coach:0};news.push(`Kontrak pelatih ${COACHES[id].name} habis, perpanjang di menu Klub`)}
 return {...c,...(id?{coachDeal:{id,salary:d?.salary??COACHES[id].cost,req:d?.req??null,expired:true}}:{}),teams,loans:[],off:undefined,market:newMarket(),season:c.season+1,news:[...news,...c.news].slice(0,15)}}
