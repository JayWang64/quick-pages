const $=id=>document.getElementById(id), board=$('board'), screenCtx=board.getContext('2d');
let c=screenCtx, seed=712;
const rand=()=> (seed=seed*16807%2147483647)/2147483647;
const ink='#201e31', white='#fff4cf', gold='#ffc338';
function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
function oval(x,y,w,h,color){
 for(let n=-h;n<=h;n++){let r=Math.round(w*Math.sqrt(1-n*n/(h+.3)**2));box(x-r,y+n,2*r+1,1,color)}
}
function line(x,y,X,Y,w,color){
 let len=Math.max(1,Math.ceil(Math.hypot(X-x,Y-y)));
 for(let i=0;i<=len;i++)box(x+(X-x)*i/len-(w>>1),y+(Y-y)*i/len-(w>>1),w,w,color)
}
function sprite(x,y,pattern,pal={}){
 const colors={k:ink,w:white,g:gold,o:'#cb6521',r:'#f64343',d:'#942644',s:'#747995',l:'#bfcde0',b:'#513446',...pal};
 pattern.split('/').forEach((row,j)=>[...row].forEach((a,i)=>{if(colors[a])box(x+i,y+j,1,1,colors[a])}))
}
function icon(name,size=24){
 let el=document.createElement('canvas');el.width=el.height=14;el.style.width=size+'px';c=el.getContext('2d');
 if(name==='slime')sprite(0,1,'....kkkkkk/...kaaaaaak/..kawwaaaaak/.kawwaaaaaaak/.kaaaaaaaaaak/kaaaawaaawaaak/kaaakkaakkaaak/kaaakkaakkaaak/kaaaaaaaaaaaak/.kbbbbbbbbbbk/..kkkkkkkkkk',{a:'#91e348',b:'#51a53a'})
 if(name==='coin'){oval(7,7,6,6,ink);oval(7,7,5,5,'#d57722');oval(7,6,5,4,gold);oval(7,6,3,3,'#eb8f1a');box(6,4,2,5,gold);box(4,3,3,1,white)}
 if(name==='heart')sprite(0,1,'.kkkk...kkkk./krrrrk.krrrrk/krrwrrkrrrrrdk/krwwrrrrrrrrdk/krrrrrrrrrrddk/krrrrrrrrrrddk/.krrrrrrrrddk/..krrrrrrddk/...krrrrddk/....krrddk/.....kddk/......kk')
 if(name==='flag')sprite(1,0,'.gg/.gg/.brrrrr...rrr/.bwrrrrrrrrrd/.bwrrrrrrrrd/.brrrrrrrrd/.brrrrrrrrrd/.bddddrrrrrrd/.b....ddddddd/.b/.b/.b/lll/sss',{b:'#e8d3ac'})
 if(name==='cup')sprite(0,1,'...gggggggg/ggggwggggggggg/g..gwgggggo..g/g..gwgggggo..g/og.gggggggo.go/.ogogggggoogo/....oggggo/.....oggo/......gg/.....oggo/...gggggggg/...oooooooo')
 if(name==='on'||name==='off'){sprite(0,1,'......w/.....ww/....www/...wwww/wwwwwww/wwwwwww/wwwwwww/wwwwwww/...wwww/....www/.....ww/......w');sprite(8,2,name==='on'?'..w/...w/w...w/.w...w/.w...w/.w...w/w...w/...w/..w':'../../w...w/.w.w/..w/.w.w/w...w')}
 c=screenCtx;return el
}
c=$('logo').getContext('2d');
for(let s of [-1,1]){line(12+s*9,2,12-s*9,21,4,ink);line(12+s*9,2,12-s*7,19,2,'#cee2f5');line(12-s*3,18,12-s*7,14,2,gold)}
for(let i=0;i<19;i++){let w=Math.min(9,19-i);box(12-w,4+i,w*2+1,1,ink);if(i>0&&w>1)box(13-w,4+i,w*2-1,1,i<11?gold:'#e58028');if(i>2&&w>3){box(15-w,4+i,w*2-5,1,'#137566');box(15-w,4+i,w-3,1,'#39bc74')}}
sprite(8,7,'....w/...www/..wwwww/...www/..wwwww/.wwwwwww/....w/....w');c=screenCtx;
document.querySelectorAll('[data-icon]').forEach(e=>e.append(icon(e.dataset.icon)));
const route=[[-14,65],[88,65],[88,160],[176,160],[176,48],[262,48],[262,150],[335,150]];
const plots=[[44,105],[48,29],[130,49],[132,112],[218,90],[218,155],[305,46],[304,109]];

