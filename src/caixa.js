// Cada jogo tem sua própria ficha, válida durante toda a visita.
function caixaDaCasa(){
 let saldo=10;
 const fichas=new Set();
 return {
  moedas:()=>saldo,tem:id=>fichas.has(id),quantidade:()=>fichas.size,
  trocar(id){
   if(fichas.has(id))return '';
   fichas.add(id);
   if(!saldo)return 'Ficha da casa. Jogue à vontade.';
   saldo--;return 'Ficha adquirida. Revanche grátis.'
  },
  pagar(){if(!saldo)return false;saldo--;return true},
  premiar(id,resultado){if(resultado===1&&fichas.has(id)){saldo++;return true}return false}
 }
}
// Um pote de cobre sobre um banquinho de madeira, no pé do palco.
function gorjetas(T,world,eye,tone,luz){
 const {H,PI,joint,loft,oval,cube,ring,stem,finish}=oficina(T);
 const banco=joint(world,3.012,.35,3.658),cobre=0xb6552b,ouro=0xe7a84b;
 for(let i=0;i<3;i++){
  const a=i*2*PI/3;
  stem(banco,0x5e3018,[.18*Math.cos(a),0,.18*Math.sin(a)],[.115*Math.cos(a),.352,.115*Math.sin(a)],.029,.04,9);
 }
 stem(banco,0x91431c,[0,.32,0],[0,.374,0],.193,.196,20);
 ring(banco,ouro,0,.353,0,.195,.004,H);
 const jarra=joint(banco,0,.375,0);
 loft(jarra,cobre,[[0,.08],[.022,.103],[.09,.144],[.147,.122],[.158,.13],[.172,.125],[.164,.111],[.148,.111],[.087,.133],[.023,.084],[.02,.001]],36,14,.021,true);
 for(let [y,r] of [[.02,.106],[.1,.142],[.164,.129]])ring(jarra,ouro,0,y,0,r,.005,H);
 for(let j=0;j<14;j++){
  const a=j*.4488;
  cube(jarra,ouro,.133*Math.sin(a),.074,.133*Math.cos(a),.028,.029,.006,.001,.785,0,a,true)
 }
 const reservas=[];
 function moeda(j,r){
  stem(j,ouro,[0,-r*.09,0],[0,r*.09,0],r,r,18,true);
  ring(j,0xffda8e,0,r*.107,0,r*.8,r*.045,H);
  cube(j,0xffdc81,0,.003,0,r,r*.09,r,.001,0,0,.785,true)
 }
 for(let i=0;i<28;i++){
  let c=joint(jarra,.085*Math.cos(i*2.39),.104+.002*i,.085*Math.sin(i*2.39),i,.3*Math.sin(i));
  moeda(c,.026);if(i>=18){c.visible=false;reservas.push(c)}
 }
 const voando=joint(world);moeda(voando,.033);voando.visible=false;finish();
 const origem=new T.Vector3(),alvo=new T.Vector3(3.012,.886,3.658);
 let t=999,n=0;
 function dar(){
  if(t<.93)return false;
  t=0;origem.set(.22,-.14,-.465).applyQuaternion(eye.quaternion).add(eye.position);
  voando.visible=true;voando.position.copy(origem);tone(876,.23,.26,0,1397,'triangle');return true
 }
 function atualizar(dt){
  if(t>9)return;
  t+=dt;
  const f=Math.min(1,t/.688);
  voando.position.copy(origem).lerp(alvo,f);voando.position.y+=1.36*f*(1-f);
  voando.rotation.set(4*PI*f,0,.18+f*.22);
  if(f===1&&voando.visible){
   voando.visible=false;
   if(n<reservas.length)reservas[n++].visible=true;
   [1175,1760,2349].forEach((hz,i)=>tone(hz,.37,.23-i*.05,i*.053));
  }
  luz.intensity=6+Math.max(0,Math.sin(Math.min(1,t/8)*PI))**.55*4.8
 }
 return {dar,atualizar}
}
