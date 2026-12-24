// All scenery is drawn on a 480 x 270 pixel grid.
let c
const dark='#211d43',gold='#ffb42c',white='#fff8da',mint='#74edba'
function box(x,y,w,h,color){
  c.fillStyle=color
  c.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))
}
function disc(x,y,r,color){
  for(let i=-r;i<=r;i++){
    const w=Math.round(Math.sqrt(r*r-i*i))
    box(x-w,y+i,w*2+1,1,color)
  }
}
function noise(i){const n=Math.sin(i*142.17)*3617;return n-Math.floor(n)}
function sparkle(x,y,r,col){
  box(x-r,y,2*r+1,1,col);box(x,y-r,1,r*2+1,col)
}
function sky(cam,t){
  const gradient=c.createLinearGradient(0,0,0,224)
  ;['#515899','#b47cb2','#ffac8f','#ffdc91','#ffe9bf'].forEach((v,i)=>gradient.addColorStop(i/4,v))
  c.fillStyle=gradient;c.fillRect(0,0,480,270)
  for(let i=0;i<46;i++)sparkle((noise(i)*500+470-cam*.02)%500,noise(i+6)*68,i%6?0:1,'#ffe7d8')
  disc(350,79,43,'#ffc59988');disc(350,79,33,'#ffdf95');disc(350,79,30,'#fff4bf')
  for(let i=0;i<17;i++){
    const x=(noise(i)*650+650-cam*.09+t*1.6)%650-100,y=noise(i+9)*87+25
    for(let j=0;j<7;j++){
      const h=2+Math.floor(noise(i*7+j)*5)
      box(x+j*10,y-h,20,h,'#ffd6ba99');box(x+j*10,y-h,18,1,'#ffeabe88')
    }
  }
  for(let i=0;i<5;i++){
    const x=236+i*14-cam*.023,y=52+Math.sin(i)*8
    for(let d=-1;d<=1;d+=2)box(x+2*d,y+Math.round(Math.sin(t*4+i)),3,1,dark)
    box(x,y+1,1,1,dark)
  }
  for(let layer=0;layer<3;layer++){
    const speed=[.12,.26,.49][layer],start=Math.floor(cam*speed/114)
    const base=['#b47698','#725b91','#374775'][layer]
    const side=['#cb8292','#8c6697','#46517f'][layer]
    for(let i=start-1;i<start+6;i++){
      const x=i*114-cam*speed, y=Math.floor(68+layer*55+noise(i+layer*12)*65)
      for(let j=0;j<18;j++){
        const w=12+j*4+noise(j+i)*6
        box(x-w,y+6*j,w*2,220,base);box(x-w,y+j*6,w*.65,8,side)
      }
      if(layer===0&&i%2===0){
        for(let j=0;j<4;j++){
          box(x-15+j*9,y-21,5,24,base);box(x-16+j*9,y-22,7,3,side)
        }
        box(x-19,y-24,40,4,base)
        for(let j=0;j<6;j++)box(x-18+j*3,y-25-j*2,37-j*6,2,base)
      }
      if(layer===1){
        box(x-6,y+3,13,160,'#89aacc');box(x-4,y+3,3,160,'#b2cfdf')
        for(let j=0;j<7;j++)box(x+j-4,y+6+(t*42+j*37)%108,2,7,'#e5ddd9')
      }
      if(layer===2)for(let j=0;j<9;j++){
        const u=x-45+j*12,v=y+Math.abs(j-4)*10
        box(u,v-25,3,40,base)
        for(let h=0;h<4;h++)box(u-3-h*2,v-30+h*5,8+h*4,7,base)
      }
    }
  }
  for(let i=0;i<70;i++)box(i*8,249+Math.sin(i+t*4)*2,8,25,'#ffcb52')
  box(0,254,480,16,'#ff643d')
  for(let i=0;i<60;i++)box((noise(i)*480+t*15)%480,256+noise(i+1)*14,10,2,i%2?'#ffae35':'#da3650')
}
function island(x,y,w,id){
  const h=id>=22?110:24
  box(x+3,y+1,w-6,h+3,dark)
  for(let j=0;j<h;j+=8)for(let i=0;i<w-9;i+=14){
    const n=noise(i+j*7+id)
    box(x+5+i,y+j+2,Math.min(w-9-i,13),7,n>.5?'#493562':'#5b406a')
    if(n>.7)box(x+6+i,y+j+2,5,2,'#876083')
  }
  for(let i=4;i<w-5;i+=7){
    const n=noise(id*101+i)
    if(n>.6){
      const length=17+n*29
      box(x+i,y+3,2,length,'#164554')
      for(let j=12;j<length;j+=6)box(x+i+(j%4?-2:1),y+j,3,3,'#218875')
    }
    box(x+i-2,y+3,7,5+n*6,'#155260')
    box(x+i-2,y+2,7,3+n*5,'#27a675')
    if(n>.65){box(x+i,y-4,2,4,'#52cd69');box(x+i-2,y-3,2,2,'#97e85f')}
    if(n>.89){box(x+i-1,y-6,4,3,'#ff6979');box(x+i,y-7,2,2,white)}
  }
  box(x-1,y-1,w+2,6,'#18575a');box(x,y,w,4,'#58ce66');box(x+1,y,w-2,2,'#d6f66d')
}
const hero=[
'    kk    kk    ',
'    kokkkkok    ',
'   kooooooook   ',
'  koyooyyyyo k  ',
'  kooookkkkkkk  ',
'  koookwwkwwkk  ',
'  koookwwkwwkk  ',
'   kokbbbbbbk   ',
'   krrrrrrrrk   ',
'  krkbbbybbkek  ',
'  kekbbbybbkek  ',
'  kkkoyyyookkk  ',
'    kbbbbbbk    ',
'    kkkkkkkk    ']
const ghoul=[
'    kkkkkkkk    ',
'   kgggggmmmk   ',
'  kgmgggggggk   ',
'  kgggkkggkkk   ',
'  kgggrkgggrk   ',
'  kgggggggggk   ',
'   kmgkkwkwkk   ',
'    kggggggk    ',
'    kppppppkkggk',
'    kpppkkgggggk',
'    kpppkkkkkkkk',
'    kpbpppbk    ',
'    kbbbbbbk    ',
'    kkkkkkkk    ']
const palette={k:dark,o:'#f77a36',y:'#ffdc5a',r:'#ff334f',b:'#393b71',e:'#f6b16c',w:white,g:'#8cce58',m:'#409065',p:'#945374'}
function actor(x,y,face,step,duck,suit,zombie,attack,t,bow){
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(face,1)
  if(duck)c.scale(1,.55)
  const foot=Math.round(step)
  for(const d of [-1,1]){
    box(d*(4+foot)-4,-6,8,6,dark)
    box(d*(4+foot)-2,-5,5,2,zombie?'#645077':'#bb6749')
  }
  if(!zombie)for(let i=0;i<6;i++)box(-11-i*3,-17+Math.sin(t*9-i*.8)*2-i,4,5,'#f7374d')
  ;(zombie?ghoul:hero).forEach((row,j)=>{
    for(let i=0;i<row.length;i++){
      const p=row[i]
      if(p!==' ')box(i*2-16,-33+j*2,2,2,suit&&p==='o'?gold:suit&&p==='b'?'#277ac2':palette[p])
    }
  })
  if(suit)for(let j=-1;j<=1;j++)box(11,-13+j*3,9,1,white)
  if(bow)for(let i=-6;i<=6;i++)box(16-Math.floor(i*i/8),-14+i,2,1,gold)
  if(attack){
    for(let i=-14;i<=14;i++)box(38-i*i*.09,-18+i,4,2,white)
    for(let j=suit?-1:0;j<=(suit?1:0);j++)box(12,-16+j*4,23,2,'#aefbff')
  }
  c.restore()
}
function loot(a,t){
  const x=a.x/2,y=a.y/2+Math.sin(t*3+a.id)*2
  disc(x,y,16,'#ffcf5544')
  if(!a.name){
    disc(x,y,10,'#9e4535');disc(x,y-1,9,gold);disc(x,y-1,7,'#ffe776');disc(x,y,5,'#ee9125')
    box(x-1,y-4,3,8,'#fff58a');sparkle(x-6,y-7,2,white)
  }else if(a.name==='Blade'){
    for(let i=0;i<20;i++)box(x-10+i,y+6-i,5,4,dark)
    for(let i=0;i<20;i++)box(x-9+i,y+6-i,3,3,'#b8f8ff')
    box(x-11,y+4,13,3,gold);box(x-7,y+7,3,7,'#ae563c')
  }else if(a.name==='Shield'){
    disc(x,y,13,'#86ffff');disc(x,y,10,'#358acf');sparkle(x,y,6,white)
  }else if(a.name==='Bow'){
    for(let j=-12;j<=12;j++)box(x+6-j*j/12,y+j,3,1,gold)
    box(x-7,y-12,1,24,white);box(x-13,y,27,2,white)
  }else actor(x,y+16,1,0,false,true,false,false,t)
}
export function arcadeDraw(ctx,g,t){
  c=ctx
  const cam=Math.round(g.camera/2)
  sky(cam,t)
  c.save();c.translate(-cam,0)
  for(const l of g.ledges)if(l.x/2<cam+480&&(l.x+l.w)/2>cam)island(l.x/2,l.y/2,l.w/2,l.id)
  for(const a of g.spikes)for(let i=0;i<10;i++){
    box(a.x/2-i,a.y/2-20+i*2,2*i+2,2,dark)
    box(a.x/2-i+1,a.y/2-20+i*2,i,2,'#ffcbb4')
    box(a.x/2+1,a.y/2-20+i*2,i,2,'#ed5357')
  }
  for(const a of [...g.coins,...g.items])if(!a.dead&&Math.abs(a.x/2-cam-240)<270)loot(a,t)
  const gate=g.gate.x/2,base=g.gate.y/2
  if(!g.gate.dead){
    box(gate-13,base-72,26,72,dark)
    for(let i=0;i<4;i++){
      box(gate-11,base-70+i*17,22,15,'#ad5031')
      box(gate-10,base-69+i*17,20,3,'#ffac5c')
    }
    c.fillStyle=white;c.font='bold 14px monospace';c.fillText('X',gate-4,base-36)
  }
  if(!g.tower.dead){
    const x=g.tower.x/2,y=g.tower.y/2
    box(x-12,y-40,24,40,dark);box(x-10,y-38,20,35,'#ad4066')
    for(let j=0;j<4;j++)box(x-16,y-38+j*10,32,3,'#ec5e64')
    box(x-8,y-30,16,8,dark);box(x-3,y-29,6,6,gold)
  }
  const f=g.flag
  box(f.x/2,f.y/2-65,3,65,white)
  for(let i=0;i<6;i++)for(let j=0;j<4;j++)box(f.x/2+3+5*i,f.y/2-65+5*j+Math.sin(i+t*5),5,5,(i+j)%2?white:dark)
  const p=g.player
  for(const z of g.zombies)if(!z.dead&&Math.abs(z.x/2-cam-240)<260)actor(z.x/2,z.y/2,z.x>p.x?-1:1,Math.sin(t*7+z.phase)*2,false,false,true)
  for(const s of g.shots){
    if(s.enemy)disc(s.x/2,s.y/2,6,'#ff3848')
    else box(s.x/2-10,s.y/2,20,2,white)
  }
  const win=g.status==='won'
  const y=p.y/2-(win?Math.abs(Math.sin(t*6))*23:0)
  actor(p.x/2,y,p.face,p.ground==null?3:Math.abs(p.vx)/145*Math.sin(t*18),p.duck,g.Claws,false,g.cool>(g.Claws?.055:.2)||win,t,g.Bow)
  if(g.shield||p.immune>0){
    disc(p.x/2,y-17,25,'#61fff433')
    for(let i=0;i<80;i++)box(p.x/2+25*Math.cos(i*.078),y-17+25*Math.sin(i*.078),2,2,mint)
  }
  for(const a of g.sparks)box(a.x/2,a.y/2,3,3,a.color)
  c.restore()
}
