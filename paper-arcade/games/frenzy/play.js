import {Run} from './engine.js'
import {arcadeDraw} from './arcade.js'
const $=id=>document.getElementById(id)
const paper=new URLSearchParams(location.search).has('paper')
$(paper?'paper':'arcade').className='active'
document.body.classList.toggle('paper',paper)
const canvas=document.querySelector('canvas')
canvas.width=paper?1469:480
canvas.height=paper?1700:270
const ctx=canvas.getContext('2d')
let draw=arcadeDraw
if(paper){
  const art=await import('./paper.js')
  await art.ready
  draw=art.paperDraw
}
let audio,muted=false
function unlock(){
  if(muted||!window.AudioContext)return
  audio??=new AudioContext()
  if(audio.state==='suspended')audio.resume()
}
function sound(name){
  if(!audio||muted)return
  const notes={jump:[280],hit:[110,65],swish:[145],coin:[880,1320],power:[440,660,880],ouch:[220,130,90],win:[523,659,784,1046,784,1046]}
  notes[name].forEach((hz,i)=>{
    const o=audio.createOscillator(),v=audio.createGain(),start=audio.currentTime+i*.09
    o.type='triangle';o.frequency.setValueAtTime(hz,start)
    o.frequency.exponentialRampToValueAtTime(hz*(name==='jump'?2:name==='swish'?.3:1),start+.11)
    v.gain.setValueAtTime(.13,start);v.gain.exponentialRampToValueAtTime(.001,start+.14)
    o.connect(v);v.connect(audio.destination);o.start(start);o.stop(start+.15)
  })
}
let g=new Run(paper,sound),paused=false,keys={},pointers={},padHeld=false,taps={}
const finished=()=>['won','lost'].includes(g.status)
function reset(){
  g=new Run(paper,sound);paused=false;keys={};pointers={};taps={}
}
function pause(){
  if(!finished())paused=!paused
}
$('reset').onclick=reset
$('pause').onclick=pause
$('again').onclick=()=>paused?pause():reset()
$('sound').onclick=()=>{
  muted=!muted
  $('sound').textContent=muted?'Sound off':'Sound on'
  unlock();sound('coin')
}
const controls={ArrowLeft:'left',ArrowRight:'right',KeyA:'left',KeyD:'right',ArrowDown:'down',KeyS:'down',ArrowUp:'jump',Space:'jump',KeyW:'jump',KeyX:'hit'}
window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return
  if((e.code==='Space'||e.code==='Enter')&&e.target.matches('a,button')&&!finished())return
  if(controls[e.code]||e.code==='Enter')e.preventDefault()
  if(e.repeat)return
  unlock()
  if(e.code==='KeyR'||(finished()&&['Space','Enter'].includes(e.code)))return reset()
  if(['Escape','KeyP'].includes(e.code)||(paused&&e.code==='Enter'))return pause()
  if(controls[e.code]){
    keys[e.code]=true
    taps[controls[e.code]]=true
  }
})
window.addEventListener('keyup',e=>delete keys[e.code])
document.addEventListener('pointerdown',unlock)
document.addEventListener('click',e=>{if(e.target.matches('button'))e.target.blur()})
for(const b of [...document.querySelectorAll('[data-key]'),canvas]){
  b.oncontextmenu=e=>e.preventDefault()
  b.onpointerdown=e=>{
    e.preventDefault()
    b.setPointerCapture(e.pointerId)
    pointers[e.pointerId]=b.dataset.key||(e.button===2?'hit':'down')
    taps[pointers[e.pointerId]]=true
  }
  b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>delete pointers[e.pointerId]
}
window.onblur=()=>{
  keys={};pointers={};taps={}
  if(g.status==='play')paused=true
}
function inputs(){
  const pad=Array.from(navigator.getGamepads?.()||[]).find(Boolean)
  const pressed=i=>pad?.buttons[i]?.pressed
  const k={left:pressed(14)||pad?.axes[0]<-.3,right:pressed(15)||pad?.axes[0]>.3,
    down:pressed(13)||pad?.axes[1]>.6,jump:pressed(12)||pressed(0),hit:pressed(2)||pressed(1)}
  const action=pressed(9)||(finished()&&pressed(0))
  if(action&&!padHeld){if(finished())reset();else pause()}
  padHeld=action
  for(const code in keys)k[controls[code]]=true
  for(const a of Object.values(pointers))k[a]=true
  return {...k,...taps}
}
const format=seconds=>Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
function label(id,text){
  if($(id).textContent!==text)$(id).textContent=text
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
function render(t){
  draw(ctx,g,t)
  const win=g.status==='won'
  label('clock',format(Math.max(0,Math.ceil(g.time))))
  label('score','● '+g.count+'/'+g.coins.length)
  label('gear',[g.Claws?'Claws':g.Blade?'Sword':'',g.Bow?'Bow':'',g.shield?'◉ '+Math.ceil(g.shield)+'s':''].filter(Boolean).join(' '))
  label('pause',paused?'Resume':'Pause')
  let guide='Follow the platforms → Reach the checkered flag!'
  if(paper){
    guide='Climb the ladder with ↑ · Race to the bottom right!'
    if(g.player.y>=1380)guide='Tap jump for a low hop under the zombie platform.'
    else if(g.player.y>=1250)guide='Head left through the horde to the three coins.'
  }
  label('hint',g.time<g.until?guide:g.message)
  $('overlay').hidden=!paused&&!finished()
  if(paused||finished()){
    label('result',paused?'Paused':win?(g.count===g.coins.length?'Perfect run!':'Finish!'):'Time’s up!')
    label('details',g.count+' of '+g.coins.length+' coins · '+format(Math.ceil(300-g.time))+' elapsed')
    label('again',paused?'Resume':'Play again')
    if(win){
      for(let i=0;i<115;i++){
        ctx.fillStyle=paper?'#494037':['#ffe262','#ff525d','#47ffd9'][i%3]
        const size=paper?10:3
        ctx.fillRect(i*173%canvas.width,((reduced?0:t*canvas.height*.4)+i*97)%canvas.height,size,size*2)
      }
    }
  }
}
let last=performance.now(),acc=0,t=0
function frame(now){
  const elapsed=(now-last)/1000
  const dt=Math.min(.04,elapsed)
  last=now
  const k=inputs()
  if(!paused){
    if(g.status==='play')g.time-=elapsed-dt
    t+=dt;acc+=dt
    while(acc>=1/120){g.tick(1/120,k);acc-=1/120;taps={}}
  }
  render(t)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
