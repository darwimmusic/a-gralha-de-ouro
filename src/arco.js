// Pátio • arco recurvo. Medidas em metros, tempo em segundos.
// O equipamento em primeira pessoa segue a visão. Os seis projéteis e o alvo
// permanecem no espaço da sala, mesmo durante o zoom ou a órbita.
function criarArco(T,scene,cam,tone,ui){
 const {V,PI,H,joint,loft,cord,oval,ring,stem,cube,put,finish}=oficina(T);
 const clamp=T.MathUtils.clamp, G=9.81, comprimento=.738, tempoPuxada=1.35;
 const eixo=7.75, fundo=-8.50, cerca=-9.97;
 const centro=new V(eixo,1.407,fundo+.0965), aros=[1,2,4,6,8,10];
 const frente=new V(0,0,-1), cima=new V(0,1,0), z=new V(0,0,1);
 const posto=new V(eixo-.118,1.4855,2.0895), postoAlda=new V(eixo+.31,1.46,2.09);
 const grupo=joint(scene), vista=joint(grupo), mao=joint(vista), reserva=joint(vista);
 grupo.name='Arco • Alda';vista.name='Arco • POV';grupo.visible=false;
 const lat=0xd99943,sol=0xffdb82,aco=0xa9c3ce,ferro=0x394154,teixo=0x9c4821,cerne=0x4e241c;
 const couro=0x5c2f25,borda=0xa56138,fitas=0x973531,esmalte=0x1f696c;
 // Empunhadura de teixo, apoio da haste, costuras e duas ponteiras gravadas.
 loft(mao,teixo,[[-.165,.016,.018,0,0],[-.118,.022,.03,0,-.022],
  [-.096,.019,.021,0,-.026],[-.025,.018,.022,0,-.026],[-.013,.024,.027,0,-.023],
  [-.006,.016,.026,0,-.029],[.021,.016,.025,0,-.029],[.052,.026,.027,0,-.018],
  [.089,.025,.03,0,-.005],[.16,.016,.019,0,0]]);
 for(let i=0;i<10;i++){
  let y=-.105+i*.009;
  stem(mao,i%2?couro:cerne,[-.026,y,0],[-.026,y+.0089,0],.023,.0238,16);
  cord(mao,borda,[[-.048,y+.001,.003],[-.043,y+.003,.016],[-.026,y+.005,.024],[-.009,y+.007,.016],[-.004,y+.009,.002]],.0011)
 }
 cube(mao,lat,-.012,-.011,0,.043,.006,.036,.002,0,0,0,true);
 for(let s of [-1,1]){
  for(let [t,w,r,col] of [[.144,.018,.022,ferro],[.132,.007,.023,lat],[.154,.005,.021,sol],[.124,.003,.024,sol]]){
   stem(mao,col,[-.004,s*(t-w*.5),0],[-.002,s*(t+w*.5),0],r,r-.001,16,true)
  }
 }
 for(let s of [-1,1]){
  cord(mao,lat,[[-.006,.119,.025],[-.005+.014*s,.086,.025],[-.02+.012*s,.053,.025],[-.028,.026,.025]],.0019,true);
  cord(mao,sol,[[-.005,.117,.025],[-.01+.008*s,.089,.029],[-.014,.068,.028]],.0012,true)
 }
 oval(mao,lat,-.007,.09,.03,.009,.013,.004,0,0,0,true);
 oval(mao,esmalte,-.007,.09,.033,.006,.01,.003,0,0,0,true);
 // Luva costurada. Palma, dedos curvados e polegar oposto sobre a madeira.
 const luva=0x8c4b2d, luz=0xbe7445;
 oval(mao,couro,-.057,-.066,.003,.029,.053,.039,-.13);
 oval(mao,luva,-.061,-.073,.027,.031,.042,.032,-.14);
 for(let i=0;i<4;i++){
  let y=-.033-i*.019, x=-.004-.003*i, r=.011-i*.0006;
  cord(mao,i%2?luva:0x9c5734,[[-.062,y-.006,-.005],[-.043,y,-.028],[x-.009,y,-.029],[x+.008,y-.002,-.009],[x+.005,y-.004,.012],[x-.009,y-.005,.022]],[r,r*.84],false,9);
  oval(mao,luva,x-.009,y-.005,.022,r*.92,r*.83,r*.86);
  cord(mao,borda,[[x+.006,y+.005,-.006],[x+.01,y,.001],[x+.004,y-.009,.012]],.0013)
 }
 cord(mao,luva,[[-.067,-.081,.037],[-.051,-.053,.044],[-.035,-.034,.04],[-.017,-.028,.029]],[.021,.012],false,12);
 oval(mao,luva,-.017,-.028,.029,.013,.012,.013);
 cord(mao,luz,[[-.066,-.066,.056],[-.044,-.038,.055],[-.028,-.028,.049],[-.014,-.025,.04]],.0012);
 const manga=joint(mao,-.058,-.076,.029);
 manga.quaternion.setFromUnitVectors(cima,new V(-.69,-.36,.69).normalize());
 loft(manga,0x244449,[[0,.031],[.048,.036],[.107,.046],[.193,.051],[.231,.063],[.252,.061],[.27,.069],[.324,.064],[.365,.077],[.49,.089]],24,11,.062);
 loft(manga,couro,[[.014,.039],[.024,.041],[.052,.039],[.186,.053],[.211,.057],[.223,.054]],18,8,.023);
 for(let [d,r] of [[.034,.042],[.173,.054],[.211,.058]]){
  stem(manga,borda,[0,d-.009,0],[0,d+.009,0],r,r+.001,20);
  for(let h of [-.009,.009]) ring(manga,lat,0,d+h,0,r+.001,.002,H);
  for(let i=0;i<8;i++)oval(manga,sol,r*Math.cos(i*PI/4),d,r*Math.sin(i*PI/4),.0036,.0036,.0036,0,0,0,true)
 }
 for(let k=0;k<4;k++){
  const a=k*H, c=Math.cos(a), b=Math.sin(a);
  cord(manga,borda,[[.039*c,.052,.039*b],[.046*c,.103,.046*b],[.052*c,.169,.052*b]],.0024);
  for(let i=0;i<5;i++){
   const h=.062+i*.022,r=.041+i*.00245;
   stem(manga,sol,[r*c-.004*b,h-.004,r*b+.004*c],[r*c+.004*b,h+.004,r*b-.004*c],.0011)
  }
 }
 // Lâminas de madeira laminada. Integração pela tangente conserva o
 // comprimento de cada lâmina. A abertura é resolvida pelo comprimento da corda.
 const N=34,M=16,L=.61/N,dobras=[],nervura=new T.MeshStandardMaterial({vertexColors:true,roughness:.45,metalness:.12,side:T.DoubleSide});
 const fioMat=new T.MeshStandardMaterial({color:0xffe2aa,roughness:.75,emissive:0x2a180a});
 const tubo=new T.CylinderGeometry(.00155,.00155,1,7);
 for(let s of [-1,1]){
  const g=new T.PlaneGeometry(1,1,M,N),cor=new Float32Array((N+1)*(M+1)*3);
  for(let j=0;j<=N;j++)for(let i=0;i<=M;i++){
   const c=j>=33?ferro:j===32||j===26||j===8||j===3?sol:j>26?fitas:
    i===1||i===15||i===7||i===9?lat:i===3||i===13?cerne:i===4||i===12?0xd48a47:i===0||i===M?0x803e20:teixo;
   new T.Color(c).multiplyScalar(.95+.085*Math.sin(j*.57+i*2.8)).toArray(cor,3*(j*(M+1)+i))
  }
  g.setAttribute('color',new T.BufferAttribute(cor,3));
  const ramo=new T.Mesh(g,nervura),fio=new T.Mesh(tubo,fioMat);vista.add(ramo,fio);
  ramo.frustumCulled=false;ramo.name='Lâmina '+s;fio.name='Corda '+s;
  const ponta=joint(vista);
  oval(ponta,lat,0,0,0,.009,.014,.008,0,0,0,true);
  dobras.push({s,g,fio,ponta})
 }
 const ang=Array.from({length:N},(_,j)=>{
  let u=(j+.5)/N,k=clamp((u-.71)/.29,0,1);
  return .075+.54*u-.92*k*k*(3-2*k)
 });
 function perfil(k,malha){
  let y=.151,p=0,alfa=0;
  for(let j=0;j<=N;j++){
   const t=j/N;
   if(j){alfa=ang[j-1]+k*(j-.5)/N;y+=L*Math.cos(alfa);p+=L*Math.sin(alfa)}
   if(malha){
    let w=.0175-.011*t+.003*Math.sin(t*PI),h=.0135-.008*t,ca=Math.cos(alfa),sa=Math.sin(alfa);
    for(let i=0;i<=M;i++){
     let a=i*PI*2/M,x=w*Math.sin(a),d=h*Math.cos(a);
     for(let {g,s} of dobras)g.attributes.position.setXYZ(j*(M+1)+i,x,s*(y-d*sa),p+d*ca)
    }
   }
  }
  return [y,p]
 }
 const [altura,brace]=perfil(0,false);
 let abertura=-1;
 function dobrar(d){
  if(Math.abs(abertura-d)<.00001)return;
  abertura=d;
  let min=0,max=1.8;
  for(let i=0;i<14;i++){
   const k=(min+max)*.5,[y,p]=perfil(k,false);
   if(Math.hypot(y,d-p)>altura)min=k;else max=k
  }
  const [y,p]=perfil((min+max)*.5,true);
  for(let {s,g,fio,ponta} of dobras){
   g.attributes.position.needsUpdate=true;g.computeVertexNormals();
   ponta.position.set(0,s*y,p);fio.position.set(0,s*y*.5,(p+d)*.5);
   fio.quaternion.setFromUnitVectors(cima,new V(0,s*y,p-d).normalize());fio.scale.y=Math.hypot(y,d-p)
  }
 }
 // O pivô da flecha é a ponta de aço. As três penas têm recorte e nervura.
 function flecha(pai,c,sec){
  const a=joint(pai);
  stem(a,0xd49a52,[0,0,.043],[0,0,comprimento],.0065,.0058,10);
  stem(a,aco,[0,0,0],[0,0,.043],.0001,.009,7,true);
  for(let s of [-1,1]){
   const asa=new T.Shape();asa.moveTo(0,0);asa.lineTo(s*.018,.055);asa.lineTo(0,.037);asa.closePath();
   let g=new T.ExtrudeGeometry(asa,{depth:.002,bevelEnabled:false}).translate(0,0,-.001).rotateX(H);
   put(a,g,aco,null,true)
  }
  for(let v of [.049,.064,.074,.552,.569,.695,.708,.731])stem(a,v<.06?ferro:v===.064||v===.695?lat:c,[0,0,v-.004],[0,0,v+.004],.0078,.0078,9,v<.074);
  for(let i=0;i<3;i++){
   const pena=new T.Shape();pena.moveTo(.004,.575);pena.lineTo(.016,.61);pena.lineTo(.026,.675);
   pena.lineTo(.021,.686);pena.lineTo(.004,.692);pena.closePath();
   const rot=i*2*PI/3+.18;
   put(a,new T.ExtrudeGeometry(pena,{depth:.0018,bevelEnabled:false}).translate(0,0,-.0009).rotateX(H).rotateZ(rot),i===1?sec:c);
   for(let j=0;j<5;j++)stem(a,sec,[.005*Math.cos(rot),.005*Math.sin(rot),.608+j*.014],[.017*Math.cos(rot),.017*Math.sin(rot),.625+j*.014],.00085)
  }
  return a
 }
 const encaixe=flecha(reserva,0xe8582a,0xffe4ad),modeloCPU=flecha(grupo,0x30b5bc,0xcdeafa);
 finish();
 const tiros=[];
 for(let i=0;i<6;i++){
  const f=(i%2?modeloCPU:encaixe).clone();grupo.add(f);f.visible=false;
  f.name='Flecha '+(i%2?'Alda ':'jogador ')+(1+(i>>1));tiros.push(f)
 }
 grupo.remove(modeloCPU);
 const ray=new T.Raycaster(), ndc=new T.Vector2(), alvo=centro.clone();
 // À plena abertura, o encaixe visto da câmera padrão coincide com o
 // ponto físico de lançamento. A órbita só desloca a apresentação da arma.
 const dist=10.73,pitch=.0186,olho=new V(eixo,centro.y+dist*Math.sin(pitch),fundo+dist*Math.cos(pitch));
 const apoio=posto.clone().sub(olho).applyAxisAngle(new V(1,0,0),pitch);
 const qIncl=new T.Quaternion().setFromAxisAngle(z,.325);
 let ativo=false,fase='pronto',placar=[0,0],rodada=0,relogio=0,tempo=0,forca=0,segurando=false;
 let disparo=null,ultimo='',texto='',chaveCarga='',abaixar=0,soltura=2,puxada=0;
 const dizer=t=>{texto=t;ui.painel(placar[0],placar[1],t)};
 function carga(f,t){
  let key=Math.round(f*1000)+'|'+t;
  if(key!==chaveCarga){chaveCarga=key;ui.carga(f,t)}
 }
 function instrucao(){
  dizer((ultimo?ultimo+'  ·  ':'')+'Flecha '+(rodada+1)+'/3  ·  Segure, mire e solte.')
 }
 function apontar(e){
  if(!ativo||fase!=='pronto'||!e||!Number.isFinite(e.clientX)||!Number.isFinite(e.clientY))return;
  ndc.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight);
  ray.setFromCamera(ndc,cam);
  const {origin,direction}=ray.ray;
  if(direction.z>-.2)return;
  const t=(centro.z-origin.z)/direction.z;
  if(t<=0)return;
  alvo.x=centro.x+clamp(origin.x+t*direction.x-centro.x,-.862,.862);
  alvo.y=centro.y+clamp(origin.y+t*direction.y-centro.y,-1.12,1.12)
 }
 function pressionar(e){
  if(!ativo||fase!=='pronto'||segurando||e&&e.button>0)return;
  apontar(e);segurando=true;tempo=0;forca=0;
  dizer('Flecha '+(rodada+1)+'/3  ·  Quanto mais força, menor a queda.');
  tone(119,.24,.114,0,201,'triangle')
 }
 function cancelar(){
  if(!segurando)return;
  segurando=false;forca=0;tempo=0;
  if(ativo){instrucao();carga(0,'Força')}
 }
 function soltar(e){
  if(!ativo||!segurando||fase!=='pronto'||e&&e.button>0)return;
  apontar(e);segurando=false;puxada=forca;soltura=0;
  atirar(false,alvo,forca)
 }
 // Solução analítica da parábola. Procura a primeira superfície atingida
 // em ordem de profundidade, incluindo papel, madeira, chão e cerca.
 function balistica(inicio,destino,f){
  const dir=destino.clone().sub(inicio).normalize(),p=inicio.clone().addScaledVector(dir,comprimento);
  const v=dir.multiplyScalar(8+37*f);
  const chao=(v.y+Math.sqrt(v.y*v.y+2*G*(p.y+.005)))/G;
  const ponto=t=>new V(p.x+t*v.x,p.y+t*v.y-.5*G*t*t,p.z+t*v.z);
  for(let i=5;i>=-2;i--){
   const face=i===-2?cerca+.034:i===-1?fundo+.0475:fundo+.0665+.006*i;
   const t=(face-p.z)/v.z;
   if(chao<t)return {t:chao,v,ponto,pts:0,meio:'chão'};
   const raio=i===-2?Infinity:i===-1?.739:.673-.115*i;
   const h=ponto(t);
   if(Math.hypot(h.x-centro.x,h.y-centro.y)<=raio)
    return {t,v,ponto,pts:i<0?0:aros[i],meio:i<0?'madeira':'papel'}
  }
 }
 function pose(f,t){
  const v=f.v.clone();v.y-=G*t;
  f.obj.position.copy(f.ponto(t));f.obj.quaternion.setFromUnitVectors(frente,v.normalize())
 }
 function atirar(cpu,destino,f){
  const dados=balistica(cpu?postoAlda:posto,destino,f),obj=tiros[2*rodada+(cpu?1:0)];
  disparo={...dados,cpu,obj,decorrido:0};
  fase='voo';forca=0;tempo=0;reserva.visible=false;
  obj.visible=true;pose(disparo,0);
  dizer(cpu?'Alda disparou.':'Flecha em voo.');carga(0,cpu?'Alda':'Em voo');
  tone(248+192*f,.19,.31,0,69,'triangle');tone(1130,.09,.083,.013,279,'sawtooth');
  tone(699,.22,.085,.062,371,'sine')
 }
 function escolhaAlda(sorte=Math.random){
  // Alda estima a queda pela força escolhida e erra em ambos os eixos.
  // O impacto passa pela mesma simulação das flechas do jogador.
  const f=.72+sorte()*.28;
  const d=centro.clone();
  const t=(postoAlda.z-centro.z-comprimento)/(8+37*f);
  d.x+=(sorte()+sorte()-1)*.495;
  d.y+=.46*G*t*t+(sorte()+sorte()-1)*.515;
  return {d,f}
 }
 function resposta(){
  const {d,f}=escolhaAlda();atirar(true,d,f)
 }
 function impacto(){
  const f=disparo;
  f.obj.translateZ(f.meio==='chão'?-.008:-.039);
  const pts=f.pts;
  placar[+f.cpu]+=pts;disparo=null;tempo=0;
  tone(pts?182:116,.26,.43,0,48,'triangle');tone(663,.082,.16,0,126,'sawtooth');
  if(pts===10){tone(784,.32,.23,.057);tone(1174,.44,.17,.14)}
  if(!f.cpu){
   fase='espera';dizer((pts?'Você fez '+pts+(pts===1?' ponto.':' pontos.'):'Fora do alvo.')+'  ·  Vez de Alda.');carga(0,'Alda');
   return
  }
  rodada++;ultimo=pts?'Alda fez '+pts:'Alda errou';
  if(rodada===3){
   fase='fim';const vencedor=Math.sign(placar[0]-placar[1]);
   dizer(ultimo+'. '+(vencedor>0?'Você venceu!':vencedor<0?'Alda venceu.':'Empate!'));
   carga(0,'Fim');ui.fim(vencedor);return
  }
  fase='pronto';instrucao();carga(0,'Força')
 }
 function mostrar(dt){
  const pronto=fase==='pronto',a=clamp(soltura/.39,0,1);
  const baixar=pronto?0:1;
  abaixar+=(baixar-abaixar)*(1-Math.exp(-dt*(pronto?8:4)));
  if(pronto&&abaixar<.0001)abaixar=0;
  const tranco=soltura<.39?Math.sin(62*soltura)*Math.exp(-14*soltura)*puxada:0;
  const tensao=pronto?forca:Math.max(0,1-soltura/.057)*puxada;
  const d=brace+(.649-brace)*tensao+.023*tranco;
  dobrar(d);
  // A extensão da própria haste atravessa o ponto escolhido pelo mouse,
  // inclusive em vista oblíqua e durante a puxada. A gravidade age no voo.
  const ancoragem=apoio.clone();
  ancoragem.y-=.082*(1-tensao)*a+.64*abaixar+.0026*Math.sin(relogio*2.04)*(1-tensao);
  ancoragem.z+=.153*(1-tensao)*a+.023*tranco;
  const dir=alvo.clone().applyMatrix4(cam.matrixWorldInverse).sub(ancoragem).normalize();
  const q=new T.Quaternion().setFromUnitVectors(frente,dir).multiply(qIncl);
  ancoragem.addScaledVector(dir,.649);
  vista.position.copy(ancoragem).applyQuaternion(cam.quaternion).add(cam.position);
  vista.quaternion.copy(cam.quaternion).multiply(q);
  if(!pronto)vista.rotateX(.05*tranco-.52*abaixar);
  vista.rotateZ(.18*abaixar+.133*(1-tensao));
  vista.visible=abaixar<.987;
  reserva.visible=pronto;encaixe.position.z=d-comprimento;
 }
 function update(dt){
  if(!ativo)return;
  tempo+=dt;relogio+=dt;soltura+=dt;
  if(fase==='pronto'&&segurando){
   const anterior=forca;forca=Math.min(1,tempo/tempoPuxada);
   if(anterior<.54&&forca>=.54)tone(185,.29,.094,0,241,'triangle');
   if(anterior<1&&forca>=1)tone(523,.18,.139,0,659);
   carga(forca,forca===1?'Força máxima':'Força '+Math.floor(100*forca)+'%')
  }else if(fase==='voo'){
   const f=disparo;
   // Dilatação visual curta para tornar o percurso legível. A colisão
   // usa o instante exato, mesmo se um quadro atravessar o disco inteiro.
   f.decorrido=Math.min(f.t,f.decorrido+dt*Math.min(1,f.t/.4));
   pose(f,f.decorrido);
   if(f.decorrido>=f.t)impacto()
  }else if(fase==='espera'&&tempo>=1.07)resposta();
  mostrar(dt)
 }
 function entrar(){
  if(ativo)return;
  if(fase==='fim'){
   fase='pronto';placar=[0,0];rodada=0;ultimo=texto='';abaixar=0;tempo=0;soltura=2;
   tiros.forEach(f=>f.visible=false);alvo.copy(centro)
  }
  ativo=grupo.visible=true;chaveCarga='';
  if(texto)dizer(texto);else instrucao();
  carga(0,fase==='pronto'?'Força':fase==='voo'?'Em voo':'Alda');
  mostrar(0)
 }
 function sair(){
  if(!ativo)return;
  cancelar();ativo=grupo.visible=false
 }
 return {entrar,sair,update,apontar,pressionar,soltar,cancelar}
}
