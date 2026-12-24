const photo=new Image()
photo.src=new URL('./drawing.png',import.meta.url)
export const ready=photo.decode()
const ink='#342e30'
function line(c,...points){
  c.beginPath()
  for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  c.stroke()
}
function ring(c,x,y,r){
  c.beginPath();c.arc(x,y,r,0,7);c.stroke()
}
// Blend a nearby patch of blank paper over each movable object.
// Cache the background between pickups so pencil texture stays still.
const sheet=document.createElement('canvas')
sheet.width=1469;sheet.height=1700
let last=''
function background(g){
  const key=[...g.coins,...g.items,g.gate,g.tower].map(a=>a.dead?'1':'0').join('')
  if(last===key)return
  last=key
  const c=sheet.getContext('2d',{willReadFrequently:true})
  c.drawImage(photo,0,0)
  function patch(x,y,w,h,dx,dy){
    const src=c.getImageData(x+dx,y+dy,w,h).data
    const dest=c.getImageData(x,y,w,h)
    const pixels=dest.data
    // Match local lighting from blank margins, keeping the grain of the donor.
    const sample=(data,u,v,ch)=>{
      let sum=0
      for(let a=0;a<6;a++)for(let b=0;b<6;b++)
        sum+=data[((v+a)*w+u+b)*4+ch]
      return sum/36
    }
    for(let ch=0;ch<3;ch++){
      const offsets=[0,w-6].map(u=>sample(pixels,u,4,ch)-sample(src,u,4,ch))
      for(let j=0;j<h;j++)for(let i=0;i<w;i++){
        const a=Math.min(1,i/6,(w-1-i)/6,j/5)
        const n=(j*w+i)*4+ch
        pixels[n]=pixels[n]*(1-a)+a*(src[n]+offsets[0]+(offsets[1]-offsets[0])*i/w)
      }
    }
    c.putImageData(dest,x,y)
  }
  patch(144,222,47,99,52,0)
  patch(387,1181,515,112,15,-438)
  c.strokeStyle='#695d56';c.lineWidth=2
  line(c,383,1280,525,1281,652,1284,775,1286,898,1290)
  // Match the scrawled coin shapes individually, keeping the ledge below.
  const boxes=[[321,338,54,62],[790,344,59,59],[1214,598,53,54],
    [1268,741,65,56],[997,860,56,52],[890,905,70,63],
    [395,631,47,44],[464,551,55,52],[593,449,62,57],
    [1242,1181,57,35],[202,1420,57,56],[259,1417,48,57],[307,1416,53,58]]
  g.coins.forEach((a,i)=>{
    const [x,y,w,h]=boxes[i]
    if(a.dead)patch(x,y,w,h,650-x,740-y)
  })
  if(g.Blade)patch(579,291,43,75,66,0)
  if(g.Shield)patch(1115,804,84,38,-140,0)
  if(g.Bow)patch(517,1026,77,57,81,0)
  if(g.Claws)patch(329,955,91,95,100,-214)
  if(g.gate.dead)patch(687,948,61,155,63,0)
  if(g.tower.dead)patch(1087,1034,95,101,-110,0)
}
function figure(c,x,y,face,step,duck,suit,zombie,attack,win){
  c.save();c.translate(x,y);c.scale(face*(zombie?.9:1),duck?.48:zombie?.95:1)
  c.strokeStyle=ink;c.lineWidth=3.4;c.lineCap='round'
  line(c,-15-step,0,-2,-23,12+step,-1)
  line(c,-2,-23,1,-68)
  if(suit)line(c,-18,-91,-4,-85,21,-91,14,-72,0,-65,-15,-71,-18,-91)
  else ring(c,3,-79,12)
  for(const a of [1,9])line(c,a,-81,a,-79)
  for(const sign of [-1,1]){
    const dx=zombie?29:sign*(attack?36:21),dy=zombie?-47+sign*10:win?-82:attack?-57:-37
    line(c,0,zombie?dy:-54,dx*.6,dy-4,dx,dy)
    if(suit)for(let j=-1;j<=1;j++)line(c,dx,dy,dx+sign*(attack?46:15),dy+j*10)
  }
  if(attack&&!suit)line(c,25,-52,93,-70,81,-57,25,-52)
  c.restore()
}
export function paperDraw(c,g,t){
  background(g);c.drawImage(sheet,0,0)
  c.lineWidth=3;c.strokeStyle=ink
  for(const z of g.zombies)if(!z.dead)figure(c,z.x,z.y,Math.sign(g.player.x-z.x)||1,Math.sin(t*8+z.phase)*6,false,false,true)
  const p=g.player,win=g.status==='won'
  figure(c,p.x,p.y-(win?Math.abs(Math.sin(t*6))*32:0),p.face,p.ground==null?9:Math.sin(t*17)*Math.min(9,Math.abs(p.vx)/36),p.duck,g.Claws,false,g.cool>(g.Claws?.055:.2),win)
  if(g.shield||p.immune>0){c.strokeStyle='#267895';ring(c,p.x,p.y-42,57);ring(c,p.x+2,p.y-42,61)}
  for(const s of g.shots){
    c.strokeStyle=s.enemy?'#af4020':ink
    const x=s.x,y=s.y,d=Math.sign(s.vx)
    line(c,x-d*45,y,x,y,x-d*12,y-8,x,y,x-d*11,y+7)
  }
  for(const a of g.sparks){c.strokeStyle=ink;line(c,a.x,a.y,a.x+4,a.y-6)}
}
