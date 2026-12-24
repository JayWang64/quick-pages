import {course} from './level.js'
const near=(a,b,r)=>Math.abs(a-b)<r
export class Run {
  constructor(paper,sound=()=>{}){
    Object.assign(this,course(paper))
    this.paper=paper
    this.sound=sound
    this.time=300
    this.status='ready'
    this.message='Collect coins and race to the flag! Move to start.'
    this.checkpoint=0
    this.player={face:1}
    this.shots=[]
    this.sparks=[]
    this.count=0
    this.shield=0
    this.cool=0
    this.camera=0
    this.respawn(true)
  }
  tell(message){
    this.message=message
    this.until=this.time-2.6
  }
  burst(x,y,color,n=9){
    for(let i=0;i<n;i++){
      this.sparks.push({x,y,color,vx:Math.sin(i*4)*150,vy:-90-(i*61)%210,life:.48})
    }
  }
  respawn(first=false){
    const l=this.ledges[this.checkpoint]
    const p=this.player
    Object.assign(p,{x:l.x+(first&&this.paper?73:l.w*.34),y:l.y,vy:0,vx:0,
      ground:l.id,ladder:false,duck:false,grace:.09,buffer:0,immune:first?0:1.35})
    this.shots=[]
    this.camera=Math.max(0,Math.min(this.width-960,p.x-320))
    if(!first){this.tell('Back on your feet! Coins and gear saved.');this.sound('ouch')}
  }
  hurt(){
    if(this.player.immune>0||this.shield>0)return
    this.respawn()
  }
  hit(target){
    target.dead=true
    this.sound('hit')
    this.burst(target.x,target.y-36,'#ffcb65')
  }
  tick(dt,k){
    const p=this.player
    if(this.status==='ready'&&(k.left||k.right||k.jump||k.hit||k.down)){
      this.status='play'
      this.tell('Find the sword and leap over spikes!')
    }
    if(this.status!=='play')return
    this.time-=dt
    if(this.time<=0){this.time=0;this.status='lost';return}
    this.shield=Math.max(0,this.shield-dt)
    this.cool-=dt
    p.immune-=dt
    const dir=Number(!!k.right)-Number(!!k.left)
    if(dir)p.face=dir
    if(k.jump&&!this.held)p.buffer=.12
    this.held=k.jump
    p.buffer-=dt
    p.grace=p.ground!=null?.09:p.grace-dt
    if(this.paper&&near(p.x,318,42)&&p.y>=678&&p.y<=1053&&(k.down||k.jump)&&!dir){
      p.ladder=true
    }
    if(p.ladder){
      p.x=325
      p.y+=((k.down?1:0)-(k.jump?1:0))*dt*270
      p.vy=p.vx=0
      p.ground=null
      p.grace=.1
      if(dir||p.y<=678||p.y>=1051){
        p.ladder=false
        if(p.y<=678){p.x=393;p.y=678;p.ground=14}
        if(p.y>=1051){p.x=350;p.y=1051;p.ground=13}
      }
    }else{
      p.duck=k.down&&p.ground!=null
      if(p.buffer>0&&p.grace>0){
        p.vy=-838;p.buffer=p.grace=0;p.ground=null;p.duck=false
        this.sound('jump')
      }
      const speed=p.duck?175:405
      const accel=(p.ground!=null?4500:3100)*dt
      p.vx+=Math.max(-accel,Math.min(accel,dir*speed-p.vx))
      p.x=Math.max(14,Math.min(this.width-14,p.x+p.vx*dt))
      if(!this.gate.dead&&near(p.x,this.gate.x,33)&&p.y>this.gate.y-146&&p.y<this.gate.y+12){
        p.x=this.gate.x+Math.sign(p.x-this.gate.x)*33
        this.tell('Press X or right-click to smash the barrier')
      }
      const prev=p.y
      p.vy=Math.min(1250,p.vy+dt*(p.vy<0?(k.jump?2420:3820):3220))
      p.y+=p.vy*dt
      p.ground=null
      for(const l of this.ledges){
        if(prev<=l.y&&p.y>=l.y&&p.x>=l.x-7&&p.x<=l.x+l.w+7){
          p.ground=l.id;p.y=l.y;p.vy=0
          const saves=this.paper?[1,6,8,10,13,19,22,26]:[1,3,6,8,10,12,13,16,19,22,26]
          if(saves.includes(l.id))this.checkpoint=l.id
          break
        }
      }
    }
    if(p.y>(this.paper?1554:502)){this.respawn();return}
    for(const c of this.coins){
      if(!c.dead&&near(p.x,c.x,35)&&near(p.y-27,c.y,49)){
        c.dead=true;this.count++;this.sound('coin');this.burst(c.x,c.y,'#ffe157')
      }
    }
    for(const item of this.items){
      if(item.dead||!near(p.x,item.x,40)||!near(p.y-30,item.y,56))continue
      item.dead=true
      this[item.name]=true
      this.sound('power')
      if(item.name==='Shield')this.shield=20
      this.tell({Shield:'Force field! Protected for 20 seconds',Blade:'Sword! Hold X to slice',Bow:'Bow! Hold X to fire arrows',Claws:'Wolverine suit! Fast claws + bow'}[item.name])
    }
    const targets=[this.gate,this.tower,...this.zombies]
    if(k.hit&&this.cool<=0){
      this.cool=this.Claws?.21:.36
      this.sound('swish')
      if(this.Bow)this.shots.push({x:p.x,y:p.y-(p.duck?21:39),vx:p.face*740,life:1.2})
      for(const t of targets){
        if(t.dead||t===this.tower)continue
        const dx=(t.x-p.x)*p.face
        if(dx>=-28&&dx<(this.Claws?107:this.Blade?92:54)&&near(t.y,p.y,78))this.hit(t)
      }
    }
    for(const z of this.zombies){
      if(z.dead)continue
      const l=this.ledges[21]
      const chase=near(p.y,z.y,90)&&near(p.x,z.x,320)
      z.x+=dt*(chase?Math.sign(p.x-z.x)*64:Math.cos(this.time*1.9+z.phase)*32)
      z.x=Math.max(l.x+20,Math.min(l.x+l.w-20,z.x))
    }
    const t=this.tower
    if(!t.dead&&near(p.x,t.x,460)&&near(p.y,t.y,130)){
      if(!this.nextShot||this.time<this.nextShot){
        this.shots.push({x:t.x,y:t.y-53,vx:p.x<t.x?-240:240,enemy:true,life:2})
        this.nextShot=this.time-1.65
      }
      this.tell('Duck under bolts. Shoot the thorn tower with your bow!')
    }
    for(const s of this.shots){
      s.x+=s.vx*dt;s.life-=dt
      if(s.enemy){
        if(near(p.x,s.x,21)&&s.y<p.y&&s.y>p.y-(p.duck?32:65)){s.life=0;this.hurt()}
      }else for(const a of targets){
        if(!a.dead&&near(a.x,s.x,27)&&s.y<=a.y&&s.y>=a.y-(a===this.gate?145:83)){
          this.hit(a);s.life=0;break
        }
      }
    }
    this.shots=this.shots.filter(s=>s.life>0)
    for(const a of [...this.spikes,t,...this.zombies]){
      if(!a.dead&&near(a.x,p.x,21)&&p.y>a.y-(a.phase!=null?57:a===t?84:32)&&p.y<a.y+9)this.hurt()
    }
    for(const a of this.sparks){a.x+=a.vx*dt;a.y+=a.vy*dt;a.vy+=950*dt;a.life-=dt}
    this.sparks=this.sparks.filter(a=>a.life>0)
    if(!this.paper)this.camera+= (Math.max(0,Math.min(this.width-960,p.x-330))-this.camera)*dt*8
    if(p.ground===27&&near(p.x,this.flag.x,48)){this.status='won';this.sound('win')}
  }
}
