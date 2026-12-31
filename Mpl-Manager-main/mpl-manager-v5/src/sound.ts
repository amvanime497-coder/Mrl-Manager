// Suara dibuat langsung di browser: efek (Web Audio) dan caster (Speech Synthesis). Tidak butuh file audio.
let ctx:AudioContext|undefined,muted=false;
try{muted=localStorage.getItem('mpl-mute')==='1'}catch{}
export const isMuted=()=>muted;
export function setMuted(m:boolean){muted=m;try{localStorage.setItem('mpl-mute',m?'1':'0')}catch{}if(m)stopVoice()}
// iPhone hanya mengizinkan suara setelah layar disentuh.
function unlock(){const A=window.AudioContext||(window as any).webkitAudioContext;if(!ctx&&A)ctx=new A();ctx?.resume();
 if(window.speechSynthesis){const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}}
addEventListener('pointerup',unlock,{once:true});
function tone(freq:number,at:number,len:number,type:OscillatorType='square',vol=.08,to=freq){
 if(!ctx||muted)return;const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+at;
 o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(to,t+len);
 g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+len)}
export const sfx={
 hit:()=>{tone(320,0,.12,'sawtooth',.07,90);tone(240,.14,.12,'sawtooth',.07,70)},
 kill:(n=2)=>{for(let i=0;i<n;i++)tone(440+i*110,i*.09,.16)},
 objective:()=>{tone(196,0,.5,'triangle',.18);tone(294,.18,.6,'triangle',.18)},
 boom:()=>tone(140,0,.7,'sawtooth',.16,35),
 victory:()=>[523,659,784,1047].forEach((f,i)=>tone(f,i*.16,i===3?.9:.22,'triangle',.2)),
 defeat:()=>[392,330,262,196].forEach((f,i)=>tone(f,i*.24,i===3?1:.28,'triangle',.2))};
export function stopVoice(){window.speechSynthesis?.cancel()}
export function say(text:string,lang='id-ID'){
 if(muted||!window.speechSynthesis)return;stopVoice();const u=new SpeechSynthesisUtterance(text);
 u.lang=lang;const v=speechSynthesis.getVoices().find(x=>x.lang.replace('_','-')===lang);if(v)u.voice=v;
 u.rate=1.15;u.pitch=1.1;speechSynthesis.speak(u)}
