// A Gralha de Ouro • R05. Metros. +Y para cima e +Z voltado à entrada.
// O mesmo modelo constrói o cenário do navegador e a malha de iluminação do Cycles.
function taverna(T){
const pi=Math.PI,H=pi/2, tau=2*pi, V=T.Vector3,M=T.Matrix4,C=T.Color;
let seed=721845, rand=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
const wood=0xffe8c7,dark=0xb99787,gold=0xefaa4f,brass=0xbc7639,iron=0x393339,steel=0x928476,ivory=0xffe3aa,black=0x1e1418,red=0x8c2224;
let ocultar=false;
const garrafas=[],canecas=[],parts=[],lights=[],windows=[],flames=[],collision=[],cache=new Map();
const box0=new T.BoxGeometry().toNonIndexed(),pl=new T.PlaneGeometry().toNonIndexed();
let mat=new M(),section='Salão',move='';
function tr(x,y,z,ry=0,rx=0,rz=0){return new M().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z)}
function at(x,y,z,ry,doit,rx=0,rz=0){let m=mat;mat=m.clone().multiply(tr(x,y,z,ry,rx,rz));doit();mat=m}
function pos(x,y,z){return new V(x,y,z).applyMatrix4(mat).toArray()}
function animate(name,draw){let old=move;move=name;draw();move=old}
function add(k,c,g,mm,dims=null,kind=''){let p={ocultar,section,move,k,c,geo:g,m:mat.clone().multiply(mm),dims,kind,patches:[],n:parts.length};parts.push(p);return p}
function make(id,fn){if(!cache.has(id)){let g=fn();cache.set(id,g.index?g.toNonIndexed():g)}return cache.get(id)}
function box(k,c,x,y,z,w,h,d,b=0,rz=0,rx=0,ry=0){
 b=Math.min(b,w*.45,h*.45,d*.45);
 const g=b>0?make([w,h,d,b].join('/'),()=>new T.RoundedBoxGeometry(w,h,d,1,b).scale(1/w,1/h,1/d)):box0;
 return add(k,c,g,tr(x,y,z,ry,rx,rz).scale(new V(w,h,d)),[w,h,d],'b')
}
function panel(k,x,y,z,w,h,rx=0){add(k,0xffffff,pl,tr(x,y,z,0,rx).scale(new V(w,h,1)),[w,h,0],'p')}
function cyl(k,c,x,y,z,r,h,r2=r,n=16,rx=0,rz=0){
 let g=make('c'+[n,r/r2].join(),()=>new T.CylinderGeometry(r/r2,1,1,n));
 return add(k,c,g,tr(x,y,z,0,rx,rz).scale(new V(r2,h,r2)),[r2*2,h,r2*2],'c')
}
function ball(k,c,x,y,z,r,ry=r,rz=r){let g=make('s',()=>new T.SphereGeometry(1,12,8));add(k,c,g,tr(x,y,z).scale(new V(r,ry,rz)))}
function ring(k,c,x,y,z,r,t,rx=0,ry=0,n=32){
 const g=make('r'+[r,t,n].join(),()=>new T.TorusGeometry(r,t,6,n));return add(k,c,g,tr(x,y,z,ry,rx))
}
function line(k,c,a,b,r,sides=8){
 let v=new V(...a),d=new V(...b).sub(v),l=d.length();if(l<.0001)return;
 let m=new M().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),d.normalize())).setPosition(v.addScaledVector(d,l*.5)).scale(new V(r,l,r));
 add(k,c,make('rod'+sides,()=>new T.CylinderGeometry(1,1,1,sides)),m);
}
function curve(k,c,seq,r){let path=new T.CatmullRomCurve3(seq.map(p=>new V(...p)));add(k,c,new T.TubeGeometry(path,seq.length*3,r,6,false).toNonIndexed(),new M())}
function prism(k,c,coords,z,depth,b=.01){
 let s=new T.Shape();coords.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();
 let g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:1});
 add(k,c,g.index?g.toNonIndexed():g,tr(0,0,z))
}
function bolt(x,y,z,r=.014){cyl('metal',brass,x,y,z,r,r*.65,r*1.22,6,H)}
let group="luz";function light(x,y,z,p,color,size=.26){lights.push([...pos(x,y,z),p,color,size,group])}
function candle(x,y,z,s=1){
 cyl('metal',brass,x,y+.014,z,.058*s,.027,.042*s,12);
 cyl('wax',0xffda91,x,y+.096*s,z,.032*s,.16*s,.035*s,20);
 ring('wax',0xffdfb0,x,y+.174*s,z,.028*s,.006*s,H,0,14);
 for(let i=0;i<3;i++){
  const a=(x+2*z)*28+i*2.094,k=.024+.009*Math.sin(a*5.57);
  ball('wax',0xf8d9a1,x+.032*s*Math.sin(a),y+(.17-k)*s,z+.032*s*Math.cos(a),.006*s,k*s,.006*s)
 }
 cyl('iron',black,x,y+.182*s,z,.003,.025,.003,6);
 flames.push([...pos(x,y+.221*s,z),s,0]);}
