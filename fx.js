/* Squeeze effects: Fuse the mascot, closing jaws, explosions and sound. Load after the main script. */
(()=>{
const el=id=>document.getElementById(id),calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
document.head.insertAdjacentHTML("beforeend",`<style>
#face{font-size:0!important;height:120px}#face svg{width:120px;animation:bob 2s ease-in-out infinite}
#face.nervous svg{animation:jitter .15s infinite}
.jaw{display:flex;flex-direction:column;justify-content:center;transition:min-height .4s cubic-bezier(.3,2,.6,1)}
.bit{position:fixed;left:50%;top:42%;width:12px;height:12px;border-radius:50%;pointer-events:none;z-index:9}
.quake{animation:quake .45s}
#mute{position:fixed;right:10px;bottom:10px;width:auto;padding:8px 12px;z-index:10}
@keyframes bob{50%{transform:translateY(-6px)}}@keyframes jitter{50%{transform:translateX(4px) rotate(3deg)}}
@keyframes quake{20%,60%{transform:translate(-10px,4px)}40%,80%{transform:translate(10px,-4px)}}
</style>`);

function fuse(mood){
 const mouth={happy:'M38 68q12 10 24 0',worried:'M36 72q7-8 14 0t14 0',cheer:'M32 64q18 24 36 0z',boom:'M41 73a9 10 0 1 0 18 0a9 10 0 1 0-18 0'}[mood];
 const filled=mood==="cheer"||mood==="boom"?"#1B0B3A":"none";
 return `<svg viewBox="0 0 100 100" role="img" aria-label="Fuse looks ${mood}"><path d="M52 14q4-16 22-10" stroke="#FF8A3D" stroke-width="5" fill="none"/><circle cx="76" cy="5" r="5" fill="#FFD23F"/><circle cx="50" cy="55" r="40" fill="#FFD23F"/><circle cx="37" cy="48" r="10" fill="#fff"/><circle cx="63" cy="48" r="10" fill="#fff"/><circle cx="39" cy="50" r="5" fill="#1B0B3A"/><circle cx="61" cy="50" r="5" fill="#1B0B3A"/><path d="${mouth}" fill="${filled}" stroke="#1B0B3A" stroke-width="4"/>${mood==="worried"?'<path d="M86 28q10 16 0 18q-10-2 0-18" fill="#7FE3FF"/>':""}</svg>`;
}

let audio,muted=false,beat,last={};
try{muted=localStorage.mute==="1"}catch{}
function tone(freq,len,type="sine",delay=0,vol=.15){
 if(muted||!audio)return;
 const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+delay;
 o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);
 o.connect(g).connect(audio.destination);o.start(t);o.stop(t+len);
}
// browsers only allow sound after a tap or key press
const unlock=()=>{audio||=new AudioContext();audio.resume()};
addEventListener("pointerdown",unlock);addEventListener("keydown",unlock);

function burst(colours){
 if(calm)return;
 for(let i=0;i<36;i++){
  const d=document.createElement("i"),a=Math.random()*6.28,r=90+Math.random()*220;
  d.className="bit";d.style.background=colours[i%colours.length];document.body.append(d);
  d.animate([{transform:"translate(0,0)",opacity:1},{transform:`translate(${Math.cos(a)*r}px,${Math.sin(a)*r+80}px) scale(.3)`,opacity:0}],{duration:900,easing:"ease-out"}).onfinish=()=>d.remove();
 }
}
const mute=document.createElement("button");
mute.id="mute";const label=()=>mute.textContent=muted?"Sound off":"Sound on";label();
mute.onclick=()=>{muted=!muted;try{localStorage.mute=muted?"1":"0"}catch{}label()};
document.body.append(mute);

const base=render;
render=m=>{
 base(m);
 const room=m.t==="room",msg=m.msg||"",key=[m.floor,m.ceiling,msg,m.title].join("|");
 const fresh=last.key!==undefined&&key!==last.key;
 const boom=room?/hit the mine|ran out|only the mine/.test(msg):msg.startsWith("Boom");
 const won=room?/wins/.test(msg):/Banked/.test(msg);
 const live=room?!!m.turn:!m.done,tense=live&&m.left<10;
 const p=m.names?1-Math.log(m.left)/Math.log(m.names.length):0;

 el("face").innerHTML=fuse(boom&&(!room||fresh)?"boom":won?"cheer":tense?"worried":"happy");
 el("face").classList.toggle("nervous",tense);
 el("face").style.margin=`${40*(1-p)}px 0`;
 el("top").style.minHeight=el("bot").style.minHeight=`${86+40*p}px`;

 if(fresh){
  if(boom){tone(90,.7,"sawtooth",0,.3);tone(55,.9,"square",.05,.25);burst(["#FF4D6D","#FF8A3D","#FFD23F"]);
   if(!calm){const main=document.querySelector("main");main.classList.remove("quake");void main.offsetWidth;main.classList.add("quake")}}
  else if(won){[523,659,784,1047].forEach((f,i)=>tone(f,.25,"triangle",i*.09));burst(["#FFD23F","#B8F23A","#7FE3FF"])}
  else if(m.floor!==last.floor||m.ceiling!==last.ceiling){tone(220,.12,"square");tone(440,.15,"triangle",.08)}
 }
 clearInterval(beat);
 if(tense)beat=setInterval(()=>{tone(70,.12);tone(60,.14,"sine",.18)},300+m.left*80);
 last={key,floor:m.floor,ceiling:m.ceiling};
};
})();
