// Perfis independentes para vidro soprado, conteúdo, menisco e trabalhos em metal.
function objetosDaCasa(T,world,sala){
 const {PI,H,V,joint,cube,ring,stem,loft,oval,cord,finish}=oficina(T);
 const vidros=joint(world),vinhos=joint(world),adornos=joint(world);
 const cobre=0xd69541;
 for(const lado of [-1,1]){
  for(const [x,y,z,parede] of [[1.805*lado,2.879,-4.978,-5.38],[3.62*lado,2.724,-3.02,-3.35]]){
   const j=joint(adornos,x,y,z);
   const d=parede-z;
   cube(j,0x302326,0,.16,d,.111,.434,.076,.015);
   for(let yy of [0,.32])oval(j,cobre,0,yy,d+.052,.019,.019,.011);
   cord(j,0x2d2523,[[0,.315,d],[0,.28,d*.43],[0,.119,.05],[0,.049,.04],[0,.016,0],[0,.055,-.026]],.021,true);
   stem(j,0x5e4931,[0,.043,d],[0,.213,d*.25],.014,.014,8,true);
   ring(j,cobre,0,.036,0,.04,.008,0,H)
  }
 }
 let indice=0;
 for(let [x,y,z,s,c] of sala.garrafas){
  const i=indice++,tipo=i%3;
  const w=[.048,.045,.051][tipo],ombro=[.165,.189,.138][tipo],gargalo=[.229,.226,.222][tipo];
  const k=tipo===2?1.028:1,vidro=[0x8ccfbb,0x96c1ad,0xb3cfcb,0xc8c99c][i%4];
  const cor=c===0x683029||c===0x7b2435||c===0xa63826?0x94142a:c===0x178e88||c===0x309b77||c===0x25663d||c===0x205543?0x21976a:i%2?0xcc5121:0xe9951a;
  const nivel=ombro*(.62+.42*((i*13)%29)/28);
  function perfil(obj,tom,pts){
   loft(obj,tom,pts.map(([h,r])=>[y+s*h,s*r,s*r,z,x]),24)
  }
  perfil(vidros,vidro,[[.002,.001],[.001,w*.78],[.008,w*.968],[.026,w],[ombro*.81,w*k],[ombro,w],[ombro+.013,w*.945],[gargalo-.017,.024],[gargalo,.016],[.282,.016],[.291,.021],[.305,.021],[.31,.019],[.31,.014],[.297,.013]]);
  perfil(vinhos,cor,[[.011,.001],[.011,w*.77],[.021,w*.91],[nivel-.004,w*.91],[nivel+.001,w*.912],[nivel-.001,w*.78],[nivel-.001,.0001]]);
  const j=joint(adornos,x,y,z);j.scale.setScalar(s);
  ring(j,0xffda95,0,nivel,0,w*.909,.00082,H);
  stem(j,0xa26436,[0,.285,0],[0,.323,0],.013,.015,12);
  stem(j,0xd89953,[0,.322,0],[0,.328,0],.015,.014,12);
  ring(j,cobre,0,.288,0,.019,.0017,H);
  if(i%3!==1){
   for(let g=0;g<3;g++)ring(j,0xb48b53,0,.264+g*.004,0,.017,.0021,H,0,false);
   const lacre=i%2?0x9b291c:0x733633;
   stem(j,lacre,[0,ombro+.008,w*.86],[0,ombro+.008,w+.003],.016,.014,14);
   cord(j,0xc8a370,[[-.009,.267,.015],[-.017,gargalo,.019],[-.002,ombro+.006,w]],.0016);
   cube(j,cobre,0,ombro+.009,w+.004,.01,.01,.002,.0005,.785,0,0,true)
  }
 }
 finish();
 for(let g of vidros.children){
  const m=g.material=new T.MeshStandardMaterial({transparent:true,opacity:.21,vertexColors:true,roughness:.094,metalness:.31,envMapIntensity:2.35,side:T.FrontSide,depthWrite:false});
  m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',[
   'float fres=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.4);',
   'diffuseColor.a=.16+.57*fres+.13*min(1.,length(outgoingLight));',
   'outgoingLight+=vec3(.106,.182,.153)*fres+vec3(.06,.082,.072)*pow(max(0.,dot(normal,normalize(vec3(.34,.58,.15)))),14.);',
   '#include <opaque_fragment>'].join('\n'))};
  g.renderOrder=2
 }
 for(let g of vinhos.children){
  const m=g.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.23,metalness:.08,envMapIntensity:.84,side:T.DoubleSide});
  m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',[
   'float liquor=pow(clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),1.75);',
   'outgoingLight=outgoingLight*(.55+.55*liquor)+diffuseColor.rgb*(.115+.32*liquor);',
   '#include <opaque_fragment>'].join('\n'))}
 }
 // Canecas que podem passar diretamente da mesa à mão do visitante.
 const tanque=cervejaria(T,world),lugares=[];
 function registrar(m,id){
  let p=new V();m.group.getWorldPosition(p);
  let dados={m,id,p,tempo:0};
  lugares.push(dados);m.group.userData.caneca=dados
 }
 for(const [x,y,z,id] of sala.canecas){
  tanque.servir();let m=tanque.ultimo();m.group.position.set(x,y,z);m.group.rotation.y=x>0?.32:-.36;
  registrar(m,id)
 }
 function avancar(dt,duelo){
  for(let l of lugares){
   if(l.id!==13)l.m.avancar(dt);
   if(l.tempo>0){
    l.tempo=Math.max(0,l.tempo-dt);
    if(!l.tempo||duelo&&l.id===13){l.tempo=0;l.m.group.visible=true}
   }
  }
 }
 function perto(personagem,ev,cam){
  const lista=lugares.filter(l=>l.tempo<=0&&l.m.group.visible&&Math.hypot(l.p.x-personagem.x,l.p.z-personagem.z)<2.58);
  if(ev){
   const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(2*ev.clientX/innerWidth-1,1-2*ev.clientY/innerHeight),cam);
   const hit=ray.intersectObjects(lista.map(l=>l.m.group),true)[0];
   if(!hit)return null;
   let o=hit.object;while(o&&!o.userData.caneca)o=o.parent;
   return o?.userData.caneca
  }
  let best=null,score=3;
  for(let l of lista){
   const v=l.p.clone();v.y+=.112;v.project(cam);
   let d=Math.hypot(v.x,v.y*.74)+.11*l.p.distanceTo(cam.position);
   if(v.z<1&&v.z>0&&Math.abs(v.x)<1.01&&v.y> -1.05&&d<score){score=d;best=l}
  }
  return best
 }
 return {perto,registrar,avancar}
}