function lamp(x,y,z,s=1){
 at(x,y,z,0,()=>{
  cyl('lanternGlass',0xff9236,0,0,0,.104*s,.289*s,.081*s,6);
  for(let i=0;i<6;i++){let a=i*pi/3;line('iron',iron,[Math.sin(a)*.115*s,.16*s,Math.cos(a)*.115*s],[Math.sin(a)*.087*s,-.16*s,Math.cos(a)*.087*s],.01*s)}
  for(let j of [-1,1])cyl('metal',brass,0,.147*j*s,0,.128*s,.034*s,.121*s,6);
  cyl('iron',iron,0,.213*s,0,.032*s,.13*s,.166*s,6);
  cyl('metal',gold,0,-.213*s,0,.13*s,.11*s,.036*s,6);
  ring('metal',gold,0,.309*s,0,.043*s,.01*s);
  lights.push([...pos(0,0,.18*s),13*s,0xff943f,.16*s,"lamparinas"]);flames.push([...pos(0,0,0),2.8*s,1]);
 })
}
function arch(x,y,z,r,w,t,count,c,k='stone'){
 for(let i=0;i<count;i++){let a=(i+.5)*pi/count;
  box(k,c,x+(r+w/2)*Math.cos(a),y+(r+w/2)*Math.sin(a),z,w,(r+w/2)*pi/count*.978,t,.013,a)}
}
function barrel(x,y,z,r=.34,h=.9,roll=false){
 at(x,y,z,0,()=>{
  let m=h*.45;
  cyl('wood',wood,0,m*.5,0,r*.87,m,r,18);cyl('wood',wood,0,-m*.5,0,r,m,r*.87,18);
  for(let a of [-.94,-.68,0,.68,.94])cyl('iron',steel,0,m*a,0,r*(1.024-.125*Math.abs(a)),.038,r*(1.024-.125*Math.abs(a)),18);
  for(let i=0;i<16;i++){let a=i*tau/16;for(let j of [-1,1])line('iron',0x3c2118,[r*Math.sin(a),0,r*Math.cos(a)],[r*.866*Math.sin(a),m*j,r*.866*Math.cos(a)],.0035,4)}
  if(roll){
   cyl('metal',brass,0,m+.04,r*.36,.041,.07,.054,10);
   line('metal',gold,[0,m+.068,r*.36],[0,m+.074,r*.63],.015);
  }
 },roll?H:0);
}
function bottle(x,y,z,s,c){
 const start=parts.length;if(!ocultar)garrafas.push([...pos(x,y,z),s,c]);
 const k='glass';
 cyl(k,c,x,y+.09*s,z,.043*s,.18*s,.047*s,10);
 cyl(k,c,x,y+.2*s,z,.017*s,.045*s,.043*s,10);
 cyl(k,c,x,y+.26*s,z,.017*s,.08*s,.017*s,10);
 cyl('metal',brass,x,y+.299*s,z,.022*s,.02*s,.022*s,10);
 cyl('wax',0xbc8251,x,y+.319*s,z,.014*s,.021*s,.015*s,8);
 if(rand()>.32)cyl('paper',ivory,x,y+.117*s,z,.046*s,.058*s,.047*s,10);
 for(let i=start;i<parts.length;i++)parts[i].ocultar=true;
}
function mug(x,y,z,full=false){
 const start=parts.length;if(!ocultar)canecas.push([...pos(x,y,z),parseInt(section)]);
 at(x,y,z,.26,()=>{
  cyl('wood',wood,0,.09,0,.079,.18,.065,14);
  for(let j of [.025,.158,.18])cyl('metal',gold,0,j,0,j<.08?.072:.082,.013,j<.08?.072:.082,16);
  ring('metal',brass,.079,.094,0,.057,.013);
  cyl('paper',full?0xffda78:0x281920,0,.181,0,.071,.004,.071,16);
  if(full)for(let i=0;i<20;i++){let a=i*2.4;ball('wax',0xffeeb3,.05*Math.cos(a),.185,.05*Math.sin(a),.018+.008*Math.sin(i),.014,.019)}
 })
 for(let i=start;i<parts.length;i++)parts[i].ocultar=true;
}
function stool(x,z,h=.64){
 at(x,0,z,rand(),()=>{
  cyl('wood',wood,0,h-.095,0,.247,.066,.215,36);
  cyl('metal',brass,0,h-.116,0,.233,.017,.229,32);
  const c=x>0?0xf39176:0xe67d67;
  cyl('leather',c,0,h-.032,0,.246,.073,.247,48);
  let g=make('pad',()=>new T.SphereGeometry(1,48,18));
  add('leather',c,g,tr(0,h+.002,0).scale(new V(.246,.039,.246)));
  for(const [y,r] of [[-.061,.247],[.001,.244]])ring('welt',0x5f271c,0,h+y,0,r,.006,H,0,48);
  for(let i=0;i<24;i++){
   const a=i*tau/24,p=Math.sin(a),q=Math.cos(a);
   ball('metal',0xdfad5d,.248*p,h-.036,.248*q,.008,.008,.008);
   for(let j=0;j<3;j++){
    let t=a+j*tau/72;
    line('thread',0xc89669,[.233*Math.sin(t),h+.015,.233*Math.cos(t)],[.233*Math.sin(t+.053),h+.015,.233*Math.cos(t+.053)],.0016,4);
   }
  }
  for(let i=0;i<4;i++){
   let a=i*H,pt=y=>[(.219-y*.078/h)*Math.sin(a),y,(.219-y*.078/h)*Math.cos(a)];
   line('wood',wood,pt(.03),pt(h-.099),.04,14);
   for(const [y,r] of [[.052,.047],[.213,.048],[h-.167,.049]]){
    let [px,py,pz]=pt(y);
    cyl('metal',y<.1?steel:brass,px,py,pz,r,.032,r,14);
    ring('wood',wood,px,py+.025,pz,r-.008,.008,H,0,16);
   }
   let [fx,,fz]=pt(.031);cyl('iron',iron,fx,.019,fz,.045,.038,.047,12);
  }
  ring('metal',0xce9655,0,.213,0,.213,.017,H,0,32);
  ring('wood',dark,0,h-.138,0,.183,.017,H,0,32)
 })
}
function lanternWall(x,z){box('iron',iron,x,2.41,z,.055,.064,.48);lamp(x,2.02,z+.164,.98)}
// Lajes individuais com juntas e variação de nível. O piso não usa a imagem do fliperama.
section='01 • Lajes';
for(let j=0;j<19;j++)for(let i=0;i<15;i++){
 let x=(i-7)*.85+(j%2?.22:-.19),z=(j-9)*.66;
 let col=[0x817674,0x887d79,0x68656a,0x948278,0x847c7b][Math.floor(rand()*5)];
 box('floor',col,x,-.061-rand()*.003,z,.842,.12,.65,.012);
}
box('floor',0x201c21,0,-.177,0,12,.14,12);
section='02 • Alvenaria e carvalho';
for(let [x,z,a,w] of [[0,-6.08,0,12.3],[0,6.08,pi,12.3],[-6.08,0,H,12.3],[6.08,-1.99,-H,8.14],[6.08,4.99,-H,2.18]])at(x,0,z,a,()=>{
 box('brick',0xbbb1b2,0,2.33,0,w,.0+4.86,.18);
 for(let i=0;i<Math.floor(w/.345);i++)box('wood',i%2?dark:0xc4a086,-w/2+.175+i*.345,.57,.116,.34,1.15,.078,.009);
 for(let y of [.12,1.16,1.26,3.56,4.56])box('wood',wood,0,y,.18,w,y===3.56?.24:.1,.133,.012);
 for(let i of [-1,1])box('metal',brass,0,1.215+i*.063,.252,w,.018,.029);
});
for(let x=-6;x<=6.1;x+=.4)box('wood',dark,x,4.6,0,.394,.15,12,.01);
for(let z of [-5.7,-3.42,-1.99,.86,4.19,5.7]){
 section='03 • Treliça '+z;
 box('wood',wood,0,4.33,z,11.92,.33,.32,.027);
 box('metal',brass,0,4.19,z+.167,11.71,.025,.02);
 for(let s of [-1,1]){
  let x=5.71*s;
  box('wood',wood,x,2.19,z,.345,4.41,.38,.034);
  box('stone',0x92796c,x,.265,z,.47,.53,.49,.032);
  for(let y of [.45,.57,2.83,3.44,3.9,4.043]){
   box('iron',iron,x,y,z,.421,.1,.455,.014);
   for(let i of [-1,1])bolt(x+.127*i,y,z+.241,.022)
  }
  box('wood',wood,s*4.87,3.59,z,.237,2.05,.246,.019,s*.825);
  box('wood',dark,s*3.62,4.315,z,.15,.94,.55,.011);
  line('metal',brass,[.15*s,4.14,z+.183],[4.68*s,3.7,z+.178],.022);
 }
}
for(let x of [-5,-3.5,-2,0,2,3.5,5])box('wood',wood,x,4.48,0,.15,.17,12.15,.017);
// Vitrais e silhares
function windowBay(w=1.19,h=2.6){
 const r=w/2,b=.0,cy=h-r;
 panel('window',0,h/2,.24,w,h);
 arch(0,cy,.243,r,.145,.172,13,0xb2a9a3);
 for(let i=0;i<6;i++)for(let j of [-1,1])box('stone',0xb9a594,j*(r+.073),(i+.5)*cy/6,.243,.145,cy/6-.013,.165,.012);
 box('stone',0xad9d94,0,b,.245,w+.45,.137,.354,.025);
 for(let s of [-1,0,1])box('metal',brass,s*w/4,cy/2+.024,.264,.033,cy+.08,.046,.005);
 for(let s of [-1,1])arch(s*w*.25,cy,.27,r*.48,.043,.046,12,brass,'metal');
 ring('metal',gold,0,cy+.31,.27,.149,.023);
 box('iron',iron,0,cy,.27,w,.045,.047);
 windows.push({position:pos(0,1.33,.32),target:pos(0,.94,1.4),w,h});
}
section='04 • Vitrais';
for(let s of [-1,1]){
 at(2.68*s,1.36,-5.96,0,()=>windowBay(1.17,2.56));
 for(let z of (s>0?[-4.54,-2.69,-.53,4.95]:[-4.54,-2.69,1.97,3.43]))at(5.955*s,1.32,z,-s*H,()=>windowBay(1.27,2.5));
 at(s*5.71,0,-1.99,-s*H,()=>lanternWall(0,.28));
 at(s*5.71,0,.86,-s*H,()=>lanternWall(0,.28));
}
// Entrada de tábuas com dobradiças forjadas
section='05 • Portal';
at(0,0,5.95,pi,()=>{
 for(let i=-5;i<=5;i++){
  let x=i*.169,y=2.03+Math.sqrt(Math.max(0,.935*.935-x*x));box('wood',wood,x,y/2,.222,.166,y,.192,.006)
 }
 arch(0,2.03,.2,.935,.224,.4,15,0xcfb89e);
 for(let s of [-1,1]){
  for(let i=0;i<6;i++)box('stone',0xc1b3a0,1.05*s,.17+i*.34,.23,.22,.33,.38,.018);
  for(let y of [.4,1.71,2.08]){box('iron',iron,s*.548,y,.344,.86,.094,.051,.014);for(let i=1;i<=5;i++)bolt(s*i*.17,y,.374)}
  ring('metal',gold,.165*s,1.02,.398,.076,.021);lamp(s*1.6,2,.37);
  at(3.74*s,1.5,0,0,()=>windowBay(1.01,2.18));
 }
});

