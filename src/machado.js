// A Gralha • duelo de machados. Coordenadas em metros, tempos em segundos.
function criarMachado(T,scene,cam,tone,ui){
 const {PI,H,V,joint,loft,oval,cube,ring,stem,cord,put,finish}=oficina(T);
 const Q=T.Quaternion,clamp=T.MathUtils.clamp,tau=2*PI;
 const raiz=joint(scene),machado=joint(raiz),mao=joint(raiz),braco=joint(raiz);
 raiz.name='Duelo de Breno';raiz.visible=false;machado.name='Gralha • machado';mao.name='Luva';braco.name='Braçadeira';
 const ouro=0xeab567,bronze=0xb87937,aco=0x617484,fio=0xcfe7ed,couro=0x653623,pele=0xde965e;
 // Olhal, contrapeso, cunha de fixação e lâmina barbada com bisel nos dois lados.
 function perfil(c,xy,d,b){
  const s=new T.Shape();
  xy.forEach(([x,y],j)=>j?s.lineTo(x,y):s.moveTo(x,y));s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth:d*2,bevelSize:b,bevelThickness:b,bevelSegments:2});
  g.translate(0,0,-d);put(machado,g,c,null,true);
 }
 perfil(aco,[[.057,.13],[-.041,.131],[-.114,.155],[-.153,.177],[-.165,.135],[-.169,.089],[-.164,.038],[-.149,-.011],[-.101,.012],[-.111,.035],[-.103,.053],[-.083,.065],[-.047,.071],[.057,.068]],.012,.003);
 perfil(fio,[[-.153,.178],[-.165,.135],[-.169,.089],[-.164,.038],[-.149,-.011],[-.163,-.021],[-.179,.031],[-.185,.087],[-.181,.135],[-.166,.184]],.006,.0016);
 cube(machado,0x445160,.004,.1,0,.066,.078,.061,.01,0,0,0,true);
 cube(machado,aco,.058,.1,0,.025,.072,.053,.004,0,0,0,true);
 cube(machado,bronze,.044,.1,0,.006,.064,.047,.001,0,0,0,true);
 cube(machado,0xbd7944,.003,.143,0,.04,.014,.029,.003);
 cube(machado,0x140f0e,.003,.15,0,.032,.002,.004,.001);
 for(const k of [-1,1]){
  // Flor de quatro pontas e filete de latão embutidos no aço.
  let z=.0157*k;
  for(let j=0;j<4;j++){
   const a=j*H;
   cube(machado,ouro,-.102+.014*Math.sin(a),.106+.014*Math.cos(a),z,.005,.024,.002,.0006,-a,0,0,true);
   oval(machado,bronze,-.102+.015*Math.sin(a+.785),.106+.015*Math.cos(a+.785),z,.0027,.0027,.001,0,0,0,true)
  }
  cord(machado,bronze,[[-.141,.15,z],[-.152,.11,z],[-.153,.071,z],[-.143,.025,z]],.0016,true);
  ring(machado,bronze,.003,.10,.031*k,.016,.0025);
  oval(machado,ouro,.003,.10,.031*k,.009,.009,.004,0,0,0,true)
 }
 // Manche de freixo arqueado. O contorno acompanha o centro de cada seção.
 loft(machado,0xb9763d,[[-.359,.001,.001,0,.027],[-.356,.032,.02,0,.023],[-.315,.025,.017,0,.012],[-.27,.019,.016],[-.181,.02,.016],[-.126,.021,.017,0,.003],[-.072,.019,.015,0,.007],[-.027,.018,.014,0,.008],[.049,.023,.017],[.123,.025,.018]],18);
 for(const k of [-1,1])for(let i=-1;i<=1;i++){
  const x=.006*i;
  cord(machado,i?0xd99854:0x8d4c27,[[x+.001,-.144,.0158*k],[x+.006,-.079,.0147*k],[x+.008,-.026,.0135*k],[x+.003,.039,.016*k]],.001)
 }
 const cinta=(y,x,w,d,h,c,brilho=true)=>oval(machado,c,x,y,0,w,h,d,0,0,0,brilho);
 for(let y of [.055,.039,.024])cinta(y,.002,.027,.021,.01,y===.039?0x38414b:ouro);
 for(let i=0;i<12;i++) {
  const t=i/11;
  cinta(-.146-.168*t,.002+.009*t**5,.024+.005*t**5,.02,.014,(i%2)?0x6d3020:0x893f26,false)
 }
 for(let [x,y,w] of [[.002,-.134,.025],[.012,-.318,.029],[.021,-.348,.035]]){
  cinta(y,x,w,.022,.009,bronze);cinta(y+.003,x,w+.0007,.023,.0045,ouro)
 }
 for(const k of [-1,1])ring(machado,ouro,.022,-.334,.02*k,.007,.002);

 // Polegar cruzado e quatro dedos articulados. Ao soltar, abrem da palma para a frente.
 oval(mao,couro,.04,-.002,.002,.034,.056,.045,-.1);
 oval(mao,0x48271e,.037,-.013,.028,.035,.043,.033,.07);
 const dedos=[];
 for(let i=0;i<4;i++){
  const j=joint(mao,.038,.034-i*.022,-.022),l=1-.09*Math.max(0,i-1);
  dedos.push(j);
  oval(j,0x80442a,-.019,0,-.012,.032*l,.012,.016,.06,0,-.21);
  oval(j,pele,-.051*l,0,-.009,.018,.0112,.013,.07,0,.41);
  oval(j,pele,-.061*l,-.002,.009,.011,.0105,.019,.08,0,.1)
 }
 const polegar=joint(mao,.044,.007,.032);
 oval(polegar,0x96512e,-.018,.014,.002,.034,.021,.024,-.57);
 oval(polegar,pele,-.043,.027,0,.022,.014,.013,-.08);
 oval(polegar,pele,-.063,.023,-.008,.018,.014,.013,.24,0,-.7);
 oval(polegar,0xf3be8b,-.066,.026,.003,.009,.007,.002,.13,0,-.58);
 // O eixo Y do antebraço liga o punho ao cotovelo.
 loft(braco,0x354b43,[[0,.038],[.057,.044],[.109,.052],[.168,.055],[.178,.065],[.205,.069],[.241,.064],[.32,.08],[.388,.075]],20,9,.037);
 loft(braco,couro,[[.01,.046],[.016,.049],[.04,.047],[.114,.057],[.141,.06],[.149,.056]],20);
 for(let [y,r] of [[.023,.049],[.032,.048],[.127,.059],[.138,.059]])ring(braco,y<.03||y>.13?ouro:bronze,0,y,0,r,.003,H);
 for(let i=0;i<10;i++){
  const a=i*tau/10;
  stem(braco,0x925436,[.047*Math.sin(a),.039,.047*Math.cos(a)],[.057*Math.sin(a),.119,.057*Math.cos(a)],.0016);
  oval(braco,ouro,.052*Math.sin(a),.078,.052*Math.cos(a),.004,.004,.004,0,0,0,true)
 }
 finish();
 // Os dois materiais do lote recebem só uma pequena contribuição ambiente no pátio.
 machado.children.forEach(m=>{m.material.emissive.setHex(0x0b0604);if(m.material.metalness>.3)m.material.roughness=.32});
 const X=11.25,Y=1.407,Z=-6.03+.0965,ideal=.70,meiaFaixa=.09;
 const marca=joint(raiz);
 const lascas=Array.from({length:9},(_,i)=>{
  const p=new T.Mesh(new T.BoxGeometry(.012,.012,.045),new T.MeshBasicMaterial({color:i%2?0xd58a38:0xffcf78}));
  marca.add(p);return p
 });
 const ndc=new T.Vector2(),raio=new T.Raycaster(),alvo=new V(X,Y,Z),vooPos=new V();
 const cima=new V(0,1,0),pulso=new V(),direcao=new V(),giro=new Q(),local=new V();
 const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
 const pega=-.227,base=.26,grav=9.81,raios=[.098,.213,.328,.443,.558,.673];
 const postoZ=1.105,ombro=.24,fioX=.186,alcance=Math.hypot(postoZ-Z,ombro)-fioX;
 const voltas=2*tau,velIdeal=10.65;
 let ativo=false,fase='fim',rodada,tempo,rel,forca,pontos,lance,mensagem,pressionado;
 function painel(s){mensagem=s;ui.painel(...pontos,s)}
 function anuncio(s){painel((rodada+1)+'/5  ·  '+s)}
 function aviso(){anuncio('Mire com a ponta inferior da lâmina.')}
 function nivel(){
  const ok=Math.abs(forca-ideal)<=meiaFaixa;
  ui.carga(forca,fase==='carga'?(ok?'Solte!':forca<ideal?'Preparando…':'Passou da faixa'):'Balanço')
 }
 function pronto(){
  fase='pronto';tempo=forca=0;pressionado=null;aviso();nivel()
 }
 function entrar(){
  ativo=raiz.visible=true;
  if(fase==='fim'){
   rodada=rel=0;pontos=[0,0];lance=null;ndc.set(0,0);pronto()
  }else{
   painel(mensagem);
   if(fase==='pronto')nivel();else ui.carga(lance.cpu?0:forca,lance.cpu?'Breno':'Lançando')
  }
  desenhar()
 }
 function cancelar(){if(ativo&&fase==='carga')pronto()}
 function sair(){cancelar();ativo=raiz.visible=false}
 function apontar(ev){
  if(!ativo||!ev||!Number.isFinite(ev.clientX)||!Number.isFinite(ev.clientY))return;
  ndc.set(2*ev.clientX/innerWidth-1,1-2*ev.clientY/innerHeight)
 }
 function mirar(){
  raio.setFromCamera(ndc,cam);
  const {origin:o,direction:d}=raio.ray;
  if(d.z>-.1||o.z<Z)return alvo.set(X,Y,Z);
  alvo.copy(o).addScaledVector(d,(Z-o.z)/d.z);
  const r=Math.hypot(alvo.x-X,alvo.y-Y);
  if(r>1.12)alvo.set(X+(alvo.x-X)*1.12/r,Y+(alvo.y-Y)*1.12/r,Z);
  return alvo
 }
 function pressionar(ev){
  if(!ativo||fase!=='pronto'||(ev&&ev.button>0))return;
  apontar(ev);pressionado=ev?.pointerId??-1;
  tempo=0;fase='carga';anuncio('Solte no dourado para cravar.');tone(140,.14,.15,0,73,'triangle')
 }
 function soltar(ev){
  if(!ativo||fase!=='carga'||(ev?.pointerId??-1)!==pressionado)return;
  apontar(ev);mirar();preparar(false,alvo.x,alvo.y,forca);
  fase='golpe';tempo=0;ui.carga(forca,'Lançando')
 }
 // A rotação se integra até o primeiro toque, inclusive se o cabo chegar antes do fio.
 const contatos=[[-.186,.087,'fio'],[-.181,.135,'fio'],[-.166,.184,'fio'],[-.179,.031,'fio'],[-.163,-.021,'fio'],[-.009,-.355,'cabo'],[.055,-.355,'cabo'],[.071,.134,'cabeça'],[.071,.066,'cabeça']];
 function preparar(cpu,x,y,f){
  const inicio=new V(X+(cpu?-ombro:ombro),1.82,postoZ);
  const dx=x-inicio.x,dz=Z-inicio.z,d=Math.hypot(dx,dz),erro=f-ideal;
  // O ângulo de saída compensa a gravidade apenas com o impulso ideal.
  // Variar o impulso altera o tempo de voo, a queda e o giro até o contato.
  const rapidez=velIdeal*(1+.32*erro),t=(d-fioX)/rapidez,tIdeal=(d-fioX)/velIdeal;
  const vertical=(y-.087-inicio.y)/tIdeal+.5*grav*tIdeal;
  const v=new V(dx/d*rapidez,vertical*rapidez/velIdeal+.86*erro,dz/d*rapidez);
  const yaw=Math.atan2(-dx,-dz)-H,omega=(voltas-base+4.8*erro)*rapidez/alcance;
  const ponto=new V(),euler=new T.Euler(0,yaw,base,'YXZ'),extremo=new V();
  // Busca contínua independente da taxa de quadros, com refinamento da interseção.
  let alturaMinima;
  function frente(s){
   const a=base+omega*s,c=Math.cos(a),b=Math.sin(a);
   let min=Infinity,parte;
   alturaMinima=Infinity;
   for(const p of contatos){
    const z=p[0]*c-p[1]*b;
    alturaMinima=Math.min(alturaMinima,p[0]*b+p[1]*c);
    if(z<min){min=z;parte=p}
   }
   extremo.set(min,parte[0]*b+parte[1]*c,0).applyAxisAngle(cima,yaw);
   return parte[2]
  }
  function distancia(s){
   frente(s);
   return Math.min(inicio.z+v.z*s+extremo.z-Z,inicio.y+v.y*s-.5*grav*s*s+alturaMinima)
  }
  let hi=0;
  while(hi<t+.16&&distancia(hi)>0)hi+=.004;
  let lo=hi-.004;
  for(let i=0;i<12;i++){const m=(lo+hi)*.5;if(distancia(m)>0)lo=m;else hi=m}
  const parte=frente(hi),faseToque=base+omega*hi-voltas;
  ponto.copy(inicio).addScaledVector(v,hi);ponto.y-=grav*hi*hi*.5;
  const toque=ponto.clone().add(extremo),r=Math.hypot(toque.x-X,toque.y-Y),curto=toque.z>Z+.001;
  const anel=raios.findIndex(lim=>r<=lim),cravou=!curto&&parte==='fio'&&Math.abs(faseToque)<.48&&anel>=0;
  const pts=cravou&&anel>=0?[10,8,6,4,2,1][anel]:0;
  lance={cpu,inicio,v,yaw,omega,t:hi,toque,euler,parte,cravou,pts,r,faseToque,curto};
  if(cpu)disparar()
 }
 function disparar(){
  fase='voo';tempo=0;
  anuncio(lance.cpu?'Breno lançou…':'Em voo…');
  tone(254,.25,.21,0,51,'triangle');tone(548,.14,.092,.14,94,'triangle')
 }
 function impacto(){
  const {cpu,pts,r,parte,cravou,faseToque,toque}=lance;
  fase='impacto';tempo=0;pontos[+cpu]+=pts;
  marca.position.copy(toque);marca.position.z+=.044;
  const onde=lance.curto?'Caiu antes do alvo':r>.739?'Fora do alvo':parte==='cabo'?'Bateu o cabo':parte==='cabeça'?'Bateu o dorso':r>.673?'Na borda':'Ricochete';
  const dica=cpu||r>.673?'':faseToque<0?' · Faltou giro':' · Giro demais';
  anuncio((cpu?'Breno':'Você')+'  '+(pts?(pts===10?'· No centro!  ':'')+'+'+pts:'· '+onde+dica));
  tone(cravou?144:96,.31,.53,0,39,'triangle');tone(cravou?482:279,.12,.21,.012,81,'triangle');
  if(pts){tone(622,.32,.18,.09);if(pts===10){tone(932,.35,.18,.18);tone(1244,.52,.15,.26)}}
  else tone(146,.29,.18,.19,56,'triangle')
 }
 function update(dt){
  if(!ativo||fase==='fim')return;
  tempo+=dt;rel+=dt;
  if(fase==='carga'){
   const antes=forca;
   forca=1-Math.abs(1-(tempo/1.18)%2);nivel();
   if(Math.abs(antes-ideal)>meiaFaixa&&Math.abs(forca-ideal)<=meiaFaixa)tone(787,.078,.085)
  }else if(fase==='golpe'&&tempo>=.157)disparar();
  else if(fase==='voo'&&tempo>=lance.t)impacto();
  else if(fase==='impacto'&&tempo>=1.18){
   if(!lance.cpu){fase='breno';tempo=0;anuncio('Breno prepara o arremesso…');ui.carga(0,'Breno')}
   else if(++rodada<5)pronto();
   else{
    const vencedor=Math.sign(pontos[0]-pontos[1]);
    fase='fim';desenhar();ui.carga(0,'Fim');
    painel(vencedor===0?'Empate!':vencedor>0?'Você venceu!':'Breno venceu.');
    ui.fim(vencedor);return
   }
  }else if(fase==='breno'&&tempo>=.64){
   const erro=()=>Math.random()+Math.random()-1;
   preparar(true,X+.47*erro(),Y+.46*erro(),ideal+.156*erro())
  }
  desenhar()
 }
 // A mão acompanha o observador. O projétil sai sempre do mesmo posto.
 const corrigirPose=new Q().setFromAxisAngle(new V(1,0,0),.024);
 const olhoDeReferencia=new V(X,Y+7.85*Math.sin(.024),-6.03+7.85*Math.cos(.024));
 const postura=new Q(),ponta=new V(),frente=new V(0,0,-1);
 function pose(balanco,avanço){
  // O pulso gira com o raio do mouse. A barba da lâmina fica um pouco
  // acima do ponto visado para não tapar o miolo durante a preparação.
  local.copy(alvo).sub(cam.position).applyQuaternion(giro.copy(cam.quaternion).invert()).normalize();
  if(local.z>-.25)local.copy(frente);
  postura.setFromUnitVectors(frente,local);
  const w=Math.tan(cam.fov*PI/360)*cam.aspect,estreita=ease((.85-w)/.49);
  const distancia=.81+.165*estreita-.078*balanco;
  mao.rotation.set(-.10+.19*balanco,-.47-.21*balanco-.19*estreita,.15-.26*balanco,'YXZ');
  ponta.set(-.163,-.021-pega,0).applyQuaternion(mao.quaternion);
  local.set(.002*Math.sin(rel*1.5),.0066+.001*Math.cos(rel*2),-distancia).sub(ponta);
  mao.position.copy(local).applyQuaternion(postura).applyQuaternion(cam.quaternion).add(cam.position);
  mao.quaternion.premultiply(postura).premultiply(cam.quaternion);
  if(avanço>0){
   giro.setFromEuler(lance.euler);
   local.set(0,pega,0).applyQuaternion(giro).add(lance.inicio).sub(olhoDeReferencia);
   local.applyQuaternion(corrigirPose).applyQuaternion(cam.quaternion).add(cam.position);
   giro.premultiply(corrigirPose).premultiply(cam.quaternion);
   mao.quaternion.slerp(giro,avanço);mao.position.lerp(local,avanço)
  }
  machado.position.set(0,-pega,0).applyQuaternion(mao.quaternion).add(mao.position);
  machado.quaternion.copy(mao.quaternion)
 }
 function articular(abertura){
  for(let i=0;i<4;i++)dedos[i].rotation.y=-abertura*(1.31-.11*i);
  polegar.rotation.y=.88*abertura;
  pulso.set(.043,-.018,.033).applyQuaternion(mao.quaternion).add(mao.position);
  direcao.set(.38,-.34,-.174).applyQuaternion(cam.quaternion).add(cam.position).sub(pulso);
  braco.position.copy(pulso);braco.scale.y=Math.max(.64,direcao.length()/.32);
  braco.quaternion.setFromUnitVectors(cima,direcao.normalize())
 }
 function desenhar(){
  const pronto=fase==='pronto'||fase==='carga',golpe=fase==='golpe',voando=fase==='voo';
  const bateu=fase==='impacto'||fase==='fim';
  mao.visible=braco.visible=pronto||golpe||(voando&&!lance.cpu&&tempo<.29);
  marca.visible=bateu&&tempo<.44&&!lance.curto&&lance.r<.739;
  machado.visible=pronto||golpe||voando||(bateu&&(lance.cravou||tempo<.81));
  if(pronto)mirar();
  if(pronto||golpe){
   const av=golpe?ease(tempo/.157):0;
   pose(forca,av);articular(.23*av);return
  }
  if(!voando&&!bateu)return;
  const l=lance,s=voando?tempo:l.t;
  if(mao.visible){
   pose(0,1);
   local.set(.25,-.53,-.51).applyQuaternion(cam.quaternion).add(cam.position);
   mao.position.lerp(local,ease(tempo/.29));articular(.24+.76*ease(tempo/.086))
  }
  vooPos.copy(l.inicio).addScaledVector(l.v,s);vooPos.y-=grav*s*s*.5;
  let a=base+s*l.omega;
  if(bateu){
   const u=tempo;
   if(l.curto){
    vooPos.z-=Math.min(.35,u*1.6);
    vooPos.y+=Math.max(0,1.22*u-.5*grav*u*u);
   }else if(l.cravou){
    const vib=.062*Math.exp(-10*u)*Math.sin(40*u);
    a+=vib;vooPos.z-=.035*ease(u/.056)
   }else if(l.r<=.739){
    vooPos.z+=1.36*u;vooPos.y-=.62*u+.5*grav*u*u;
    a-=7.2*u;
    if(vooPos.y<.14)machado.visible=false
   }else{
    vooPos.addScaledVector(l.v,u);vooPos.y-=grav*(s*u+u*u*.5);a+=l.omega*u;
    if(vooPos.z< -9.64||vooPos.y<.14)machado.visible=false
   }
   if(marca.visible){
    const e=u/.44;
    for(let i=0;i<lascas.length;i++){
     const p=lascas[i],b=i*2.4;
     p.visible=l.r<.739;
     p.position.set(Math.sin(b)*u*.94,(Math.cos(b)+.55)*u-2.85*u*u,.87*u);
     p.rotation.set(b+u*17,b-u*12,0);p.scale.setScalar(1-e)
    }
   }
  }
  machado.position.copy(vooPos);machado.rotation.set(0,l.yaw,a,'YXZ')
 }
 return {entrar,sair,update,apontar,pressionar,soltar,cancelar}
}
