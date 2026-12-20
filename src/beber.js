// A caneca percorre o balcão e depois passa ao espaço do observador.
// A altura livre é calculada pela área das fatias de um cilindro inclinado.
function brinde(T,scene,eye,lens,sem,tone){
 const V=T.Vector3,Q=T.Quaternion,bar=cervejaria(T,scene),clamp=T.MathUtils.clamp;
 const eixo=new V(1,0,0),q=new Q(),alvo=new V(),base=new V(),borda=new V(),v=new V();
 const clamp1=x=>clamp(x,0,1),ease=x=>(x=clamp1(x),x*x*(3-2*x));
 const superficie=superficieDeCerveja(T);
 const hand=new T.Group(),leather=new T.MeshStandardMaterial({color:0x552d20,roughness:.78}),skin=new T.MeshStandardMaterial({color:0xc68051,roughness:.72});
 const cuff=new T.MeshStandardMaterial({color:0x333e39,roughness:.93}),belt=new T.MeshStandardMaterial({color:0xa46d32,roughness:.42,metalness:.57});
 function part(geo,m,x,y,z,a=0,b=0,c=0){let p=new T.Mesh(geo,m);hand.add(p);p.position.set(x,y,z);p.rotation.set(a,b,c);return p}
 function pad(m,x,y,z,a,b,c,rz=0){part(new T.SphereGeometry(1,18,10).scale(a,b,c),m,x,y,z,0,0,rz)}
 // Luva de couro curtido, falanges envolvendo a asa e punho de lã.
 pad(leather,.159,.107,.016,.046,.063,.037,.21);
 for(let j=0;j<4;j++){
  let y=.145-.022*j,x=.134-.003*Math.cos(j);
  pad(leather,x,y,-.001,.031,.0127,.018,.12);
  pad(skin,x-.021,y-.004,-.006,.012,.011,.019);
  pad(leather,x+.02,y,.016,.024,.012,.019,.13)
 }
 pad(skin,.119,.166,.023,.036,.014,.017,.13);
 pad(leather,.148,.146,.031,.036,.022,.017,-.59);
 const w=new V(.174,.072,.033),end=new V(.345,-.073,.22),d=end.clone().sub(w);
 function sleeve(t,r,rb,len,mat){
  const a=w.clone().addScaledVector(d,t),o=part(new T.CylinderGeometry(r,rb,len,16),mat,a.x,a.y,a.z);
  o.quaternion.setFromUnitVectors(new V(0,1,0),d.clone().normalize())
 }
 sleeve(.52,.074,.036,.319,cuff);sleeve(.12,.051,.047,.047,leather);sleeve(.19,.052,.052,.005,belt);
 sleeve(.065,.049,.049,.004,belt);sleeve(.43,.064,.057,.027,cuff);
 let guardado=false,mug=null,age=0,fill=0,angle=0,press=false,manual=0,swallow=0,excess=0,drunk=0,toast=0,flow=0,drinkCount=0;
 let origem=null;
 function pedir(local=null){
  if(mug)return false;
  origem=local?.clone()||null;
  bar.servir();mug=bar.ultimo();mug.group.add(hand);hand.visible=false;
  age=origem?.59:0;fill=1;angle=0;press=false;manual=0;toast=0;flow=0;
  tone(1090,.17,.18);tone(1650,.23,.14,.042);tone(158,.18,.45,.62,63,'triangle');return true
 }
 function segurar(on){press=on&&!!mug&&age>.66;manual=0}
 function ajustar(f){if(mug&&age>.66){manual=clamp1(f);press=false}}
 function parar(){press=false;manual=0}
 const duracao=12;
 function intensidade(){return drunk>0?ease((duracao-drunk)/.5)*ease(drunk/1.6):0}
 function desvio(t){return sem?0:(Math.sin(t*3.25)*.16+Math.cos(t*1.36)*.12)*intensidade()}
 function camera(dt,andando,sentado,ritmo,t){
  const e=sem?0:intensidade()*(sentado?.29:1),k=sem?0:Math.max(e,ritmo*.62);
  if(mug&&!guardado&&!sem)eye.rotateX(.115*ease(angle/1.42));
  if(k){
   eye.rotateZ((.063*Math.sin(t*2.67)+.026*Math.cos(t*1.33))*k*(andando?1.39:.77));
   eye.rotateY((.038*Math.sin(t*3.08)+.018*Math.sin(t*1.15))*k);
   eye.rotateX(.023*Math.cos(t*2.02)*k);
   if(andando&&!sentado)eye.position.y+=.038*Math.cos(t*5.86)*e
  }
  lens.embriaguez(k,t)
 }
 function update(dt,agora){
  excess=Math.max(0,excess-dt*.019);drunk=Math.max(0,drunk-dt);
  document.body.dataset.torpor=drunk.toFixed(2);
  $('torpor').hidden=drunk<=0;$('torporBar').style.transform='scaleX('+drunk/duracao+')';
  if(!mug||guardado)return;
  age+=dt;const m=mug.group;
  const phase=ease((age-.59)/.59),lift=ease((age-1.03)/.47);
  if(age<1.23&&!origem)mug.tick(dt);
  else mug.avancar(dt);
  const target=fill<=0?0:manual>0?manual*1.53:press?1.53:0;
  angle+=clamp(target-angle,-dt*3.16,dt*(press?1.26:2.82));
  let a=angle*lift,move=ease(a/.62),lower=fill<=0?ease(toast/.64):0;
  if(phase>0){
   // A boca da caneca é o pivô, mantendo o fundo longe da câmera durante o gole.
   alvo.set(.154-.126*move,-.155+.11*move-lower*.49,-.418+.265*move);
   alvo.x+=Math.sin(agora*1.88)*.0033;alvo.y+=Math.cos(agora*2.1)*.0021;
   q.setFromAxisAngle(eixo,a);
   borda.set(0,.206,.069).applyQuaternion(q);
   alvo.sub(borda).applyQuaternion(eye.quaternion).add(eye.position);
   if(origem)base.copy(origem);else base.set(0,1.14,-3.23);
   v.copy(base).lerp(alvo,phase);v.y+=Math.sin(phase*Math.PI)*.135;
   m.position.copy(v);q.premultiply(eye.quaternion);m.quaternion.identity().slerp(q,phase);
   hand.visible=phase>.32;
   if(phase>.94)mug.tilt.value.set(.024*Math.sin(agora*4.5),.017*Math.sin(agora*5.3))
  }
  const min=.31+1.035*Math.pow(1-fill,1.46);
  flow=fill>0&&(press||manual>0)?clamp1((a-min)/.32):0;
  if(flow>0){
   let amount=Math.min(fill,dt*(.17+.54*flow)*flow);fill=Math.max(0,fill-amount);excess+=amount;
   swallow+=amount;
   if(swallow>.117){swallow-=.117;tone(203,.122,.44,0,71,'sine');tone(99,.156,.28,.058,148);tone(418,.081,.086,.053,122,'triangle')}
   if(excess>1.46){drunk=duracao;excess=0;tone(112,.69,.22,0,52)}
  }
  superficie(mug,fill,a);
  $('cervejaNivel').style.transform='scaleX('+fill+')';
  $('cervejaTexto').textContent=age<1.18?'Servindo…':fill<=0?'Saúde!':Math.ceil(fill*100)+'%   ·   '+Math.round(a*57.2958)+'°';
  $('cervejaHUD').hidden=false;
  document.body.dataset.cerveja=fill.toFixed(3);document.body.dataset.angulo=a.toFixed(2);
  if(fill<=0){
   if(!toast){parar();drinkCount++;document.body.dataset.bebidas=String(drinkCount);tone(135,.3,.36,0,82)}
   toast+=dt;
   if(toast>=.67){m.visible=false;m.remove(hand);mug=null;$('cervejaHUD').hidden=true}
  }
 }
 return {guardar(v){guardado=v;if(mug)mug.group.visible=!v},pedir,segurar,parar,ajustar,camera,desvio,update,ocupado:()=>!!mug,servindo:()=>!!mug&&age<1.22,tempo:()=>mug&&!origem?age:99,
 fator:()=>angle/1.53,pronto:()=>!!mug&&age>=1.18&&fill>0,pausa:()=>drunk>0};
}