// O salão, visto da entrada, deve mostrar o balcão ao fundo.
section='06 • Balcão';
at(0,0,-3.49,0,()=>{
 box('wood',dark,0,.52,0,5.16,1.05,.79,.032);
 for(let i=-10;i<=10;i++)box('wood',i%2?wood:0xe1c0a4,i*.242,.55,.401,.233,.935,.062,.013);
 for(let s of [-1,1])box('wood',wood,0,.53+.412*s,.454,5.31,.152,.098,.012);
 for(let i=-3;i<=3;i++){box('wood',dark,i*.82,.54,.469,.124,.99,.11,.021);bolt(i*.82,.838,.534,.022)}
 for(let i=0;i<3;i++)box('wood',wood,0,1.067,(i-1)*.34,5.42,.122,.337,.024);
 box('metal',gold,0,1.075,.511,5.32,.017,.014);
 line('metal',gold,[-2.5,.201,.665],[2.5,.201,.665],.028,12);
 for(let i=-3;i<=3;i++)line('metal',brass,[i*.79,.205,.42],[i*.79,.205,.66],.022);
 for(let s of [-1,1]){
  for(let i=0;i<3;i++)bottle(s*(2.12+i*.137),1.129,-.19+rand()*.19,.85+rand()*.65,[0x309b77,0xb9642c,0xa63826][i]);
  candle(s*1.8,1.13,.19,1.17);candle(s*1.92,1.13,.212,.68);
  mug(s*1.38,1.13,.05);
  stool(s*1.11,1.18,.73);stool(s*2.16,1.18,.73)
 }
 for(let i of [-1,0,1])cyl('leather',0xcc6e34,i*.27,1.135,.26,.105,.01,.105,20);
});
section='07 • Garrafeira';
at(0,0,-5.82,0,()=>{
 for(let x of [-1.77,-.59,.59,1.77])box('wood',wood,x,1.25,.33,.12,2.49,.52,.016);
 for(let y of [.66,1.21,1.91,2.51]){
  box('wood',wood,0,y,.37,3.77,.092,.79,.014);box('metal',brass,0,y+.01,.77,3.67,.021,.015);
 }
 for(let j=-1;j<=1;j++){
  barrel(j*1.19,1.563,.409,.307,.73,true);
  for(let i=-3;i<4;i++)for(let y of [.71,1.96])bottle(j*1.19+.137*i,y,.39+rand()*.18,.82+rand()*.55,[0x25663d,0x178e88,0xc06827,0x7b2435,0x835518][Math.floor(rand()*5)]);
  light(j*1.18,2.2,.84,6,0xff9825,.22);
  candle(j*1.18-.246,1.96,.701,1);
 }
 box('wood',dark,0,3.095,.406,3.32,1.036,.192,.062);
 for(let j of [-1,1]){
  box('metal',brass,0,3.094+j*.474,.524,3.33,.052,.046,.009);
  box('metal',brass,j*1.611,3.094,.524,.048,.97,.04,.011);
  for(let k of [-1,1])bolt(1.606*j,3.094+.455*k,.56,.029);
  lamp(1.805*j,2.496,.842,1.24);
 }
 panel('sign',0,3.09,.533,3.142,.896);
 light(0,2.95,1.42,18,0xffaa39,.42);
});
section='08 • Tabuleiro';
const table=[-2.9,0,-.61];
at(...table,0,()=>{
 for(let i of [-1,1])for(let j of [-1,1]){
  box('wood',wood,i*.684,.46,j*.446,.118,.92,.12,.014);
  box('metal',brass,i*.684,.094,j*.446,.139,.105,.142,.011)
 }
 for(let i=-2;i<=2;i++)box('wood',wood,i*.334,.885,0,.33,.117,1.236,.012);
 box('wood',dark,0,.766,0,1.56,.142,1.125,.014);
 for(let i of [-1,1]){
  box('metal',gold,i*.812,.853,0,.066,.069,1.254,.01);
  stool(0,i*.97,.512);
 }
 box('wood',0xe9c698,0,.978,0,.845,.07,.845,.02);
 for(let i=0;i<8;i++)for(let j=0;j<8;j++)box('tile',(i+j)%2?0x163337:0xffdea2,(i-3.5)*.093,1.02,(j-3.5)*.093,.092,.017,.092);
 for(let s of [-1,1]){
  box('metal',gold,0,1.02,.383*s,.78,.018,.017);
  box('metal',gold,.383*s,1.02,0,.017,.018,.78);
 }
 candle(.637,.947,-.329,1.2);candle(.523,.947,-.353,.75);light(.634,1.28,-.256,4,0xff9f37,.14);
 mug(.667,.947,-.12);
});
section='09 • Lareira';
group="lar";at(-5.864,0,-.61,H,()=>{
 box('brick',0x594643,0,2.56,.11,2.19,4.2,.565,.038);
 box('soot',0x292328,0,.876,.377,1.59,1.73,.097);
 for(let i=-2;i<3;i++)box('stone',0x827264,i*.456,.086,.786,.449,.167,1.427,.023);
 for(let i=0;i<9;i++)for(let j=-2;j<=2;j++)box('soot',i<5?0x62504a:0x443538,j*.348+(i%2?.131:-.024),.233+i*.145,.437,.339,.14,.13,.012);
 arch(0,.81,.641,.729,.267,.624,15,0x998479);
 arch(0,.81,.651,.665,.069,.652,19,0x635954);
 for(let s of [-1,1]){
  for(let i=0;i<4;i++){
   box('stone',i%2?0x9f8d7a:0xac9985,s*.866,.19+i*.181,.697,.317,.176,.642,.014);
   box('soot',0x54403c,s*.691,.19+i*.181,.651,.054,.176,.62,.007)
  }
  box('stone',0x928171,s*.863,.782,.707,.417,.112,.708,.014);
  box('stone',0xad9276,s*.863,.254,.726,.42,.16,.787,.014);
  box('iron',iron,s*.867,.494,1.029,.125,.268,.044,.017);
  ring('metal',brass,s*.867,.457,1.083,.082,.013);
  bolt(s*.867,.533,1.085,.026);
 }
 box('wood',wood,0,1.909,.665,2.367,.184,.906,.026);
 box('wood',dark,0,1.792,.653,2.301,.066,.85,.012);
 box('metal',brass,0,1.871,1.123,2.33,.019,.026);
 for(let j=-6;j<=6;j++)bolt(j*.18,1.955,1.126,.012);
 for(let s of [-1,1])for(let i=0;i<3;i++)candle(s*(.56+.129*i),2.005,.97-.112*i,1.42-.362*i);
 // Log bed, retaining irons and vents. The embers and animated volume share the same coordinates.
 box('cinder',0x34242a,0,.18,.941,1.303,.038,.849,.017);
 for(let j=0;j<117;j++){
   const x=(rand()-.5)*1.184,z=.606+rand()*.692,r=.023+rand()*.036;
   box(j%4===0?'ember':'cinder',j%4===0?0xff4107:0x54454a,x,.205+rand()*.039,z,r*1.89,r,r*1.4,.008,rand(),rand(),rand())
 }
 for(let j of [-1,1]){
   const x=j*.483;
   line('iron',iron,[x,.283,.534],[x,.283,1.313],.035);
   for(let z of [.592,1.212]){
    cyl('iron',iron,x,.25,z,.029,.157,.045,10);cyl('iron',brass,x,.192,z,.056,.049,.063,10)
   }
   cyl('iron',iron,x,.425,1.248,.023,.341,.034,10);
   ring('iron',iron,x,.625,1.248,.069,.017,0,0,18);
   for(let y of [.358,.53])cyl('metal',brass,x,y,1.248,.042,.034,.041,12)
 }
 for(let j of [-1,0,1])line('iron',iron,[-.58,.281+j*.036,1.245],[.58,.281+j*.036,1.245],.014);
 for(let [x,y,z,h,r,angle,tilt] of [[0,.356,.72,1.15,.095,.08,.033],[-.019,.341,1.084,1.129,.089,-.019,-.091],[.017,.475,.879,1.032,.086,.131,.226],[.029,.429,1.04,.908,.075,-.108,-.134]]){
  at(x,y,z,angle,()=>{
   cyl('log',0x996854,0,0,0,r,h,r*.92,15,0,H);
   for(let s of [-1,1])cyl('cinder',0xb16e3e,h*.5*s,0,0,r*.93,.007,r*.83,13,0,H);
   for(let i=0;i<12;i++){
    let a=rand()*tau,b=(rand()-.5)*h;
    line('cinder',0x442c20,[b*.77,Math.sin(a)*r,Math.cos(a)*r],[b*.77+.091,Math.sin(a+.1)*r,Math.cos(a+.1)*r],.009,5)
   }
  },0,tilt)
 }
 for(let j of [-1,1]){light(.283*j,.685,.877,10,0xff6318,.242);light(.331*j,.291,1.223,3,0xff4914,.14)}
 light(0,1.19,1.021,2.1,0xff8b48,.146);
 for(let j of [-1,1])box('metal',steel,0,2.799,.65,.07,1.324,.065,.012,j*.687);
 cyl('metal',brass,0,2.746,.708,.51,.107,.51,16,H);cyl('wood',wood,0,2.746,.775,.459,.07,.459,16,H);
 ring('metal',brass,0,2.746,.82,.389,.014);
 for(let i=0;i<10;i++)bolt(Math.cos(i*tau/10)*.46,2.746+Math.sin(i*tau/10)*.46,.828,.022);
 ball('metal',brass,0,2.75,.821,.148,.148,.092)
});
group='velas';
// Coroa de velas
section='11 • Lustre';
at(0,3.36,-.47,0,()=>{
 for(let i=0;i<14;i++){
  let a=i*tau/14,x=.86*Math.cos(a),z=.86*Math.sin(a);
  at(x,0,z,H-a,()=>{
   cyl('metal',gold,0,.075,0,.073,.056,.045,12);
   candle(0,.102,0,.755+rand()*.505);
   ball('metal',gold,0,-.067,.005,.041,.077,.041);
   if(i%2===0){
    line('iron',iron,[0,.1,0],[0,.815,-.71],.02);
    line('metal',brass,[0,-.026,0],[0,-.207,-.817],.019)
   }
  });
 }
 for(let i=0;i<42;i++){
  let a=tau*i/42;
  box('iron',iron,.856*Math.cos(a),0,.856*Math.sin(a),.134,.116,.056,.004,0,0,H-a);
  if(i%3===0)ball('metal',gold,.889*Math.cos(a),0,.889*Math.sin(a),.019)
 }
 for(let y of [-.061,.059])ring('metal',brass,0,y,0,.865,.025,H,0,56);
 cyl('metal',brass,0,-.153,0,.161,.283,.085,12);
 ball('shine',0xfa8630,0,-.309,0,.079,.099,.079);
 light(0,-.229,0,42,0xffbb6f,.395);
});

