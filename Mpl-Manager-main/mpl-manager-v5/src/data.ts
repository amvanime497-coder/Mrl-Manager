// Semua nama tim dan pemain di game ini adalah nama samaran; atribut hanya angka simulasi.
import {ROSTERS} from './rosters';
export const ROLES=['EXP','Jungler','Mid','Gold','Roamer'] as const;
export const ACTIVE_MAP={id:-1};
export const MAPS=[
 {id:0,name:'Emberfall Rift',desc:'Erupsi tiap menit ke-3 selama 30 detik.'},
 {id:1,name:'Skyveil Dominion',desc:'Jalur awan: rotasi 30% lebih cepat.'},
 {id:2,name:'Shardwood Hollow',desc:'Semak lebat: hero tersembunyi kecuali musuh ikut masuk.'},
 {id:3,name:'Abyssal Throne',desc:'Air pasang tiap menit ke-3: river melambat 30% dan pusaran menarik hero.'}
] as const;
export const CLASSES=['Fighter','Assassin','Mage','Marksman','Tank'] as const;
const L=(id:string,name:string,t:string)=>({id,name,teams:t.split(',')});
export const LEAGUES=[
 L('id','MRL Indonesia S18','Team Likuid ID,Natus Vincera,Alter Eco,Bigatron by Vitalis,EVOX,ONIX,Dewa Unite Esports,RRK Hosi,Geek Fun ID'),
 L('ph','MRL Philippines','Team Likuid PH,Team Falkon PH,Aurona Gaming PH,ONIX Philippines,TNK Pro Team,Twisted Mines PH,Omega Esports,AP.Brent'),
 L('my','MRL Malaysia','Selangor Red Titans,Team Ray,Team Vamoz,RRK Tora,Bigatron MY by VIS,Team Flaz,Invictos Gaming,AK Esports'),
 L('kh','MRL Cambodia','Galaxi Legenz,CFW Gaming,Burn x Flaz,See You Sun,Impuniti KH,Vigor Apez'),
 L('mena','MRL MENA','Team Falkon,Twisted Mines,Geekey Esports,Team Okupy,Fire Flax,Ulvhednar'),
 L('latam','Liga LATAM','RRK Akira,Viva Keid Stars,Arena 77,Entiti7,Influx Rage,Bestya'),
 L('cn','Liga China','YBNGAME,DianFengYaoGui,Guangzhu Gaming,Wolvez'),
 L('eeca','Liga EECA','Team Spirits,Virtos.pro,Deus Volt,Insillo')];
