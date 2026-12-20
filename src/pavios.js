// A ponta se curva, a raiz continua presa ao pavio. Uma malha para todas as chamas pequenas.
function pavios(T,world,sala,uniforms){
 const pos=[],ring=[],idx=[],profile=[[0,.003],[.048,.011],[.16,.0142],[.28,.014],[.44,.0113],[.61,.0079],[.78,.0043],[.901,.002],[1,.00017]];
 const base=new T.MeshStandardMaterial({metalness:.62,roughness:.35,color:0x5f3723});
 const sockets=[];
 sala.flames.forEach(([x,y,z,s,kind],i)=>{
   let origin=y-(kind?.039:.036)*s;
   if(kind){
    const cup=new T.CylinderGeometry(.02*s,.029*s,.015*s,8).toNonIndexed();
    cup.translate(x,origin-.0075*s,z);sockets.push(cup);
    const wick=new T.CylinderGeometry(.0028*s,.0036*s,.015*s,6).toNonIndexed();
    wick.translate(x,origin,z);sockets.push(wick);
    // Rebordos do vidro, bocal da mecha e travessas curvas em ferro escurecido.
    for(const [h,r,t] of [[-.031,.0325,.00115],[.033,.037,.0011],[-.038,.014,.0022]]){
      let band=new T.TorusGeometry(r*s,t*s,7,32).toNonIndexed();
      band.rotateX(Math.PI/2);band.translate(x,y+h*s,z);sockets.push(band)
    }
    for(let n=0;n<6;n++){
      let path=[];
      for(let k=0;k<=8;k++){
        let angle=(n+k/8)*Math.PI/3,dy=.014*Math.cos(k*Math.PI/4)-.016;
        let r=.0358+.08*dy;
        path.push(new T.Vector3(x+s*r*Math.sin(angle),y+s*dy,z+s*r*Math.cos(angle)));
      }
      sockets.push(new T.TubeGeometry(new T.CatmullRomCurve3(path),13,.00087*s,5,false).toNonIndexed());
    }
   }
   let k=pos.length/3;
   for(let j=0;j<profile.length;j++)for(let t=0;t<12;t++){
     let angle=t*Math.PI/6,h=profile[j][0];
     pos.push(x,origin,z);ring.push(angle,h,profile[j][1]*s,s);
     if(j){
       let u=k+12*j+t,v=k+12*j+(t+1)%12;
       idx.push(u-12,u,v,v,v-12,u-12);
     }
   }
 });
 const geo=new T.PlaneGeometry(1,1);
 geo.deleteAttribute('normal');geo.deleteAttribute('uv');
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));
 geo.setAttribute('ring',new T.BufferAttribute(new Float32Array(ring),4));
 geo.setIndex(idx);
 const v=`
 attribute vec4 ring;
 varying vec3 lume;
 uniform float uTime;uniform vec4 uConcerto,uBardo,uJanelaE,uJanelaD,uDimmer,uLumes,uNotas;varying float brilho,forca;varying vec3 filtro;
 void main(){
   float s=ring.w,h=ring.y;
   float seed=position.x*3.73+position.z*5.55+position.y*2.5;
   float t=uTime;
   float a=6.7*t+seed;
   float gust=.59*sin(a)+.29*sin(12.7*t+2.1*seed)+.12*sin(22.8*t+seed);
   float energy=.58*sin(5.7*t+seed)+.26*sin(13.1*t+seed*.53)+.16*cos(19.4*t+seed);
   vec2 radius=vec2(cos(ring.x),sin(ring.x));
   vec3 point=position;
   float onda=.5+.5*cos(1.570796*uConcerto.y-position.x*.8-position.z*.65);
   float lamp=step(2.,s);
   float ganho=mix(uLumes.x,uLumes.y,lamp)*mix(1.,smoothstep(.13,.79,mix(onda,1.-onda,lamp)),uDimmer.w);
   filtro=mix(uJanelaE.rgb,uJanelaD.rgb,step(0.,position.x));
   brilho=uConcerto.x*min(1.26,ganho*.77);
   forca=mix(1.,ganho*uDimmer.x,uConcerto.x);
   point.y+=h*s*brilho*(s>2.?.009:.119);radius*=1.+brilho*.44;
   point.xz+=radius*ring.z*(1.+.092*energy);
   point.xz+=h*h*s*vec2(.024*gust,.017*sin(a*1.13))+.004*s*vec2(sin(6.*h-a),cos(4.*h+a))*h;
   if(s>2.)point.y+=h*s*(.073+.011*energy);
   else point.y+=h*s*(.087+.015*energy);
   point=mix(position,point,smoothstep(.012,.35,forca));
   vec3 dir=normalize(cameraPosition-point);
   lume=vec3(h,abs(dot(dir.xz,radius)),energy);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(point,1.);
 }`;
 const f=`
 varying vec3 lume; uniform vec4 uConcerto,uBardo,uJanelaE,uJanelaD,uDimmer,uLumes,uNotas;varying float brilho,forca;varying vec3 filtro;
 void main(){
   float h=lume.x,c=lume.y;
   float core=smoothstep(.46,.99,c)*(1.-smoothstep(.25,.85,h));
   vec3 color=mix(vec3(1.73,.178,.008),vec3(3.98,1.31,.126),smoothstep(.03,.41,c));
   color=mix(color,vec3(5.42,3.63,1.35),core);
   color=mix(vec3(.05,.18,.54)*(.64+.46*c),color,smoothstep(.045,.212,h));
   color=mix(color,vec3(2.06,.26,.012),smoothstep(.59,1.,h));
   if(forca<.018)discard;
   color=mix(color,(.08+filtro)*length(color)*(.58+.19*brilho)+vec3(core)*.42,uConcerto.x*.91);
   color*=min(1.65,forca);
   gl_FragColor=vec4(color*(.90+.11*lume.z),1.);
 }`;
 const flames=new T.Mesh(geo,new T.ShaderMaterial({uniforms,vertexShader:v,fragmentShader:f,side:T.DoubleSide}));
 flames.name='fx:pavios';flames.frustumCulled=false;world.add(flames);
 if(sockets.length)world.add(new T.Mesh(T.mergeGeometries(sockets),base));
}
