// Os vitrais usam a geometria das janelas existentes. Cada chumbo faz parte da gravura.
function medalhoesDaGralha(T){
 const tau=Math.PI*2;
 function criar(bosque){
  const c=document.createElement('canvas');c.width=768;c.height=1536;
  const g=c.getContext('2d');g.scale(1.2,1.2);
  g.lineCap='round';g.lineJoin='round';
  const chumbo='#100e23',ouro=bosque?'#e9d08b':'#ffc37a',quente=bosque?'#b3ffcc':'#ffecd0';
  const cores=bosque?['#123448','#0a6d6b','#17486d','#243c7a','#125654','#1b3961']:['#3a1742','#3d205a','#190e32','#712037','#1b2e64','#552043'];
  let seed=107;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function tracar(p,cor,largura,fechar=true){
   let a=new Path2D();for(let i=0;i<p.length;i+=2)i?a.lineTo(p[i],p[i+1]):a.moveTo(p[i],p[i+1]);
   if(fechar)a.closePath();
   if(cor){g.fillStyle=cor;g.fill(a)}
   if(largura){g.strokeStyle=chumbo;g.lineWidth=largura;g.stroke(a)}
   return a
  }
  function linha(p,cor,w){const a=tracar(p,null,0,false);g.strokeStyle=chumbo;g.lineWidth=w+7;g.stroke(a);g.strokeStyle=cor;g.lineWidth=w;g.stroke(a)}
  function anel(x,y,r,cor,w,fill){
   g.beginPath();g.arc(x,y,r,0,tau);
   if(fill){g.fillStyle=fill;g.fill()}
   g.strokeStyle=chumbo;g.lineWidth=w+6;g.stroke();g.strokeStyle=cor;g.lineWidth=w;g.stroke()
  }
  function sol(x,y,r,n,co){
   const p=[];
   for(let i=0;i<2*n;i++){let a=i*Math.PI/n,l=i%2?r*.31:r;p.push(x+l*Math.cos(a),y+l*Math.sin(a))}
   tracar(p,co,r<12?1.2:3)
  }
  function folha(x,y,a,r,k){
   g.save();g.translate(x,y);g.rotate(a);
   tracar([0,0,-r*.35,-r*.37,-r*.31,-r*.73,0,-r,r*.3,-r*.55,r*.21,-r*.22],k,4);
   tracar([0,0,0,-r*.91,r*.3,-r*.55,r*.21,-r*.22],ouro+'67',0);
   g.restore()
  }
  g.beginPath();g.arc(320,320,320,Math.PI,tau);g.lineTo(640,1280);g.lineTo(0,1280);g.closePath();g.clip();
  g.fillStyle='#12152d';g.fillRect(0,0,640,1280);
  for(let j=0;j<16;j++)for(let i=-1;i<7;i++){
   let x=(i+(j%2)*.5)*110,y=j*88;
   tracar([x,y-88,x+55,y,x,y+88,x-55,y],cores[Math.floor(rand()*6)],5);
   if((i+j)%2===0)sol(x,y,9,4,ouro)
  }
  for(let j=0;j<3;j++){
   const m=17+12*j;g.beginPath();g.arc(320,320,320-m,Math.PI,tau);g.lineTo(640-m,1280-m);g.lineTo(m,1280-m);g.closePath();
   g.lineWidth=j===1?11:5;g.strokeStyle=j===1?chumbo:ouro;g.stroke()
  }
  for(let x of [31,609])for(let j=0;j<10;j++)tracar([x,333+j*92,x+13,362+j*92,x,396+j*92,x-13,362+j*92],quente,3);
  // Rosácea e anel de pedras.
  for(let i=0;i<20;i++){
   let a=i*tau/20;g.save();g.translate(320,320);g.rotate(a);
   tracar([0,-273,39,-217,0,-132,-39,-217],bosque?(i%2?'#40cbb3':'#2893ac'):(i%2?'#ff7638':'#cf2649'),7);
   tracar([0,-246,10,-212,0,-193,-10,-212],quente,2);g.restore()
  }
  anel(320,320,178,ouro,12,bosque?'#144774':'#59152b');
  anel(320,320,151,ouro,4);
  if(bosque){
   // Lua crescente entre árvores e raízes de ouro.
   g.fillStyle='#fff2ba';g.beginPath();g.arc(320,307,118,0,tau);g.fill();
   g.fillStyle='#144774';g.beginPath();g.arc(362,275,112,0,tau);g.fill();
   sol(358,290,73,8,'#c7fffe');
   for(let s of [-1,1]){
    g.save();g.translate(320,0);g.scale(s,1);
    linha([0,1096,32,961,12,877,31,788,18,717,49,635,40,555,0,492],ouro,30);
    for(let j=0;j<4;j++){
     const y=722+j*73;
     linha([13,y+58,78,y-12,128,y-21,185,y-88,193,y-141],ouro,11);
     for(let k=0;k<4;k++)folha(54+41*k,y-12-k*k*12,.18+.22*k,85,[ '#25c697','#87ef8e','#25c9da','#45d1ac'][(j+k)%4]);
     hoja(128,y);function hoja(x,b){folha(x,b,1.09,94,'#6eecaf')}
    }
    for(let i=0;i<3;i++)linea(i);function linea(i){linha([0,964+56*i,67,1034+42*i,154,1065+49*i,258,1128+37*i],ouro,12-2*i)}
    for(let j=0;j<5;j++)folha(38+j*43,660-j*22,-.27+.23*j,113-j*7,j%2?'#83e283':'#08ad88');
    g.restore()
   }
   anel(320,829,66,ouro,7,'#034253');sol(320,829,60,6,quente);sol(320,1125,71,4,quente)
  }else{
   // Espada e asas de gralha em esmalte rubi, âmbar e aço azul.
   sol(320,320,145,12,'#fe7c16');anel(320,320,76,ouro,6,'#340627');sol(320,320,70,4,quente);
   for(let s of [-1,1]){
    g.save();g.translate(320,0);g.scale(s,1);
    for(let j=0;j<5;j++){
     let x=263-17*j,y=467+j*92;
     tracar([24,758+j*37,130,y+94,x,y,x-14,y+139,x-96,y+186,93,869+j*26],['#de3a20','#ec7028','#b6062c','#7f1942','#442879'][j],8);
     linea(x,y,j);function linea(a,b,k){linha([63,777+k*45,a-56,b+116,a-21,b+71],ouro,5)}
    }
    for(let j=0;j<3;j++){
     let x=40+j*64;tracar([x,1226,x+4,1082,x+49,999-j*28,x+32,1135,x+83,1101,x+70,1226],j%2?'#ea4a1f':'#bf1a38',5)
    }
    g.restore()
   }
   tracar([320,421,378,564,355,1010,320,1149,285,1010,262,564],'#88b6ff',11);
   tracar([320,440,320,1135,359,563],quente,3);
   tracar([130,995,194,927,320,955,446,927,510,995,391,975,320,1020,249,975],ouro,8);
   anel(320,966,43,ouro,5,'#cf191e');sol(320,966,35,4,quente);
   linha([320,1016,320,1191],ouro,25);sol(320,1177,52,8,quente)
  }
  for(let j=0;j<13000;j++){g.fillStyle=rand()<.5?'#08041420':'#ffffff17';g.fillRect(rand()*640,rand()*1280,rand()*5,rand()*3)}
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
 }
 return [criar(false),criar(true)]
}