export type Player={name:string;role:string;mech:number;sense:number;team:number;cons:number;mental:number;comm:number;xp:number;pot:number;age:number;years:number;salary:number;cond?:number;morale?:number;apps?:number;mvp?:number};
export type Team={name:string;players:Player[];coach?:number;bonus?:number};
export type Hero={name:string;role:number;cls:number;power:number};
const r=(a:number,b:number)=>a+Math.floor(Math.random()*(b-a+1));
const mplRoster:Record<string,{role:string;name:string;rating:number}[]>= {
 'Team Likuid ID':[
  {role:'EXP',name:'Aren',rating:84},{role:'Jungler',name:'Kavyn',rating:83},{role:'Mid',name:'Drechal',rating:82},{role:'Gold',name:'Kavan',rating:84},{role:'Roamer',name:'Leon',rating:82},{role:'Mid',name:'Anevar',rating:78}],
 'Natus Vincera':[
  {role:'EXP',name:'Keras',rating:82},{role:'Jungler',name:'Jusua',rating:83},{role:'Mid',name:'Jezay',rating:80},{role:'Gold',name:'Zaon',rating:81},{role:'Roamer',name:'Aphru',rating:82},{role:'EXP',name:'Pab',rating:77},{role:'Jungler',name:'Anduru',rating:81}],
 'Alter Eco':[
  {role:'EXP',name:'Nyna',rating:85},{role:'Jungler',name:'Afen',rating:82},{role:'Mid',name:'Delvin',rating:81},{role:'Gold',name:'Dengarai',rating:82},{role:'Roamer',name:'Alaksander',rating:82},{role:'Jungler',name:'Rayz',rating:80},{role:'Mid',name:'Helim',rating:78},{role:'Roamer',name:'Ivenn',rating:77}],
 'Bigatron by Vitalis':[
  {role:'EXP',name:'Shugan',rating:86},{role:'Jungler',name:'Neel',rating:87},{role:'Mid',name:'Murenno',rating:86},{role:'Gold',name:'EMON',rating:88},{role:'Roamer',name:'Fen',rating:85},{role:'Flex',name:'Megel',rating:79}],
 'EVOX':[
  {role:'EXP',name:'Randi',rating:83},{role:'Jungler',name:'Albrat',rating:87},{role:'Mid',name:'Rezah',rating:82},{role:'Gold',name:'Erlen',rating:84},{role:'Roamer',name:'Moiza',rating:83},{role:'EXP',name:'Vhal',rating:78},{role:'Mid',name:'DreanW',rating:79}],
 'ONIX':[
  {role:'EXP',name:'Lotpyi',rating:87},{role:'Jungler',name:'Kywri',rating:91},{role:'Mid',name:'S O N Z',rating:89},{role:'Gold',name:'Kalar',rating:90},{role:'Roamer',name:'Keboi',rating:88},{role:'Roamer',name:'Semwel',rating:79},{role:'Mid',name:'Kelua',rating:78}],
 'Dewa Unite Esports':[
  {role:'EXP',name:'QEUN',rating:83},{role:'Jungler',name:'Hezlei',rating:83},{role:'Mid',name:'Okte',rating:82},{role:'Gold',name:'Meybi',rating:84},{role:'Roamer',name:'Itushi Kaisu',rating:83},{role:'Roamer',name:'Sheny',rating:78},{role:'Flex',name:'RoL Gud',rating:77}],
 'RRK Hosi':[
  {role:'EXP',name:'Lench',rating:82},{role:'Jungler',name:'Damonkyte',rating:88},{role:'Mid',name:'Ranz',rating:83},{role:'Gold',name:'Koroki',rating:82},{role:'Roamer',name:'Idung',rating:83},{role:'Mid',name:'Kley',rating:81},{role:'Jungler',name:'Jusua',rating:78},{role:'Gold',name:'Artor',rating:78},{role:'Gold',name:'Hebiel',rating:77},{role:'Roamer',name:'Excalent99',rating:77}],
 'Geek Fun ID':[
  {role:'EXP',name:'Mersal',rating:83},{role:'Jungler',name:'Nezara',rating:82},{role:'Mid',name:'E B O I',rating:85},{role:'Gold',name:'KanzySky',rating:83},{role:'Roamer',name:'Franzi',rating:81},{role:'EXP',name:'Fabry',rating:77},{role:'Jungler',name:'Meykid',rating:78},{role:'Roamer',name:'AodiTzy',rating:79}]
};
export const makePlayer=(name:string,role:string,base:number):Player=>{const v=(d:number)=>Math.max(55,Math.min(96,base+d));return {name,role,mech:v(r(-2,3)),sense:v(r(-3,3)),team:v(r(-2,2)),cons:v(r(-3,2)),mental:v(r(-2,3)),comm:v(r(-2,2)),xp:v(r(-4,2)),pot:Math.min(97,base+r(3,9)),age:r(18,27),years:r(1,5),salary:Math.max(4,Math.round((base-55)/3)),cond:92,morale:72}};
// Nama fiktif untuk tim atau posisi cadangan yang rosternya belum terverifikasi.
const A=['Ar','Bi','Ca','Di','El','Fa','Gi','Hi','Iq','Ja','Ka','Lu','Mi'],B=['ko','zen','rex','van','mir','dra','nix','lo','ray','sei'];
const fake=(n:number)=>A[n%13]+B[Math.floor(n/13)%10];
export const makeTeams=(league:string):Team[]=>LEAGUES.find(l=>l.id===league)!.teams.map((n,t)=>{
 if(league==='id'&&mplRoster[n])return {name:n,players:mplRoster[n].map(p=>makePlayer(p.name,p.role,p.rating)),coach:1};
 const seed=LEAGUES.slice(0,LEAGUES.findIndex(l=>l.id===league)).reduce((v,l)=>v+l.teams.length,0)+t,real=ROSTERS[n];
 if(!real)return {name:n,players:[...ROLES,...ROLES].map((role,i)=>makePlayer(fake(seed*10+i),role,i<5?78+r(-5,5):70+r(-6,4)))};
 const [base,list]=real,players=list.split(',').map((x,i)=>{const [name,role]=x.split(':');return makePlayer(name,role??ROLES[i],base+(i<5?r(-2,2):-6))});
 ROLES.forEach((role,i)=>{if(!players.slice(5).some(p=>p.role===role))players.push(makePlayer(fake(seed*10+i),role,68+r(-4,4)))});
 return {name:n,players};
});
export const HEROES:Hero[]=[
// Daftar hero mengacu pada katalog Legenda Arena; role di sini adalah lane utama untuk kebutuhan draft simulator.
`Aldos, Alfa, Alukard, Argos, Arlod, Badong, Balmon, Ban, Benedeta, Chow, Sisi, Dirot, Esmeralde, Freyna, Guinevera, Hylda, Hiranah, Jawhed, Khalid, Lapu-Lapo, Leomor, Lukaz, Martin, Masya, Minsitar, Pakito, Phovius, Rubi, Sylvana, Soran, Sin, Terisla, Thamus, Uranos, X.Bork, Yu Chong, Zilung`,
`Amon, Aulos, Barat, Baksia, Fani, Fredin, Gusian, Hanzu, Harlei, Hayabuza, Helkurt, Joi, Yulian, Karin, Lanselot, Leng, Natalya, Nolah, Rojer, Sabre, Suyo, Yi San-sin, Yen`,
`Alise, Aurona, Sesilion, Chang'a, Siklops, Eudara, Faramiz, Gorda, Harits, Kadhita, Kagira, Luo Ye, Lunax, Lilya, Nanna, Novarya, Odetta, Farsha, Selina, Vail, Valentin, Valor, Veksana, Xaviar, Yva, Zask, Zusin, Zetien, Dora`,
`Beatriks, Brodi, Brono, Klaud, Klint, Granjer, Hanabi, Iritel, Iksia, Karri, Kimi, Laila, Lesli, Melisa, Miyu, Moskof, Natan, Obsidya, Popol dan Kupa, Wanwan`,
`Akey, Anjela, Atlaz, Belerik, Karmila, Cip, Digie, Edit, Estas, Florin, Franko, Gatotkoco, Glu, Grok, Hylas, Jonson, Kaza, Kalia, Kufra, Lolyta, Marsel, Matilda, Minotor, Rafaelle, Tigril`
].flatMap((g,role)=>g.split(',').map((name,i)=>({name:name.trim(),role,cls:(i+role)%5,power:72+(i*7+role*3)%17})));
// Meta hero untuk simulasi.
const META:Record<string,number>={Freyna:97,Hiranah:96,Atlaz:96,Pakito:95,Marsel:94,Fani:93,Uranos:92,Nolah:92,Belerik:91,Barat:91,Karmila:91,Selina:90,Eudara:90,Melisa:90,Zusin:90,Rafaelle:89,Klaud:89,Aulos:89,Matilda:89,Minotor:88};
HEROES.forEach(h=>h.power=META[h.name]??Math.min(84,h.power));
export const ovr=(p:Player)=>Math.round((p.mech+p.sense+p.team+p.cons+p.mental+p.comm+p.xp)/7);
