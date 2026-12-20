// Salão interativo. A câmera e os comandos continuam no ambiente durante as interações.
const $=id=>document.getElementById(id);
async function abrir(){
 const T=RoomEngine, V=T.Vector3,pi=Math.PI,clamp=T.MathUtils.clamp;
 const frozen=location.hash==='#quadro=1';
 let tempoFogo=0,parado=frozen;
 const canvas=$('palco'),eco=matchMedia('(pointer:coarse)').matches||(navigator.maxTouchPoints>0&&matchMedia('(hover:none)').matches),sem=matchMedia('(prefers-reduced-motion:reduce)').matches;
 document.body.classList.toggle('movel',eco);$('dedos').hidden=!eco;
 const songs=JSON.parse($('repertorio').textContent),som=musicaDaGralha(songs[0][1]);
 const {ctx,master,player,analyzer,gain,pan,cut}=som;
 const ren=new T.WebGLRenderer({canvas,alpha:false,powerPreference:'high-performance',antialias:false});
 const world=new T.Scene(),eye=new T.PerspectiveCamera(56,1,.043,32);
 world.background=new T.Color(0x182137);world.fog=new T.FogExp2(0x241a30,.035);
 const air=atelier(T,ren,world,eye,eco),lens=roomLens(T,ren,world,eye,eco,air);
 let mirror=true,orientar=()=>{},fatorTela=1,acumTempo=0,quadros=0;
 const modesto=eco&&((navigator.deviceMemory||8)<=4||(navigator.hardwareConcurrency||8)<=4);
 const alvoPixels=modesto?325000:540000;
 function resize(){
  let r=innerWidth/innerHeight,scale=fatorTela*Math.min(eco?1.32:1.12,Math.sqrt((eco?alvoPixels:1990000)/(innerWidth*innerHeight)));
  let w=Math.round(innerWidth*scale),h=Math.round(innerHeight*scale);
  eye.fov=r<1?78:clamp(2*Math.atan(1.17/r)*180/pi,60,76);if(frozen)eye.fov=2*Math.atan(18/19.88/r)*180/pi;
  eye.aspect=r;eye.updateProjectionMatrix();ren.setSize(w,h,false);lens.resize(w,h);mirror=true;
 }
 resize();window.addEventListener('resize',()=>{resize();orientar()});
 const maps={},files=JSON.parse($('stock').textContent),loader=new T.TextureLoader();
 let carregados=0;
 $('barra').max=Object.keys(files).length+1;
 if(eco)Object.assign(files,JSON.parse($('portateis').textContent));
 const loading=Object.entries(files).map(async ([id,url])=>{
  const m=await loader.loadAsync(url).catch(()=>{throw new Error('Não foi possível carregar o mapa '+id+'. Recarregue a página.')});
  maps[id]=m;$('barra').value=++carregados;
  $('progresso').textContent=carregados===$('barra').max-1?'Afinando os instrumentos…':'Acendendo as velas… '+carregados+' de '+($('barra').max-1);
  const baking=/^(luz|lar|lamparinas|velas|campo)$/.test(id);
  if(!baking&&!/N$|^(metal|wear|oil)$/.test(id))m.colorSpace=T.SRGBColorSpace;
  if(baking){m.generateMipmaps=false;m.minFilter=T.LinearFilter}
  else{m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=Math.min(eco?2:4,ren.capabilities.getMaxAnisotropy())}
 });
 const sala=taverna(T),art=gravuras(T);
 const pile=new Map(),moving={},objects=[],pickable=[],gather=new Map();
 for(let p of sala.parts){
  if(p.ocultar)continue;
  const name=p.move||p.section.substring(0,2);
  let id=name+'|'+p.k;
  if(!pile.has(id))pile.set(id,[]);
  pile.get(id).push(sala.expand(p))
 }
 await Promise.all(loading);
 const surface=acabamento(T,maps,lens,art,air);
 for(let [id,arr] of pile){
  const [name,k]=id.split('|');
  let m=new T.Mesh(arr.length===1?arr[0]:T.mergeGeometries(arr),surface(k));m.name=id;
  let code=({'09':4,'12':3,'08':1,'06':2,'07':2,'13':7,'14':0,'15':6,'16':10,'18':8,'19':9})[name];
  if(code!==undefined)m.userData.index=code;
  if(/[a-z]/.test(name)){
   if(!moving[name]){moving[name]=new T.Group();world.add(moving[name])}
   moving[name].add(m);if(name.startsWith('mug'))moving[name].visible=false;
  }else{world.add(m);objects.push(m)}
  if(k==='floor')lens.floors.push(m);
 }
 pile.clear();
 function lamp(x,y,z,c,p,r=5){let m=new T.PointLight(c,p,r,2);m.position.set(x,y,z);world.add(m);return m}
 world.add(new T.HemisphereLight(0xcddaff,0x967b96,.248));
 const fire=lamp(-4.83,.711,-.61,0xff711f,2.13,3.36);
 const cndl=lamp(0,3.04,-.47,0xffb056,4.89,7);
 const vidral=lamp(0,2.24,-3.97,0xffa24b,3.38,4.5);const contra=lamp(0,3.35,3.22,0xffc897,4.29,6);
 const esquerda=lamp(-2.34,2.57,-3.79,0x68a4ff,4.2);
 const direita=lamp(2.54,2.54,-3.83,0x68a4ff,4.2);
 const luzPalco=lamp(3.45,2.54,3.61,0xffbe7b,6,4.2);const ceiaLuz=lamp(3.47,1.91,-.56,0xffbd71,4.8,3.43);
 const sorte=lamp(-3.31,1.966,3.26,0xffbb71,3.3,3.5);const xeque=lamp(-2.64,2.03,-.16,0xffbf7a,3.6,3.12);
 const luarPatio=lamp(9.5,4.67,.22,0x8aafff,18.7,11.4);
 const exterior=noite(T,world,eye,air,lamp);
 const taverneiro=lamp(.12,2.19,-3.51,0xffcda1,1.77,2.5);
 const apoio=lamp(2.58,2.46,3.7,0xffdbb8,1.19,2.51);
 const objetos=objetosDaCasa(T,world,sala);
 const concerto=espetaculo(T,world,air,{grupos:[
   [luzPalco,'palco'],[apoio,'cordas'],[contra,'contra'],[vidral,'lampiao'],[taverneiro,'atendente'],
   [esquerda,'janelaE'],[direita,'janelaD'],[luarPatio,'pátio'],[fire,'lar'],[cndl,'velas'],
   [ceiaLuz,'mesaD'],[sorte,'mesaE'],[xeque,'mesaE']
 ]});
 let suave=false; // A opção L do visitante vale até o fim da visita.
 function intensidade(){
  document.body.dataset.suave=suave?'1':'0';
  $('suave').setAttribute('aria-pressed',String(suave));
  $('estadoLuz').textContent=suave?'Luz suave':'Luz de show'
 }
 function reduzir(){suave=!suave;intensidade();lastHud="";hud();note(suave?'Luz suave · Sem giros nem apagões':'Luz de show · Pulsos e giros ativos',1.7)}
 $('suave').onclick=reduzir;intensidade();
 document.body.dataset.canecas=sala.canecas.length+2;document.body.dataset.garrafas=sala.garrafas.length;
  air.occlude();
 const cube=new T.WebGLCubeRenderTarget(eco?128:256,{type:lens.type,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
 const probe=new T.CubeCamera(.056,24,cube);probe.position.set(0,1.56,.338);
 lens.floors.forEach(m=>m.visible=false);probe.update(ren,world);lens.floors.forEach(m=>m.visible=true);
 world.environment=cube.texture;world.environmentIntensity=.721;
 air.sprites(sala,maps);

 let muted=false,sndButton=$('som');
 const paisagem=paisagemSonora(ctx,master);
 {
   const b=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);let ch=b.getChannelData(0),v=0;
   for(let i=0;i<ch.length;i++){v=v*.965+(Math.random()-.5)*.062;ch[i]=v+(Math.random()>.9997?.2*Math.random():0)}
   const src=ctx.createBufferSource();src.buffer=b;src.loop=true;
   let f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=820;src.connect(f);f.connect(master);src.start()
  }

 function tone(hz,len,vol,at=0,to=hz,wave='sine'){
  if(!ctx||muted)return;
  let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+at;o.type=wave;
  o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(to,t+len);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.013);
  g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g);g.connect(master);o.start(t);o.stop(t+len+.02)
 }
 function sound(){
  // Quando o navegador está à espera de um gesto, este botão dá início à faixa.
  muted=!muted&&som.pronto();
  som.ligar(!muted)
 }
 function botaoDeSom(el){
  let ultimo=-1000;
  el.addEventListener('pointerup',e=>{
   if(e.pointerType!=='touch')return;
   const bounds=el.getBoundingClientRect();
   if(e.clientX<bounds.left||e.clientX>bounds.right||e.clientY<bounds.top||e.clientY>bounds.bottom)return;
   ultimo=performance.now();sound()
  });
  el.onclick=e=>{if(e.detail===0||performance.now()-ultimo>650)sound()}
 }
 botaoDeSom(sndButton);botaoDeSom($('faixa'));

 const home={x:0,y:1.61,z:5.16,a:0,b:.002,f:5.8};
 let state={...home},goal={...home},keys=new Set(),focus=-1,pedidos=0,gorjeta=0,dedicatoria=5,clock=performance.now()/1000,until=0;
 const caixa=caixaDaCasa(),pote=gorjetas(T,world,eye,tone,luzPalco);
 function resultado(id,d){
  if(caixa.premiar(id,d)){tone(762,.35,.36);tone(1143,.41,.28,.13)}
  hud()
 }
 const mesa={mao:new V(),duelo:false,dados:false,brinde:0,lance:0,susto:0};
 const band=elenco(T,world,mesa,eye),chess=criarXadrez(T,world,eye,canvas,tone,resultado);
 const drink=brinde(T,world,eye,lens,sem,tone);
 let dedicada=false,track=0,amp=0;
 const freq=new Uint8Array(analyzer.frequencyBinCount);
 const tempo=pulsoDaFaixa(player,()=>track,()=>!muted&&som.pronto());
 function efeito(nome,cpu){
  if(muted||!paisagem)return;
  paisagem[nome](cpu);document.body.dataset[nome]=String(+(document.body.dataset[nome]||0)+1)
 }
 const minis=jogosDaCasa(T,world,eye,tone,resultado,mesa,objetos,tempo,efeito);
 const gratuitas=5;
 player.onended=()=>playTrack(track>=gratuitas?0:(track+1)%gratuitas);
 function playTrack(n,paga=false){
  dedicada=paga;document.body.dataset.dedicada=paga?'1':'0';track=n;muted=false;
  som.faixa(songs[n][1]);labelSong()
 }
 function labelSong(){
  const ouvindo=!muted&&som.pronto();
  $('ondas').setAttribute('d',ouvindo?'M16 6q4 4 0 9M20 3q6 7 0 15':'M16 7l7 7m0-7-7 7');
  sndButton.setAttribute('aria-label',ouvindo?'Desativar som':'Ativar som');
  $('faixa').textContent=ouvindo?(dedicada?'✦  ':'')+songs[track][0]:muted?'Ouvir os músicos':eco?'Toque para ouvir':'Clique para ouvir';
  $('faixa').title=ouvindo?'Pausar música':'Iniciar música';
  document.body.dataset.faixa=String(track+1)
 }
 som.observar(labelSong);
 $('musNext').onclick=()=>playTrack((track>=gratuitas?0:(track+1)%gratuitas));
 $('musPrev').onclick=()=>playTrack((track>=gratuitas?gratuitas-1:(track+gratuitas-1)%gratuitas));
 function trilha(dt){
  let vol=0;
  if(!muted&&analyzer){
   const dx=3.47-state.x,dz=4.57-state.z,r=Math.max(1,Math.hypot(dx,dz)),patio=clamp((state.x-5.6)/1.44,0,1);
   gain.gain.setTargetAtTime((.19+.29/(1+.09*r*r))*(1-.38*patio)*(focus===7?1.13:chess.ativo()?.61:1),ctx.currentTime,.097);
   pan.pan.setTargetAtTime(.58*(dx*Math.cos(state.a)-dz*Math.sin(state.a))/r,ctx.currentTime,.093);
   cut.frequency.setTargetAtTime(16900-13700*patio,ctx.currentTime,.1);
   paisagem.atualizar(patio);
   analyzer.getByteFrequencyData(freq);for(let i=0;i<23;i++)vol+=freq[i]/3100;
   document.body.dataset.som=som.pronto()?'tocando':'pausa'
  }else document.body.dataset.som='pausa';
  amp+=(clamp(vol,0,1.3)-amp)*(1-Math.exp(-dt*16));
  band(clock,amp,track,drink.tempo(),playerPos,player.currentTime,!muted&&som.pronto());luzPalco.intensity=6;pote.atualizar(dt)
 }
 function note(t,span=2.9){$('nota').textContent=t;$('nota').style.display=t?'block':'none';until=clock+span}
 // O jogador mantém a posição física. A órbita é temporária e nunca altera o ponto de retorno.
 const playerPos={...home},mouse=new T.Vector2(),ray=new T.Raycaster();
 let orbit=null,drag=null,near=-1,scan=0,read=false,lastHud='',toque=null;
 // O aviso de procurado pode ser fechado também ao voltar a andar.
 function cartaz(abrir){
  read=abrir;toque?.cancelar();keys.clear();drag=null;drink.parar();note('');
  $('edital').hidden=!abrir;document.body.dataset.lendo=abrir?'1':'0';
  $('hud').inert=abrir;
  if(abrir)$('instagram').focus({preventScroll:true});
  else if(near===0)$('agir').focus({preventScroll:true});
  hud()
 }
 $('edital').onclick=e=>{if(e.target===$('edital'))cartaz(false)};
 $('fecharCartaz').onclick=()=>cartaz(false);
 function lerCartaz(e){
  const c=e.code;
  if(c==='Escape'||c==='KeyE'||['KeyW','KeyA','KeyS','KeyD'].includes(c)){
   e.preventDefault();cartaz(false);
   if(!e.repeat&&c!=='Escape'&&c!=='KeyE')keys.add(c)
  }else if(c==='Tab'){
   const op=[$('instagram'),$('github'),$('fecharCartaz')];
   const i=op.indexOf(document.activeElement);
   op[(i+(e.shiftKey?2:1))%3].focus();e.preventDefault()
  }
 }
 // Falas só no alcance da conversa, sem interromper a câmera.
 const vozes={
  2:['Bento',[
   'Tá ouvindo a banda? Põe uma moeda no pote do palco e pede “Ferro e Malte”. Até as velas dançam!',
   eco?'Chega perto do palco, toca em Trocar e escolhe teu show. Uma moedinha paga a festa!':'Quer escolher a música? Vai até o palco. Aperta Q pra escolher e E pra deixar a moeda.',
   'Se pedir “Orvalho de Prata”, fica de olho nos vitrais. Aquela árvore só cresce ao luar.',
   'Já viu o cartaz à esquerda da entrada? O procurado é o sujeito que inventou esta taverna.'
  ]],
  3:['Ivo',['Vamos até cinquenta? Se sair um no dado, lá se vão os pontos que você não guardou.','Eu guardaria os pontos agora. Mas a sorte é tua, viajante.']],
  7:['Bjorn',['Uma rodada? Segue a batida da banda. Se a nota esticar, não larga a caneca!','Eu nunca perdi pra ninguém. Pelo menos, que eu me lembre…']]
 };
 const indiceFala={2:0,3:0,7:0};
 let falando=-1;
 function conversar(id,mais=false){
  const par=vozes[id];
  if(mais&&par)indiceFala[id]=(indiceFala[id]+1)%par[1].length;
  if(id===falando&&!mais)return;
  falando=id;
  $('fala').hidden=$('outraFala').hidden=!par;
  if(!par)return;
  $('falante').textContent=par[0];
  $('dialogo').textContent='“'+par[1][indiceFala[id]]+'”'
 }
 $('outraFala').onclick=()=>{if(falando>=0)conversar(falando,true)};

 const actions={
  0:['Procura-se Victor','Ler o cartaz'],
  1:['Xadrez à lareira','Sentar para jogar'],
  2:['Bento, o taverneiro','Pedir uma cerveja  ·  1 moeda'],
  3:['Dados do viajante','Desafiar Ivo'],
  4:['Lareira','Observar as brasas'],
  6:['Os três da Gralha','Pedir uma canção'],
  7:['Mesa da ceia   ·   Duelo de canecas','Desafiar Bjorn'],
  8:['Arco e flecha   ·   10,5 m','Desafiar Alda'],
  9:['Arremesso de machado   ·   7,6 m','Desafiar Breno']
 };
 const spots=[
  [0,-2.07,5.24,1.88],[1,-2.9,-.61,2.24],[2,0,-3.47,2.48],[3,-3.65,3.13,2.18],[4,-5.11,-.61,2.15],[6,3.47,4.32,2.59],[7,3.47,-.54,2.83],[8,7.75,2.11,1.75],[9,11.25,1.66,1.78]
 ];
 function candidato(prefer=-1){
  let choice=-1,best=4;
  for(const [id,sx,sz,r] of spots){
   if((id>=8)!==(playerPos.x>=6.16))continue;
   let dx=sx-playerPos.x,dz=sz-playerPos.z;
   if(id===7)dx=clamp(playerPos.x,2.15,4.79)-playerPos.x;
   if(id===2)dx=clamp(playerPos.x,-1.91,1.91)-playerPos.x;
   if(id===6)dx=clamp(playerPos.x,2.52,4.42)-playerPos.x;
   const dist=Math.hypot(dx,dz),face=(-dx*Math.sin(playerPos.a)-dz*Math.cos(playerPos.a))/Math.max(.01,dist);
   if(dist>r||id===4&&playerPos.x> -3.19||id===2&&playerPos.z> -1.15)continue;
   if(prefer===id)return id;
   if(face<.14&&id<8)continue;
   const score=dist/r-.66*(id>=8?1:face);
   if(score<best){choice=id;best=score}
  }return choice
 }
 const centers={
  1:[-2.9,1.053,-.61,.99,.997,.81,1.56,.465,1.51],
  3:[-3.65,1.019,3.13,1.402,.443,.85,1.85,.27,1.49],
  7:[3.5,1.066,-.55,1.165,.382,.81,2.21,.196,1.36],
  8:[7.75,1.407,-8.50,10.73,.0186,5.4,11.85,-.044,.196],
  9:[11.25,1.407,-6.03,7.85,.024,4.0,9.1,-.06,.242]
 };
 function orbitGoal(){
  const o=orbit,p=centers[focus],h=o.d*Math.cos(o.b);
  goal.x=p[0]+Math.sin(o.a)*h;goal.z=p[2]+Math.cos(o.a)*h;goal.y=p[1]+Math.sin(o.b)*o.d;
  goal.a=o.a;goal.b=-o.b;goal.f=o.d;
 }
 function ajustar(){
  const p=centers[focus],o=orbit,range=focus>=8;
  o.d=clamp(o.d,p[5],p[6]);o.b=clamp(o.b,p[7],p[8]);
  if(range){const k=Math.min(.39,Math.asin(1.34/o.d));o.a=clamp(o.a,-k,k)}
  orbitGoal()
 }
 function distanciaInicial(){
  const p=centers[focus];
  if(eco&&focus===1)return clamp(.20+.42/(Math.tan(eye.fov*pi/360)*Math.min(1,eye.aspect)),.90,1.51);
  if(eco&&focus>=8)return p[3];
  return p[3]*Math.max(1,Math.min(1.5,.89/eye.aspect))
 }
 function resetCam(){
  if(!orbit)return;
  const p=centers[focus];orbit.a=0;orbit.b=eco&&focus===1?1.22:p[4];orbit.d=distanciaInicial();
  ajustar();state.a-=Math.round(state.a/(pi*2))*pi*2
 }
 function hud(){
  const jogo=!!orbit,holding=drink.ocupado(),serving=drink.servindo(),money=caixa.moedas();
  const disponivel=!jogo&&!holding&&money>0&&[1,2,3,7].includes(near)&&!!objetos.perto(playerPos,null,eye);
  const key=[disponivel,jogo,focus,holding,serving,near,money,caixa.quantidade(),muted,read,drink.pronto(),dedicatoria,track,dedicada].join('|');
  if(lastHud===key)return;
  lastHud=key;
  const id=jogo?focus:near,data=actions[id],ficha=caixa.tem(id);
  const barHand=id===2&&holding;
  conversar(!jogo&&!holding&&!read&&vozes[id]&&(money||id!==2)?id:-1);
  $('saldo').textContent=money;
  $('fichas').textContent=caixa.quantidade()+' / 5';
  $('lugar').textContent=jogo||!data||barHand?'':data[0];
  $('linha').hidden=!jogo&&(!data||barHand||!money&&(id===2||id===6));
  $('suave').hidden=jogo||id!==6&&!dedicada;
  $('pedido').hidden=jogo||id!==6||!money;
  $('pegar').hidden=!disponivel;
  $('atalho').textContent=jogo?'Esc':'E';
  $('acao').textContent=jogo?'Levantar':data?.[1]||'';
  if(centers[id]&&!jogo)$('acao').textContent=data[1]+(ficha?'   ·   Usar ficha':money?'   ·   Ficha por 1 moeda':'   ·   Ficha da casa');
  if(id===6&&!jogo){
   $('lugar').textContent=money?'✦   Show da Gralha    ·    '+songs[dedicatoria][0]:'Os três da Gralha    ·    Ouça a banda com M';
   $('acao').textContent='Pedir o show'+'   ·   1 moeda'
  }
  if(id===2&&!jogo&&!holding)$('lugar').textContent=money?'':'Bento   ·   “Vença uma partida e volte para uma rodada!”';
  const mov=focus>=8?'Botão direito para girar':'Arraste para girar';
  $('dica').textContent=jogo?(focus===1?'Clique para mover':focus>=8?'Segure o botão esquerdo, mire e solte':focus===3?'E   Lançar    G   Guardar':'1  2  3  4   ·   Segure as barras longas'+(muted?'    ·    M   Ligar som':''))+'   ·   '+mov+'   ·   Roda para zoom   ·   R   Recentrar':
  holding?(serving?'Bento está servindo…':'Segure Espaço ou o mouse para beber   ·   Solte para baixar   ·   Roda para dosar'):
  id===0?'E   Ler o cartaz e conhecer o criador':
  id===2?'No palco, use Q para escolher a música e E para deixar uma moeda':
  id===6?'O show tem luzes pulsantes   ·   L   Alternar intensidade   ·   M   Som':
  centers[id]?(id===7?'1 2 3 4 no ritmo da banda':id===3?'Guarde os pontos antes de tirar 1':id===8?'Puxe a corda e compense a queda da flecha':id===9?'Solte o machado na faixa dourada':'Você joga com as brancas')+'   ·   Ficha reutilizável   ·   Vitória vale 1 moeda':
  'WASD   Andar   ·   Arraste para olhar   ·   Aproxime-se para interagir';
  if(eco){
   const titulo=$('lugar'),acao=$('acao'),dica=$('dica');
   document.body.dataset.copo=holding&&!jogo?'1':'0';
   $('beber').disabled=!drink.pronto();
   $('beber').textContent=serving?'Servindo…':'Segure para beber';
   $('outraFala').lastChild.textContent='Conversar';
   $('pegar').lastChild.textContent='Caneca · 1';
   $('pedido').lastChild.textContent='Trocar';
   if(jogo){
    acao.textContent='Sair';
    $('disparo').textContent=id===8?'Puxar':'Balançar';
    dica.textContent=id===1?'Toque na peça e na casa. Arraste para girar ou faça pinça para ampliar.':
      id>=8?'Arraste para mirar. Segure o botão e solte para lançar.':''
   }else if(holding){
    $('linha').hidden=true;titulo.textContent='';
    dica.textContent=serving?'':'Deslize no botão para inclinar a caneca.'
   }else{
    if(centers[id]){
     const mesa={1:'Xadrez',3:'Dados',7:'Canecas',8:'Arco',9:'Machado'}[id];
     titulo.textContent=mesa+(ficha?' · Com ficha':money?' · 1 moeda':' · Grátis');
     acao.textContent={1:'Jogar',3:'Desafiar Ivo',7:'Desafiar Bjorn',8:'Desafiar Alda',9:'Desafiar Breno'}[id]
    }
    if(id===0)acao.textContent='Ler cartaz';
    if(id===2)acao.textContent='Cerveja · 1';
    if(id===6){
     titulo.textContent=money?'✦ '+songs[dedicatoria][0]:'Os três da Gralha';
     acao.textContent='Show · 1'
    }
    dica.textContent=id===6&&money?'Luzes pulsantes. Toque em “Luz de show” para suavizar.':
     id===6?'Ganhe uma moeda nos jogos para pedir uma canção.':
     id===2&&money?'Uma cerveja custa 1 moeda.':
     id<0?'Use o controle para andar e arraste a cena para olhar.':''
    if(id===6&&money&&suave)dica.textContent='Luz suave ativada. Cada pedido custa 1 moeda.'
   }
  }

  $('cervejaHUD').hidden=jogo||!holding;
  document.body.dataset.jogo=jogo?'1':'0';document.body.dataset.lugar=String(id);
  document.body.dataset.fichas=caixa.quantidade();document.body.dataset.moedas=money
 }
 function escolher(){
  if(!orbit&&near===6){dedicatoria=(dedicatoria+1)%songs.length;hud()}
 }
 $('pedido').onclick=escolher;

 function sair(){
  toque?.trocar();keys.clear();drag=null;drink.parar();read=false;
  if(!orbit){note('');hud();return}
  $('recibo').hidden=true;chess.sair();minis.sair();orbit=null;focus=-1;
  Object.assign(goal,playerPos);goal.a+=Math.round((state.a-goal.a)/(2*pi))*2*pi;
  playerPos.a=goal.a;drink.guardar(false);
  note('');near=candidato();mirror=true;hud();
 }
 function sentar(id){
  toque?.trocar();
  const compra=caixa.trocar(id);
  focus=id;keys.clear();drag=null;drink.guardar(true);drink.parar();orbit={};
  resetCam();if(id===1)chess.entrar();else minis.entrar(id);
  note('');
  if(compra){
   $('recibo').textContent=compra;$('recibo').hidden=false;
   clearTimeout(hud.timer);hud.timer=setTimeout(()=>$('recibo').hidden=true,2240);
   tone(903,.17,.2);tone(1468,.24,.19,.065)
  }
  hud()
 }
 function pegarCaneca(ev=null){
  if(orbit||drink.ocupado()||!caixa.moedas())return false;
  const lugar=objetos.perto(playerPos,ev,eye);
  if(!lugar||!drink.pedir(lugar.p))return false;
  lugar.tempo=14;lugar.m.group.visible=false;
  caixa.pagar();document.body.dataset.copos=String(++pedidos);
  document.body.dataset.origem=String(lugar.id);hud();return true
 }
 $('pegar').onclick=()=>pegarCaneca();
 function interagir(id=near){
  if(orbit){if(minis.ativo())minis.agir();return}
  if(drink.servindo()||id<0)return;
  if(id===2){
   if(!caixa.moedas()||drink.ocupado())return;
   if(drink.pedir()){caixa.pagar();document.body.dataset.copos=String(++pedidos);note('');hud()}return
  }
  if(id===0){cartaz(true);return}
  if(id===4){playerPos.a=Math.atan2(playerPos.x+4.92,playerPos.z+.61);playerPos.b=-.438;playerPos.f=1.53;return}
  if(id===6){
   if(!caixa.moedas()||!pote.dar())return;
   caixa.pagar();document.body.dataset.gorjetas=++gorjeta;
   playTrack(dedicatoria,true);dedicatoria=(track+1)%songs.length;
   note('“Para o nosso visitante!”   ♫   '+songs[track][0],2.6);hud();return
  }
  if(centers[id])sentar(id)
 }
 $('agir').onclick=()=>orbit?sair():interagir();
 $('beber').onpointerdown=e=>{e.preventDefault();$('beber').setPointerCapture(e.pointerId);drink.segurar(true)};
 $('beber').onpointerup=$('beber').onpointercancel=()=>drink.parar();
 function pause(){parado=!parado;mirror=true;note(parado?'Fogo pausado':'Fogo em movimento',1.4)}

 function keyDown(e){
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  const c=e.code;
  if(read){lerCartaz(e);return}
  if(c==='Enter'&&e.target.closest('button'))return;
  if(['Space','KeyW','KeyS','KeyD','KeyA','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(c))e.preventDefault();
  if(e.repeat)return;
  if(c==='Escape'){sair();return}
  if(c==='KeyM'){sound();return}
  if(c==='KeyL'){reduzir();return}
  if(c==='KeyP'){pause();return}
  if(c==='KeyR'&&orbit){resetCam();return}
  if(!orbit&&c==='KeyB'){pegarCaneca();return}
  if(c==='KeyQ'){if(falando>=0)conversar(falando,true);else escolher();return}
  if(focus===7&&/^(Digit|Numpad)[1-4]$/.test(c)){e.preventDefault();minis.agir(c);return}
  if(c==='KeyG'){minis.guardar();return}
  if(['KeyW','KeyA','KeyS','KeyD'].includes(c)){
   if(orbit)sair();keys.add(c);return
  }
  if(c.startsWith('Arrow')||c==='ShiftLeft'){keys.add(c);return}
  if(!orbit&&drink.pronto()&&(c==='Space'||c==='KeyE'&&(near===2||near<0))){drink.segurar(true);return}
  if(c==='KeyE'||c==='Enter'||c==='Space'&&orbit)interagir()
 }
 window.addEventListener('keydown',keyDown);
 window.addEventListener('keyup',e=>{keys.delete(e.code);if(focus===7)minis.soltarTecla(e.code);if(['KeyE','Enter','Space'].includes(e.code)){drink.parar();minis.soltar(null)}});
 window.addEventListener('blur',()=>{keys.clear();drag=null;drink.parar();minis.cancelar()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){keys.clear();drag=null;drink.parar();minis.cancelar()}});
 canvas.oncontextmenu=e=>e.preventDefault();
 function pick(e){
  mouse.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(mouse,eye);
  let obj=ray.intersectObjects(objects,false)[0]?.object,hit=obj?.userData.index??-1;
  if(hit>=0&&candidato(hit)===hit)return hit;
  if(near===2&&obj?.name.startsWith('07|'))return 2;
  if(near>=8)return near;
  return -1
 }
 function rot(dx,dy){
  if(orbit){orbit.a-=dx*.0068;orbit.b+=dy*.0056;ajustar()}
  else{playerPos.a-=dx*.0042;playerPos.b=clamp(playerPos.b-dy*.0039,-1.42,1.35)}
 }
 function tocar(e){
  if(chess.ativo()){chess.clique(e);return}
  if(minis.ativo()){if(focus===3)minis.agir();return}
  if(pegarCaneca(e))return;
  const hit=pick(e);if(hit>=0)interagir(hit)
 }
 if(eco){
  toque=controlesDaGralha({canvas,olhar:rot,mesa:()=>focus,tocar,
    zoom:f=>{if(orbit){orbit.d*=f;ajustar()}},recentrar:resetCam,minis,brinde:drink,
    interromper:()=>{keys.clear();drag=null;drink.parar();minis.cancelar()}
  });
  let retrato=eye.aspect<1;
  orientar=()=>{
   const mudou=retrato!==(eye.aspect<1);retrato=eye.aspect<1;
   if(mudou){toque.cancelar();if(orbit){orbit.d=distanciaInicial();ajustar()}}
  }
 }
 canvas.onpointerdown=e=>{
  if(toque&&e.pointerType!=='mouse'){toque.inicio(e);return}
  if(drag)return;
  const sip=!orbit&&e.button===0&&drink.pronto();
  drag={x:e.clientX,y:e.clientY,prevX:e.clientX,prevY:e.clientY,active:false,id:e.pointerId,sip,btn:e.button};
  canvas.setPointerCapture(e.pointerId);if(sip)drink.segurar(true);
  if(focus>=8&&e.button===0){drag.arma=true;minis.pressionar(e)}
 };
 canvas.onpointermove=e=>{
   if(toque&&e.pointerType!=='mouse'){toque.mover(e);return}
   if(!drag){
    if(orbit&&focus>=8)minis.apontar(e);
    if(performance.now()-scan>129){scan=performance.now();canvas.style.cursor=orbit?(focus>=8?'none':'grab'):near>=0?'pointer':'grab'}
    return
   }
   if(e.pointerId!==drag.id)return;
   if(drag.arma){minis.apontar(e);return}
   let dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(drag.active||dx*dx+dy*dy>25){
    drag.active=true;
    if(drag.sip){drink.ajustar(.45-dy/236)}
    else rot(e.clientX-drag.prevX,e.clientY-drag.prevY);
    drag.prevX=e.clientX;drag.prevY=e.clientY
   }
 };
 canvas.onpointercancel=e=>{if(toque&&e.pointerType!=='mouse'){toque.fim(e,true);return}drag=null;drink.parar();minis.cancelar()};
 canvas.onpointerup=e=>{
   if(toque&&e.pointerType!=='mouse'){toque.fim(e,false);return}
   const d=drag;if(!d||e.pointerId!==d.id)return;
   drag=null;
   if(d.arma){minis.soltar(e);return}
   if(d.sip){drink.parar();return}
   if(d.active||d.btn!==0||Math.hypot(e.clientX-d.x,e.clientY-d.y)>5)return;
   tocar(e)
 };
 canvas.addEventListener('wheel',e=>{
   if(orbit){orbit.d*=Math.exp(clamp(e.deltaY,-160,160)*.00127);ajustar()}
   else if(drink.pronto())drink.ajustar(drink.fator()-e.deltaY*.0016);
   e.preventDefault()
 },{passive:false});
 function locomocao(dt){
  let x=+keys.has('KeyD')-keys.has('KeyA'),z=+keys.has('KeyS')-keys.has('KeyW');
  if(toque&&!orbit&&!read){x+=toque.passo.x;z+=toque.passo.z}
  const ax=+keys.has('ArrowRight')-keys.has('ArrowLeft'),ay=+keys.has('ArrowDown')-keys.has('ArrowUp');
  if(ax||ay)rot(ax*dt*356,ay*dt*274);
  if(!orbit){
   let u=playerPos;
   if((x||z)&&!drink.servindo()){
    u.f=4.34;
    const drift=drink.desvio(clock),tx=x;
    x+=z*drift;z-=tx*drift;
    const k=dt*(keys.has('ShiftLeft')?3.52:2.41)/Math.max(1,Math.hypot(x,z)),dx=(x*Math.cos(u.a)+z*Math.sin(u.a))*k,dz=(-x*Math.sin(u.a)+z*Math.cos(u.a))*k;
    if(valid(u.x+dx,u.z))u.x+=dx;
    if(valid(u.x,u.z+dz))u.z+=dz
   }
   Object.assign(goal,u);
   near=candidato();
   if(drink.ocupado())goal.f=drink.servindo()?1.29:.561;
   else if(near>=0&&near!==4)goal.f=near>=8?6.1:2.3;
   hud()
  }
  for(let i of ['x','y','z','a','b','f']){
   let d=goal[i]-state[i];if(Math.abs(d)>.00035)mirror=true;
   state[i]+=d*(sem?1:1-Math.exp(-dt*(drag?24:orbit?10.4:16)))
  }
  if(orbit){
   const p=centers[focus];
   let v=new V(state.x-p[0],state.y-p[1],state.z-p[2]);
   if(Math.hypot(goal.x-state.x,goal.y-state.y,goal.z-state.z)<.52){
    state.a=Math.atan2(v.x,v.z)+Math.round((goal.a-Math.atan2(v.x,v.z))/(pi*2))*pi*2;
    state.b=-Math.atan2(v.y,Math.hypot(v.x,v.z));state.f=v.length()
   }
  }
  eye.position.set(state.x,state.y,state.z);eye.rotation.set(state.b,state.a,0,'YXZ');drink.camera(dt,!!(x||z),!!orbit,minis.torpor(),clock);eye.updateMatrixWorld(true);
  document.body.dataset.pos=[state.x,state.y,state.z,state.a,state.b,state.f].map(n=>n.toFixed(3)).join(',');
 }

 function valid(x,z){
  if(x< -5.35||z>5.44||z< -5.38||x>12.61)return false;
  if(x>5.46&&x<6.37)return z>2.36&&z<3.59;
  if(x>6.25){
   if(z>4.63||z<1.54||Math.hypot(x-12.59,z-2.3)<.32)return false;
   if(z<2.32&&Math.abs(x-9.50)<.39)return false;
   return true
  }
  if(z< -2.68)return false;
  if(z< -1.78){
   for(const k of [-2.16,-1.11,1.11,2.16])if(Math.hypot(x-k,z+2.31)<.476)return false;
   if(Math.abs(x)>3.05&&z< -2.63||Math.abs(x)>4.02&&z< -2.03)return false
  }
  if(x< -4.031&&Math.abs(z+.61)<1.398)return false;
  if(Math.abs(x+2.9)<1.04&&Math.abs(z+.61)<.857||Math.abs(x+2.9)<.487&&Math.abs(z+.61)<1.412)return false;
  if(Math.abs(x-3.47)<2.018&&Math.abs(z+.54)<1.466)return false;
  if(Math.abs(x-3.47)<2.008&&z>3.064||Math.abs(x-3.47)<1.06&&z>2.87)return false;
  if(Math.abs(x+2.07)<.96&&z>4.73||x< -3.78&&z>4.52)return false;
  if(Math.hypot(x+3.65,z-3.13)<1.145)return false;
  for(let k of [-1,1]){
   if(Math.hypot(x-1.44*k,z-1.36)<.454)return false;
   if(Math.hypot(x+3.65+k*1.14,z-3.13)<.484||Math.hypot(x+3.65,z-3.13+k*1.14)<.484)return false
  }
  return true
 }


 function tick(now){
  let delta=clamp(now*.001-clock,0,.15),dt=Math.min(delta,.062);clock=now*.001;
  if(document.hidden){requestAnimationFrame(tick);return}
  if(eco&&document.body.dataset.pronto&&delta>0&&delta<.15){
   acumTempo+=delta;quadros++;
   if(acumTempo>=3){
    const fps=quadros/acumTempo;
    const proximo=fps<24&&fatorTela>.68?Math.max(.68,fatorTela-.16):fatorTela;
    if(proximo!==fatorTela){fatorTela=proximo;resize()}
    quadros=0;acumTempo=0
   }
  }
  if(clock>until)$('nota').style.display='none';
  locomocao(dt);drink.update(delta,clock);
  if(drink.ocupado()||drink.pausa())mirror=true;

  tempo.atualizar(delta);
  if(focus===7){document.body.dataset.pulso=tempo.batida().toFixed(3);document.body.dataset.bpm=tempo.bpm()}
  chess.update(delta);minis.update(delta);trilha(delta);
    if(!parado)tempoFogo+=delta;
  const t=tempoFogo,firewave=air.update(t);
  fire.intensity=1.86*firewave;
  fire.position.y=.68+(firewave-1)*.22;
  fire.position.z=-.61+.092*Math.sin(t*4.32);
  cndl.intensity=4.18*air.shared.uWicks.value.x;
  const cue=concerto(delta,track,player,suave,dedicada);
  band.figurino(cue);exterior(t);
  surface('shine').emissiveIntensity=.62*air.shared.uWicks.value.y;
  if(eco){
   const intervalo=modesto||fatorTela<.9?.16:.10;
   mirror=lastReflection<0||clock-lastReflection>=intervalo&&(mirror||!parado)
  }else if(!parado&&clock-lastReflection>.05)mirror=true;
  if(mirror)lastReflection=clock;
  lens.draw(mirror,state.f,focus>=8||drink.ocupado()&&!orbit);mirror=false;
  if(!$('carga').hidden){$('barra').value=$('barra').max;$('carga').hidden=true;document.body.dataset.pronto='1'}
  requestAnimationFrame(tick)
 }
 let lastReflection=-1;hud();labelSong();
 if(frozen)$('hud').hidden=true;
  requestAnimationFrame(tick)
}
window.addEventListener('error',e=>{$('progresso').textContent=e.message});
abrir().catch(e=>{console.error(e);$('progresso').textContent='Não foi possível abrir a taverna. Use um navegador com WebGL 2 e aceleração gráfica. '+e.message});
