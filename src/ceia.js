// A mesa comprida é da disputa de ritmo. Dois lugares opostos ficam livres para as canecas.
function ceia(T,scene,mesa,objetos){
 const {PI,H,joint,loft,oval,cube,ring,stem,cord,finish}=oficina(T);
 const base=joint(scene,3.47,.881,-.54),prata=0xcab691,mel=0xf7b947,queijo=0xf6c254,crosta=0x994620;
 function pao(p,x,z,a){
  const b=joint(p,x,.035,z,a);
  loft(b,0xd07827,[[0,.098,.042],[.017,.114,.058],[.044,.097,.051],[.064,.062,.034],[.069,.001,.001]],24,7,.027);
  for(let i of [-1,0,1])cord(b,0xffcc78,[[i*.051-.02,.042,-.036],[i*.043,.068-Math.abs(i)*.007,0],[i*.049+.016,.046,.04]],[.006,.002])
 }
 function prato(x,z,i){
  const p=joint(base,x,0,z,i*.7);
  loft(p,0x72402b,[[0,.104],[.014,.129],[.031,.149],[.042,.146],[.036,.126],[.021,.09],[.021,.001]],36);
  ring(p,0xd5924b,0,.039,0,.142,.006,H,0,false);
  if(i%2){pao(p,-.006,.018,.04);oval(p,0x83271d,.026,.052,-.062,.041,.033,.038);stem(p,0x597338,[.025,.083,-.062],[.029,.091,-.067],.005)}
  else{
   for(let k=0;k<4;k++){
    let x=-.035+.018*k;
    oval(p,0x79301c,x,.055+k*.004,-.03,.047,.012,.065,.26,.04);
    oval(p,0xb95532,x,.061+k*.004,-.03,.042,.009,.057,.26,.04)
   }
   for(let k=0;k<6;k++)oval(p,0x547238,-.063+.027*k,.051,.061,.019,.01,.032,k*.64,.3,k)
  }
 }
 for(let j of [-1,1]){
  for(let k=0;k<4;k++)prato([-1.294,-.638,.638,1.294][k],j*.388,k+(j>0?1:0));
  const knife=joint(base,.917*j,.012,.39*j,j*.23);
  cube(knife,prata,0,0,-.059,.036,.007,.156,.003,0,0,0,true);
  cube(knife,0x562c16,0,0,.076,.03,.019,.118);
  for(let k of [.034,.093])oval(knife,mel,0,.011,k,.003);
  let board=joint(base,j*1.417,.018,.014,j*.09);
  cube(board,0x925328,0,0,0,.37,.029,.307,.014);
  if(j===1){
   const wedge=new T.Shape();wedge.moveTo(-.108,.03);wedge.lineTo(.11,-.089);wedge.lineTo(.119,.092);wedge.closePath();
   let w=new T.Mesh(new T.ExtrudeGeometry(wedge,{depth:.086,bevelSize:.003,bevelThickness:.003,bevelSegments:2}),new T.MeshStandardMaterial({color:queijo}));
   w.rotation.x=-H;w.position.y=.016;board.add(w);
   for(let q=0;q<6;q++)oval(board,0xbf7626,.016+.06*Math.sin(q*1.69),.105,-.024+.017*Math.cos(q*2.4),.008,.001,.006)
  }else pao(board,0,0,.4);
  for(let q=0;q<25;q++){
   let r=.065*Math.sqrt(q/25),p=q*2.398;
   oval(board,q%3?0x401e39:0x552746,-.087+r*Math.sin(p),.037+.079*(1-q/25),.063+r*Math.cos(p),.022)
  }
 }
 finish();
 const bar=cervejaria(T,base),surface=superficieDeCerveja(T),copos=[];
 for(let s of [1,-1]){
  bar.servir();const c=bar.ultimo();
  const apoio=joint(base,s>0?-.244:.239,0,s>0?.183:-.356,s>0?0:PI);
  apoio.add(c.group);c.group.scale.setScalar(1.155);c.group.position.set(0,.004,0);
  copos.push(c);objetos.registrar(c,13)
 }
 const pega=new T.Vector3(.145,.113,0);
 function mover(a=0,b=0,eu=1,ela=1,dt=0){
  mesa.brinde=b;
  copos.forEach((m,i)=>{
   const k=i?b:a,h=i?ela:eu,ang=k*(i?1.13:1.16);
   m.avancar(dt);
   m.group.position.set(i?-.081*k:0,.004+k*(i?.419:.193),i?.197*k:.012*k);
   m.group.rotation.x=ang;m.tilt.value.set(.017*k,.028*k);
   if(i){mesa.mao.copy(pega);m.group.localToWorld(mesa.mao)}
   surface(m,h,ang)
  })
 }
 mover();return mover
}
