import {FACE} from './faceMap';
// Portrait 2D gaya anime, orisinal, digambar di perangkat.
import {HEROES} from './data';
const C=new Map<string,HTMLCanvasElement>(),U=new Map<string,string>();
const set=(s:string)=>new Set(s.split(','));
const FEM=set("Alise,Anjela,Aurona,Beatriks,Benedeta,Karmila,Chang'a,Sisi,Edit,Esmeralde,Eudara,Fani,Florin,Freyna,Guinevera,Hanabi,Hylda,Hiranah,Iritel,Iksia,Jawhed,Joi,Kadhita,Kagira,Kalia,Karin,Karri,Kimi,Laila,Lesli,Lolyta,Lunax,Luo Ye,Lilya,Masya,Matilda,Melisa,Miyu,Nanna,Natalya,Novarya,Obsidya,Odetta,Farsha,Rafaelle,Rubi,Selina,Sylvana,Valentin,Veksana,Wanwan,Yva,Zetien,Zusin");
const BULL=set('Minotor,Hylas');
const BEAST=set('Akey,Digie');
const DRAGON=set('Baksia');
const ROBOT=set('Jonson,Atlaz,Grok,X.Bork,Siklops');
const DEMON=set('Argos,Argos,Dirot,Thamus,Helkurt,Phovius,Zask,Glu,Belerik,Kufra');
const OLD=set('Aldos,Balmon,Ban,Barat,Franko,Gorda,Terisla,Tigril');
export function paint(n:string){let c=C.get(n);if(c)return c;c=document.createElement('canvas');c.width=240;c.height=300;const g=c.getContext('2d')!;
 let h=2166136261;for(const x of n)h=Math.imul(h^x.charCodeAt(0),16777619)>>>0;const r=(k:number,s:number)=>(h>>>s)%k;
 const idx=HEROES.findIndex(x=>x.name===n),cls=HEROES[idx]?.cls??0,hue=((idx<0?h:idx)*137)%360;
 // Jenis dan gender ditentukan per nama (cocok persis), bukan awalan.
 const kind=BULL.has(n)?'bull':BEAST.has(n)?'beast':DRAGON.has(n)?'dragon':ROBOT.has(n)?'robot':DEMON.has(n)?'demon':'human';
 const fem=FEM.has(n),old=OLD.has(n);
 const hsl=(d:number,s:number,l:number)=>`hsl(${(hue+d)%360},${s}%,${l}%)`;
 const grad=(a:string,b:string,y0=40,y1=300)=>{const q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,a);q.addColorStop(1,b);return q};
 const D=(d:string,fill:string|CanvasGradient,line=3)=>{const p=new Path2D(d);g.fillStyle=fill;g.fill(p);if(line){g.lineWidth=line;g.lineJoin='round';g.strokeStyle='#140c1c';g.stroke(p)}};
 const main=grad(hsl(0,70,55),hsl(0,70,22),150),trim=grad('#ffe08a','#b77a1e',140),steel=grad('#f5f8ff','#6d7896',20,220);
 // latar dan aura
 g.fillStyle=grad(hsl(180,65,38),'#0d0a1c',0);g.fillRect(0,0,240,300);
 const au=g.createRadialGradient(120,110,10,120,120,150);au.addColorStop(0,hsl(30,100,75));au.addColorStop(1,'transparent');g.fillStyle=au;g.fillRect(0,0,240,300);
 for(let i=0;i<14;i++)D(`M${(h>>>i)%240} ${(i*71)%220} l3 9 9 3-9 3-3 9-3-9-9-3 9-3z`,'#ffffff55',0);
 // senjata di belakang badan
 if(cls===2){D('M196 300L188 90h10l8 210z','#6b4226');g.shadowColor=g.fillStyle=hsl(60,100,70);g.shadowBlur=30;g.beginPath();g.arc(193,72,22,0,7);g.fill();g.shadowBlur=0}
 else if(cls===3)D('M190 20Q250 130 190 260L200 250Q232 135 200 30z',trim);
 else if(cls===4)D('M168 140l64-18v90q-12 44-40 62-24-30-24-62z',steel,4);
 else if(cls===1){D('M28 40Q20 140 70 200l10-12Q44 130 48 60z',steel);D('M212 40q8 100-42 160l-10-12q36-58 32-128z',steel)}
 else if(r(2,3))D('M186 250L172 40l22-30 18 32-10 208z',steel);
 else D('M188 280l-4-200h10l4 200zM190 84q-52-10-40-64 10 30 40 34 30-4 40-34 12 54-40 64z',steel);
 const long=fem,hair=grad(hsl([0,40,180,300][r(4,7)],75,r(2,9)?68:30),hsl(300,60,22),20,230);
 if(kind==='human'&&long)D(r(2,11)?'M62 96Q50 30 122 34t62 72q4 80 26 132-40-6-52-30l-70 4q-18 30-52 30 30-60 26-142z':'M66 90Q60 32 120 34t56 60l40 30q18 60-10 110 2-60-34-84l-10-30H74l-20 60z',hair);
 // badan, zirah, bahu
 D('M30 300q4-100 52-122l38-10 38 10q50 22 52 122z',main,4);
 D('M92 182l28 66 28-66-28 14z',trim);D('M112 214l8-12 8 12-8 14z',hsl(180,100,70),2);
 const pad=['M20 232q0-58 70-52l-8 40z','M12 214l34-16 2-28 20 22 24-8-10 40z','M24 236Q10 160 46 150q-4 26 44 38l-6 34z'][r(3,13)];
 D(pad,trim,4);g.save();g.translate(240,0);g.scale(-1,1);D(pad,trim,4);g.restore();
 D('M104 150h32v36l-16 10-16-10z','#b9785c');
 const skin=kind==='human'?['#ffe0c7','#f4c29c','#cf8f66','#ffd4b8'][r(4,15)]:kind==='bull'?'#9a6343':kind==='beast'?'#f3efe8':kind==='dragon'?'#4bb07a':kind==='robot'?'#aab6c8':'#c3a0e0';
 const horn=()=>{D('M82 70Q30 66 34 14q14 34 62 32z',trim);D('M158 70q52-4 48-56-14 34-62 32z',trim)};
 if(kind==='bull'||kind==='demon'||kind==='dragon')horn();
 if(kind==='beast'){D('M58 66a26 26 0 1 1 40-24z','#2a2430');D('M182 66a26 26 0 1 0-40-24z','#2a2430')}
 if(kind==='human')D('M74 92q0-50 46-50t46 50q-2 44-24 62l-22 16-22-16q-22-18-24-62z',skin);
 else if(kind==='robot')D('M70 66l24-24h52l24 24v66l-28 34H98l-28-34z',grad(skin,'#56627a',40,170),4);
 else D('M66 90q4-52 54-52t54 52l-14 54-22 26h-36l-22-26z',skin,4);
 D('M146 62q22 20 18 56-6 30-24 40 14-48 6-96z','#00000022',0);
 // mata
 const eye=hsl(150,95,55),ey=kind==='robot'?98:104;
 if(kind==='beast'){D('M80 92q22-18 30 12-18 24-30-12z','#2a2430',0);D('M160 92q-22-18-30 12 18 24 30-12z','#2a2430',0)}
 for(const s of[-1,1]){g.save();g.translate(120+s*23,ey);g.scale(s,1);
  if(kind==='human'){D('M-13 0Q0-13 14-4 10 11-2 11T-13 0z','#fff',0);D('M-6-6h11v12q-6 6-11 0z',eye,0);D('M-3-3h5v7h-5z','#140c1c',0);D('M-15-2Q0-17 17-7L14-2Q0-10-13 1z','#140c1c',0);D('M0-5h4v4H0z','#fff',0);D(fem?'M-12-19q14-7 28 0':'M-13-22l30-6-2 7z',fem?'#0000':'#3a2430',2)}
  else{g.shadowColor=eye;g.shadowBlur=16;D('M-12-3L13-10 8 6-6 6z',eye,0);g.shadowBlur=0}g.restore()}
 if(kind==='human'){D('M117 122l6 2-5 4z','#c98a70',0);D(fem?'M108 140q12 10 24 0-12 4-24 0z':'M108 142l24-3',fem?'#c2476a':'#0000',2)}
 if(kind==='bull'){D('M88 130q32-16 64 0 4 34-32 36t-32-36z','#d6a57f');D('M102 142h10v8h-10zM128 142h10v8h-10z','#3a2018',0);D('M106 154q14 28 28 0','#0000',5)}
 if(kind==='beast'){D('M96 130q24-14 48 0-2 30-24 32t-24-32z','#fff');D('M110 130h20l-10 12z','#140c1c')}
 if(kind==='dragon'||kind==='demon'){D('M94 138q26 14 52 0l-10 14-8-6-8 10-8-10-8 6z','#fff');D('M120 40l12 26-12 16-12-16z',trim)}
 if(kind==='robot'){D('M84 134h72v18H84z','#1c2233');D('M96 134v18m16-18v18m16-18v18m16-18v18','#0000',3)}
 // rambut depan / hiasan kepala
 if(kind==='human'){
  D(['M70 100Q58 28 124 30q58 4 48 70l-14-32-6 26-18-36-8 30-20-32-4 34-18-16z','M70 104Q62 34 120 34t52 58l-12-8q-50 4-66-30-4 32-24 50z','M72 90l-10-34 22 6 2-38 24 22 20-30 8 32 34-12-10 28 14 20-30-8q-30 6-74 14z'][fem?r(2,17):r(3,17)],hair);
  D('M92 50q22-14 50-4','#0000',2);
  if(r(3,19)===0&&!old)D('M84 56l10-30 14 18 12-28 12 28 14-18 10 30q-36-14-72 0z',trim);
  else if(old)D('M76 122q44 16 88 0l-8 26-36 20-36-20z',main)}
 const vg=g.createRadialGradient(120,140,80,120,150,200);vg.addColorStop(0,'transparent');vg.addColorStop(1,'#000a');g.fillStyle=vg;g.fillRect(0,0,240,300);
 C.set(n,c);return c}
export const artUrl=(n:string)=>{let u=U.get(n);if(!u)U.set(n,u=paint(n).toDataURL('image/webp',.88));return u};

// Gambar sendiri di public/faces/<nama-hero>.(webp|png|jpg|svg)
const EXT=['webp','png','jpg','svg'];
export const faceUrls=(n:string)=>[...(FACE[n]?[`/faces/${FACE[n]}`]:[]),...EXT.map(e=>`/faces/${n.toLowerCase().replace(/[^a-z0-9]+/g,'-')}.${e}`)];
export function loadFace(n:string,done:()=>void){const urls=faceUrls(n),img=new Image();let i=0;
 img.onload=()=>{const c=paint(n),g=c.getContext('2d')!,s=Math.max(c.width/img.width,c.height/img.height),w=img.width*s,h=img.height*s;
  g.clearRect(0,0,c.width,c.height);g.drawImage(img,(c.width-w)/2,(c.height-h)/2,w,h);done()};
 img.onerror=()=>{if(++i<urls.length)img.src=urls[i]};img.src=urls[0]}
