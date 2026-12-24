// Paper coordinates follow the original photograph. The scrolling route
// unfolds the switchbacks into a sequence of ledges running east.
const route = [
  // photo x,y,width | scrolling gap, elevation from top, width
  [97,322,164,0,280,320],
  [298,405,112,104,350,168],
  [489,374,143,85,284,240],
  [717,406,155,96,228,180],
  [925,486,150,88,304,222],
  [1083,574,111,64,360,210],
  [1186,655,90,80,300,156],
  [1245,798,79,90,360,184],
  [1106,842,94,88,292,190],
  [985,916,81,105,240,132],
  [867,976,100,88,334,180],
  [660,1103,135,62,334,340],
  [469,1086,135,84,280,162],
  [315,1051,130,80,348,224],
  [373,678,105,74,302,158],
  [448,605,103,82,234,144],
  [557,510,136,75,284,150],
  [853,1124,106,92,352,208],
  [1067,1136,132,105,352,234],
  [1221,1218,93,52,352,310],
  [1057,1280,80,83,298,166],
  [354,1281,590,102,382,970],
  [195,1485,169,80,302,246],
  [518,1405,58,105,238,98],
  [688,1474,51,103,328,90],
  [805,1423,56,94,260,110],
  [911,1510,263,100,330,270],
  [1185,1530,139,52,320,265]
]
export function course(paper){
  let end=0
  const ledges=route.map(([a,b,c,gap,height,width],id)=>{
    const [x,y,w]=paper?[a,b,c]:[end+gap,height,width]
    end=x+w
    return {x,y,w,id}
  })
  function at(id,dy=0,offset=0){
    const p=ledges[id]
    return {id,x:p.x+p.w/2+offset,y:p.y-dy}
  }
  const positions=[[1,34],[3,31,24],[6,29,8],[7,24,15],[9,32],[10,35,9],
    [14,22,-7],[15,24,-8],[16,32],[19,17,2],[22,39,-49],[22,39,3],[22,39,51]]
  const coins=positions.map(([id,h,dx])=>at(id,paper?h:48,dx))
  if(!paper)for(const id of [4,5,17,23,24,25,26])coins.push(at(id,id===26?52:100))
  const items=[['Blade',2,36,39],['Shield',8,24,7],['Bow',12,30,20],['Claws',13,48,0]]
    .map(([name,id,h,dx])=>({...at(id,paper?h:42,!paper&&id===2?-70:dx),name}))
  const spikes=[at(2),at(4),at(5),at(17,0,-15),at(17,0,21),at(20)]
  const zombies=Array.from({length:7},(_,i)=>({...at(21,0,(i-3)*(paper?73:105)),phase:i}))
  return {ledges,coins,items,spikes,zombies,gate:at(11,0,paper?-10:0),
    tower:at(18),flag:at(27,0,25),width:paper?1469:end+90,height:paper?1700:540}
}