let length=0;
const path=[];
for(let i=1;i<route.length;i++){
 let [x,y]=route[i-1], [X,Y]=route[i],n=Math.hypot(X-x,Y-y);
 for(let t=0;t<n;t++)path.push([x+(X-x)*t/n,y+(Y-y)*t/n])
}
length=path.length;
const pos=d=>path[Math.max(0,Math.min(length-1,d|0))];
const map=document.createElement('canvas');map.width=384;map.height=208;c=map.getContext('2d');
box(0,0,384,208,'#81bf46');
for(let i=0;i<530;i++)oval(rand()*384,rand()*208,3+rand()*15,2+Math.floor(rand()*7),rand()<.5?'#8ac74a':'#78b843');
function trail(r,color,y=0){
 for(let i=0;i<length;i+=2){let [a,b]=path[i];oval(a,b+y,r,r,color)}
}
trail(16,'#5e9d3b',1);trail(14,'#9c6236',1);trail(13,'#d79348');trail(11,'#ffcd77');trail(9,'#edb65e');
for(let i=0;i<1200;i++){
 let n=rand()*length|0,[x,y]=path[n],k=rand()*23-11;
 box(x+(path[n+1]?.[0]===x?k:0),y+(path[n+1]?.[0]===x?0:k),1+Math.floor(rand()*4),rand()<.6?1:2,['#ffd47c','#d69b50','#f4bd65'][i%3])
}
for(let i=0;i<1600;i++){
 let x=rand()*384,y=rand()*208;
 if(path.some(([a,b])=>Math.hypot(a-x,b-y)<15))continue;
 let col=rand()<.6?'#63a63e':'#abda54';
 box(x,y,3,1,col);box(x+2,y-1,1,1,col);
 if(rand()<.13){box(x,y-2,1,2,'#458740');box(x-1,y-3,3,2,[white,'#ffe153','#ff9162'][i%3]);box(x,y-4,1,1,white)}
}
function tree(x,y,r){
 oval(x,y,r+2,5,'#478537');box(x-3,y-10,7,11,'#44362b');box(x-1,y-9,3,9,'#946032');
 const pal=rand()<.48?['#163e38','#176143','#268246','#47a637','#83c63b']:['#173b36','#1c5840','#237443','#389539','#6fba3e'];
 for(let k=0;k<3;k++){
 let a=Math.round(r*(1-k*.22)),b=y-7-k*6;
 oval(x,b,a+1,Math.ceil(a*.69)+1,pal[0]);oval(x,b-1,a,Math.ceil(a*.69),pal[1]);
 oval(x-1,b-3,a-1,Math.ceil(a*.57),pal[2]);oval(x-2,b-5,a-3,Math.ceil(a*.4),pal[3]);
 for(let j=0;j<9;j++){let u=x+(rand()-.5)*a*1.55;box(u,b-4+rand()*5,3,2,pal[2+j%2])}
 box(x-4,b-6,4,2,pal[4]);box(x,b-7,3,2,pal[4])
 }
}
for(let [r,col] of [[4,'#588e35'],[3,'#c48645'],[1,'#ffdc81'],[0,'#328aac'],[-3,'#42c2d2']]){
 oval(13,166,35+r,20+r,col);oval(31,177,24+r,13+r,col)
}
for(let i=0;i<38;i++)box(rand()*42,158+rand()*21,2+Math.floor(rand()*6),1,i%2?'#87e5dd':'#2baabd')
for(let [x,y] of [[32,170],[39,175],[17,157]]){oval(x,y,4,2,'#267570');oval(x,y-1,4,2,'#9fd642');box(x,y,3,1,'#45c4ce')}
function fence(x,y,n){
 for(let j of [0,5]){box(x,y+j,n*10,4,'#683c2c');box(x,y+j,n*10,2,'#dc934f')}
 for(let i=0;i<=n;i++){box(x+i*10-2,y-3,5,15,'#663d2d');box(x+i*10-1,y-2,3,11,'#b87037');box(x+i*10-1,y-2,3,2,'#ffd37c')}
}
fence(100,24,3);fence(177,185,3);fence(293,73,3);fence(37,132,2)
let trees=[];
for(let i=-4;i<400;i+=13){trees.push([i,8+rand()*10],[i,214+rand()*11]);if(i>65&&i<105||i>195&&i<240||i>335)trees.push([i,25+rand()*6]);if(i<65||i>265)trees.push([i,202+rand()*5])}
for(let y=10;y<222;y+=13){if(y<51||y>103&&y<152)trees.push([rand()*13,y]);trees.push([374+rand()*10,y]);if(y<111)trees.push([350+rand()*13,y])}
trees.push([150,193],[159,207],[239,201],[110,200],[64,207],[16,129],[332,39],[339,96],[196,24]);
trees.sort((a,b)=>a[1]-b[1]).forEach(([x,y])=>tree(x,y,10+rand()*5|0))
for(let [x,y] of [[64,39],[105,111],[148,82],[202,130],[237,121],[286,179],[59,182],[23,140],[289,25],[326,90],[142,184]]){
 oval(x,y,7,3,'#578f3b');oval(x,y-2,5,4,'#525969');oval(x-1,y-3,4,3,'#93969a');box(x-3,y-6,4,2,'#c0c4b1');oval(x+5,y,3,2,'#757981');box(x+4,y-2,3,1,'#cbc7b3')
}
for(let [x,y] of [[24,42],[65,129],[155,22],[195,86],[117,184],[237,175],[285,96],[322,178]]){
 for(let j=0;j<2;j++){box(x,y,3,5,white);oval(x+1,y,4,2,'#b5312e');oval(x+1,y-1,3,2,'#fa5436');box(x,y-3,2,2,white);x+=7;y+=4}
}
for(let x of [6,14,22]){line(x,60,x+5,65,3,'#b57432');line(x,70,x+5,65,3,'#b57432')}
function castle(){
 oval(335,153,28,8,'#52833c')
 function wall(x,y,w,h){
 box(x-2,y-2,w+4,h+4,ink);box(x,y,w,h,'#797692');
 for(let i=0;i<h-2;i+=5)for(let j=0;j<w;j+=7)box(x+j,y+i,Math.min(6,w-j),4,j>w-7?'#9996ac':i%3?'#c4c4ce':'#dcd8d2')
 }
 wall(325,105,20,44);
 for(let i=0;i<16;i++){box(334-i,87+i,3+2*i,3,ink);box(335-i,87+i,1+2*i,2,'#ab263f');box(335-i,87+i,i+1,2,'#ff5443')}
 box(332,109,6,10,ink);box(333,110,2,7,'#ffb631')
 wall(314,124,42,29)
 for(let x of [311,345]){
 wall(x,117,14,36);wall(x-2,113,18,7);
 for(let j=0;j<3;j++){box(x-3+j*7,107,7,9,ink);box(x-2+j*7,108,5,6,'#dedbd4')}
 box(x+5,127,4,10,ink);box(x+6,128,1,6,gold)
 }
 oval(335,140,9,10,ink);box(326,140,19,15,ink);
 for(let i=0;i<5;i++)box(328+i*3,136,2,6,'#8b5343')
 box(334,72,2,17,ink);oval(335,72,2,2,gold)
}
castle();c=screenCtx;
const tones=['#ffb02d','#61d6fa','#ff6439','#77f8ff','#9de044','#cf7aff'];
function levelDots(x,y,level){
 for(let i=0;i<level;i++){
  const cx=x+6*i-3*(level-1);
  oval(cx,y+14,2,2,ink);
  box(cx-1,y+13,3,3,level===4?'#00eaff':gold);
  box(cx-1,y+13,2,1,level===4?'#a6ffff':white)
 }
}
// Trace the current silhouette so the border follows the barrel as it turns.
const mask=document.createElement('canvas');
mask.width=mask.height=48;
const maskCtx=mask.getContext('2d');
function outlineTower(x,y,k,angle){
 const target=c;
 c=maskCtx;
 c.clearRect(0,0,48,48);
 tower(24,24,k,angle,false);
 c=target;
 maskCtx.globalCompositeOperation='source-in';
 for(const [radius,color] of [[3,'#7520dc'],[2,'#ffffff']]){
  maskCtx.fillStyle=color;
  maskCtx.fillRect(0,0,48,48);
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4;
   c.drawImage(mask,x-24+Math.round(Math.cos(a)*radius),y-24+Math.round(Math.sin(a)*radius))
  }
 }
 maskCtx.globalCompositeOperation='source-over'
}
function tower(x,y,k,ang=-.55,shadow=true){
 let color=tones[k];
 if(shadow)oval(x,y+7,12,4,'#24433388');
 box(x-10,y-1,21,10,ink);box(x-8,y-6,17,16,ink);
 box(x-8,y,17,7,'#676080');box(x-6,y,4,7,'#aba6bb');box(x+5,y,3,7,'#453f60');
 box(x-9,y-4,19,7,ink);box(x-8,y-3,17,4,'#c6cede');box(x-7,y,15,2,'#828199')
 let Y=y-5;
 function gun(angle,size,w){
 let X=x+Math.cos(angle)*size,B=Y+Math.sin(angle)*size;
 line(x,Y,X,B,w+3,ink);line(x,Y,X,B,w,'#737999');line(x,Y-1,X,B-1,Math.ceil(w/3),'#e1e6ef');box(X-w/2,B-w/2,w,w,ink);box(X-1,B-1,2,2,color)
 }
 if(k===0||k===1||k===4){
 oval(x,Y,9,8,ink);oval(x,Y,7,6,k===4?'#347642':k===0?'#b35026':'#355585');oval(x-1,Y-2,6,4,color);box(x-4,Y-5,4,2,white);
 if(k===4){gun(ang-.57,11,3);gun(ang+.57,11,3)}
 gun(ang,k===1?14:11,k===0?6:3);
 if(k===1){line(x,Y,x+11*Math.cos(ang),Y+11*Math.sin(ang),1,color);box(x-3,Y-2,5,5,ink);box(x-2,Y-1,3,3,white)}
 }else if(k===2){
 oval(x,Y+1,10,8,ink);oval(x,Y,8,6,'#ae3937');oval(x,Y-3,10,7,ink);oval(x,Y-3,8,5,'#9793ac');oval(x,Y-3,6,4,ink);oval(x,Y-2,4,2,color);box(x-2,Y-3,4,2,gold)
 }else{
 for(let d of [-1,1]){line(x+5*d,Y+4,x+9*d,Y-4,5,ink);line(x+5*d,Y+4,x+9*d,Y-4,2,k===3?'#458adc':gold)}
 for(let i=-8;i<=8;i++){let w=6-Math.floor(Math.abs(i)*.75);box(x-w-1,Y+i-1,2*w+3,1,ink);if(w){box(x-w+1,Y+i-1,2*w-1,1,k===3?'#3084e9':'#853adc');box(x-w+1,Y+i-1,w,1,color)}}
 box(x-2,Y-4,2,5,white);box(x,Y-5,2,2,white)
 }
}
function pad(x,y,lit){
 oval(x,y+2,14,11,'#527d36');
 oval(x,y,13,10,lit?'#341450':'#633f2f');
 oval(x,y,12,9,lit?'#6326af':'#bd7c43');
 oval(x,y,12,8,lit?'#f0caff':'#ffdb87');
 oval(x,y,10,7,lit?'#912cf0':'#d89a55');
 for(let i of [-1,1])box(x+i*10-1,y,2,2,lit?'#6326af':'#976037');
 const shadow=lit?'#471277':'#93532e',face=lit?'#ffffff':white;
 box(x-6,y-2,13,6,shadow);box(x-2,y-6,5,14,shadow);box(x-5,y-2,11,4,face);box(x-2,y-5,5,10,face)
}
function mob(e,time){
 let [x,y]=pos(e.d),k=e.kind,boss=k===4,r=boss?13:k===2?9:k===1?6:7;
 oval(x,y+4,r+2,3,'#68392f66');
 y-=Math.round(Math.abs(Math.sin(e.d*.19))*3)+(k===3?5:0);
 let color=['#83dc3d','#ff8c31','#9395b3','#eb70dd','#dc394e'][k];
 if(e.ice>0)color='#66e4ff';
 if(k===3)for(let a of [-1,1])line(x,y,x+a*11,y-3+Math.sin(time*17)*5,4,'#502451')
 oval(x,y-r+4,r+1,r,ink);oval(x,y-r+4,r-1,r-2,color);
 box(x-r+4,y-2*r+7,4,2,white);
 if(k===2){box(x-9,y-6,19,6,ink);box(x-1,y-14,3,10,'#dfecfb')}
 for(let j of [-1,1]){box(x+3*j-1,y-r+3,3,4,ink);box(x+3*j-1,y-r+3,2,2,boss?'#fff038':white)}
 if(boss)sprite(x-6,y-28,'g.....g.....g/gg...ggg...gg/ggg.ggggg.ggg/ggggggrgggggg/ooooooooooooo')
 if(e.hp<e.max||boss){box(x-r,y-2*r-4,r*2+2,4,ink);box(x-r+1,y-2*r-3,Math.ceil(2*r*e.hp/e.max),2,'#8cf054')}
}
