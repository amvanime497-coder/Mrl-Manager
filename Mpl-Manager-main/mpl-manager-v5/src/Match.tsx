import {paint,loadFace} from './art';
import {HEROES} from './data';
import {useEffect,useRef,useState} from 'react';
import Phaser from 'phaser';
import {Result,Ev,TACTICS} from './engine';
import {Avatar,Crest} from './ui';
import {MAPS} from './data';
import {sfx,say,stopVoice,isMuted,setMuted} from './sound';
const BLUE=[54,306],RED=[306,54],COL=[0x45c4ff,0xff5468];
// Tiga lane sama di semua map; yang berbeda tema, lekuk sungai, dan posisi sarang.
const LANES=[[BLUE,[40,40],RED],[BLUE,[180,180],RED],[BLUE,[320,320],RED]];
const THEMES=[
 {bg:0x8a5a36,leaf:[0x6b4a2a,0x8c7a25,0xb09a30],road:0xd6a96e,edge:0x4e2d20,water:0xe85d1f,bend:0,turtle:[255,255],lord:[105,105]},
 {bg:0xaebdd6,leaf:[0x8fa3c4,0xd4deee,0xffffff],road:0xece2c4,edge:0x6775a3,water:0x66bdf0,bend:22,turtle:[105,105],lord:[255,255]},
 {bg:0x14342a,leaf:[0x1f5d3a,0x2f9058,0x48c988],road:0x84a08a,edge:0x17302f,water:0x3a5aa8,bend:-22,turtle:[255,255],lord:[105,105]},
 {bg:0x4a6b66,leaf:[0x8a4a48,0xc2584e,0xe96a5c],road:0xbfbca6,edge:0x2b4a55,water:0x1a7489,bend:12,turtle:[255,255],lord:[105,105]}];
