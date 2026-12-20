// Dois polegares independentes. Eventos capturados continuam válidos fora dos botões.
function controlesDaGralha({canvas,olhar,mesa,tocar,zoom,recentrar,minis,brinde,interromper}){
 const $=id=>document.getElementById(id),lim=(v,a,b)=>Math.max(a,Math.min(v,b));
 const stick=$('andar'),knob=$('manopla'),arma=$('disparo'),gole=$('beber');
 const passo={x:0,z:0},toques=new Map(),mira={x:0,y:0};
 let andando=null,origem,dupla=null,puxando=null,bebendo=null;
 const ponto=e=>({x:e.clientX,y:e.clientY});
 const reter=(el,e)=>{e.preventDefault();el.setPointerCapture(e.pointerId)};
 function ligar(el,inicio,mover,fim){
  el.onpointerdown=inicio;el.onpointermove=mover;
  el.onpointerup=fim;el.onlostpointercapture=el.onpointercancel=e=>fim(e,true)
 }
 // Um toque pode ser o segundo ponteiro enquanto o outro polegar continua andando.
 // Use pointerup para a ação e descarte apenas o clique compatível desse mesmo gesto.
 for(const el of document.querySelectorAll('#linha button,#centrar,#musPrev,#musNext,#suave,#lance,#guardar,#fecharCartaz,#mesa-real button')){
  let pressionado=null,ultimo=-1000;
  el.addEventListener('pointerdown',e=>{
   if(e.pointerType!=='touch'||pressionado!==null||el.disabled)return;
   pressionado=e.pointerId;el.setPointerCapture(e.pointerId)
  });
  el.addEventListener('pointerup',e=>{
   if(pressionado!==e.pointerId)return;
   pressionado=null;ultimo=performance.now();
   const b=el.getBoundingClientRect();
   if(e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom)el.click()
  });
  el.addEventListener('lostpointercapture',e=>{if(pressionado===e.pointerId)pressionado=null});
  el.addEventListener('click',e=>{
   if(e.isTrusted&&e.detail!==0&&performance.now()-ultimo<650){e.preventDefault();e.stopImmediatePropagation()}
  },true)
 }

 function parar(){
  andando=null;passo.x=passo.z=0;knob.style.transform='none';stick.classList.remove('anda')
 }
 function andar(e){
  if(e.pointerId!==andando)return;
  const x=e.clientX-origem.x,y=e.clientY-origem.y,d=Math.hypot(x,y)||.001,r=origem.r;
  const a=lim((d/r-.11)/.89,0,1);
  passo.x=x/d*a;passo.z=y/d*a;
  knob.style.transform='translate('+x/d*Math.min(r,d)+'px,'+y/d*Math.min(r,d)+'px)';
  if(a>.15)document.body.dataset.andou='1'
 }
 ligar(stick,e=>{
  if(andando!==null||mesa()>=0)return;
  reter(stick,e);andando=e.pointerId;
  const b=stick.getBoundingClientRect();
  origem={x:b.left+b.width/2,y:b.top+b.height/2,r:b.width*.31};
  stick.classList.add('anda');andar(e)
 },andar,e=>{if(e.pointerId===andando)parar()});
 function ajustarMira(dx,dy){
  const fator=.43/Math.min(innerWidth,innerHeight);
  mira.x=lim(mira.x+dx*fator,-.16,.16);
  mira.y=lim(mira.y+dy*fator,-.19,.19);
  if(mesa()>=8)minis.apontar(alvo())
 }
 function alvo(){
  return {button:0,pointerId:puxando?.id??-1,clientX:innerWidth/2+mira.x*innerHeight,clientY:innerHeight*(.5+mira.y)}
 }
 function reset(){mira.x=mira.y=0}
 function guiar(e){
  if(e.pointerId!==puxando?.id)return;
  ajustarMira(e.clientX-puxando.x,e.clientY-puxando.y);puxando.x=e.clientX;puxando.y=e.clientY
 }
 ligar(arma,e=>{
  if(mesa()<8||puxando)return;
  reter(arma,e);puxando={...ponto(e),id:e.pointerId};
  arma.classList.add('preso');minis.pressionar(alvo())
 },guiar,(e,cancelado)=>{
  if(e.pointerId!==puxando?.id)return;
  if(cancelado)minis.cancelar();else{guiar(e);minis.soltar(alvo())}
  puxando=null;arma.classList.remove('preso')
 });
 ligar(gole,e=>{
  if(bebendo||!brinde.pronto())return;
  reter(gole,e);bebendo={id:e.pointerId,y:e.clientY};brinde.segurar(true)
 },e=>{
  if(bebendo?.id!==e.pointerId)return;
  const delta=bebendo.y-e.clientY;
  if(Math.abs(delta)>8||bebendo.manual){
   bebendo.manual=true;brinde.ajustar(lim(.5+delta/125,.01,1))
  }
 },e=>{if(bebendo?.id===e.pointerId){bebendo=null;brinde.parar()}});
 function par(){
  const [a,b]=toques.values();
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(10,Math.hypot(a.x-b.x,a.y-b.y))}
 }
 function inicio(e){
  if(toques.size>=2)return;
  reter(canvas,e);
  toques.set(e.pointerId,{...ponto(e),x0:e.clientX,y0:e.clientY,arrastou:false});
  if(toques.size===2){
   dupla=par();for(const d of toques.values())d.arrastou=true
  }
 }
 function mover(e){
  const d=toques.get(e.pointerId);if(!d)return;
  if(!d.arrastou&&Math.hypot(e.clientX-d.x0,e.clientY-d.y0)<7)return;
  const dx=e.clientX-d.x,dy=e.clientY-d.y;
  d.x=e.clientX;d.y=e.clientY;d.arrastou=true;
  const ganho=lim(570/Math.min(innerWidth,innerHeight),.97,1.8);
  if(dupla){
   const q=par();
   if(mesa()>=0){olhar(q.x-dupla.x,q.y-dupla.y);zoom(dupla.d/q.d)}
   dupla=q
  }else if(mesa()>=8)ajustarMira(dx,dy);
  else olhar(dx*ganho,dy*ganho*.82)
 }
 function fim(e,cancelado){
  const d=toques.get(e.pointerId);if(!d)return;
  toques.delete(e.pointerId);dupla=null;
  if(!cancelado&&!d.arrastou&&Math.hypot(e.clientX-d.x0,e.clientY-d.y0)<9&&mesa()<8)tocar(e)
 }
 function cancelar(){
  parar();toques.clear();dupla=puxando=bebendo=null;arma.classList.remove('preso');interromper()
 }
 function trocar(){cancelar();reset()}
 $('centrar').onclick=()=>{recentrar();reset()};
 window.addEventListener('blur',cancelar);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelar()});
 window.addEventListener('orientationchange',cancelar);
 return {passo,inicio,mover,fim,trocar,parar,cancelar}
}
