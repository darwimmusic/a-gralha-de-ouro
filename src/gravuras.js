// Gravuras procedurais para os vidros, bandeiras e letreiros. Nenhum jogo incorporado.
function gravuras(T){
let result={},c,g,w,h,seed=47;
const PI=Math.PI,t=2*PI,rand=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
function start(W,H){c=document.createElement('canvas');w=c.width=W;h=c.height=H;g=c.getContext('2d');g.lineCap='round';g.lineJoin='round'}
function done(key){let a=new T.CanvasTexture(c);a.colorSpace=T.SRGBColorSpace;a.anisotropy=4;result[key]=a}
function fill(col,x=0,y=0,W=w,H=h){g.fillStyle=col;g.fillRect(x,y,W,H)}
function circle(x,y,r,col,stroke=0){g.beginPath();g.arc(x,y,r,0,t);if(stroke){g.strokeStyle=col;g.lineWidth=stroke;g.stroke()}else{g.fillStyle=col;g.fill()}}
function poly(p,col,width=0){g.beginPath();for(let i=0;i<p.length;i+=2)i?g.lineTo(p[i],p[i+1]):g.moveTo(p[i],p[i+1]);if(width){g.strokeStyle=col;g.lineWidth=width;g.stroke()}else{g.fillStyle=col;g.fill()}}
function star(x,y,r,col,n=4){let p=[];for(let i=0;i<n*2;i++){let a=i*PI/n,s=i%2?r*.28:r;p.push(x+s*Math.cos(a),y+s*Math.sin(a))}poly(p,col)}
function halo(x,y,r,co){let a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,co);a.addColorStop(1,'#00000000');fill(a,x-r,y-r,2*r,2*r)}
function noise(n){for(let i=0;i<n;i++)fill(i%2?'#00000019':'#ffebb820',rand()*w,rand()*h,rand()*3,rand()*2)}
function text(txt,x,y,sz,co,sp=0){g.save();g.font='bold '+sz+'px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.letterSpacing=sp+'px';g.fillStyle=co;g.fillText(txt,x+sp/2,y,w*.9);g.restore()}
function frame(co,m=12){
 g.strokeStyle=co;g.lineWidth=3;g.strokeRect(m,m,w-2*m,h-2*m);g.lineWidth=1;g.strokeRect(m+7,m+7,w-2*m-14,h-2*m-14);
 for(let x of [m,w-m])for(let y of [m,h-m]){circle(x,y,12,co,3);star(x,y,21,co)}
}
function mark(type,x,y,s,co){
 g.save();g.translate(x,y);g.scale(s,s);
 if(type){
  for(let r of [73,79,110])circle(0,0,r,co,3);
  for(let i=0;i<12;i++)star(110*Math.sin(t*i/12),110*Math.cos(t*i/12),i%3?9:17,co);
  star(0,0,91,co,8);star(0,0,48,'#352147');circle(0,0,10,co)
 }else{
  for(let j of [-1,1]){
   g.save();g.scale(j,1);
   poly([16,3,41,-21,78,-37,101,-63,106,-111,90,-76,58,-55,76,-89,65,-122,59,-83,39,-56,36,-96,24,-113,25,-68,29,-43,13,-21],co);
   poly([17,11,67,-9,47,19,30,24],co);
   poly([0,-10,34,6,23,30,11,82,0,94],co);
   poly([14,28,31,16,24,30],'#101b25');g.restore()
  }
  star(0,5,16,'#143330');star(0,-56,29,co)
 }g.restore()
}
start(640,1280);
let grad=g.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#344eaa');grad.addColorStop(.48,'#58bee8');grad.addColorStop(1,'#1b425c');
g.beginPath();g.arc(320,320,320,PI,t);g.lineTo(w,h);g.lineTo(0,h);g.closePath();g.save();g.clip();fill(grad);
for(let i=0;i<600;i++)circle(rand()*w,rand()*h,rand()*2,'#caffff');
circle(312,393,120,'#cceefe');circle(343,367,115,'#528bd0');
for(let i=0;i<44;i++){let x=rand()*w,top=700+rand()*510;poly([x-35,h,x,top-100,x+35,h],'#1b364c');for(let j=0;j<10;j++)poly([x-j*7,top+j*39,x,top+j*38-105,x+j*7,top+j*39],'#1b364c')}
for(let i=-20;i<23;i++)for(let j of [-1,1])poly([i*87,0,i*87+j*h*.51,h],'#211b29',7);
for(let i=0;i<5;i++){g.lineWidth=14;g.strokeStyle='#e4ad54';g.strokeRect(22+i*150,19,147,1246)}
for(let y of [95,648,1200])for(let x=22;x<w;x+=150)star(x,y,32,'#ffe9a6');
g.restore();done('window');
for(let i=0;i<2;i++){
 let light=i?'#ffcf7b':'#ffdb7c',glow=i?'#d4a3ff':'#6fffc3',bg=i?'#381244':'#08352f',dark=i?'#160d2d':'#061d24';
 start(512,850);g.beginPath();g.moveTo(0,0);g.lineTo(w,0);g.lineTo(w,h-157);g.lineTo(w/2,h);g.lineTo(0,h-157);g.closePath();g.save();g.clip();fill(bg);
 for(let k=0;k<500;k++)fill(k%2?'#00000013':'#ffffff08',rand()*512,0,rand()*5,h);
 for(let j of [19,36]){
  poly([j,0,j,h-158-j,w/2,h-j*1.33,w-j,h-158-j,w-j,0],light,j===19?7:2)
 }
 for(let a=0;a<8;a++){for(let x of [62,450])star(x,62+a*86,13,light)}
 circle(256,344,166,light,3);circle(256,344,154,light,1);mark(i,256,350,1.12,light);
 for(let r of [96,576,689])star(256,r,42,light);
 noise(48000);g.restore();done('herald'+i);
}
for(let key of ['runner','blue']){
 start(512,key==='runner'?2048:570);
 const color=key==='runner'?'#802222':'#194446',trim='#d2a061';
 fill(color);frame(trim,16);frame(trim,46);
 for(let j of [0,1]){
  for(let y=41;y<h-30;y+=26)star(j?478:34,y,11,trim);
  for(let x=58;x<w-48;x+=26)star(x,j?h-34:34,11,trim)
 }
 for(let i=79;i<h-60;i+=49)for(let x=83;x<w-60;x+=49)star(x,i,9,'#fcd77b55');
 for(let i=0;i<(h>1000?4:1);i++){
  g.save();g.translate(256,h>1000?304+i*480:285);g.rotate(PI/4);
  for(let k of [134,125,104]){fill(k===125?trim:color,-k,-k,k*2,k*2)}
  g.rotate(-PI/4);star(0,0,112,trim,8);star(0,0,79,color,8);star(0,0,42,trim);
  for(let j of [-1,1])for(let k of [-1,1])star(j*74,k*74,18,trim);
  g.restore()
 }
 for(let y=0;y<h;y+=3)fill('#0f050831',0,y,w,1);
 noise(h*84);done(key);
}
start(600,840);fill('#e4c28b');frame('#683318',20);noise(79000);
text('PROCURA-SE',300,106,76,'#4c2013',4);
circle(300,372,186,'#62311f',7);circle(300,372,177,'#683318',2);
g.save();g.translate(300,350);g.scale(1.72,1.72);
poly([-72,73,-47,18,-57,-41,-36,-65,4,-60,42,-91,70,-76,97,-57,65,-56,38,4,2,32,-26,28], '#45221a');
poly([-67,45,-31,-49,18,-51,-14,4],'#d3a761');circle(45,-74,5,'#ebca7b');g.restore();
text('VICTOR',300,620,79,'#4c2013',12);
text('DIREÇÃO CRIATIVA',300,682,25,'#794028',3);
text('Instagram   @viihferreira',300,733,35,'#502718');
text('GitHub   darwimmusic',300,776,35,'#502718');
star(79,678,13,'#6e3018');star(521,678,13,'#6e3018');
done('cartaz');
for(let [id,n] of [['patio','PÁTIO DE TREINO'],['banda','OS TRÊS DA GRALHA']]){
 start(960,260);fill('#28160f');frame('#c89142',15);text(n,480,132,72,'#ffda8b',5);noise(32000);done(id)
}

start(1400,400);fill('#190e0a');for(let y=0;y<h;y++){fill('rgba(118,57,25,'+rand()*.27+')',0,y,w,1)}
frame('#c7995d',12);
text('A   G R A L H A',700,129,96,'#ffe1a4',10);
text('D E   O U R O',700,279,102,'#ffd376',14);
for(let j of [-1,1]){
 let x=700+j*533;
 star(x,107,31,'#ffeb9a');
 g.save();g.translate(x,214);g.scale(-j,1);
 poly([-72,73,-47,18,-57,-41,-36,-65,4,-60,42,-91,70,-76,97,-57,65,-56,38,4,2,32,-26,28], '#ffc875');
 poly([-67,45,-31,-49,18,-51,-14,4],'#362113');circle(45,-74,5,'#170c09');g.restore()
}
noise(76000);done('sign');return result
}