function vitralVivo(T,normal,air){
 const [rubi,folha]=medalhoesDaGralha(T);
 return new T.ShaderMaterial({uniforms:{...air.shared,normalMapDia:{value:normal},rubi:{value:rubi},folha:{value:folha}},side:T.FrontSide,
 vertexShader:`
 varying vec2 tc;varying vec3 local;
 void main(){tc=uv;local=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(local,1.);}`,fragmentShader:`
 uniform sampler2D normalMapDia,rubi,folha;
 uniform vec4 uConcerto,uBardo,uJanelaE,uJanelaD,uDimmer,uNotas;
 varying vec2 tc;varying vec3 local;
 void main(){
  vec4 original=texture2D(normalMapDia,tc);if(original.a<.33)discard;
  vec3 cor=original.rgb*1.49;
  if(uConcerto.x>.0001){
   float elfo=uBardo.x;
   vec3 esmalte=mix(texture2D(rubi,tc).rgb,texture2D(folha,tc).rgb,elfo);
   bool lateral=abs(local.x)>5.5;
   float lado=step(0.,local.x);
   vec4 gel=mix(uJanelaE,uJanelaD,lado);
   float zona=lateral?floor((local.z+6.)*.58):lado;
   float pulso=cos(1.5708*uConcerto.y-1.44*zona+3.14159*lado);
   vec2 p=(tc-vec2(.5,.75))*vec2(1.,2.);
   float distancia=length(p),angulo=atan(p.y,p.x);
   float rosa=pow(.5+.5*cos(10.*angulo-1.57*uConcerto.y),5.)*(1.-smoothstep(.19,.46,distancia));
   float onda=fract(tc.y-.112*uConcerto.y+zona*.17);
   float passagem=exp(-pow(abs(onda-.5)*12.,2.));
   float folhaViva=pow(.5+.5*sin(26.*tc.y+tc.x*11.-uBardo.w*4.7),6.);
   float acento=(.42*rosa+passagem*(.39+.73*uNotas.z)+.21*folhaViva)*uDimmer.w;
   float f=lateral?mix(.83,smoothstep(-.54,.57,pulso),uDimmer.w)*(.63+uNotas.y):gel.w;
   vec3 luz=(.51+.39*gel.rgb)*esmalte+.38*gel.rgb*dot(esmalte,vec3(.28,.57,.15));
   luz*=.23+f*(1.18+acento*1.94);
   luz+=acento*esmalte*vec3(.8,.79,.51)*f;
   cor=mix(cor,luz*(.05+.95*uDimmer.x),uConcerto.x);
  }
  gl_FragColor=vec4(cor,1.);
 }`})
}
