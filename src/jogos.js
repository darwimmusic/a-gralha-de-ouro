// Partidas locais. A pontuação é determinada pela mesma simulação que move os objetos.
function jogosDaCasa(T,scene,cam,tone,resultado,mesa,objetos,tempo,efeitos){
 const PI=Math.PI,H=PI/2,R=Math.random,V=T.Vector3;
 const cache=new Map();
 function obj(g,geo,c,x,y,z,a=0){
  if(!cache.has(c))cache.set(c,new T.MeshStandardMaterial({color:c,roughness:.46,metalness:c===0xedaf42?.58:.1}));
  let o=new T.Mesh(geo,cache.get(c));o.position.set(x,y,z);o.rotation.z=a;g.add(o);return o
 }
 function group(x,y,z){let g=new T.Group();scene.add(g);g.position.set(x,y,z);return g}
 function cyl(g,x,y,z,r,h,c){return obj(g,new T.CylinderGeometry(r,r,h,20),c,x,y,z)}
 const gold=0xedaf42,dice=[];
 for(let i=0;i<3;i++){
  let g=group(-3.65+(i-1)*.18,.986,3.13+(i%2?-.089:.066));dice.push(g);
  obj(g,new T.RoundedBoxGeometry(.14,.14,.14,2,.015),0xffe9b0,0,0,0);
  for(let j=0;j<6;j++){
   let face=new T.Group();g.add(face);
   face.rotation.set([0,H,0,0,-H,PI][j],0,[0,0,-H,H,0,0][j]);
   for(let [x,z] of [[[0,0]],[[-1,-1],[1,1]],[[0,0],[-1,-1],[1,1]],[[-1,-1],[1,1],[1,-1],[-1,1]],[[0,0],[-1,-1],[1,1],[1,-1],[-1,1]],[[-1,-1],[1,1],[1,-1],[-1,1],[-1,0],[1,0]]][j]){
    cyl(face,x*.039,.07,z*.039,.011,.003,j===0?0xa72416:0x291914)
   }
  }
  g.rotation.x=[0,-H,H][i]
 }
 const servir=ceia(T,scene,mesa,objetos);
 const panel=$('jogo'),placar=$('placar'),info=$('textoJogo'),meter=$('marco'),btn=$('lance');
 let s=null,salvo=null,dtCopo=0,torpor=0;
 const roll=()=>Array.from({length:3},()=>1+Math.floor(R()*6)),sum=a=>a.reduce((x,y)=>x+y,0);
 const ui={
  batida:tempo.batida,bpm:tempo.bpm,gole:cpu=>efeitos('gole',cpu),
  arroto(cpu){if(cpu)mesa.susto=1;efeitos('arroto',cpu)},
  painel(a,b,msg){
   if(!s||s.fim)return;
   s.p=[a,b];painel(msg)
  },
  fim:encerrar,
  carga(f,txt){
   if(!s||s.fim)return;
   const pct=Math.round(f*100);
   $('pulso').style.left=pct+'%';$('contagem').textContent=txt;
   meter.dataset.forca=pct
  },
  copos(a,b,p,q,d){torpor=d;servir(a,b,p,q,dtCopo)}
 };
 const mods={7:criarRitmo(T,scene,cam,tone,ui),8:criarArco(T,scene,cam,tone,ui),9:criarMachado(T,scene,cam,tone,ui)};
 function painel(msg){
  if(!s)return;
  placar.textContent='Você  '+s.p[0]+'     ✦     '+s.nome+'  '+s.p[1];
  info.textContent=msg;
  $('guardar').hidden=!(s.id===3&&!s.fim&&s.banco>0&&s.fase==='vez');
  document.body.dataset.fim=s.fim?'1':'0';
  btn.hidden=s.id!==3&&!s.fim;
  btn.disabled=s.id===3&&!s.fim&&s.fase!=='vez';
  btn.textContent=s.fim?'Jogar outra vez':'Lançar';
 }
 function encerrar(r){
  if(!s||s.fim)return;
  const d=r??Math.sign(s.p[0]-s.p[1]);
  s.fim=true;meter.hidden=true;torpor=0;
  painel(d>0?'Vitória! Você ganhou 1 moeda.':(d===0?'Empate!':'Vitória de '+s.nome+'.')+' Sua ficha continua valendo.');
  tone(d>0?620:220,.5,.28);tone(d>0?940:155,.55,.23,.2);
  resultado(s.id,d)
 }
 function sair(){
  if(!s)return;
  if(s.id===3)salvo=s.fim?null:s;
  document.body.dataset.fim='0';mods[s.id]?.sair();s=null;panel.hidden=true;torpor=0;
  for(let d of dice)d.position.y=.986
 }
 function entrar(id){
  sair();
  s={id,p:[0,0],fase:'vez',n:0,t:0,fx:0,banco:0,nome:({3:'Ivo',7:'Bjorn',8:'Alda',9:'Breno'})[id]};
  panel.hidden=false;meter.hidden=id<8;
  if(id===3){
   if(salvo){s=salvo;salvo=null;painel('Partida retomada. Na mesa, '+s.banco+'.')}
   else painel('Chegue a 50. Se sair 1, perde os pontos da vez.')
  }else mods[id].entrar()
 }

 function guardar(){
  if(s?.id!==3||s.fim||s.fase!=='vez'||!s.banco)return;
  s.p[0]+=s.banco;s.banco=0;if(s.p[0]>=50)return encerrar();
  s.fase='rival';s.fx=.76;painel('Pontos guardados. Ivo joga agora.')
 }
 function lancar(rival){
  s.rolagem=roll();s.fase=rival?'giroCPU':'giro';s.fx=.53;
  painel(rival?'Ivo lança os dados…':'Os dados estão rolando…');
  for(let i=0;i<4;i++)tone(333+R()*200,.08,.35,i*.11,86,'triangle')
 }
 function pararDados(){
  let rival=s.fase==='giroCPU',a=s.rolagem,v=a.includes(1)?0:sum(a),m=a.join(' · ')+'    ';
  s.banco=v?s.banco+v:0;
  if(!rival){
   s.fase=v?'vez':'rival';s.fx=.85;painel(m+(v?'Na mesa, '+s.banco+'. Guarde ou arrisque.':'Saiu 1! Vez de Ivo.'))
  }else if(!v||s.banco>=14||s.p[1]+s.banco>=50||s.banco>=10&&s.p[1]>s.p[0]){
   s.p[1]+=s.banco;s.fase='vez';s.banco=0;
   if(s.p[1]>=50)return encerrar();painel(m+(v?'Ivo guardou os pontos.':'Ivo perdeu a vez.')+' Sua vez.')
  }else{s.fase='rival';s.fx=.84;painel(m+'Ivo vai arriscar mais uma vez.')}
 }
 function agir(code='KeyE'){
  if(!s)return;
  if(s.fim){if(code==='KeyE'||code==='Space'||code==='Enter')entrar(s.id);return}
  if(s.id===7){mods[7].tecla(code);return}
  if(s.id===3){if(s.fase==='vez')lancar(false);return}
  mods[s.id].pressionar(null)
 }
 function apontar(e){if(s?.id>=8&&!s.fim)mods[s.id].apontar(e)}
 function pressionar(e){if(s?.id>=8&&!s.fim)mods[s.id].pressionar(e)}
 function soltar(e){if(s?.id>=8&&!s.fim)mods[s.id].soltar(e)}
 function soltarTecla(code){if(s?.id===7)mods[7].soltar(code)}
 function cancelar(){if(s?.id===7)mods[7].cancelar();if(s?.id>=8)mods[s.id].cancelar()}
 function update(dt){
  dtCopo=dt;
  mesa.dados=s?.id===3;mesa.duelo=s?.id===7;
  mesa.lance=mesa.dados&&s.fase==='giroCPU'?Math.sin(Math.PI*Math.min(1,Math.max(0,s.fx/.53))):0;
  mesa.susto=Math.max(0,mesa.susto-2.5*dt);
  objetos.avancar(dt,mesa.duelo);
  if(!s||s.id!==7)servir(0,0,1,1,dt);
  if(!s||s.fim)return;
  if(s.id!==3){mods[s.id].update(dt);return}
  s.t+=dt;s.fx-=dt;
  if(s.fase==='rival'&&s.fx<=0)lancar(true);
  if(s.fase.startsWith('giro')){
   dice.forEach((d,i)=>{
    let f=s.rolagem[i]-1,t=Math.max(0,s.fx)/.53;
    d.rotation.set([0,-H,0,0,H,PI][f]+t*PI*4,0,[0,0,H,-H,0,0][f]+t*PI*2);
    d.position.y=.986+Math.abs(Math.sin(t*PI*2))*.171*t
   });
   if(s.fx<=0)pararDados()
  }
 }
 btn.onclick=()=>agir();$('guardar').onclick=guardar;
 return {entrar,sair,agir,guardar,soltarTecla,apontar,pressionar,soltar,cancelar,update,ativo:()=>!!s,torpor:()=>torpor}
}