// Posisi camp sisi biru; sisi merah dicerminkan terhadap titik tengah.
const CAMPS:[number,number,string,number][]=[[80,175,'Purple Buff',0x9866ff],[78,235,'Fire Beetle',0xffa23a],[132,170,'Lithowanderer',0x4dffd2],[185,282,'Red Buff',0xff4b3e],[245,295,'Lava Golem',0xc98b5a],[125,285,'Scaled Lizard',0x79d65c],[58,118,'Crab',0xffc857]];
const campPos=(i:number,side:number)=>side?[360-CAMPS[i][0],360-CAMPS[i][1]]:[CAMPS[i][0],CAMPS[i][1]];
const BUSH=[[66,150],[150,66],[210,294],[294,210],[140,185],[220,175],[100,240],[240,100],[60,220],[220,60],[300,140],[140,300],[110,170],[250,190]];
const K=360/1932;
// Koordinat diambil dari gambar map (skala 1932 px).
const TURRETS=[[[257,1159],[240,768],[256,431],[496,1438],[664,1268],[838,1094],[772,1674],[1163,1692],[1500,1675]],[[271,1231],[267,903],[311,604],[535,1411],[717,1235],[861,1078],[701,1661],[1028,1665],[1328,1620]],[[240,1062],[288,705],[230,442],[468,1465],[630,1301],[822,1110],[766,1693],[1053,1644],[1441,1699]],[[305,1140],[244,888],[250,585],[549,1438],[731,1268],[869,1094],[792,1627],[1044,1688],[1347,1682]]];
const ROAD_TOP=[[[240,1150],[240,770],[260,430],[400,260],[770,240],[1160,255]],[[270,1230],[267,903],[311,604],[604,312],[903,268],[1231,270]],[[240,1062],[288,705],[230,442],[300,310],[491,232],[879,290],[1165,240]],[[305,1140],[244,888],[250,585],[340,370],[584,250],[888,244],[1140,305]]],ROAD_BOT=[[[770,1672],[1165,1690],[1500,1672],[1630,1630],[1672,1500],[1692,1163],[1674,772]],[[701,1662],[1028,1665],[1328,1620],[1620,1328],[1665,1028],[1661,700]],[[766,1693],[1053,1644],[1441,1699],[1610,1630],[1701,1490],[1644,1227],[1692,870]],[[792,1627],[1044,1688],[1347,1682],[1570,1570],[1681,1347],[1688,1044],[1627,792]]];
const CAMP_AT=[[[480,827],[653,1018],[462,1140],[966,1470],[792,1279],[1245,1522],[680,760]],[[619,1018],[462,862],[479,1210],[914,1349],[723,1488],[1140,1523],[760,760]],[[480,966],[671,1053],[462,1262],[1019,1436],[845,1245],[758,1523],[700,800]],[[531,879],[688,1105],[444,1123],[931,1523],[879,1314],[1262,1558],[760,650]]],BIG_AT=[[[1331,1418],[601,514]],[[1366,1366],[566,567]],[[1418,1297],[514,636]],[[1297,1453],[636,479]]];
const TREES=[[380,820],[430,1080],[560,500],[800,380],[960,600],[700,1380],[700,1580],[1000,1310]];
class Field extends Phaser.Scene{
 dots:Phaser.GameObjects.Container[]=[];heroes:string[]=[];towers:Phaser.GameObjects.Container[][]=[[],[]];ready?:()=>void;mapId=0;tac=[1,1];jungleCamps:Phaser.GameObjects.Container[]=[];
 minions:Phaser.GameObjects.Arc[]=[];
 beasts:Record<string,Phaser.GameObjects.Container>={};
 get theme(){return THEMES[this.mapId]??THEMES[0]}
 spd=1;over=false;
 // Setelah base hancur semua gerakan dihentikan.
 freeze(){this.over=true;this.tweens.pauseAll()}
 preload(){this.load.image('map',`/maps/${this.mapId}.webp`)}
 layout(){const m=this.mapId,s=(p:number[])=>p.map(v=>v*K);
  LANES.splice(0,3,[BLUE,...ROAD_TOP[m].map(s),RED],[BLUE,[180,180],RED],[BLUE,...ROAD_BOT[m].map(s),RED]);
  CAMPS.forEach((c,i)=>{const [x,y]=s(CAMP_AT[m][i]);c[0]=x;c[1]=y});
  this.theme.turtle=s(BIG_AT[m][0]);this.theme.lord=s(BIG_AT[m][1]);
  if(m===2){const b=TREES.map(s);BUSH.splice(0,BUSH.length,...b,...b.map(([x,y])=>[360-x,360-y]))}}
 create(){this.layout();this.cameras.main.setZoom(2).centerOn(180,180);const T=this.theme,g=this.add.graphics(),R=Phaser.Math.Between,V=(x:number,y:number)=>new Phaser.Math.Vector2(x,y);
  g.fillStyle(T.bg).fillRect(0,0,360,360);
  for(let i=0;i<650;i++){const x=R(0,360),y=R(0,360),s=R(2,8);g.fillStyle(0x000000,.25).fillCircle(x+2,y+3,s).fillStyle(T.leaf[i%3],.9).fillCircle(x,y,s)}
  const river=new Phaser.Curves.Spline([V(-10,-10),V(90+T.bend,90-T.bend),V(180,180),V(270-T.bend,270+T.bend),V(370,370)]).getPoints(60);
  g.lineStyle(44,0x000000,.3).strokePoints(river);g.lineStyle(36,T.water).strokePoints(river);g.lineStyle(14,0xffffff,.13).strokePoints(river);
  const lane=(l:number[][])=>{const [a,c,b]=l,p=new Phaser.Curves.Path(a[0],a[1]),k=(u:number[])=>[c[0]+(u[0]-c[0])*.25,c[1]+(u[1]-c[1])*.25],m=k(a),n=k(b);p.lineTo(m[0],m[1]);p.quadraticBezierTo(n[0],n[1],c[0],c[1]);p.lineTo(b[0],b[1]);return p.getPoints(24)};
  for(const [w,c] of [[30,T.edge],[22,T.road]])LANES.forEach(l=>{g.lineStyle(w,c).strokePoints(lane(l))});
  for(let i=0;i<220;i++){const [x,y]=this.pt(LANES[i%3],Math.random());g.fillStyle(T.edge,.6).fillRect(x+R(-8,8),y+R(-8,8),2,2)}
  [0,1].forEach(s=>CAMPS.forEach(([,,n,col],i)=>{const [x,y]=campPos(i,s);g.fillStyle(T.edge).fillCircle(x,y,16).fillStyle(0x10251d).fillCircle(x,y,13);
   for(let k=0;k<7;k++)g.fillStyle(T.leaf[2]).fillCircle(x+Math.cos(k*.9)*18,y+Math.sin(k*.9)*18,4);
   this.jungleCamps.push(this.add.container(x,y,[this.add.ellipse(0,2,15,11,col),this.add.circle(0,-5,5,col),this.add.circle(-2,-6,1.2,0xffffff),this.add.circle(2,-6,1.2,0xffffff),this.label(0,14,n).setFontSize(6)]))}));
  (['turtle','lord'] as const).forEach(n=>{const [x,y]=T[n];g.fillStyle(0x0b0b1c,.85).fillCircle(x,y,30).lineStyle(4,T.edge).strokeCircle(x,y,30).lineStyle(2,n==='lord'?0xd36bff:0x4dffd2).strokeCircle(x,y,25);
   for(let a=0;a<8;a++)g.fillStyle(T.road).fillCircle(x+Math.cos(a*.785)*30,y+Math.sin(a*.785)*30,4);
   this.beasts[n]=this.beast(n==='lord',x,y);this.label(x,y+38,n==='lord'?'LORD':'TURTLE')});
  [BLUE,RED].forEach(([x,y],s)=>{g.fillStyle(T.edge).fillCircle(x,y,40).fillStyle(COL[s],.45).fillCircle(x,y,34).lineStyle(3,0xffffff,.7).strokeCircle(x,y,26);this.add.star(x,y,6,8,18,COL[s]).setStrokeStyle(2,0xffffff)});
  [0,1].forEach(s=>{for(let i=0;i<9;i++){const l=s?2-i%3:i%3,[px,py]=TURRETS[this.mapId][l*3+Math.floor(i/3)].map(v=>v*K),[x,y]=s?[360-px,360-py]:[px,py];
    this.towers[s].push(this.add.container(x,y,[this.add.ellipse(0,5,18,8,0x000000,.4),this.add.rectangle(0,0,10,13,0xd8d8e4).setStrokeStyle(2,0x33334a),this.add.triangle(0,-10,0,9,7,0,14,9,COL[s]),this.add.circle(0,0,2.5,COL[s])]))}
   LANES.forEach(l=>{for(let k=0;k<3;k++){const m=this.add.circle(0,0,3,COL[s]).setStrokeStyle(1,0x000000),o={t:0};this.tweens.add({targets:o,t:.5,duration:22000,delay:k*900,repeat:-1,onUpdate:()=>{const [x,y]=this.pt(l,s?1-o.t:o.t);m.setPosition(x,y)}});this.minions.push(m.setData('side',s).setData('hp',3))}});
   for(let i=0;i<5;i++){const [x,y]=this.pt(LANES[[0,1,1,2,1][i]],s?.75:.25);this.dots.push(this.add.container(x+(i===4?14:0),y+(i===1?14:0),[this.add.circle(0,0,9,COL[s]).setStrokeStyle(2,0xffffff),this.add.image(0,-8,this.tex(this.heroes[s*5+i]??'')).setDisplaySize(24,30),this.label(0,s?-14:14,this.heroes[s*5+i]??'')]).setDepth(3))}});
  (this.mapId===2?BUSH:BUSH.slice(0,6)).forEach(([x,y])=>{for(let k=0;k<9;k++)g.fillStyle(0x6fbf4a).fillTriangle(x-16+k*4-4,y+6,x-16+k*4,y-7-(k%2)*3,x-16+k*4+4,y+6)});
  this.dots.forEach(d=>d.add([this.add.rectangle(0,11,18,3,0x000000,.7),this.add.rectangle(-9,11,18,3,0x55e06a).setOrigin(0,.5).setName('hp')]));
  // HP hijau = tim sendiri, merah = lawan.
  this.dots.forEach((d,i)=>(d.getByName('hp') as Phaser.GameObjects.Rectangle).setFillStyle((i<5?0:1)===this.own?0x55e06a:0xff4d5e));
  g.setVisible(false);this.add.image(180,180,'map').setDisplaySize(360,360).setDepth(-1);
  this.ready?.()}
 // AI: hero yang sedang tidak menjalankan perintah tetap bergerak, menyerang, atau farming.
 own=0;back?:Phaser.Time.TimerEvent;
 // Recall: HP sekarat, menjauh dari musuh, channel 3 detik, pulang dengan HP penuh.
 stopRecall(d:Phaser.GameObjects.Container){(d.getData('ring') as Phaser.GameObjects.Arc|null)?.destroy();d.setData('ring',null).setData('ch',0)}
 recall(d:Phaser.GameObjects.Container,i:number,time:number){const side=i<5?0:1,[bx,by]=side?RED:BLUE,hp=d.getByName('hp') as Phaser.GameObjects.Rectangle;
  const done=()=>{this.stopRecall(d);hp.scaleX=1;d.setData('back',false).setData('home',null)};
  if(Math.hypot(d.x-bx,d.y-by)<30){done();return}
  const near=this.dots.find((o,k)=>(k<5?0:1)!==side&&!o.getData('dead')&&Math.hypot(o.x-d.x,o.y-d.y)<60);
  if(near){this.stopRecall(d);const r=Math.hypot(bx-d.x,by-d.y),s=Math.min(45,r);
   this.tweens.add({targets:d,x:d.x+(bx-d.x)/r*s,y:d.y+(by-d.y)/r*s,duration:600/this.spd});return}
  if(!d.getData('ch')){const ring=this.add.circle(0,0,14).setStrokeStyle(3,0x45c4ff);d.add(ring);d.setData('ring',ring).setData('ch',time);
   this.tweens.add({targets:ring,scale:.4,duration:3000/this.spd})}
  else if(time-d.getData('ch')>=3000/this.spd){d.setPosition(bx,by);done()}}
 tex(n:string){if(!this.textures.exists(n)){const t=this.textures.addCanvas(n,paint(n));loadFace(n,()=>t?.refresh())}return n}
 clock=0;fx?:Phaser.GameObjects.Graphics;
 mapFx(t:number){const g=this.fx??=this.add.graphics().setDepth(1),m=this.clock/60,on=(d:number)=>m>=3&&this.clock%180<d;g.clear();
  if(this.mapId===0&&on(30))for(let i=0;i<30;i++)g.fillStyle(0xff5a1f,.6).fillCircle((i*97)%360,360-(t/8+i*53)%360,3+i%4);
  if(this.mapId===3&&on(45)){g.lineStyle(48,0x2aa8ff,.35).lineBetween(0,0,360,360);for(let r=10;r<50;r+=12){g.lineStyle(2,0xffffff,.6).beginPath();g.arc(180,180,r,t/200+r,t/200+r+4);g.strokePath()}
   this.dots.forEach(d=>{const x=180-d.x,y=180-d.y;if(Math.hypot(x,y)<60){d.x+=x*.004;d.y+=y*.004}})}
  if(this.mapId===2)this.dots.forEach((d,i)=>{if(d.getData('dead'))return;const hid=BUSH.some(([x,y])=>Math.hypot(d.x-x,d.y-y)<28&&!this.dots.some((e,j)=>(j<5)!==(i<5)&&Math.hypot(e.x-x,e.y-y)<28));d.setAlpha(hid?.2:1)})}
 update(time:number){if(this.over)return;this.mapFx(time);this.dots.forEach((d,i)=>{if(d.getData('dead'))return;
  if(this.tweens.isTweening(d)){d.setData('home',null);return}
  const side=i<5?0:1,h=i%5,home:number[]=d.getData('home')??[d.x,d.y];d.setData('home',home);
  const hp=d.getByName('hp') as Phaser.GameObjects.Rectangle;hp.scaleX=Math.min(1,hp.scaleX+.0002*this.spd);
  if(hp.scaleX<.4)d.setData('back',true);
  if(d.getData('back')){this.recall(d,i,time);return}
  let foe:Phaser.GameObjects.Container|undefined,best=70;this.dots.forEach((o,k)=>{const r=Phaser.Math.Distance.Between(d.x,d.y,o.x,o.y);if((k<5?0:1)!==side&&o.alpha>.5&&r<best&&(this.clock>=600||r<30||(h===0||h===3?k%5===h:h!==1&&k%5!==0&&k%5!==3))){best=r;foe=o}});
  let x=home[0]+Phaser.Math.Between(-26,26),y=home[1]+Phaser.Math.Between(-26,26);
  const mates=this.dots.filter((o,k)=>k!==i&&(k<5?0:1)===side&&!o.getData('dead')).sort((a,b)=>Math.hypot(a.x-d.x,a.y-d.y)-Math.hypot(b.x-d.x,b.y-d.y)),mate=mates[0],tank=this.cls(i)===4;
  if(tank&&h!==0&&h!==3&&mate&&Math.hypot(mate.x-d.x,mate.y-d.y)>55){foe=undefined;x=mate.x+14;y=mate.y+10}
  else if(foe){if(time>(d.getData('cd')??0)){d.setData('cd',time+Phaser.Math.Between(900,1700)/this.spd);d.setData('n',(d.getData('n')??i)+1);if(d.getData('n')%3===0)this.skill(d,foe,i);this.shot(d,foe,side,h)}
   const a=Math.atan2(d.y-foe.y,d.x-foe.x)+(Math.random()-.5)*1.4,r=h===0||h===4?18:38;x=foe.x+Math.cos(a)*r;y=foe.y+Math.sin(a)*r}
  else if(h!==1){const m=this.minions.find(q=>q.visible&&q.getData('side')!==side&&Phaser.Math.Distance.Between(d.x,d.y,q.x,q.y)<45);
   if(m&&time>(d.getData('cd')??0)){d.setData('cd',time+1300/this.spd);this.hitMinion(d,m,side)}}
  // Tanpa lawan, hero kembali ke tugas role-nya.
  if(!foe&&h!==1&&!(tank&&h!==0&&h!==3&&mate&&Math.hypot(mate.x-d.x,mate.y-d.y)>55)){const p=this.job(h,side,this.clock/60);x=p[0]+Phaser.Math.Between(-9,9);y=p[1]+Phaser.Math.Between(-9,9)}
  if(!foe&&h===1&&this.farm(d,side,time))return;
  x=Phaser.Math.Clamp(x,12,348);y=Phaser.Math.Clamp(y,12,348);
  this.tweens.add({targets:d,x,y,duration:Math.max(250,Phaser.Math.Distance.Between(d.x,d.y,x,y)*(foe?45:75))/this.spd/(this.mapId===1?1.3:this.mapId===3&&this.clock>=180&&this.clock%180<45&&Math.abs(d.x-d.y)<30?.7:1),ease:'Sine.easeInOut',onComplete:()=>d.setData('home',home)})})}
 cls(i:number){return HEROES.find(x=>x.name===this.heroes[i])?.cls??0}
 // Efek skill: bentuk menurut kelas hero, warna menurut hero.
 skill(from:Phaser.GameObjects.Container,to:Phaser.GameObjects.Container,i:number){
  const c=this.cls(i),h=[...(this.heroes[i]??'')].reduce((a,x)=>a*31+x.charCodeAt(0)>>>0,7),col=Phaser.Display.Color.HSVToRGB((h%360)/360,.7,1).color!,n=3+h%4,d=420/this.spd;
  const go=(o:Phaser.GameObjects.Shape,p:object,delay=0)=>this.tweens.add({targets:o.setDepth(9),...p,delay,duration:d,onComplete:()=>o.destroy()});
  if(c===4){go(this.add.circle(from.x,from.y,10).setStrokeStyle(4,col),{scale:3.5,alpha:0});for(let k=0;k<n;k++)go(this.add.triangle(from.x,from.y,0,8,4,0,8,8,col),{x:from.x+Math.cos(k*6.28/n)*32,y:from.y+Math.sin(k*6.28/n)*32,alpha:0})}
  else if(c===0)for(let k=0;k<2;k++)go(this.add.arc(to.x,to.y,14+k*7,0,200,false).setStrokeStyle(4,col),{angle:k?-300:300,alpha:0});
  else if(c===1){for(let k=0;k<n;k++)go(this.add.circle(from.x+(to.x-from.x)*k/n,from.y+(to.y-from.y)*k/n,6,col,.7),{alpha:0,scale:.2},k*25/this.spd);for(const a of[45,-45])go(this.add.rectangle(to.x,to.y,28,3,col).setAngle(a),{scaleX:.1,alpha:0})}
  else if(c===2){const o=this.add.circle(from.x,from.y,6,col).setStrokeStyle(2,0xffffff).setDepth(9);this.tweens.add({targets:o,x:to.x,y:to.y,duration:220/this.spd,onComplete:()=>{o.destroy();go(this.add.star(to.x,to.y,n+3,6,14,col),{scale:2.2,angle:120,alpha:0})}})}
  else for(let k=-2;k<=2;k++)go(this.add.ellipse(from.x,from.y,10,3,col).setRotation(Math.atan2(to.y-from.y,to.x-from.x)),{x:to.x+k*7,y:to.y-k*7},Math.abs(k)*40/this.spd)}
 // Jungler membersihkan camp satu per satu sampai habis, lalu camp respawn.
 // Pola per role. 0 EXP, 1 Jungler, 2 Mid, 3 Gold, 4 Roamer.
 job(h:number,side:number,min:number):number[]{
  const at=(l:number,f:number)=>this.pt(LANES[l],side?1-f:f),step=Math.floor(this.clock/40);
  if(h===0)return at(0,min<10?.46:.4);
  if(h===3)return at(2,min<10?.46:.4);
  if(h===2)return min>=2&&step%3===2?at((step>>1)%2?2:0,.4):at(1,.45);
  if(h===4){const p=at((step+side)%3,.4);return [p[0]+10,p[1]+10]}
  return campPos(0,side)}
 // Siapa yang ikut war pada menit ini.
 joins(h:number,e:Ev){
  if(['base','lordPush','lordDefense'].includes(e.type)||e.min>=12)return true;
  if(e.type==='turtle'||e.type==='lord')return h!==3||e.type==='lord';
  if(h===3)return e.min>=10;
  if(h===0)return false;
  return h===1||h===4||e.min>=5}
 farm(d:Phaser.GameObjects.Container,side:number,time:number){
  const own=this.tac[side]===4||Math.floor(this.clock/90)%4===3?1-side:side;let best=-1,far=1e9;
  CAMPS.forEach((_,k)=>{const camp=this.jungleCamps[own*CAMPS.length+k],[x,y]=campPos(k,own),r=Math.hypot(d.x-x,d.y-y);if(camp?.visible&&r<far){far=r;best=k}});
  if(best<0)return false;const camp=this.jungleCamps[own*CAMPS.length+best],[x,y]=campPos(best,own);
  if(far>24){this.tweens.add({targets:d,x,y:y+16,duration:Math.max(400,far*70)/this.spd});return true}
  if(time>(d.getData('cd')??0)){d.setData('cd',time+1400/this.spd);const hp=(camp.getData('hp')??6)-1;camp.setData('hp',hp);
   const s=this.add.arc(x,y,13,0,150,false).setStrokeStyle(3,0xffe27a).setDepth(9);this.tweens.add({targets:s,angle:200,alpha:0,duration:250/this.spd,onComplete:()=>s.destroy()});
   this.tweens.add({targets:camp,x:x+3,duration:60/this.spd,yoyo:true});
   if(hp<=0){camp.setVisible(false).setData('hp',6);const t=this.label(x,y,'+gold').setColor('#ffe27a').setDepth(11);this.tweens.add({targets:t,y:y-18,alpha:0,duration:700/this.spd,onComplete:()=>t.destroy()});this.time.delayedCall(30000/this.spd,()=>camp.setVisible(true))}}
  return true}
 hitMinion(d:Phaser.GameObjects.Container,m:Phaser.GameObjects.Arc,side:number){const s=this.add.circle(d.x,d.y,2.5,COL[side]).setDepth(8);
  this.tweens.add({targets:s,x:m.x,y:m.y,duration:200/this.spd,onComplete:()=>{s.destroy();const hp=m.getData('hp')-1;m.setData('hp',hp).setScale(.5+hp/6);if(hp<=0){m.setVisible(false);this.time.delayedCall(3000/this.spd,()=>m.setData('hp',3).setScale(1).setVisible(true))}}})}
 // Posisi dasar tiap hero mengikuti formasi taktik tim.
 spot(h:number,side:number,t:number,min:number):number[]{const at=(l:number,f=.34)=>this.pt(LANES[l],side?1-f:f),near=(p:number[],dx:number,dy:number)=>[p[0]+dx,p[1]+dy];
  if(h===1)return t===4?campPos(3,1-side):t===3?near(at(1,.4),-28,18):t===7?near(this.theme[min<10?'turtle':'lord'],-20,26):t===0?near(at(1,.4),14,14):t===2?near(at(2,.36),-16,0):campPos(side?3:0,side);
  if(h===0)return at(0,t===2?.62:t===0||t===6?.48:.34);
  if(h===3)return at(2,t===6?.48:t===5?.26:.34);
  if(h===2)return t===2||t===5?near(at(2,t===5?.26:.36),14,-14):t===7?near(this.theme[min<10?'turtle':'lord'],0,30):at(1,t===6?.48:.34);
  return t===4?near(campPos(3,1-side),16,8):t===3?near(at(1,.4),28,-18):t===0?near(at(1,.4),-14,-14):t===7?near(this.theme[min<10?'turtle':'lord'],20,26):near(at(min>=12?1:2,t===2?.36:.3),12,12)}
 // Serangan: tebasan untuk hero jarak dekat, proyektil untuk yang lain.
 shot(from:Phaser.GameObjects.Container,to:Phaser.GameObjects.Container,side:number,h:number){const melee=h===0||h===1;
  const s=melee?this.add.arc(to.x,to.y,13,0,140,false).setStrokeStyle(3,0xffffff).setAngle(Phaser.Math.Between(0,360)):this.add.circle(from.x,from.y,h===2?4.5:2.8,COL[side]).setStrokeStyle(1,0xffffff);s.setDepth(8);
  this.tweens.add({targets:s,...(melee?{angle:s.angle+160,alpha:0}:{x:to.x,y:to.y}),duration:240/this.spd,onComplete:()=>{s.destroy();const hp=to.getByName('hp') as Phaser.GameObjects.Rectangle;hp.scaleX=Math.max(.12,hp.scaleX-.09);
   const t=this.label(to.x+Phaser.Math.Between(-7,7),to.y-10,String(Phaser.Math.Between(80,620))).setFontSize(7).setColor('#ffe27a').setDepth(11);this.tweens.add({targets:t,y:t.y-14,alpha:0,duration:500/this.spd,onComplete:()=>t.destroy()})}})}
 // Korban tumbang lalu respawn di base.
 down(side:number,v?:number){if(this.over)return;const d=this.dots[v??side*5+Phaser.Math.Between(0,4)];this.time.delayedCall(900/this.spd,()=>{const t=this.label(d.x,d.y,'💀').setFontSize(14).setDepth(12);this.tweens.add({targets:t,y:t.y-20,alpha:0,duration:900/this.spd,onComplete:()=>t.destroy()});
  const [bx,by]=side?RED:BLUE;this.tweens.killTweensOf(d);d.setPosition(bx,by).setAlpha(.35).setData('home',[bx,by]);(d.getByName('hp') as Phaser.GameObjects.Rectangle).scaleX=1;this.stopRecall(d);d.setData('back',false);this.time.delayedCall(1200/this.spd,()=>d.setAlpha(1))})}
 label(x:number,y:number,t:string){return this.add.text(x,y,t,{fontSize:'9px',color:'#fff',stroke:'#000',strokeThickness:3,resolution:3}).setOrigin(.5)}
 pt(l:number[][],t:number){const len=l.slice(1).map((p,i)=>Math.hypot(p[0]-l[i][0],p[1]-l[i][1]));let d=Math.max(0,Math.min(1,t))*len.reduce((a,b)=>a+b,0),k=0;
  while(k<len.length-1&&d>len[k])d-=len[k++];return [0,1].map(j=>l[k][j]+(l[k+1][j]-l[k][j])*(d/len[k]))}
 // Monster orisinal: naga bersayap (Lord) dan penyu kristal (Turtle).
 beast(lord:boolean,x:number,y:number){const g=this.add.graphics();
  if(lord){g.fillStyle(0x4a1d7a);[-1,1].forEach(d=>g.fillTriangle(d*5,-4,d*27,-18,d*20,8).fillTriangle(d*8,2,d*24,6,d*10,13));
   g.fillStyle(0x8b3fd1).fillEllipse(0,4,22,24).fillCircle(0,-9,9);g.fillStyle(0xffc43d);[-1,1].forEach(d=>g.fillTriangle(d*3,-14,d*13,-27,d*9,-11));g.fillStyle(0xff4df0).fillCircle(0,5,5).fillStyle(0xffffff).fillCircle(-3,-10,2).fillCircle(3,-10,2)}
  else{g.fillStyle(0x2f9c83);[[-14,-8],[14,-8],[-14,12],[14,12]].forEach(([a,b])=>g.fillEllipse(a,b,11,8));g.fillCircle(0,-17,7);g.fillStyle(0x1f6f63).fillEllipse(0,2,30,28);g.lineStyle(1.5,0x8ff5d8).strokeCircle(0,2,7);for(let a=0;a<6;a++)g.lineBetween(Math.cos(a*1.05)*7,2+Math.sin(a*1.05)*7,Math.cos(a*1.05)*14,2+Math.sin(a*1.05)*13);
   g.fillStyle(0x7ffcff);[-8,0,8].forEach(a=>g.fillTriangle(a-3,-6,a,-17,a+3,-6));g.fillStyle(0xffffff).fillCircle(-3,-19,1.5).fillCircle(3,-19,1.5)}
  const c=this.add.container(x,y,[g]).setDepth(2);this.tweens.add({targets:g,y:-3,duration:800,yoyo:true,repeat:-1});return c}
 monster(e:Ev,speed:number){
  const lord=e.type==='lord'||e.type==='lordPush'||e.type==='lordDefense',n=lord?'lord':'turtle',[x,y]=this.theme[n],body=this.beasts[n];
  if(e.type==='lord') { body.setPosition(x,y).setVisible(true).setDepth(6);return; }
  if(e.type==='lordDefense') { body.setVisible(false);const enemy=e.side;this.dots.forEach((d,i)=>{const side=i<5?0:1,h=i%5;if(side===enemy){const a=h*Math.PI*2/5;this.tweens.add({targets:d,x:x+Math.cos(a)*18,y:y+Math.sin(a)*18,duration:500/speed})}});for(let k=0;k<10;k++){const hit=this.add.circle(x+Phaser.Math.Between(-18,18),y+Phaser.Math.Between(-18,18),4,0xffe27a).setDepth(9);this.tweens.add({targets:hit,alpha:0,scale:2,duration:450/speed,onComplete:()=>hit.destroy()})}return; }
  if(e.type==='lordPush'){
   const lane=LANES[e.lane],enemy=1-e.side,step=e.pushIndex??0;
   // Tiga turret pada satu lane: outer (dekat river), inner, lalu base turret (dekat base).
   const targetT=enemy===0?.36-step*.11:.64+step*.11;
   const [tx,ty]=this.pt(lane,targetT),towerIndex=e.lane+(2-step)*3,tower=this.towers[enemy][towerIndex];
   body.setVisible(true).setDepth(7);
   for(let j=0;j<5;j++){const m=this.add.circle(body.x+(j-2)*7,body.y+14,3.5,COL[e.side]).setStrokeStyle(1,0xffffff).setDepth(6);this.tweens.add({targets:m,x:tx+(j-2)*7,y:ty+8,delay:j*90/speed,duration:1900/speed,onComplete:()=>this.time.delayedCall(900/speed,()=>m.destroy())})}
   // Tim bertahan menembaki Lord.
   for(let j=0;j<10;j++){const hit=this.add.star(tx+Phaser.Math.Between(-12,12),ty-10+Phaser.Math.Between(-12,12),4,2,7,0xffe27a).setDepth(9).setAlpha(0);this.tweens.add({targets:hit,alpha:{from:1,to:0},scale:2,delay:(1900+j*110)/speed,duration:250/speed,onComplete:()=>hit.destroy()})}
   this.tweens.add({targets:body,x:tx,y:ty-10,duration:1900/speed,ease:'Sine.easeInOut',onComplete:()=>{
    // Lord memukul turret beberapa kali sebelum turret dihancurkan.
    let hitNo=0;const hit=()=>{if(hitNo>=3){if(tower){tower.setAlpha(.12);tower.setScale(.7)}return;}const fx=this.add.circle(tx,ty-7,12,0xffd166,.85).setDepth(9);this.tweens.add({targets:fx,scale:2.3,alpha:0,duration:300/speed,onComplete:()=>fx.destroy()});if(tower)tower.setAlpha(hitNo===2?.12:.65);hitNo++;this.time.delayedCall(360/speed,hit)};hit();
   }});
   // Lima pemain pengawal ikut bergerak di belakang Lord, tidak teleport ke lane lain.
   this.dots.forEach((d,i)=>{const side=i<5?0:1;const h=i%5,dir=side===e.side?1:-1;this.tweens.add({targets:d,x:tx+(h-2)*9,y:ty+dir*(18+Math.abs(h-2)*5),duration:1900/speed})});
   return;
  }
  const hp=this.add.rectangle(x-24,y-34,48,5,0x55e06a).setOrigin(0,.5).setDepth(4);
  this.tweens.add({targets:hp,scaleX:0,duration:1400/speed});this.tweens.add({targets:body,x:x+4,duration:70/speed,yoyo:true,repeat:9});
  this.time.delayedCall(1500/speed,()=>hp.destroy());
 }
 // Samakan map dengan data game, termasuk setelah lewati atau replay.
 sync(past:Ev[]){this.towers.flat().forEach(t=>t.setAlpha(1).setScale(1));past.forEach(e=>{if(e.type==='turret'||e.type==='lordPush')this.towers[1-e.side][e.lane+(2-(e.pushIndex??0))*3]?.setAlpha(.12).setScale(.7)})}
 show(e:Ev,speed:number){
  this.over=false;this.tweens.resumeAll();this.spd=speed;this.dots.forEach(d=>{this.tweens.killTweensOf(d);this.stopRecall(d);d.setData('home',null).setAlpha(1)});
  // Kamera sinematik: zoom ke lokasi aksi.
  // Map selalu penuh. Zoom hanya untuk duel 1 lawan 1 dan war besar, lalu kembali penuh.
  const war=e.type==='fight'||e.type==='lordDefense',hot=!!e.duel||war,cam=this.cameras.main;
  const focus=e.duel?this.pt(LANES[e.lane],.5):e.type==='lordDefense'?this.theme.lord:this.pt(LANES[e.lane],e.side?.35:.65);
  const view=(x:number,y:number,z:number)=>{cam.pan(x,y,500/speed,'Sine.easeInOut',true);cam.zoomTo(z,500/speed,'Sine.easeInOut',true)};
  this.back?.remove();this.back=undefined;
  if(hot){const min=e.duel?60:120;view(Phaser.Math.Clamp(focus[0],min,360-min),Phaser.Math.Clamp(focus[1],min,360-min),e.duel?3.6:2.7);
   this.back=this.time.delayedCall(2200/speed,()=>view(180,180,2))}
  else view(180,180,2);
  if(e.streak)cam.shake(400/speed,.008);
  if(e.victim!==undefined)this.down(1-e.side,e.victim);
  // Objektif yang sudah dikalahkan atau selesai push hilang dari map.
  if(!['lord','lordPush','lordDefense'].includes(e.type))this.beasts.lord?.setVisible(false);
  this.beasts.turtle?.setVisible(e.type==='turtle'||e.min<=10);if(e.type==='turtle')this.time.delayedCall(1500/speed,()=>this.beasts.turtle.setVisible(false));
 const obj=e.type==='turtle'||e.type==='lord',front=this.pt(LANES[e.lane],e.side?.35:.65),all=e.type==='fight'||obj||e.type==='base'||e.type==='lordPush'||e.type==='lordDefense';
  this.dots.forEach((d,i)=>{const h=i%5,side=i<5?0:1;let p=this.pt(LANES[[0,1,1,2,1][h]],side?.6:.4);
   if(e.type==='jungle'){if(side===e.side&&h===1){const k=Math.max(0,CAMPS.findIndex(c=>e.text.includes(c[2]))),[cx,cy]=campPos(k,side),camp=this.jungleCamps[side*CAMPS.length+k];p=[cx,cy+12];this.tweens.add({targets:camp,x:cx+3,duration:60/speed,delay:500/speed,yoyo:true,repeat:5,onComplete:()=>{camp.setAlpha(.2);this.time.delayedCall(3000/speed,()=>camp.setAlpha(1))}})}else if(side===e.side){p=[p[0]+(h-2)*5,p[1]+12]}}
   else if(e.type==='fight'?([[1,2,4],[1,3,4],[0,1,2,4],[1,2,4]][this.tac[side]]??[0,1,2,4]).includes(h)&&this.joins(h,e):(all&&this.joins(h,e))||h===1||h===4){const c=obj?this.theme[e.type as 'lord']:e.type==='base'?(e.side?[58,302]:[302,58]):front,a=(side?-.8:2.35)+(h-2)*.55,r=obj?44:30;p=[c[0]+Math.cos(a)*r,c[1]+Math.sin(a)*r]}
   if(e.who){
    if(!e.who.includes(i)||(['fight','turtle','lord'].includes(e.type)&&!e.duel&&i!==e.victim&&!this.joins(h,e))){p=this.job(h,side,e.min);if(h===1)p=campPos(Math.floor(e.min)%6,side);if(e.also?.who===i)p=this.pt(LANES[e.also.lane],side?.4:.6)}
    else if(e.type!=='jungle'){const c=e.type==='turret'?this.pt(LANES[e.lane],e.side?.36-(e.pushIndex??0)*.11+.06:.64+(e.pushIndex??0)*.11-.06):obj?this.theme[e.type==='turtle'?'turtle':'lord']:this.pt(LANES[e.lane],e.duel?.5:e.side?.35:.65),a=(side?-.8:2.35)+(h-2)*.45,r=e.duel?13:28;p=[c[0]+Math.cos(a)*r,c[1]+Math.sin(a)*r]}
    else{const k=Math.max(0,CAMPS.findIndex(c=>e.text.includes(c[2]))),[cx,cy]=campPos(k,e.text.includes('mencuri')?1-e.side:e.side);p=[cx+(h===4?14:0),cy+12]}}
   d.setData('dead',false).setAlpha(1);
   if(e.st?.dead.includes(i)&&i!==e.victim){const [bx,by]=side?RED:BLUE;d.setData('dead',true).setAlpha(.3).setPosition(bx+(h-2)*9,by);return}
   if(e.ambush&&side===e.side&&(h===1||h===4)){const bush=[[[66,150],[150,66]],[[140,185],[220,175]],[[210,294],[294,210]]][e.lane][side];d.setAlpha(.35);
    this.tweens.add({targets:d,x:bush[0]+(h===1?-6:6),y:bush[1],duration:300/speed,onComplete:()=>this.tweens.add({targets:d,x:p[0],y:p[1],delay:450/speed,duration:150/speed,onStart:()=>d.setAlpha(1)})});return}
   this.tweens.add({targets:d,x:p[0],y:p[1],duration:Math.max(600,Math.hypot(p[0]-d.x,p[1]-d.y)*40)/speed})});
  if(obj||e.type==='lordPush'||e.type==='lordDefense')this.monster(e,speed);
  if(e.type==='fight'||e.type==='gank'||e.type==='lordDefense')for(let i=0;i<14;i++){const s=this.add.star(front[0]+Phaser.Math.Between(-22,22),front[1]+Phaser.Math.Between(-22,22),4,2,10,[0xffe27a,0x45c4ff,0xff5468][i%3]).setDepth(5);this.tweens.add({targets:s,alpha:0,scale:2,delay:i*50/speed,duration:450/speed,onComplete:()=>s.destroy()})}
  if(e.type==='base'){const [bx,by]=e.side?BLUE:RED;for(let i=0;i<30;i++){const f=this.add.circle(bx+Phaser.Math.Between(-28,28),by+Phaser.Math.Between(-28,28),7,[0xffd166,0xff6a3d,0xffffff][i%3]).setDepth(10);this.tweens.add({targets:f,alpha:0,scale:3,delay:(600+i*50)/speed,duration:500/speed,onComplete:()=>f.destroy()})}
   this.time.delayedCall(1900/speed,()=>this.add.circle(bx,by,36,0x111111,.85).setDepth(2));this.cameras.main.shake(900/speed,.006)}
  // Turret jatuh bertahap: wave datang, dipukul beberapa kali, baru hancur.
  if(e.type==='turret'){const t=this.towers[1-e.side][e.lane+(2-(e.pushIndex??0))*3];if(t){
   for(let j=0;j<4;j++){const m=this.add.circle(...(this.pt(LANES[e.lane],e.side?.6:.4) as [number,number]),3,COL[e.side]).setStrokeStyle(1,0xffffff).setDepth(2);this.tweens.add({targets:m,x:t.x+(j-1.5)*6,y:t.y+9,delay:j*100/speed,duration:900/speed,onComplete:()=>this.time.delayedCall(1200/speed,()=>m.destroy())})}
   for(let j=0;j<6;j++)this.time.delayedCall((1000+j*220)/speed,()=>{const f=this.add.circle(t.x,t.y-6,7,0xffd166,.85).setDepth(9);this.tweens.add({targets:f,scale:2,alpha:0,duration:200/speed,onComplete:()=>f.destroy()});t.setAlpha(1-j*.1)});
   this.time.delayedCall(2400/speed,()=>{t.setAlpha(.12).setScale(.7);this.cameras.main.shake(250/speed,.006)})}}
  if(e.type==='lordPush'){const enemy=1-e.side,index=e.lane+(2-(e.pushIndex??0))*3;this.towers[enemy][index]?.setAlpha(.12)}
 }
}
export default function Match({result,names,heroes,players,mapId=0,tac,onDone,onTactic,spectate,chat}:{chat?:(e:{type:string})=>any;spectate?:boolean;onTactic?:(t:number,min:number)=>void;tac:number[];heroes:string[];players:string[][];mapId?:number;result:Result;names:string[];onDone:()=>void}){
 const box=useRef<HTMLDivElement>(null),scene=useRef<Field|null>(null);
 const [i,setI]=useState(0),[speed,setSpeed]=useState(1),[hl,setHl]=useState(false),[ready,setReady]=useState(false),[pause,setPause]=useState('');
 const [lag]=useState(()=>Math.random()<.35?3+Math.floor(Math.random()*6):-1),lagDone=useRef(false);
 const [gm,setGm]=useState(result.maps?.[0]??mapId),need=result.need??2;
 useEffect(()=>{const f=new Field('f');f.heroes=heroes;f.mapId=gm;f.tac=tac;f.ready=()=>setReady(true);scene.current=f;const game=new Phaser.Game({type:Phaser.AUTO,width:720,height:720,parent:box.current!,scene:f,scale:{mode:Phaser.Scale.FIT}});return()=>game.destroy(true)},[gm]);
 const [tab,setTab]=useState(0);
 const talked=useRef(false),[now,setNow]=useState(tac[0]);
 const [sec,setSec]=useState(0);
 const list=hl?result.events.filter(e=>['fight','jungle','turtle','lord','lordPush','lordDefense','base'].includes(e.type)):result.events;
 const idx=Math.min(i,list.length-1),e=list[idx],end=idx===list.length-1;
 useEffect(()=>{if(ready){const all=result.events.filter(x=>x.game===e.game);scene.current!.sync(all.slice(0,all.indexOf(e)));scene.current!.show(e,speed)}},[e,ready]);
 useEffect(()=>{const m=result.maps?.[(e.game??1)-1]??mapId;if(m!==gm){setReady(false);setGm(m)}},[e]);
 useEffect(()=>{if(ready&&scene.current)scene.current.spd=speed},[speed,ready]);
 const [over,setOver]=useState(false),[mute,setMute]=useState(isMuted);
 // Caster dan efek suara mengikuti kejadian di layar.
 useEffect(()=>{if(!ready)return;const team=names[e.side],first=result.events.find(x=>x.game===e.game&&(x.type==='gank'||x.type==='fight'))===e;
  if(e.type==='base'){sfx.boom();say(`Base hancur! ${team} menutup game!`)}
  else if(e.streak){sfx.kill(4);say(e.streak==='EPIC COMEBACK'?'Epic comeback!':e.streak.toLowerCase()+'!','en-US')}
  else if(first){sfx.kill();say('First blood!','en-US')}
  else if(e.type==='fight'){sfx.hit();say(e.text.startsWith('WAR')?`War penentuan! ${team} unggul!`:`Team fight! ${team} dapat kill!`)}
  else if(e.type==='gank'){sfx.kill();say(e.ambush?'Ambush dari semak!':`Gank dari ${team}!`)}
  else if(e.type==='turtle'){sfx.objective();say(`Turtle diamankan ${team}`)}
  else if(e.type==='lord'){sfx.objective();say(`Lord diambil ${team}!`)}
  else if(e.type==='lordPush'){sfx.hit();say('Lord menyerang turret!')}
  else if(e.type==='lordDefense'){sfx.hit();say(`Defense bagus dari ${team}!`)}
  else if(e.type==='turret'){sfx.boom();say('Turret hancur!')}},[e,ready]);
 useEffect(()=>{if(!over)return;const win=result.winner===0;if(win)sfx.victory();else sfx.defeat();say(win?'Victory!':'Defeat!','en-US')},[over]);
 useEffect(()=>{if(pause)stopVoice()},[pause]);
 useEffect(()=>stopVoice,[]);
 useEffect(()=>{setOver(false);if(!end||!ready)return;const t=setTimeout(()=>{scene.current!.freeze();setOver(true)},2700/speed);return()=>clearTimeout(t)},[end,e,ready]);
 useEffect(()=>{if(!ready)return;const s=scene.current!.scene;if(pause)s.pause();else s.resume()},[pause,ready]);
 useEffect(()=>{if(idx===lag&&!lagDone.current){lagDone.current=true;setPause('Technical pause: koneksi salah satu pemain tidak stabil.')}},[idx]);
 useEffect(()=>{if(onTactic&&e.min>=10&&!talked.current&&!end){talked.current=true;setPause('Diskusi tengah game: pertahankan atau ganti taktik?')}},[idx]);
 // Jam pertandingan: 1x = waktu nyata, 2x/4x mempercepat.
 useEffect(()=>setSec(Math.floor(e.min*60)),[e]);
 useEffect(()=>{if(scene.current)scene.current.clock=sec},[sec]);
 useEffect(()=>{if(end||pause||!ready)return;const t=setInterval(()=>setSec(s=>s+1),1000/speed);return()=>clearInterval(t)},[end,pause,ready,speed]);
 useEffect(()=>{const n=list[idx+1];if(!end&&n&&(n.game!==e.game||sec>=Math.floor(n.min*60)))setI(idx+1)},[sec]);
 return <div>
  <div className="panel mb-2"><div className="flex items-center justify-between gap-2"><b>{MAPS[gm]?.name??MAPS[0].name}</b><small>Best of {need*2-1} · Map pertandingan</small></div><p className="text-xs opacity-70">{MAPS[gm]?.desc}</p><p className="text-xs font-bold text-amber-300">Skor seri: {result.gameScores?.slice(0,end?undefined:-1).filter(g=>g[0]===1).length??0} - {result.gameScores?.slice(0,end?undefined:-1).filter(g=>g[1]===1).length??0} (BO{need*2-1})</p></div>
  <div className="panel flex justify-between items-center num text-2xl"><span className="text-sky-400 w-2/5">{names[0]} <b className="text-4xl">{e.kills[0]}</b></span><span>GAME {e.game??1} · {Math.floor(sec/60)}:{String(sec%60).padStart(2,'0')}</span><span className="text-rose-400 w-2/5 text-right"><b className="text-4xl">{e.kills[1]}</b> {names[1]}</span></div>
  <div className="relative my-2"><div ref={box} className="w-full aspect-square"/>{e.streak&&!end&&<div className="absolute inset-x-0 top-6 text-center pointer-events-none"><b className="num text-5xl text-amber-300 bg-black/70 rounded-xl px-4 py-1">{e.streak}!</b></div>}{end&&over&&!pause&&<div className="absolute inset-0 grid place-items-center bg-black/65 rounded-xl pointer-events-none"><div className="text-center bg-slate-950/90 border border-amber-400 rounded-2xl px-8 py-6 shadow-2xl"><div className="text-4xl font-black tracking-widest" style={{color:result.winner===0?'#55e6a5':'#ff657c'}}>{result.winner===0?'VICTORY':'DEFEATED'}</div><p className="text-sm mt-2">{result.winner===0?names[0]:names[1]} memenangkan game ini · {Math.floor(e.min)} menit</p></div></div>}{pause&&<div role="alertdialog" className="absolute inset-0 bg-black/70 grid place-content-center text-center p-6"><b className="num text-4xl">PAUSE</b><p className="my-3">{pause}</p>{onTactic&&!pause.startsWith('Technical')&&TACTICS.map((t,k)=><button key={t} className={`row ${now===k?'sel':''}`} onClick={()=>{setNow(k);scene.current!.tac=[k,tac[1]];onTactic(k,e.min+1)}}>{t}</button>)}<button className="btn" onClick={()=>setPause('')}>Lanjutkan pertandingan</button></div>}</div>
  {chat?.(e)}
  <p className="text-center text-sm">Turret tersisa: {e.towers[0]} - {e.towers[1]}</p>
  <p className="row min-h-14 text-amber-300" aria-live="polite">{e.text}</p>
  {e.also&&<p className="row text-xs">{e.also.text}</p>}
  <p className="text-center text-xs">Taktik: {TACTICS[e.st?.form[0]??tac[0]]} vs {TACTICS[e.st?.form[1]??tac[1]]}</p>
  <div className="flex gap-1">{names.map((n,s)=><button key={s} className={`row justify-center! ${tab===s?'sel':''}`} onClick={()=>setTab(s)}>{n}</button>)}</div>
  <table className="w-full text-xs my-1"><thead><tr className="text-left text-slate-400"><th>Posisi</th><th>Pemain</th><th>Hero</th><th>Lv</th><th>Gold</th><th>Item</th><th>Tugas</th></tr></thead><tbody>{players[tab]?.map((p,n)=>{const mine=e.side===tab,task=e.type==='lordPush'?(mine?'Kawal Lord':'Serang Lord'):e.type==='lord'||e.type==='turtle'?(mine?'Ambil objektif':'Kontes'):e.type==='lordDefense'?'Defense':e.type==='jungle'&&n===1&&mine?'Jungling':e.type==='fight'?'Team fight':e.type==='gank'&&mine&&(n===1||n===4)?'Gank':n===1?'Rotasi':n===4?'Roaming':'Farming';
   return <tr key={p} className="border-t border-slate-700"><td className="py-1 font-bold text-teal-300">{['EXP','JGL','MID','GOLD','ROAM'][n]}</td><td><span className="flex items-center gap-1"><Avatar name={p} team={names[tab]} size={24}/>{p}</span></td><td className="text-amber-300">{heroes[tab*5+n]}</td><td>{e.st?.lv[tab*5+n]}</td><td>{e.st?((e.st.gold[tab*5+n]/1000).toFixed(1)+'k'):''}{e.st?.buff.includes(tab*5+n)?' ✦':''}</td><td>{Math.min(6,Math.floor((e.st?.gold[tab*5+n]??0)/1800))}/6</td><td>{e.st?.dead.includes(tab*5+n)?'Respawn':task}</td></tr>})}</tbody></table>
  <div className="flex gap-1 my-2">{[1,2,4].map(s=><button key={s} className={`row justify-center! ${speed===s?'sel':''}`} onClick={()=>setSpeed(s)}>{s}x</button>)}
   <button className="row justify-center!" onClick={()=>setPause('Pause taktis diminta oleh manajer.')}>Pause</button>
   <button className={`row justify-center! ${hl?'sel':''}`} onClick={()=>{setHl(!hl);setI(0)}}>Highlight</button>
   <button className="row justify-center!" onClick={()=>setI(0)}>Replay</button>
   <button className="row justify-center!" aria-pressed={!mute} onClick={()=>{setMuted(!mute);setMute(!mute)}}>{mute?'Suara mati':'Suara aktif'}</button></div>
  <button className="btn" onClick={()=>end?onDone():setI(list.length-1)}>{end?([0,1].some(k=>(result.gameScores?.filter(g=>g[k]===1).length??0)>=need)?(spectate?'Laga selesai, lanjut':onTactic?'Selesai scrim':'Lanjut ke ruang ganti'):(spectate?'Draft berikutnya':'Draft game berikutnya')):'Lewati ke hasil'}</button>
 </div>}
