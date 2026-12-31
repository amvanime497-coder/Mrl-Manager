// Class, lane, matchup, dan instruksi pelatih. Data hero tidak diubah.
import {HEROES,Hero,ovr,Team,ACTIVE_MAP} from './data';
export const LANES5=['EXP','Jungle','Mid','Gold','Roam'];
const SUPPORT=['Estas','Rafaelle','Anjela','Florin','Digie','Nanna','Matilda'];
export const klass=(h:Hero)=>SUPPORT.some(s=>h.name.startsWith(s))?'Support':(['Fighter','Assassin','Mage','Marksman','Tank'] as const)[h.cls];
// Rating cocok 0-100 per lane: [EXP, Jungle, Mid, Gold, Roam].
const FIT:Record<string,number[]>={Fighter:[85,70,35,65,45],Assassin:[55,90,60,50,30],Mage:[35,30,90,55,55],Marksman:[30,40,45,95,20],Tank:[65,55,30,15,90],Support:[20,10,55,15,95]};
export const laneFit=(h:Hero,r:number)=>h.role===r?100:FIT[klass(h)][r];
export const PLAN={team:'',style:1,focus:0,gold:0};
export const STYLE=['Agresif','Seimbang','Main late'],FOCUS=['Gold','EXP','Mid','Boss'],GOLDPLAN=['Farming aman','Tekan lawan','Split push'];
// Kurva kekuatan Gold laner menurut tipe.
export const goldCurve=(h:Hero,min:number)=>{const k=klass(h);return k==='Marksman'?(min<8?-6:min<15?0:8):k==='Fighter'?(min<8?5:min<15?4:-4):2};
// Selisih satu lane (positif = side 0 unggul). Jungler dan Roamer membantu lane.
export function laneEdge(T:Team[],picks:number[][],r:number,min:number){
 const v=(s:number)=>{const h=HEROES[picks[s][r]],o=HEROES[picks[1-s][r]],p=T[s].players[r];
  let x=ovr(p)+(laneFit(h,r)-80)*.15+((h.cls+1)%5===o.cls?4:0);
  if(r===3){x+=goldCurve(h,min);const roam=HEROES[picks[s][4]];if(h.cls===3&&['Tank','Support'].includes(klass(roam)))x+=2}
  if(r===0||r===2||r===3)x+=(ovr(T[s].players[1])+ovr(T[s].players[4])-160)*.08;
  if(T[s].name===PLAN.team){if([3,0,2][PLAN.focus]===r)x+=3;if(r===3&&PLAN.gold<2)x+=PLAN.gold===1?(min<10?3:-2):(min<10?-1:2)}
  return x};
 return v(0)-v(1)}
// Tambahan kekuatan tim: rata-rata keunggulan lane plus gaya main.
export function teamEdge(T:Team[],picks:number[][],side:number,min:number){
 let v=[0,2,3].reduce((a,r)=>a+laneEdge(T,picks,r,min),0)/8*(side?-1:1);
 if(T[side].name===PLAN.team){if(PLAN.style===0)v+=min<10?3:-2;if(PLAN.style===2)v+=min<12?-3:3}
 return v}
export function warnings(ids:number[]){const k=ids.filter(i=>i>=0).map(i=>klass(HEROES[i]));if(k.length<5)return [];
 const out:string[]=[],magic=k.filter(x=>x==='Mage'||x==='Support').length,phys=k.filter(x=>['Fighter','Assassin','Marksman'].includes(x)).length;
 if(!k.some(x=>x==='Tank'||x==='Fighter'))out.push('Komposisi tanpa frontline.');
 if(!magic||!phys)out.push(`Damage hanya satu jenis (${magic?'magic':'physical'}).`);return out}
// Flex pick: lane dipastikan setelah draft, pilih susunan dengan rating tertinggi.
export function arrange(ids:number[]){let best=ids,top=-1;const go=(cur:number[],rest:number[])=>{if(!rest.length){const s=cur.reduce((a,i,r)=>a+(HEROES[i]?laneFit(HEROES[i],r):0),0);if(s>top){top=s;best=cur}return}rest.forEach((x,n)=>go([...cur,x],rest.filter((_,m)=>m!==n)))};go([],ids);return best}
// Nilai pilihan AI. Hanya memakai ban dan pick yang sudah terlihat.
export function aiScore(i:number,lane:number,mine:number[],theirs:number[],pool:number[]){const h=HEROES[i],k=klass(h),have=mine.map(x=>klass(HEROES[x]));
 let v=h.power+(laneFit(h,lane)-80)*.3+(pool.includes(i)?5:0)+theirs.filter(x=>(h.cls+1)%5===HEROES[x].cls).length*3;
 if(k==='Tank'&&!have.includes('Tank'))v+=4;if(k==='Mage'&&!have.includes('Mage'))v+=3;
 if((ACTIVE_MAP.id===1&&k==='Assassin')||(ACTIVE_MAP.id===2&&(k==='Tank'||k==='Assassin')))v+=2;
 return v+Math.random()*3}