const stations=[];group='luz';
function bench(x,z,w,h=.47){
 for(let i of [-1,1]){
  box('wood',wood,x+i*(w*.5-.2),h*.46,z,.13,h,.36,.012);
  box('iron',iron,x+i*(w*.5-.2),.1,z,.14,.062,.39,.007)
 }
 box('wood',dark,x,h*.55,z,w-.14,.11,.112,.008);
 for(let j of [-1,1])box('wood',wood,x,h,z+j*.102,w,.094,.201,.016)
}
function matRug(x,z,w,d,k){
 box('leather',0x62271c,x,.011,z,w,.02,d);
 panel(k,x,.023,z,w,d,-H);
 for(let j of [-1,1])for(let i=0;i<Math.floor(w/.053);i++)box('thread',0xb78a55,x-w/2+.025+i*.053,.012,z+j*(d/2+.06),.03,.013,.122)
}
section='10 • Passadeira e bandeiras';
matRug(0,1.6,1.71,7.32,'runner');matRug(-2.9,-.61,2.58,2.88,'blue');matRug(-3.65,3.13,3.13,2.9,'blue');
for(let j of [-1,1]){
 at(j*1.44,0,1.36,0,()=>{
  box('stone',0xa5a09a,0,.2,0,.396,.4,.393,.018);
  box('wood',wood,0,2.37,0,.263,4.31,.264,.015);
  for(let y of [.43,.58,2.78,3.02,4.1]){box('iron',iron,0,y,0,.291,.084,.303,.005);bolt(0,y,.163,.02)}
  for(let s of [-1,1])box('wood',wood,s*.571,3.69,0,.154,1.86,.222,.014,-s*.73);
  box('wood',dark,0,4.23,0,2.9,.28,.32,.012);
  lamp(0,2.25,.316,.98);line('iron',iron,[0,2.62,0],[0,2.62,.326],.02)
 });
 at(3.14*j,0,-3.42,0,()=>{
  line('metal',brass,[-.68,4.09,0],[.68,4.09,0],.038);
  panel(j===1?'herald1':'herald0',0,3.03,.01,1.19,2.105);
  for(let s of [-1,1])ball('metal',gold,.704*s,4.09,0,.06)
 });
 box('wood',wood,j*4.51,1.03,-3.36,2.98,2.06,.17,.01);
 for(let y of [.18,1.05,2.06])box('wood',dark,j*4.51,y,-3.36,3.04,.119,.29,.015);
 for(let k of [-1,0,1])box('wood',wood,j*4.51+k*1.39,1,-3.23,.137,2.16,.127,.011);
 lamp(j*3.62,2.415,-3.02);
 box('wood',dark,j*4.51,3.71,-3.36,3.04,1.26,.19);
 box('wood',wood,j*3.01,2.32,-3.36,.22,4.46,.26,.015);
 for(let k=0;k<6;k++)bottle(j*(3.95+k*.196),2.123,-3.32,1+rand()*.4,k%2?0x205543:0x8a4219)
}
for(let i=0;i<3;i++)for(let j=0;j<2;j++)barrel(3.58+i*.877,.595,-5.43+j*.893,.408,1.31);
bench(-4.32,-5.41,2.6,.88);
for(let x of [-5.11,-4.6,-4.1,-3.6])ball('wood',0xffab50,x,1.014,-5.41,.211,.12,.145)
for(let j of [-1,1]){barrel(5.34*j,.55,-2.68,.391,1.21);barrel(4.62*j,.46,-2.81,.316,1.01);candle(5.34*j,1.105,-2.68,1.22)}
for(let x of [-5.32,-4.39])barrel(x,.607,5.19,.442,1.32);
section='12 • Dados';
at(-3.65,0,3.13,0,()=>{
 cyl('wood',wood,0,.825,0,.81,.126,.8,40);cyl('wood',dark,0,.41,0,.135,.82,.231,14);
 ring('metal',brass,0,.856,0,.808,.023,H,0,40);
 for(let a=0;a<4;a++)at(0,0,0,a*H,()=>{
  box('wood',wood,.32,.096,0,.7,.176,.163,.012);stool(1.14,0,.493)
 });
 cyl('leather',0x438275,0,.898,0,.437,.02,.438,44);ring('metal',gold,0,.921,0,.452,.018,H);
 candle(-.51,.895,-.32,1.34);candle(-.61,.895,-.21,.78);
 mug(.53,.893,.218,true);bottle(.322,.89,-.478,1.24,0x326548);
 for(let i=0;i<19;i++)cyl('metal',gold,-.512+.136*rand(),.902+rand()*.021,.188+.14*rand(),.025,.008,.025,12);
 light(0,1.68,0,13,0xffbc65,.44)
});
section='13 • Mesa comprida';
at(3.47,0,-.54,0,()=>{
 for(let j of [-1,1]){
  bench(0,j*1.036,3.29);
  box('wood',dark,j*1.33,.415,0,.18,.81,1.03,.018);
  box('wood',wood,j*1.33,.1,0,.296,.21,1.216,.023);
 }
 box('wood',wood,0,.36,0,3.07,.126,.14,.019)
 for(let i=-2;i<=2;i++)box('wood',wood,0,.811,i*.252,3.56,.132,.248,.014)
 for(let j of [-1,1]){
  box('metal',brass,1.69*j,.814,0,.036,.136,1.26,.004);
  ocultar=true;for(let x of [-1.28,-.44,.44,1.28]){
   let z=j*.411;
   cyl('metal',steel,x,.899,z,.159,.034,.126,22);
   cyl('wood',wood,x,.918,z,.143,.016,.135,22);
   ball('wood',0xffaf59,x,.952,z,.106,.053,.069);
   mug(x+.229*j,.882,z-.076*j,true)
  }
  ocultar=false;bottle(j*.46,.88,.028,1.21,0x683029);candle(j*1.05,.88,0,1.56);
  candle(j*1.17,.88,.047,.8)
 }
 ocultar=true;cyl('wood',wood,0,.92,0,.28,.08,.23,21);
 for(let j=0;j<12;j++)ball('paper',j%3?0x9e2b18:0xb29932,.171*Math.sin(2.4*j),1.04+(j%2)*.087,.163*Math.cos(2.4*j),.089);
 ocultar=false;light(0,1.97,0,28,0xffb452,.55)
});
section='14 • Procura-se';
at(-2.07,0,5.31,pi+.26,()=>{
 for(let j of [-1,1]){
  box('wood',dark,j*.54,1.16,0,.135,2.32,.189,.011);
  box('wood',wood,j*.54,.07,0,.229,.14,.78,.012);
  ball('metal',gold,j*.54,2.34,0,.099)
 }
 for(let i=0;i<6;i++)box('wood',wood,0,.75+i*.26,0,1.18,.255,.107,.011);
 for(let y of [.602,2.2])box('wood',wood,0,y,0,1.364,.123,.19,.012);
 panel('cartaz',0,1.418,.062,.89,1.245);
 for(let j of [-1,1])bolt(j*.403,1.98,.073,.019);
 lamp(-.68,1.83,.172,.87);light(0,1.68,.667,5,0xffbf75,.4)
});
section='15 • Tablado';
at(3.47,0,4.53,pi,()=>{
 box('wood',dark,0,.146,0,3.62,.29,2.22,.025);
 for(let i=-5;i<=5;i++)box('wood',wood,0,.309,i*.202,3.64,.076,.198,.009);
 box('wood',wood,0,.088,1.256,1.79,.176,.32,.02);
 for(let i of [-1,1]){
  box('wood',dark,i*1.69,2.18,-.916,.16,4.35,.17,.009);
  for(let j=0;j<6;j++)cyl('leather',j%2?0x812529:0x96271d,i*(1.54-.113*j),2.43,-.847+.044*Math.cos(j*pi),.134,3.87,.187,10);
  lamp(i*1.5,2.44,-.43,1.18);
  candle(i*1.56,.352,.961,1.76);candle(i*1.42,.352,.982,1.15)
 }
 box('wood',wood,0,3.98,-.62,3.64,.22,.36,.01);
 panel('banda',0,3.23,-.514,2.05,.596);
 for(let i=-1;i<=1;i++){
  cyl('wood',wood,i*1.044,.89,-.04,.247,.092,.238,24);
  for(let j of [-1,1])for(let k of [-1,1])box('wood',wood,i*1.044+.118*j,.583,-.04+.118*k,.068,.49,.068)
 }
 light(0,2.57,.719,28,0xffbf6d,.53);
});
section='16 • Portal lateral';
at(6.05,0,2.99,-H,()=>{
 box('brick',0xaca2a2,0,3.82,0,2.08,1.98,.18);
 arch(0,1.99,.08,.928,.215,.366,15,0xaf9986);
 for(let j of [-1,1]){
  for(let i=0;i<7;i++)box('stone',0x9f8872,j*1.033,.142+i*.286,.055,.22,.277,.37,.008);
  lamp(j*1.28,2.31,.405,.961)
 }
 for(let i=0;i<11;i++){
  let dx=(i-5)*.17,y=1.99+Math.sqrt(.936*.936-dx*dx);box('brick',0xaba19b,dx,(y+3.32)/2,0,.173,3.32-y,.18);
 }
 panel('patio',0,3.457,.23,1.65,.446);
 box('wood',dark,0,3.457,.153,1.72,.493,.112,.01)
});
section='17 • Pátio';
for(let j=0;j<20;j++)for(let i=0;i<8;i++)box('stone',j>=14?0x807872:0x98816c,6.33+i*.635,-.076,(j-9.5)*.6,.63,.142,.59,.011);
function recorte(m,fn){const orig=mat;mat=m;fn();mat=orig}
for(let p of parts)if(p.section.startsWith('17')){
 // Os ladrilhos se alargam mantendo a ordem e as ilhas de luz originais.
 p.m.premultiply(tr(6,0,-2).scale(new V(1.38,1,1.336)).multiply(tr(-6,0,0)));
}
function fence(x,z,w,a,h){
 at(x,0,z,a,()=>{
  for(let j of [.32,h*.78])box('wood',wood,0,j,.056,w,.136,.13,.012);
  for(let j=0;j<=w/.216;j++){
   let h1=h+.16*rand();box('wood',dark,-w/2+j*.216,h1/2,0,.208,h1,.068,.01)
  }
  for(let j=0;j<=Math.round(w/2);j++){
   let X=-w/2+j*w/Math.round(w/2);
   box('wood',wood,X,h/2,.09,.167,h+.45,.175,.011);
   box('iron',iron,X,h+.16,.09,.174,.072,.182)
  }
 })
}
recorte(tr(6,0,0).scale(new V(1.4,1,1)).multiply(tr(-6,0,0)),()=>{
 fence(8.5,-9.97,5,0,2.72);fence(8.5,5.975,5,pi,2.07)
});
recorte(tr(0,0,-2).scale(new V(1,1,1.33)),()=>fence(12.97,0,12,-H,2.18));
recorte(tr(0,0,-4.13).scale(new V(1,1,11.68/7.74)),()=>fence(9.5,0,7.74,H,1.29));
for(let i=0;i<2;i++){
 let X=7.75+i*3.5,Z=i?-6.03:-8.50;
 section=i?'19 • Machado':'18 • Arco';
 at(X,0,Z,0,()=>{
  for(let j of [-1,1])box('wood',wood,j*.397,.883,-.203,.157,1.89,.183,.02,j*.16);
  box('wood',wood,0,1.427,-.138,1.63,.198,.177,.011);
  cyl('wood',wood,0,1.407,-.057,.739,.209,.739,42,H);
  for(let j=0;j<6;j++){
   let radius=.673-j*.115;
   cyl(i?'wood':'paper',i?(j===5?0xbc2915:j%2?0xfeb46f:0xffd390):[0xf1e3af,red,0xfff3ca,0x255066,red,gold][j],0,1.407,.061+.006*j,radius,.011,radius,46,H)
  }
  ring('metal',brass,0,1.407,.063,.706,.019);
  for(let j=0;j<12;j++)bolt(.706*Math.cos(j*pi/6),1.407+.706*Math.sin(j*pi/6),.087);
  lamp(.875,2.18,.07,.9);
  light(0,2.15,1.57,32,0xffc183,.39)
 });
 let lineZ=i?1.66:2.11;
 box('wood',wood,X,.026,lineZ,2.792,.057,.139,.008);
 box('metal',gold,X,.058,lineZ,2.714,.01,.032);
 for(let j of [-1,1]){box('wood',wood,X+1.389*j,.274,lineZ,.12,.556,.13);ball('metal',gold,X+1.389*j,.56,lineZ,.073)}
 bench(X,5.12,1.6);lamp(X,2.13,5.54)
}
section='17 • Pátio';
ocultar=true;for(let i=0;i<29;i++){
 const x=i<14?12+rand()*1.72:6+rand()*7.6,z=i<14?-7+rand()*15:(i%2?1:-1)*(6.82+rand()*2.91);
 let h=2.1+rand()*5;
 cyl('wood',dark,x,h*.34,z,.094,h*.69,.224,8);
 for(let j=0;j<4;j++)cyl('paper',j%2?0x18383b:0x294945,x,h*.55+j*h*.117,z,.023,h*.46,h*(.238-.031*j),10)
}
ocultar=false;light(9.5,4.25,2.21,97,0x8eb9ff,2.2);light(9.5,4.57,-4.31,109,0x98bfff,2.1);
light(-2.61,2.09,-.46,12,0xffbd78,.35);light(0,3.18,3.01,38,0xffbc70,.72);
light(0,2.7,-2.76,21,0xffb469,.67);light(0,2.45,5.28,25,0x86acff,.85);
light(-3.18,2.18,3.44,16,0xffb052,.61);light(3.3,2.21,2.45,20,0xffb251,.52);

