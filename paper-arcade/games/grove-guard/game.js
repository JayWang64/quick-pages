// price, range, hit damage, seconds between shots
const types=[
 ['Turret',60,66,9,.32,'Rapid single shots'],
 ['Rail',105,113,38,1.65,'Pierces a straight line'],
 ['Mortar',95,94,42,1.8,'Blast leaves burning ground for 2s'],
 ['Frost',75,63,6,1.25,'Slows nearby foes by 50%'],
 ['Scatter',85,77,12,.85,'9 pellets · Up to double damage up close'],
 ['Storm',125,73,30,1.12,'Chains to 6 · Overload hits up to 12 every 5th shot']
];
const names=['Slimes','Runners','Armor','Bats','King slime'];
let meteor=false,aim=false;
let startingLives=0;
let fires=[];
const blastRadius=42;
let cash,lives,wave,best=0,playing,paused,dead,units,towers,queue,fx,shots,delay,place,choice,rate=1,sound=true,audioCtx,clock=0,flash=0,hover=-1;
let points=0,highScore=0;
function record(key,value){
 try{
  const saved=Number(localStorage.getItem(key))||0;
  if(value>saved)localStorage.setItem(key,value);
  return Math.max(value,saved)
 }catch{return value}
}
best=record('groveBest',0);
highScore=record('groveHighScore',0);
function tone(f,d=.08,volume=.035,type='square'){
 if(!sound||!audioCtx)return;
 let a=audioCtx.createOscillator(),g=audioCtx.createGain(),t=audioCtx.currentTime;
 a.type=type;a.frequency.value=f;a.frequency.exponentialRampToValueAtTime(f*.66,t+d);
 g.gain.value=volume;g.gain.exponentialRampToValueAtTime(.0001,t+d);
 a.connect(g).connect(audioCtx.destination);a.start();a.stop(t+d)
}
document.addEventListener('pointerdown',()=>{try{audioCtx??=new AudioContext();audioCtx.resume()}catch{}},true)
function reset(){
 points=0;
 $('rewards').hidden=true;
 fires=[];
 $('shop').inert=board.inert=$('speed').disabled=false;
 meteor=aim=false;lives=20;cash=180;wave=0;playing=paused=dead=false;units=[];towers=[];queue=[];shots=[];fx=[];place=choice=-1;rate=1;$('speed').textContent='1×';$('modal').close();refresh()
}
function spec(k,l=1){
 let [name,cost,r,d,cd,desc]=types[k];
 return {name,cost,r:r+6*(l-1),d:Math.round(d*1.77**(l-1)),cd:cd*.91**(l-1),desc,price:Math.round(cost*(.85+.5*(l-1))/5)*5}
}
const waveKind=n=>n%5===0?4:n===1?0:1+(n-2)%3;
function roman(value){
 let result='';
 for(const [amount,symbol] of [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']]){
  while(value>=amount){result+=symbol;value-=amount}
 }
 return result
}
function waveLabel(n){
 const kind=waveKind(n);
 let count=0;
 for(let i=1;i<=n;i++)if(waveKind(i)===kind)count++;
 return 'Wave '+n+': '+names[kind]+' '+roman(count)
}
const waveBonus=n=>30+5*n;
function awardWave(){
 const base=waveBonus(wave);
 const saved=meteor?5:0;
 const perfect=lives===startingLives?10:0;
 const total=base+saved+perfect;
 cash+=total;
 $('baseGold').textContent='+'+base;
 $('meteorGold').textContent='+'+saved;
 $('perfectGold').textContent='+'+perfect;
 $('totalGold').textContent='+'+total+' gold';
 $('rewards').hidden=false
}
function pattern(n){
 let list=[],special=waveKind(n);
 for(let i=0;i<9+n*2;i++){
 let k=i%3===1?special===4?0:special:0;
 if(n>=6&&i%5===4)k=1+n%3;
 if(n>=4&&i%4===0)k=3;
 list.push(k)
 }
 if(special===4)list.splice(Math.floor(list.length*.6),0,4);
 return {list,special}
}
function start(){
 if(playing||paused)return;
 startingLives=lives;
 $('rewards').hidden=true;
 meteor=true;wave++;queue=pattern(wave).list;delay=0;playing=true;choice=place=-1;refresh();tone(650,.28)
}
function spawn(k){
 let hp=Math.round(42*1.179**(wave-1)*(1+.145*(wave-1))*[1,.65,2.55,.88,10][k]);
 units.push({kind:k,hp,max:hp,d:0,v:[30,54,22,43,19][k]*Math.min(1.6,1+wave*.012),ice:0})
}
function effect(type,x,y,color,ttl,extra={}){fx.push({type,x,y,color,ttl,life:ttl,...extra})}
function hit(e,d,k){
 if(e.hp<=0)return;
 e.hp-=e.kind===2&&k!==1?Math.ceil(d*.7):d;
 if(e.hp<=0){
 let [x,y]=pos(e.d),reward=[3,3,5,3,22][e.kind];cash+=reward;
 points+=reward;
 if(points>highScore)highScore=record('groveHighScore',points);
 effect('pop',x,y,white,.26);effect('label',x,y-8,gold,.62,{label:'+'+reward});tone(360,.07,.014,'triangle');refresh()
 }
}
function fire(t){
 let {r,d,cd}=spec(t.k,t.l),{x,y,k}=t;
 let near=units.filter(e=>e.hp>0&&Math.hypot(pos(e.d)[0]-x,pos(e.d)[1]-y)<=r);
 if(!near.length)return;
 let target=near[0],[X,Y]=pos(target.d),a=t.a=Math.atan2(Y-y,X-x);
 t.wait=cd;t.kick=.12;
 if(k===2){tone(125,.27,.04,'triangle');tone(87,.16,.025,'sawtooth')}
 else if(k===4){tone(185,.13,.03,'sawtooth');tone(380,.055,.018)}
 else if(k!==5)tone([245,790,0,900][k],.105,.021,k===3?'sine':'sawtooth');
 if(k===0){hit(target,d,k);effect('beam',x,y,gold,.095,{X,Y})}
 if(k===1||k===4){
 const spread=k===4?4:0;
 for(let j=-spread;j<=spread;j++){
 let u=Math.cos(a+j*.16),v=Math.sin(a+j*.16),dist=r;
 let hits=near.map(e=>{let [b,h]=pos(e.d);b-=x;h-=y;return {e,f:b*u+h*v,g:Math.abs(b*v-h*u)}}).filter(p=>p.f>0&&p.g<=(p.e.kind===4?13:8)).sort((a,b)=>a.f-b.f);
 for(let p of hits){
  if(k===1){hit(p.e,d,k);continue}
  dist=p.f;
  // Full bonus within 40 pixels, tapering to base damage at the range edge.
  const distance=Math.hypot(p.f,p.g);
  hit(p.e,Math.round(d*(1+Math.min(1,(r-distance)/(r-40)))),k);
  break
 }
 effect(k===4?'pellet':'beam',x,y,tones[k],.16,{X:x+dist*u,Y:y+dist*v})
 }
 }
 if(k===2){
 let [b,h]=pos(target.d+target.v*.44*(target.ice>0?.5:1));
 shots.push({x,y,X:b,Y:h,d,left:.44})
 }
 if(k===3){
 for(let e of near){e.ice=1+.18*t.l;hit(e,d,k)}
 effect('ring',x,y,tones[k],.42,{r})
 }
 if(k===5){
 t.charge=((t.charge||0)+1)%5;
 const overload=t.charge===0;
 tone(overload?1050:560,.16,.024,'sawtooth');
 if(overload){
  tone(260,.4,.035);tone(1570,.28,.02,'triangle');
  effect('ring',x,y,'#ca64ff',.35,{r:32});
  effect('label',x-18,y-16,'#efbdff',.65,{label:'OVERLOAD'})
 }
 let seen=[],b=x,h=y;
 while(target&&seen.length<(overload?12:6)){
 [X,Y]=pos(target.d);hit(target,d,k);seen.push(target);effect('bolt',b,h,tones[k],overload?.32:.19,{X,Y,overload});b=X;h=Y;
 target=units.find(e=>e.hp>0&&!seen.includes(e)&&Math.hypot(pos(e.d)[0]-b,pos(e.d)[1]-h)<=60)
 }
 }
}
function tick(dt){
 clock+=dt;flash-=dt;
 fx=fx.filter(f=>(f.life-=dt)>0);
 if(!playing)return;
 if(queue.length&&(delay-=dt)<=0){spawn(queue.shift());delay=Math.max(.29,.82-wave*.024)*(queue.length%6===0?1.65:1)}
 for(let e of units){
 e.ice-=dt;e.d+=e.v*dt*(e.ice>0?(e.kind===4?.74:.5):1);
 if(e.d>=length){e.hp=0;lives=Math.max(0,lives-[1,1,2,1,5][e.kind]);flash=.25;tone(70,.36);refresh();if(!lives){dead=true;showPause();return}}
 }
 units.sort((a,b)=>b.d-a.d);
 for(let t of towers){t.kick-=dt;if((t.wait-=dt)<=0)fire(t)}
 // Eight quarter-second pulses. Each patch deals 40% extra over its lifetime.
 fires=fires.filter(f=>{
  f.left-=dt;
  if(f.left<=1e-8){
   f.left+=.25;f.pulses--;
   for(const e of units)if(Math.hypot(pos(e.d)[0]-f.x,pos(e.d)[1]-f.y)<=blastRadius)hit(e,f.damage,2)
  }
  return f.pulses>0
 });
 shots=shots.filter(s=>{
 if((s.left-=dt)>0)return true;
 let radius=s.meteor?56:blastRadius;
 if(!s.meteor){
  fires.push({x:s.X,y:s.Y,damage:Math.round(s.d*.05),left:.25,pulses:8});
  tone(112,.38,.066,'triangle');effect('pop',s.X,s.Y,'#ffdc52',.38)
 }
 effect('ring',s.X,s.Y,'#ff8736',.32,{r:radius});tone(72,.18);
 for(let e of units)if(Math.hypot(pos(e.d)[0]-s.X,pos(e.d)[1]-s.Y)<=radius)hit(e,s.d,2);
 return false
 })
 units=units.filter(e=>e.hp>0);
 if(!queue.length&&!units.length&&!shots.length){
 awardWave();
 fires=[];meteor=aim=playing=false;best=record('groveBest',Math.max(best,wave));
 tone(1040,.4);refresh()
 }
}
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
function drawMeteorBorder(){
 const {width:w,height:h}=board;
 const angle=reduceMotion.matches?0:performance.now()*2*Math.PI/3200;
 const fire=c.createConicGradient(angle,w/2,h/2);
 for(const start of [0,.5]){
  fire.addColorStop(start,'#e64609');
  fire.addColorStop(start+.19,'#ff8000');
  fire.addColorStop(start+.35,'#ffda28');
  fire.addColorStop(start+.43,'#fff9bc');
  fire.addColorStop(start+.47,'#ffac10')
 }
 fire.addColorStop(1,'#e64609');
 c.save();
 c.lineWidth=5;c.strokeStyle=fire;c.strokeRect(2.5,2.5,w-5,h-5);
 c.lineWidth=1;c.strokeStyle='#962d09';c.strokeRect(5.5,5.5,w-11,h-11);
 c.restore()
}
function drawFire(f){
 const fade=Math.min(1,(f.pulses-1+f.left*4)/2);
 c.globalAlpha=fade;
 c.beginPath();c.arc(f.x,f.y,blastRadius,0,Math.PI*2);
 c.fillStyle='#e23d0038';c.fill();c.strokeStyle='#ff631294';c.stroke();
 for(let i=0;i<24;i++){
  const r=38*Math.sqrt((i+.5)/24),a=i*2.4;
  const x=f.x+r*Math.cos(a),y=f.y+r*Math.sin(a);
  const h=4+Math.round(2*Math.sin(clock*15+i));
  box(x-2,y-h,4,h,'#fa4b13');box(x-1,y-h+1,2,h-1,'#ffdf44');
  box(x+Math.sin(i+clock*9),y-h-2,1,2,'#ff9820')
 }
 c.globalAlpha=1
}
function draw(){
 c.drawImage(map,0,0);
 for(let i=0;i<15;i++)box(336+i,74+Math.sin(i*.36-clock*5)*1.6,1,10-i%3,'#f43444')
 for(let i=0;i<6;i++)box((i*9+clock*5)%39,162+i*3,5,1,'#c6fffa')
 if(!dead)for(const f of fires)drawFire(f);
 for(let [i,[x,y]] of plots.entries())if(!towers.some(t=>t.i===i))pad(x,y,choice>=0||i===place||i===hover);
 let t=towers.find(t=>t.i===place),p=place>=0?place:hover;
 if(p>=0&&(t||choice>=0)){
 let [x,y]=plots[p],r=spec(t?t.k:choice,t?.l).r;
 c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle='#fffcd233';c.fill();c.strokeStyle=white;c.setLineDash([4,3]);c.stroke();c.setLineDash([]);
 if(!t){c.globalAlpha=.72;tower(x,y,choice);c.globalAlpha=1}
 }
 for(let b of towers){
  const y=b.y+(b.kick>0?1:0);
  if(b===t)outlineTower(b.x,y,b.k,b.a);
  tower(b.x,y,b.k,b.a);
  if(b.k===5&&b.charge===4){
   oval(b.x,y-6,5,6,'#f194ff99');
   box(b.x-1,y-9,3,7,'#ffffff')
  }
  levelDots(b.x,b.y,b.l)
 }
 if(dead)return;
 for(let e of units)mob(e,clock)
 for(let s of shots){let a=1-s.left/.44;if(s.meteor){oval(s.X,s.Y,56,56,"#fa783755");oval(s.x+(s.X-s.x)*a,s.y+(s.Y-s.y)*a-32*Math.sin(a*Math.PI),8,8,"#ff6c18")}oval(s.x+(s.X-s.x)*a,s.y+(s.Y-s.y)*a-32*Math.sin(a*Math.PI),4,4,ink)}
 for(let f of fx){
 let {x,y,X,Y,color,type}=f,u=1-f.life/f.ttl;c.globalAlpha=Math.min(1,2-2*u);
 if(type==='beam'){line(x,y-5,X,Y-3,3,color);line(x,y-5,X,Y-3,1,white)}
 if(type==='pellet'){
  const p=.15+.85*u;
  const b=x+(X-x)*p,h=y-5+(Y-y)*p;
  line(b-(X-x)*.19,h-(Y-y)*.19,b,h,2,color);box(b-1,h-1,3,3,white)
 }
 if(type==='bolt'){
  let b=(x+X)/2+5,h=(y+Y)/2-9;
  if(f.overload){line(x,y-6,b,h,7,'#8525fb99');line(b,h,X,Y-6,7,'#8525fb99')}
  for(const w of [f.overload?5:3,1]){
   line(x,y-6,b,h,w,w===1?white:color);line(b,h,X,Y-6,w,w===1?white:color)
  }
 }
 if(type==='ring'){c.beginPath();c.arc(x,y,2+f.r*u,0,7);c.fillStyle=color+'55';c.fill();c.strokeStyle=color;c.lineWidth=3;c.stroke();c.lineWidth=1}
 if(type==='pop')for(let i=0;i<8;i++)box(x+Math.cos(i*2.35)*u*15,y+Math.sin(i*2.35)*u*15,3,3,color)
 if(type==='label'){c.font='15px pixel';c.lineWidth=3;c.strokeStyle=ink;c.strokeText(f.label,x-6,y-u*14);c.fillStyle=gold;c.fillText(f.label,x-6,y-u*14);c.lineWidth=1}
 c.globalAlpha=1
 }
 if(flash>0)box(0,0,384,208,'#ff333343')
 if(aim)drawMeteorBorder()
}

const cards=types.map(([name,cost,,,desc],k)=>{
 let b=document.createElement('button'),el=document.createElement('canvas');
 el.width=el.height=32;c=el.getContext('2d');tower(15,18,k);c=screenCtx;
 let price=document.createElement('small');price.className='gold';price.append(icon('coin',15),cost);
 b.append(el,name,price);$('shop').append(b);
 b.onclick=()=>{aim=false;choice=choice===k?-1:k;if(choice>=0&&place>=0)build();refresh()};
 return b
})
function build(){
 let s=spec(choice);
 if(cash<s.cost)return;
 cash-=s.cost;
 let [x,y]=plots[place];towers.push({i:place,k:choice,x,y,wait:0,l:1,a:-.55,paid:s.cost,kick:0});
 effect('pop',x,y,gold,.32);tone(610,.18);choice=place=-1
}
function nearest(e){
 let b=board.getBoundingClientRect(),x=(e.clientX-b.left)*384/b.width,y=(e.clientY-b.top)*208/b.height;
 return plots.findIndex(([a,b])=>Math.hypot(x-a,y-b)<22)
}
board.onpointermove=e=>{if(e.pointerType==='mouse')hover=nearest(e)};
board.onpointerleave=()=>hover=-1;
board.onclick=e=>{
 if(aim){
 let b=board.getBoundingClientRect(),x=(e.clientX-b.left)*384/b.width,y=(e.clientY-b.top)*208/b.height;
 meteor=aim=false;
 shots.push({x:x+28,y:-8,X:x,Y:y,d:Math.round(120*1.21**(wave-1)),left:.44,meteor:true});tone(265,.45);refresh();return
 }
 let i=nearest(e);
 if(i<0||place===i){choice=place=-1}
 else{place=i;if(towers.some(t=>t.i===i))choice=-1;else if(choice>=0)build()}
 refresh()
}
let lastInspect='';
$('inspect').onclick=e=>{
 const selected=towers.find(b=>b.i===place);
 if(!selected||paused)return;
 switch(e.target.id){
 case 'up': {
  const {price}=spec(selected.k,selected.l);
  if(selected.l>=4||cash<price)return;
  selected.l++;cash-=price;selected.paid+=price;
  tone(850,.21);effect('pop',selected.x,selected.y,gold,.3);
  break;
 }
 case 'sell':
  cash+=Math.floor(selected.paid*.75);
  towers=towers.filter(b=>b!==selected);
  place=-1;tone(180);
  break;
 case 'close': place=-1;break;
 default: return;
 }
 refresh()
};
function refresh(){
 $('life').textContent=lives;$('money').textContent=cash;$('wave').textContent=wave;$('best').textContent=best;
 $('points').textContent=points;$('highScore').textContent=highScore;
 let t=towers.find(t=>t.i===place);
 cards.forEach((b,i)=>{b.classList.toggle('selected',i===choice);b.classList.toggle('poor',cash<types[i][1])})
 $('shop').style.display=t?'none':'grid';$('inspect').style.display=t?'flex':'none';
 let hint=playing?'Tap a tower to upgrade or sell it.':wave?'':'Pick a tower, then tap a + to build.';
 if(place>=0&&!t)hint='Choose a tower to build here.';
 if(choice>=0){let s=spec(choice);hint=s.desc+'  ·  '+s.d+(choice===4?' per pellet':' damage')+'  ·  '+(cash<s.cost?'Need '+(s.cost-cash)+' more gold':'Tap a + to build')}
 if(t){
 let {name,d,cd,price,desc}=spec(t.k,t.l),refund=Math.floor(t.paid*.75);
 const damageUnit=t.k===4?' per pellet':' damage';
 hint=desc+'  ·  '+(t.l===4?'Max level':'Next level deals '+spec(t.k,t.l+1).d+damageUnit);
 let html='<div id="details">'+name+' · Lv '+t.l+'<small>'+d+damageUnit+' every '+cd.toFixed(2)+'s</small></div><button id="up" '+(t.l===4||cash<price?'disabled':'')+'>'+(t.l===4?'Max':'Upgrade '+price)+'</button><button id="sell">Sell '+refund+'</button><button id="close" aria-label="Close">×</button>';
 if(lastInspect!==html){
 lastInspect=html;$('inspect').innerHTML=html;
 }
 }else lastInspect='';
 if(!wave)hint+='\n'+waveLabel(1)+' is next!';
 board.classList.toggle('aim',aim);
 $('hint').textContent=aim?'Tap the map to strike. One meteor per wave.':hint;
 $('go').disabled=playing&&!meteor;$('go').classList.toggle('ready',meteor);$('go').classList.toggle('aim',aim);$('go').classList.toggle('active',playing);
 $('remaining').textContent=queue.length+units.filter(e=>e.hp>0).length;
 const activeLabel=wave&&!dead?waveLabel(wave)+(playing?'':' cleared!'):'';
 if($('activeWave').textContent!==activeLabel)$('activeWave').textContent=activeLabel;
 $('go').textContent=playing?(aim?'Tap map':'☄ Meteor'):'▶ '+(wave?'Next':'Start')+' Wave'
}
$('go').onclick=()=>{if(dead)showPause();else if(!playing)start();else if(meteor){aim=!aim;place=choice=-1;refresh()}};
$('speed').onclick=()=>{rate=rate===1?2:1;$('speed').textContent=rate+'×'}
$('sound').append(icon('on'));$('sound').onclick=()=>{sound=!sound;$('sound').replaceChildren(icon(sound?'on':'off'));tone(600)}
const version=new URL(document.currentScript.src).searchParams.get('v');
$('version').textContent='v'+version;
const buildInfo=window.groveBuild;
if(buildInfo?.version===version){
 const link=document.createElement('a');
 link.href='https://github.com/JayWang64/quick-pages/commit/'+buildInfo.commit;
 link.target='_blank';link.rel='noopener';
 link.textContent=buildInfo.commit.slice(0,8);
 $('revision').replaceChildren(link);
 $('built').textContent=new Date(buildInfo.date).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'})
}
let pausedBeforeInfo=false;
$('info').onclick=()=>{
 pausedBeforeInfo=paused;
 paused=true;
 $('buildInfo').showModal()
};
$('buildInfo').onclose=()=>{
 paused=pausedBeforeInfo;
 if(document.hidden&&playing&&!paused)showPause()
};
function showPause(){
 $('hideLoss').hidden=!dead;
 paused=true;$('title').textContent=dead?'Grove lost!':'Paused';
 $('score').textContent='Waves cleared  '+(wave-Number(playing))+'  ·  Best  '+best+'\nScore  '+points+'  ·  Best  '+highScore;
 $('resume').style.display=dead?'none':'flex';$('restart').textContent=dead?'Try again':'Restart game';$('modal').showModal()
}
$('hideLoss').onclick=()=>{
 place=choice=hover=-1;
 aim=meteor=false;
 refresh();
 $('shop').inert=board.inert=$('speed').disabled=true;
 $('go').disabled=false;
 $('go').classList.remove('active');
 $('go').textContent='Show results';
 $('hint').textContent='Final tower setup · Wave '+wave;
 draw();
 $('modal').close();
 $('go').focus({preventScroll:true})
};
$('pause').onclick=showPause;$('resume').onclick=()=>{paused=false;$('modal').close()};
$('restart').onclick=reset;
$('modal').oncancel=e=>{e.preventDefault();if(!dead)$('resume').click()};
document.onvisibilitychange=()=>{if(document.hidden&&playing&&!paused)showPause()}
document.onkeydown=e=>{if(paused)return;if(e.key==='Escape'){aim=false;choice=place=-1;refresh()}if(e.key>='1'&&e.key<='6'&&!towers.some(t=>t.i===place))cards[Number(e.key)-1]?.click()}
reset();
let last=performance.now();
function frame(now){
 let dt=Math.min(.1,(now-last)/1000)*rate;last=now;
 if(!paused){while(dt>0&&!paused){tick(Math.min(dt,1/60));dt-=1/60}draw()}
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame);
