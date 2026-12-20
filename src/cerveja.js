// Metros e segundos. Inclinação da superfície em X e Z. Não depende da câmera.
function oscilacaoCopo(){
 const h=1/180;
 let rest=0,t=0,x=0,z=-.255,vx=0,vz=0,sx=0,sz=0,dx=0,dz=0,imp=0;
 const radius=.066;
 function move(v){return Math.max(0,Math.min(1,v))}
 function estado(){return {x,z,sx,sz,t,alturaBorda:radius*Math.hypot(sx,sz)}}
 return {empurrar(){if(t>.7&&imp<.001)imp=.66},estado,
  atualizar(dt){
   rest+=Math.min(.15,Math.max(0,dt));
   while(rest>=h){
    rest-=h;t+=h;
    const q=move(t/.68),p=1-imp/.66;
    const ax=x,az=z;
    // Serviço na mesa e um empurrão lateral curto, com velocidade nula no início e no fim.
    x=.042*Math.sin(2*Math.PI*p)*Math.sin(Math.PI*p)**2;
    z=-.512*(1-q*q*(3-2*q))+.021*Math.sin(Math.PI*p)**2;
    imp=Math.max(0,imp-h);
    const ux=(x-ax)/h,uz=(z-az)/h;
    const gx=(vx-ux)/(9.81*h),gz=(vz-uz)/(9.81*h);
    vx=ux;vz=uz;
    // Oscilador amortecido integrado por Euler semi-implícito.
    const w=14.6;
    dx+=(w*w*(gx-sx)-4.75*dx)*h;dz+=(w*w*(gz-sz)-4.75*dz)*h;
    sx+=dx*h;sz+=dz*h;
    const a=Math.hypot(sx,sz);
    if(a>.246){
      sx*=.246/a;sz*=.246/a;
      let outward=Math.max(0,(dx*sx+dz*sz)/(.246*.246));
      dx-=1.17*outward*sx;dz-=1.17*outward*sz;
    }
   }
   return estado();
  }}
}