// Desembrulhamento do mapa de luz. A mesma distribuição é lida no exportador.
const size=4096;
function atlas(density){
 let pads=[];
 for(let p of parts){
  p.patches=[];
  if(!p.dims||p.move||!['floor','stone','brick','wood','paint','iron','metal','tile','leather','log','soot','cinder'].includes(p.k))continue;
  const [w,h,d]=p.dims;
  function patch(a,b){
   let o=null;
   if(a*b>.011&&Math.min(a,b)>.04){
    o={w:Math.ceil(a*density)+1,h:Math.ceil(b*density)+1,x:0,y:0};pads.push(o)
   }p.patches.push(o)
  }
  if(p.kind==='b'){
   if(p.k==='floor'){p.patches=[null,null];patch(w,d);continue}
   for(let j=0;j<2;j++)patch(d,h);
   for(let j=0;j<2;j++)patch(w,d);
   for(let j=0;j<2;j++)patch(w,h);
  }else if(p.kind==='c')patch(w*pi,h)
 }
 pads.sort((a,b)=>b.h-a.h||b.w-a.w);
 let x=0,y=0,height=0;
 for(let q of pads){
   if(x+q.w+6>size){y+=height;x=height=0}
   q.x=x+3;q.y=y+3;x+=q.w+6;height=Math.max(height,q.h+6)
 }return y+height
}
const fluxo=84;let density=fluxo;while(atlas(density)>size)density-=2;
function expand(p){
 let g=p.geo.clone(),{position:v,normal:n,uv}=g.attributes,m=v.count;
 let lm=new Float32Array(m*2),col=new Float32Array(m*3),cc=new C(p.c);
 for(let i=0;i<m;i++){
  cc.toArray(col,i*3);
  let u=uv.getX(i),w=uv.getY(i),j=0;
  if(p.kind==='b'){
   j=Math.floor(i*6/m);
   u=.5+(j<2?v.getZ(i):v.getX(i));w=.5+((j===2||j===3)?v.getZ(i):v.getY(i));
   let [sx,sy,sz]=p.dims,U=u*(j<2?sz:sx),W=w*((j===2||j===3)?sz:sy);
   if(p.k==='wood' && (j<2?sz:sx)<((j===2||j===3)?sz:sy))[U,W]=[W,U];
   let a=p.k==='brick'?2.04:p.k==='wood'?1.69:1.34;
   uv.setXY(i,U/a+(p.n*.618)%1,W/a+(p.n*.373)%1);
  }
  let patch=p.patches[j];
  if(patch && !(p.kind==='c'&&Math.abs(n.getY(i))>.94)){
   lm[2*i]=(patch.x+.5+u*(patch.w-1))/size;lm[2*i+1]=(patch.y+.5+w*(patch.h-1))/size
  }
 }
 g.applyMatrix4(p.m);
 g.setAttribute('bake',new T.BufferAttribute(lm,2));
 g.setAttribute('color',new T.BufferAttribute(col,3));return g;
}
return {garrafas,canecas,parts,lights,windows,flames,stations,table,expand,size,density}
}
