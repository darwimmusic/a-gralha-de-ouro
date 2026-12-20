// A Gralha de Ouro · Duelo de canecas. O salão controla a banda, a lente e os modelos.
function criarRitmo(T,scene,cam,tone,ui){
 // Um caractere por colcheia. O hífen prolonga o gole e o ponto indica pausa.
 const partitura=[
  '1.2.3--- -.4.3.2. 1---4.2. 3.1----.',
  '2.13..4- --.1.32. 4--.2.13 4.2----.',
  '1.234--. 32.41.2. 43.1--.2 34.1---.'
 ];
 const numeros='1234',antecedencia=2.65;
 const limitar=x=>Math.max(0,Math.min(1,x)),curva=x=>(x=limitar(x),x*x*(3-2*x));
 const criar=(tipo,pai,classe,txt='')=>{
  const el=document.createElement(tipo);el.className=classe;el.textContent=txt;
  if(pai)pai.appendChild(el);return el
 };
 const hud=criar('section',null,'');hud.id='ritmo';hud.setAttribute('aria-label','Duelo de canecas');
 criar('style',hud,'',`
 #ritmo{position:fixed;z-index:2;left:50%;bottom:max(91px,9.2dvh);transform:translateX(-50%);width:min(358px,92vw);pointer-events:none;user-select:none;
  color:#ffe9b7;font-family:Georgia,serif;text-shadow:0 1px 3px #100800;--via:clamp(75px,15dvh,152px);--base:46px}
 #ritmo .compasso{height:27px;display:flex;align-items:center;justify-content:space-between;padding:0 10px;gap:5px;
  background:linear-gradient(90deg,#231109ed,#1a0e0bdd,#231109ed);border-block:1px solid #cf9d58b8;font-size:14px}
 #ritmo .num{white-space:nowrap;letter-spacing:.5px;font-variant:small-caps;color:#ffdaa0}
 #ritmo .aviso{font:600 13px system-ui,sans-serif;white-space:nowrap;color:#fff6d0}
 #ritmo .aviso[data-cor="erro"]{color:#ffb199}
 #ritmo .aviso[data-cor="bom"]{color:#ffe578}
 #ritmo .pauta{display:flex;background:linear-gradient(#120a0699,#190e0ad9);border-inline:1px solid #d09c575e;
  padding:0 4px;box-shadow:0 6px 12px #12070055}
 #ritmo .via{position:relative;flex:1;min-width:0;text-align:center}
 #ritmo .trilho{position:relative;height:var(--via);margin:0 3px;
  background:linear-gradient(90deg,transparent 48%,#e7b56a3b 50%,transparent 52%),linear-gradient(#ffcc7600,#ffcc7612);
  border-inline:1px solid #e0bf8b21}
 #ritmo .alvo{position:absolute;left:-3px;right:-3px;bottom:-1px;height:3px;
  background:#ffcb60;box-shadow:0 0 7px #ff992d;z-index:1}
 #ritmo .alvo:before{content:'';position:absolute;left:50%;top:50%;width:27px;height:11px;transform:translate(-50%,-50%);
  border:1px solid #ffcf66;border-radius:3px;background:#261008;box-shadow:0 0 0 2px #36210e}
 #ritmo .pulso .alvo:before{background:#b2681a;border-color:#fff6c9}
 #ritmo .cauda{position:absolute;left:50%;width:15px;transform:translateX(-50%);border-radius:6px 6px 2px 2px;
  border:1px solid #ffd878;background:linear-gradient(90deg,#823309,#f6ab28 38%,#ffdc74 55%,#ad5111);box-shadow:0 0 6px #d65b0a80}
 #ritmo .cauda:before{content:'';display:block;height:3px;border-radius:3px;background:#fff6c6;margin:2px}
 #ritmo .via[data-fx="segura"] .cauda{background:linear-gradient(90deg,#ffb336,#fff8c7,#ffb336);box-shadow:0 0 12px #ffb23c}
 #ritmo .via[data-fx="segura"] .tecla{background:linear-gradient(#fff0a2,#eb8f26);color:#422413}
 #ritmo .via[data-fx="segura"] .alvo{background:#fff1a9;box-shadow:0 0 10px 4px #ffc161}
 #ritmo .ficha{position:absolute;z-index:2;left:50%;width:32px;height:13px;transform:translate(-50%,-50%);border:1px solid #ffedbb;
  border-radius:3px;background:linear-gradient(#ffe494,#d57314 80%);box-shadow:inset 0 0 0 1px #8b430f,0 1px 4px #210d01,0 0 9px #ffb745af}
 #ritmo .ficha:after{content:'';position:absolute;left:50%;top:50%;width:7px;height:7px;transform:translate(-50%,-50%) rotate(45deg);
  background:#fff8ca;border:1px solid #a65c1c;box-shadow:0 0 4px #ffe89c}
 #ritmo .ficha[data-longa="1"]{height:16px;border-radius:7px 7px 3px 3px}
 #ritmo .tecla{display:block;position:relative;touch-action:none;pointer-events:auto;margin:0 auto;width:calc(100% - 4px);height:var(--base);padding:4px 0 0;
  border:1px solid #ae7842;border-top:none;border-radius:0 0 5px 5px;font:600 21px Georgia,serif;color:#fff1c8;transition:none;
  background:linear-gradient(#633319,#26150e);box-shadow:inset 0 -3px 0 #130b07,inset 0 -4px 0 #9c632e}
 #ritmo .via[data-fx="bom"] .tecla{background:linear-gradient(#fff7b2,#ffb239);color:#482209}
 #ritmo .via[data-fx="erro"] .tecla{background:linear-gradient(#a04328,#4d170f)}
 #ritmo .via[data-fx="bom"] .alvo{background:#ffffec;box-shadow:0 0 15px 5px #ffd063}
 #ritmo .via[data-fx="erro"] .alvo{background:#ff7558;box-shadow:0 0 10px #ea4420}
 @media(max-height:510px){#ritmo{--via:58px;--base:40px;width:min(310px,88vw);bottom:86px}}
 @media(max-width:360px){#ritmo .aviso{font-size:11px}#ritmo .num{font-size:13px}}
 `);
 const head=criar('div',hud,'compasso'),numero=criar('span',head,'num'),aviso=criar('span',head,'aviso');
 const pauta=criar('div',hud,'pauta');
 const vias=[...numeros].map((l,k)=>{
  const via=criar('div',pauta,'via'),trilho=criar('div',via,'trilho');
  criar('i',trilho,'alvo');
  const botao=criar('button',via,'tecla',l);botao.type='button';
  botao.setAttribute('aria-label','Batida '+l);
  let dedo=null;
  botao.onpointerdown=e=>{
   if(e.button!==0||dedo!==null)return;
   e.preventDefault();dedo=e.pointerId;botao.setPointerCapture(dedo);
   pressionar(k,'Toque'+dedo)
  };
  botao.onpointerup=botao.onpointercancel=botao.onlostpointercapture=e=>{
   if(dedo!==e.pointerId)return;
   dedo=null;soltar('Toque'+e.pointerId)
  };
  botao.onclick=e=>{if(e.detail===0){pressionar(k,'Botao'+l);soltar('Botao'+l)}};
  return {via,trilho,botao,ate:0,limpar(){dedo=null}}
 });
 let ativo=false,s=null;
 function placar(){
  const dica=s.modo==='pronto'?'Toque em 1, 2, 3 ou 4 na linha dourada. Segure as notas longas.':
   s.modo==='pausa'?(s.mao?'Segure '+(s.mao.k+1)+' para retomar o gole.':'Jogo pausado. Volte no ritmo da banda.'):
   s.modo==='fim'?(s.p===s.r?'Empate!':s.p>s.r?'Você venceu!':'Bjorn venceu!'):
   'Acerte na linha. Segure até o fim da barra para ganhar mais 3 pontos.';
  ui.painel(s.p,s.r,dica)
 }
 function texto(txt,cor=''){
  if(aviso.textContent!==txt)aviso.textContent=txt;
  if(aviso.dataset.cor!==cor)aviso.dataset.cor=cor
 }
 function rodada(n){
  s.n=n;s.t=-4;s.retorno=0;s.mao=null;s.arrotou=false;s.ate=-10;s.lista=[];s.volume=0;
  s.ultimoGole=-10;s.contagem=0;s.janela=[.19,.164,.137][n];
  numero.textContent='Caneca '+(n+1)+' / 3';
  for(const v of vias){v.ate=-10;v.via.dataset.fx='';v.botao.disabled=false}
  const frase=partitura[n].replace(/ /g,'');
  for(let i=0;i<frase.length;i++){
   const k=numeros.indexOf(frase[i]);if(k<0)continue;
   let dur=0;while(frase[i+1+dur]==='-')dur++;
   dur/=2;
   const trilho=vias[k].trilho,alvo=i/2;
   const cauda=dur?criar('i',trilho,'cauda'):null;
   if(cauda)cauda.hidden=true;
   const ficha=criar('i',trilho,'ficha');ficha.hidden=true;ficha.dataset.longa=dur?'1':'0';
   // Bjorn tem os mesmos alvos. Os erros e atrasos independem dos acertos do visitante.
   const bjorn=[2,3,3,0,2,2,0,3,2,0,3,2][(s.lista.length+5*n)%12];
   const tempoR=alvo+(bjorn===3?.036:.16);
   s.lista.push({k,alvo,dur,ficha,cauda,bjorn,tempoR,jogada:false,cpu:false,p:null,r:null});
   s.volume+=1+dur
  }
  placar()
 }
 function limpar(){for(const n of s.lista){n.ficha.remove();n.cauda?.remove()}}
 function entrar(){
  if(ativo)return;
  ativo=true;document.body.appendChild(hud);
  if(!s||s.modo==='fim'){
   s={p:0,r:0,serie:0,efeito:0,anterior:0,modo:'pronto',bpm:ui.bpm()};rodada(0)
  }else placar();
  desenhar()
 }
 function cancelar(){
  if(!ativo||s.modo!=='jogo')return;
  s.modo='pausa';s.retorno=0;
  if(s.mao)s.mao.codigo=null;
  for(const v of vias)v.limpar();
  placar();desenhar()
 }
 function sair(){
  if(!ativo)return;
  cancelar();ativo=false;hud.remove();
  for(const v of vias)v.limpar();
  if(s.modo==='fim'){limpar();s=null}
  ui.copos(0,0,1,1,0)
 }
 function sinal(k,tipo,msg){
  const v=vias[k];
  v.ate=s.t+.29;v.via.dataset.fx=tipo;
  s.ate=s.t+.84;texto(msg,tipo==='erro'?'erro':'bom')
 }
 function ocultar(n){n.ficha.hidden=true;if(n.cauda)n.cauda.hidden=true}
 function perder(n,msg){
  n.jogada=true;ocultar(n);s.serie=0;sinal(n.k,'erro',msg)
 }
 // Início e retomada em coordenadas da música. O primeiro ataque fica no inteiro
 // após três tempos de contagem. Ao retomar, a fração do gole fica preservada.
 function contar(agora,retomar){
  s.zero=Math.ceil(agora+3-(retomar?s.t:0)-1e-8);
  s.piso=retomar?s.t:-4;s.retorno=0;s.ate=-10;s.contagem=0;
  s.modo='jogo';placar()
 }
 function tecla(code){
  const k=/^(Digit|Numpad)[1-4]$/.test(code)?Number(code.slice(-1))-1:-1;
  if(k<0&&code!=='KeyE'&&code!=='Space'&&code!=='Enter')return false;
  return pressionar(k,code)
 }
 function pressionar(k,code){
  if(!ativo||s.modo==='fim')return false;
  const agora=ui.batida();
  if(s.modo!=='jogo'){
   if(s.mao){
    if(k!==s.mao.k)return true;
    s.mao.codigo=code
   }
   contar(agora,s.modo==='pausa');avancar(agora);desenhar();return true
  }
  if(k<0)return true;
  avancar(agora);
  if(s.modo!=='jogo'||s.retorno>0||s.mao)return true;
  const n=s.lista.find(n=>!n.jogada);
  if(!n||s.t<n.alvo-janela())return true;
  if(n.k!==k){perder(n,'Era '+(n.k+1));return true}
  const centro=Math.min(.70*janela(),[.095,.084,.073][s.n]*s.bpm/60);
  const pts=Math.abs(s.t-n.alvo)<=centro?3:2;
  n.jogada=true;n.p=gole(s.t,n);s.p+=pts;
  if(n.dur){
   n.codigo=code;s.mao=n;sinal(k,'segura','Segure '+(k+1)+' até o fim')
  }else{
   ocultar(n);s.serie++;
   sinal(k,'bom',(pts===3?'Perfeito +3':'Boa +2')+(s.serie>=3?' · '+s.serie+' em série':''))
  }
  placar();return true
 }
 function soltar(code){
  if(!ativo||s.modo!=='jogo'||!s.mao||s.mao.codigo!==code)return false;
  avancar(ui.batida());
  if(!s.mao)return true;
  if(s.retorno>0){cancelar();return true}
  const n=s.mao;
  if(n.p.fim-s.t<=Math.min(.15,.064*s.bpm/60))terminar(n,true);
  else terminar(n,false);
  return true
 }
 function terminar(n,ok){
  s.mao=null;ocultar(n);
  if(ok){s.p+=3;s.serie++;sinal(n.k,'bom','Gole longo! +3');placar()}
  else{n.p.ate=s.t;s.serie=0;sinal(n.k,'erro','Soltou cedo!')}
 }
 // A faixa é medida em segundos e limitada a menos de meia colcheia.
 function janela(){return Math.min([.237,.215,.193][s.n],s.janela*s.bpm/60)}
 function gole(inicio,n){
  const fim=n.dur?n.alvo+n.dur:inicio+.27;
  return {inicio,fim,ate:fim,som:false,bonus:false}
 }
 function progresso(g){
  return limitar((Math.min(s.t,g.ate)-g.inicio)/(g.fim-g.inicio))
 }
 function quantidade(lado){
  let q=0;
  for(const n of s.lista)if(n[lado])q+=(1+n.dur)*progresso(n[lado]);
  return limitar(q/s.volume)
 }
 function inclinacao(lado){
  let a=0;
  for(const n of s.lista){
   const g=n[lado];if(!g)continue;
   const tempo=s.t-g.inicio;
   const levantar=curva(tempo/.16);
   const baixar=curva((g.ate+.25-s.t)/.25);
   const ang=n.dur?.81+.19*progresso(g):.86;
   a=Math.max(a,levantar*baixar*ang)
  }
  return a
 }
 function somGole(n,cpu){
  const g=cpu?n.r:n.p;
  if(!n.dur||!g||g.som||g.ate<s.t)return;
  // Os dois goles se alternam, deixando o ataque musical livre.
  if(progresso(g)<(cpu?.68:.28))return;
  g.som=true;
  if(s.t-s.ultimoGole<.61)return;
  s.ultimoGole=s.t;ui.gole(cpu)
 }
 function desenhar(){
  const tocando=s.modo==='jogo'&&s.retorno<=0;
  const b=Math.floor(s.t+1e-7);
  if(s.modo==='pronto')texto(document.body.classList.contains('movel')?'Toque em 1 para iniciar':'E ou toque para iniciar');
  else if(s.modo==='pausa')texto(s.mao?'Segure '+(s.mao.k+1)+' para voltar':document.body.classList.contains('movel')?'Toque para voltar':'E ou toque para voltar');
  else if(s.retorno>0)texto('Retomando · '+Math.ceil(s.retorno));
  else if(s.mao)texto('Segure '+(s.mao.k+1)+' até o fim','bom');
  else if(tocando&&s.t>=s.ate)texto(b<-3?'No ritmo da banda':b<0?'Prepare-se · '+(-b):b>=16?(s.n<2?'Outra caneca!':'Saúde!'):Math.round(s.bpm)+' bpm');
  pauta.classList.toggle('pulso',tocando&&s.t-b<.16);
  for(const v of vias)if(v.via.dataset.fx&&v.via.dataset.fx!=='segura'&&s.t>v.ate)v.via.dataset.fx='';
  for(const n of s.lista){
   if(n.jogada&&s.mao!==n)continue;
   const pos=1-(n.alvo-s.t)/antecedencia,topo=Math.max(0,pos-n.dur/antecedencia);
   const base=n===s.mao?1:Math.min(1,pos);
   n.ficha.hidden=pos<0;
   if(pos>=0)n.ficha.style.top=((n===s.mao?1:pos)*100).toFixed(2)+'%';
   if(n.cauda){
    n.cauda.hidden=pos<0||topo>=base;
    if(!n.cauda.hidden){
     n.cauda.style.top=(100*topo).toFixed(2)+'%';
     n.cauda.style.height=(100*(base-topo)).toFixed(2)+'%'
    }
   }
  }
  const levantada=tocando&&s.modo!=='fim';
  ui.copos(levantada?inclinacao('p'):0,levantada?inclinacao('r'):0,1-quantidade('p'),1-quantidade('r'),s.efeito)
 }
 function avancar(agora){
  s.bpm=ui.bpm();
  const tempo=agora-s.zero;
  s.retorno=Math.max(0,s.piso-tempo);
  if(s.retorno>0)return;
  s.t=Math.max(s.t,tempo);
  const contagem=Math.ceil(-s.t);
  if(contagem>=1&&contagem<=3&&s.contagem!==contagem){
   s.contagem=contagem;tone(560,.07,.105,0,330,'triangle')
  }
  if(s.mao&&s.t>=s.mao.p.fim)terminar(s.mao,true);
  for(const n of s.lista){
   if(!n.cpu&&s.t>=n.tempoR){
    n.cpu=true;
    if(n.bjorn){s.r+=n.bjorn;n.r=gole(n.tempoR,n);placar()}
   }
   if(n.r&&n.dur&&!n.r.bonus&&s.t>=n.r.fim){
    n.r.bonus=true;s.r+=3;placar()
   }
   somGole(n,false);somGole(n,true);
   if(!n.jogada&&s.t>n.alvo+janela())perder(n,'Passou!')
  }
  if(!s.arrotou&&s.t>=16){
   s.arrotou=true;
   const cpu=s.n===0||quantidade('p')<.35||s.n===2&&s.r>=s.p;
   ui.arroto(cpu);texto(cpu?'Bjorn · BRRRP!':'Ops… com licença!','bom');s.ate=17
  }
  if(s.t>=17){
   s.anterior+=quantidade('p');limpar();
   if(s.n<2){rodada(s.n+1);contar(agora,false);s.t=agora-s.zero}
   else{
    s.modo='fim';desenhar();placar();
    texto('Você '+s.p+' · Bjorn '+s.r);
    for(const v of vias)v.botao.disabled=true;
    ui.fim(Math.sign(s.p-s.r))
   }
  }
 }
 function update(dt){
  if(!ativo||s.modo==='fim')return;
  const agora=ui.batida();
  if(s.modo==='jogo'){
   avancar(agora);
   if(s.modo==='fim')return;
   if(s.retorno<=0)s.efeito+=((s.anterior+quantidade('p'))/3-s.efeito)*(1-Math.exp(-dt*4))
  }
  desenhar()
 }
 return {entrar,sair,update,tecla,soltar,cancelar}
}