function cervejaria(T,world){
 const pi=Math.PI, tau=pi*2;
 const grupos=[], base=new T.MeshStandardMaterial({metalness:.78,roughness:.247,color:0xbd7730,envMapIntensity:1.53});
 const aro=new T.MeshStandardMaterial({metalness:.8,roughness:.213,color:0xffcc71,envMapIntensity:1.68});
 const escuro=new T.MeshStandardMaterial({metalness:.46,roughness:.485,color:0x52230d});
 const inside=new T.MeshStandardMaterial({color:0x6a3217,roughness:.81,side:T.DoubleSide});
 const ferro=new T.MeshStandardMaterial({color:0x645047,roughness:.39,metalness:.77,envMapIntensity:1.56});
 const noise=String.raw`
 float hash2(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
 }
 float smoothNoise(vec2 uv){
  vec2 i=floor(uv),q=fract(uv);q=q*q*(3.-2.*q);
  return mix(mix(hash2(i),hash2(i+vec2(1.,0.)),q.x),mix(hash2(i+vec2(0.,1.)),hash2(i+vec2(1.)),q.x),q.y);
 }
 `;
 const vertex=noise+String.raw`
 uniform float age,layer,nivel,incl,espuma; varying float molhado;uniform vec2 tilt;
 varying vec3 point;varying vec2 tex;
 void main(){
   vec3 p=position;
   float edge=smoothstep(.055,.066,length(p.xz));
   float slosh=dot(p.xz,tilt);
   float ripple=sin(p.x*81.+age*10.)*sin(p.z*99.-age*6.)*(.00025+.007*length(tilt));
   float full=nivel+incl*p.z+slosh+ripple;
   molhado=full-.019;
   float height=clamp(full+.00165*edge,.019,.19);
   float froth=.019+.010*exp(-.16*age)+.0052*(smoothNoise(p.xz*44.+age*.08)-.4)+.0021*smoothNoise(p.xz*178.-age*.19);
   froth*=espuma*smoothstep(-.001,.009,molhado);
   froth=min(froth,.205-height);
   float poca=smoothstep(-.012,.009,p.x+.44*p.z-.006+.012*sin(p.z*89.+age*.76)+.007*sin(p.x*122.+age*.62));
   froth*=mix(.04,1.,max(poca,edge));
   if(layer<.5)p.y=mix(.019,height+.00015,uv.y);
   else if(layer<1.5)p.y=height+.00048+froth*uv.y+.001*edge;
   else p.y=height+froth+p.y-.0011+.001*edge;
   point=p;tex=uv;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`;
 const fragment=noise+String.raw`
 uniform float layer,age;varying float molhado;uniform vec2 tilt;
 varying vec3 point;varying vec2 tex;
 float pearls(vec2 uv,float rise){
   vec2 id=floor(uv);vec2 q=fract(uv);
   float k=hash2(id);
   vec2 c=.17+.66*vec2(hash2(id+8.),k);
   float r=.037+.213*pow(hash2(id+11.1),2.);
   float d=length(q-c);
   return (1.-smoothstep(.54*r,r+.044,d))*smoothstep(.27,.53,k)*rise;
 }
 void main(){
   if(molhado<0.)discard;
   vec3 n=normalize(cross(dFdx(point),dFdy(point)));
   float h=tex.y;
   vec3 col;
   if(layer<.5){
    float aa=atan(point.x,point.z);
    float f=abs(cos(aa+.104));
    float g=sin(15.*aa);
    float sun=.67+.33*cos(aa*3.+1.75)+.07*g;
    float gld=.25+.50*pow(1.-h,1.95)+.25*pow(f,6.);
    vec3 edge=vec3(.135,.018,.003),honey=vec3(1.2,.405,.017),deep=vec3(.57,.094,.004);
    col=mix(edge,mix(deep,honey,gld),.31+.69*f)*sun;
    col+=vec3(.262,.094,.008)*pow(max(0.,cos(aa*5.6-.61)),12.)*pow(1.-h,1.61);
    col*=1.-.58*smoothstep(.80,1.,h);
    float gas=0.;
    for(int j=0;j<3;j++){
      float i=float(j);
      vec2 uv=vec2(aa*8.59437,point.y*130.)*(1.+i);
      uv.x+=.14*sin(point.y*61.+age*2.8+24.*i)+tilt.x*1.5*h;
      uv.y-=age*(4.1+3.7*i+hash2(vec2(floor(uv.x),i))*4.);
      gas+=pearls(uv,.59-.145*i);
    }
    col+=vec3(1.21,.67,.167)*gas*smoothstep(.01,.11,h);
    col+=vec3(.52,.195,.028)*smoothstep(.97,1.,h);
   }else{
    vec2 uv=point.xz+point.y*vec2(.39,.91);
    vec2 side=vec2(atan(point.x,point.z)*.066,point.y);
    float cap=smoothstep(.26,.87,abs(n.y));
    float fine=mix(smoothNoise(side*536.),smoothNoise(uv*592.),cap);
    float cluster=smoothNoise(uv*152.+vec2(age*.2,0.));
    float pores=mix(pearls(side*264.,1.),pearls(uv*281.,1.),cap);
    float light=clamp(.58+.42*dot(n,normalize(vec3(-.42,.73,.45))),.25,1.);
    col=mix(vec3(.62,.299,.072),vec3(1.45,1.148,.673),smoothstep(.01,.96,h));
    col*=light*(.78+.17*fine+.115*cluster-.243*pores);
    if(layer>1.5)col=vec3(1.31,1.066,.666)*light*(.86+.19*fine);
    float borda=smoothstep(.055,.066,length(point.xz));
    float nata=smoothstep(-.012,.009,point.x+.44*point.z-.006+.012*sin(point.z*89.+age*.76)+.007*sin(point.x*122.+age*.62));
    float ouro=max(nata,borda);
    vec3 reflexo=vec3(.98,.278,.015)*(.77+.18*cluster+.28*fine)+vec3(1.,.72,.26)*(.62*pores+.26*smoothstep(.35,.6,ouro));
    if(layer>1.5&&ouro<.54)discard;
    col=mix(reflexo,col,smoothstep(.29,.72,ouro));
   }
   gl_FragColor=vec4(col,1.);
 }`;
 // Perfil de revolução. Os anéis do topo compartilham a altura da borda.
 function corpo(raio){
   const g=new T.PlaneGeometry(1,1,96,22),v=g.attributes.position,uv=g.attributes.uv;
   for(let j=0;j<=22;j++)for(let i=0;i<=96;i++){
    const idx=j*97+i,a=i*tau/96;
    let r=j<3?raio:raio*(22-j)/19;
    v.setXYZ(idx,r*Math.sin(a),0,r*Math.cos(a));uv.setXY(idx,i/96,Math.min(1,j/3))
   }
   g.computeBoundingSphere();g.boundingSphere.radius=.27;return g
 }
 const coluna=corpo(.066),cabeca=corpo(.0664);
 let seed=3169;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const globules=[];
 for(let j=0;j<210;j++){
   let r=.064*Math.sqrt(rand()),a=tau*rand(),b=.0006+.0026*Math.pow(rand(),3);
   let g=new T.SphereGeometry(b,7,4).toNonIndexed();g.scale(1,.69,1);g.translate(r*Math.cos(a),b*.24,r*Math.sin(a));globules.push(g)
 }
 const head=T.mergeGeometries(globules);
 function criar(i){
   const group=new T.Group();group.name='Caneca '+(i+1);
   const x0=0,y0=1.14,z0=-3.23;
   group.position.set(x0,y0,z0);world.add(group);
   function put(geo,mat,y=0){
     const ob=new T.Mesh(geo,mat);ob.position.y=y;group.add(ob);return ob
   }
   function band(y,r,w,mat){
     let o=put(new T.TorusGeometry(r,w,10,72),mat,y);o.rotation.x=pi/2;return o
   }
   // Aduelas de carvalho, ferragens escuras, bordos de latão e rebites.
   const {PI,H,joint,stem,cube,oval,cord,finish}=oficina(T);
   put(new T.CylinderGeometry(.0668,.0668,.189,72,1,true),inside,.11);
   put(new T.CylinderGeometry(.077,.079,.019,48),escuro,.012);
   const carvalho=[0x9e501f,0x7e3915,0xab652b,0x854018,0x894620,0xa35021];
   for(let k=0;k<18;k++){
    let a=k*tau/18,x=Math.sin(a),z=Math.cos(a);
    cube(group,carvalho[(k*5+(k%5))%6],x*.0731,.106,z*.0731,.0256,.194,.0125,.0016,0,0,a);
    for(let q=0;q<4;q++){
     const grain=rand()*.017-.008,h=.05+.04*rand();
     const pts=Array.from({length:5},(_,i)=>{
      const b=grain+.00085*Math.sin(k+i*1.3+q);
      return [x*.07945+b*z,h+i*.0207,z*.07945-b*x]
     });
     cord(group,q%3?0x613119:0xb96e32,pts,[.00049,.00008],false,4)
    }
    if(!(k%2))for(let y of [.032,.178])oval(group,0xd39442,x*.082,y,z*.082,.0039,.0039,.0039,0,0,0,true)
   }
   for(const [y,r,w,m] of [[.006,.075,.0056,base],[.020,.081,.0018,aro],[.044,.081,.0019,base],[.166,.081,.0019,base],[.19,.081,.0019,aro],[.203,.073,.0064,base],[.207,.071,.0021,aro]])band(y,r,w,m);
   for(let y of [.032,.178])put(new T.CylinderGeometry(.0816,.0816,.024,64,1,true),ferro,y);
   const path=new T.CatmullRomCurve3([[.07,.163],[.111,.163],[.128,.137],[.123,.076],[.105,.055],[.069,.055]].map(([x,y])=>new T.Vector3(x,y,.001)));
   put(new T.TubeGeometry(path,42,.012,12,false),base);
   for(const y of [.055,.163])stem(group,0xe1a353,[.070,y,.001],[.091,y,.001],.018,.013,16,true);
   finish();
   let nivel={value:.153},incl={value:0},espuma={value:1},age={value:0},tilt={value:new T.Vector2()};
   [coluna,cabeca,head].forEach((g,n)=>{
     const mat=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,uniforms:{age,tilt,nivel,incl,espuma,layer:{value:n}},side:T.DoubleSide});
     let o=put(g,mat);o.frustumCulled=false;
   });
   let sim=oscilacaoCopo();
   return {get sim(){return sim},reiniciar(){sim=oscilacaoCopo();group.visible=true;group.quaternion.identity();tilt.value.set(0,0);nivel.value=.153;incl.value=0;age.value=0;espuma.value=1},x0,group,nivel,incl,espuma,tilt,avancar(dt){age.value+=dt},tick(dt){
    const s=sim.atualizar(dt);
    group.position.set(x0+s.x,y0,z0+s.z);age.value=s.t;tilt.value.set(s.sx,s.sz);
    return s;
   }}
 }
 return {
   servir(){let o=grupos.find(m=>!m.group.visible);if(o)o.reiniciar();else o=criar(grupos.length);if(!grupos.includes(o))grupos.push(o);return o.x0},
   ultimo(){return grupos[grupos.length-1]},
   mexer(){this.ultimo()?.sim.empurrar()},
   atualizar(dt){let s;for(const o of grupos)s=o.tick(dt);return s}
 };
}

function superficieDeCerveja(T){
 const clamp=T.MathUtils.clamp,clamp1=x=>clamp(x,0,1),ease=x=>(x=clamp1(x),x*x*(3-2*x));
 const slices=Array.from({length:32},(_,j)=>{let x=(j+.5)/16-1;return [x*.066,Math.sqrt(1-x*x)]});
 const weight=slices.reduce((s,c)=>s+c[1],0);
 return function superficie(mug,fill,angle){
  // Integra as alturas limitadas pelo fundo e pelo aro, inclusive perto da horizontal.
  if(!fill){mug.nivel.value=-.25;mug.incl.value=0;mug.espuma.value=0;return}
  let slope=Math.tan(Math.min(1.51,angle)),lo=.019-.066*slope,hi=.19+.066*slope;
  for(let k=0;k<14;k++){
   let h=(lo+hi)*.5,total=0;
   for(let j of slices)total+=clamp(h+j[0]*slope-.019,0,.171)*j[1];
   if(total/weight>fill*.134)hi=h;else lo=h
  }
  mug.nivel.value=!fill?-.25:(lo+hi)*.5;mug.incl.value=slope;
  mug.espuma.value=clamp1(fill*7)*(.97-.36*ease(angle));
 }
}
