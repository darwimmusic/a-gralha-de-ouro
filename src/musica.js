// O volume de saída é aplicado depois da panorâmica e da análise das batidas.
// O relógio do Web Audio mantém a rampa contínua mesmo com a GPU ocupada.
function musicaDaGralha(url){
 const player=new Audio(),Contexto=window.AudioContext||window.webkitAudioContext;
 const ctx=new Contexto(),src=ctx.createMediaElementSource(player);
 const master=ctx.createGain(),saida=ctx.createGain(),gain=ctx.createGain();
 const analyzer=ctx.createAnalyser(),pan=ctx.createStereoPanner(),cut=ctx.createBiquadFilter();
 master.gain.value=.24;gain.gain.value=.29;saida.gain.value=0;
 analyzer.fftSize=256;cut.type='lowpass';cut.frequency.value=16600;
 src.connect(analyzer).connect(cut).connect(pan).connect(gain).connect(saida);
 master.connect(saida);saida.connect(ctx.destination);
 let ligado=true,iniciou=false,tentativa=0,rampa=false,avisar=()=>{};
 const pronto=()=>ctx.state==='running'&&!player.paused&&player.readyState>=2;
 function mostrar(){
  const estado=ligado?(pronto()?'tocando':document.hidden?'pausa':'aguardando'):'mudo';
  document.body.dataset.audio=estado;avisar(estado)
 }
 function fade(){
  if(!ligado||!pronto()||document.hidden||rampa)return;
  const t=ctx.currentTime;
  saida.gain.cancelScheduledValues(t);
  saida.gain.setValueAtTime(0,t);
  saida.gain.linearRampToValueAtTime(.5,t+(iniciou?1.15:4));
  rampa=true;iniciou=true
 }
 function tentar(){
  if(!ligado||document.hidden)return;
  const atual=++tentativa;
  if(ctx.state!=='running')ctx.resume().catch(()=>mostrar());
  // Ambas as chamadas pertencem ao mesmo gesto. Não aguardar uma antes da outra.
  player.play().then(()=>{if(atual===tentativa){fade();mostrar()}})
   .catch(()=>{if(atual===tentativa)mostrar()});
  mostrar()
 }
 function pausar(){
  ++tentativa;player.pause();rampa=false;
  saida.gain.cancelScheduledValues(ctx.currentTime);saida.gain.setValueAtTime(0,ctx.currentTime);mostrar()
 }
 function destravar(e){
  if(!ligado||pronto()||e.target?.closest?.('#som,#faixa,#musPrev,#musNext')||e.code==='KeyM')return;
  if(player.paused||ctx.state!=='running')tentar()
 }
 for(const evento of ['pointerdown','touchend','keydown','click'])document.addEventListener(evento,destravar,{capture:true,passive:true});
 ctx.onstatechange=()=>{fade();mostrar()};
 player.onplaying=()=>{fade();mostrar()};
 player.onpause=mostrar;player.onwaiting=mostrar;
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pausar();else if(ligado)tentar()});
 player.preload='auto';player.playsInline=true;player.src=url;
 tentar();
 return {ctx,master,player,analyzer,pan,cut,gain,pronto,
  observar(fn){avisar=fn;mostrar()},
  ligar(v){ligado=v;if(v)tentar();else pausar()},
  faixa(url){pausar();player.src=url;ligado=true;tentar()}
 }
}
