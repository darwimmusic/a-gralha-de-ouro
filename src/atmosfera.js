// Estúdio • luz recortada por vitral, oclusão em coordenadas do salão, campo térmico e faíscas.
// Mesmo sinal de convecção para a emissão, o banho de luz e a brasa dos troncos.
function atelier(T, renderer, world, eye, compact){
 const phase={value:0},flow={value:1},combustion=JSON.parse(document.getElementById('combustao').textContent);
 const wicks={value:new T.Vector2(1,1)},frame={value:0},fieldMap={value:null};
 const noiseField=document.createElement('canvas');noiseField.width=noiseField.height=256;
 const ctx=noiseField.getContext('2d'),im=ctx.createImageData(256,256),data=im.data;
 let seed=42674;function next(){return (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296}
 for(let i=0;i<65536;i++){data[4*i]=next()*256;data[4*i+3]=255}
 for(let y=0;y<256;y++)for(let x=0;x<256;x++)data[4*(y*256+x)+1]=data[4*(((y+17)&255)*256+((x+37)&255))];
 ctx.putImageData(im,0,0);
 const lut=new T.CanvasTexture(noiseField);lut.generateMipmaps=false;lut.minFilter=lut.magFilter=T.LinearFilter;lut.wrapS=lut.wrapT=T.RepeatWrapping;
 const ss=compact?768:1536,shade=new T.WebGLRenderTarget(ss,ss,{depthTexture:new T.DepthTexture(ss,ss)});
 const moon=String.raw`
  uniform sampler2D uShadow,uNoise;
  uniform vec4 uConcerto,uBardo,uJanelaE,uJanelaD,uDimmer,uLumes,uNotas;
  uniform float uTime,uBreath;
  float turb(vec3 p){
   vec3 i=floor(p), f=fract(p);f=f*f*(3.-2.*f);
   vec2 uv=i.xy+vec2(37.,17.)*i.z+f.xy;
   vec2 a=textureLod(uNoise,(uv+.5)/256.,0.).rg;
   return mix(a.x,a.y,f.z);
  }
  vec3 moonCoord(vec3 p){
   float z=p.z+5.665;
   return vec3((p.x+.417*z-2.68)/1.17+.5,(p.y+.615*z-1.36)/2.56,z/6.78);
  }
  float pane(vec2 uv){
   vec2 a=vec2((uv.x-.5)*1.17,uv.y*2.56);
   float rim=.576-length(vec2(a.x,max(a.y-1.975,0.)));
   float arch=1.-smoothstep(.0,.027,-rim);
   vec2 crossline=abs(fract((a.x+vec2(a.y,-a.y)*.508)*6.3+.5)-.5);
   float filigree=smoothstep(.001,.076,min(crossline.x,crossline.y));
   float mullion=smoothstep(.014,.026,abs(fract(uv.x*4.+.5)-.5));
   return arch*mix(.49,1.,filigree)*mix(.03,1.,mullion)*smoothstep(.012,.036,abs(a.y-1.975));
  }
  float insideShaft(vec3 a){
   return min(min(a.z,1.-a.z),min(min(a.x,1.-a.x),min(a.y,1.-a.y)));
  }
  float crossed(vec3 uv,vec2 ofs,float lado){
   return smoothstep(-.0011,.0004,textureLod(uShadow,vec2((clamp(uv.x+ofs.x,.001,.999)+lado)*.5,uv.y+ofs.y),0.).r-uv.z+.0029);
  }
  float moonLit(vec3 p){
   vec3 uv=moonCoord(p);float lado=uv.x<-.5?1.:0.;uv.x+=lado*(5.36/1.17);
   if(insideShaft(uv)<0.)return 0.;
   float result=0.;
   for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){
    vec2 q=vec2(float(i)*1.22,float(j)*.56)*(.002+.009*uv.z);
    result+=pane(uv.xy+q)*crossed(uv,q,lado);
   }
   return result*(1./9.)*(1.-.25*lado)*smoothstep(0.,.02,insideShaft(uv));
  }
`;
 const vetor=()=>({value:new Float32Array(4)});
 const shared={uDimmer:vetor(),uJanelaE:vetor(),uJanelaD:vetor(),uLumes:vetor(),uNotas:vetor(),uConcerto:{value:new Float32Array(4)},uBardo:{value:new Float32Array(4)},uWicks:wicks,uShadow:{value:shade.depthTexture},uTime:phase,uBreath:flow,uNoise:{value:lut}};
 function occlude(){
  let mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{lado:{value:0}},vertexShader:'uniform float lado;void main(){vec3 p=(modelMatrix*vec4(position,1.)).xyz;float z=p.z+5.665;gl_Position=vec4((p.x+.417*z-2.68+lado*5.36)/.585,(p.y+.615*z-2.64)/1.28,z/3.39-1.,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(1.);}'});
  const cache=[];
  world.traverse(o=>{if(o.isMesh){cache.push([o,o.frustumCulled,o.visible]);o.frustumCulled=false;if(o.name==='04|window'||o.name.startsWith('fx:'))o.visible=false;}});
  world.overrideMaterial=mat;
  for(let lado of [0,1]){
   shade.viewport.set(ss*.5*lado,0,ss*.5,ss);shade.scissor.copy(shade.viewport);shade.scissorTest=true;
   mat.uniforms.lado.value=lado;mat.uniformsNeedUpdate=true;
   renderer.setRenderTarget(shade);renderer.render(world,eye);renderer.setRenderTarget(null)
  }
  world.overrideMaterial=null;
  for(let [o,c,v] of cache){o.frustumCulled=c;o.visible=v}
  mat.dispose()
 }
 const airUniforms={...shared,uCampo:fieldMap,uStep:frame,sceneColor:{value:null},sceneZ:{value:null},fromEye:{value:new T.Matrix4()},pinhole:{value:new T.Vector2()},nearFar:{value:new T.Vector2(eye.near,eye.far)},quality:{value:1}};
 const vs='varying vec2 screen;void main(){screen=uv;gl_Position=vec4(position.xy,0.,1.);}';
 const fs=moon+`
 varying vec2 screen;
 uniform sampler2D sceneColor,sceneZ;
 uniform mat4 fromEye;
 uniform vec2 pinhole,nearFar;
 uniform float quality;
 vec2 clipBox(vec3 eye,vec3 d,vec3 low,vec3 high){
   vec3 inv=1./(d+vec3(.0000001)),a=(low-eye)*inv,b=(high-eye)*inv;
   vec3 l=min(a,b),h=max(a,b);
   return vec2(max(0.,max(max(l.x,l.y),l.z)),min(min(h.x,h.y),h.z));
 }
 uniform sampler2D uCampo;
 uniform float uStep;
 vec3 cell(vec2 uv,float iz,float f){
   vec2 tile=vec2(mod(f,8.)*5.+mod(iz,5.),floor(f/8.)*4.+floor(iz/5.));
   vec2 sizeTile=vec2(textureSize(uCampo,0))/vec2(40.,36.);
   vec2 xy=(tile+(.5+uv*(sizeTile-1.))/sizeTile)/vec2(40.,36.);
   return textureLod(uCampo,xy,0.).rgb;
 }
 vec3 sampleField(vec3 uvw,float f){
   float z=uvw.z*19.,d=floor(z);
   return mix(cell(uvw.xy,d,f),cell(uvw.xy,min(19.,d+1.),f),fract(z));
 }
 vec3 hearth(vec3 col,vec3 ro,vec3 rd,float stopAt,float dith){
   vec3 base=ro-vec3(-4.919,.255,-.61);
   vec2 range=clipBox(base,rd,vec3(-.288,0.,-.688),vec3(.288,1.31,.688));
   range.y=min(range.y,stopAt);
   if(range.y<=range.x)return col;
   float dt=(range.y-range.x)/ceil(quality*46.);
   float a0=floor(uStep),a1=mod(a0+1.,72.);
   vec3 cloud=vec3(0.);float transmit=1.;
   for(int i=0;i<46;i++){
     float ds=range.x+(float(i)+.29+.42*dith)*dt;
     if(ds>=range.y||transmit<.008)break;
     vec3 p=base+rd*ds;
     vec3 uvw=clamp(vec3(.5-p.z/1.376,p.y/1.31,.5+p.x/.576),0.,1.);
     vec3 field=mix(sampleField(uvw,a0),sampleField(uvw,a1),fract(uStep));
     float heat=field.b;
     vec3 hue=mix(vec3(1.38,.044,.003),vec3(3.55,.54,.012),smoothstep(.04,.55,heat));
     hue=mix(hue,vec3(5.2,2.65,.46),smoothstep(.52,1.,heat));
     hue=mix(hue,hue*(.23+uLumes.w)*(.56+uJanelaE.rgb),uConcerto.x);
     // A turbulência afeta apenas a fumaça acima da lenha.
     float ks=field.g*7.7;
     if(p.y>.40 && field.g>.002){
       vec3 rise=p*vec3(9.,6.,9.)-vec3(.11*uTime,3.21*uTime,0.);
       float eddy=turb(rise);
       float lace=turb(rise*2.13+vec3(eddy*2.,-.79*uTime,1.74*eddy));
       float whorl=smoothstep(.18,.83,eddy*.67+lace*.33);
       ks*=mix(1.,.32+1.33*whorl,smoothstep(.40,.79,p.y));
     }
     float kf=field.r*9.5;
     float k=kf+ks;
     float a=1.-exp(-dt*k);
     vec3 smoke=mix(vec3(.27,.125,.06)*uBreath,vec3(.124,.118,.129),smoothstep(.36,.93,p.y));
     smoke*=.64+.46*(1.-field.g);
     cloud+=transmit*a*(hue*kf+ks*smoke)/max(k,.0001);
     transmit*=1.-a;
   }
   return col*transmit+cloud;
 }
 void main(){
   vec2 sp=screen*2.-1.;vec3 ray=(fromEye*vec4(sp*pinhole,-1.,0.)).xyz;
   vec3 origin=fromEye[3].xyz;
   float depth=texture2D(sceneZ,screen).r;
   float maxdist=length(ray)*nearFar.x/(1.-depth*(1.-nearFar.x/nearFar.y));
   vec3 rd=normalize(ray);
   float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
   vec3 color=texture2D(sceneColor,screen).rgb;
   color=hearth(color,origin,rd,maxdist,noise);
   vec3 s0=moonCoord(origin),s1=moonCoord(origin+rd)-s0;
   for(int k=0;k<2;k++){
   float lado=float(k);s0.x+=lado*(5.36/1.17);
   vec2 se=clipBox(s0,s1,vec3(0.),vec3(1.));se.y=min(maxdist,se.y);
   if(se.y>se.x){
    float amount=0.;
    float dx=(se.y-se.x)/12.;
    for(int i=0;i<12;i++){
     vec3 p=s0+s1*(se.x+dx*(float(i)+noise));
     float air=smoothstep(0.,.051,insideShaft(p));
     amount+=air*crossed(p,vec2(0.),lado)*pane(p.xy)*(1.-.63*p.z);
    }
    vec4 janela=mix(uJanelaD,uJanelaE,lado);
    vec3 fria=vec3(.038,.108,.212)*mix(.53,.396,lado);
    vec3 projetor=(janela.rgb+.055)*janela.w*(.155+.107*uDimmer.y);
    color+=mix(fria,projetor,uConcerto.x)*amount*dx;
   }
   }
   if(uConcerto.x>.001){
    float acesa=uConcerto.x;
    // A névoa é integrada até o primeiro objeto. O piso ganha um estrato baixo
    // móvel, enquanto o contraluz das janelas altas alcança o palco.
    vec2 trecho=clipBox(origin,rd,vec3(-5.84,.035,-5.77),vec3(5.84,4.6,5.77));
    trecho.y=min(trecho.y,maxdist);
    float nevoa=0.;vec3 brilho=vec3(0.);
    if(trecho.y>trecho.x){
     float passo=(trecho.y-trecho.x)/9.;
     float tempo=uBardo.w;
     for(int i=0;i<9;i++){
      float d=trecho.x+(float(i)+noise)*passo;
      vec3 p=origin+rd*d;
      float eddy=turb(p*vec3(.94,1.56,.77)+tempo*vec3(.108,.031,-.075));
      float poeira=(.15+.86*eddy)*(.0075+.092*(1.-smoothstep(.06,.98,p.y+.56*(eddy-.5))));
      nevoa+=passo*poeira;
      float lado=step(0.,p.x);
      vec4 gel=mix(uJanelaE,uJanelaD,lado);
      float dz=5.71-p.z;
      vec2 uv=vec2(.5+(abs(p.x)-3.74+dz*.19)/1.01,(p.y+dz*.69-1.5)/2.18);
      if(dz>.01&&dz<4.92&&min(uv.x,uv.y)>0.&&max(uv.x,uv.y)<1.){
       float feixe=pane(uv)*smoothstep(0.,.08,min(min(uv.x,uv.y),1.-max(uv.x,uv.y)))*(1.-smoothstep(3.26,4.92,dz));
       brilho+=gel.rgb*gel.w*passo*feixe*(.038+.057*eddy);
      }
      // Recortes laterais sobre os músicos, a ceia e o jogo de dados.
      float dx=5.69-abs(p.x);
      float janela=p.x>0.?(p.z>1.7?4.95:-.53):(p.z>2.7?3.43:1.97);
      vec2 lateral=vec2(.5+(p.z-janela+.32*dx)/1.27,(p.y+.59*dx-1.32)/2.5);
      if(dx>0.&&dx<4.1&&min(lateral.x,lateral.y)>0.&&max(lateral.x,lateral.y)<1.){
       float fase=floor((janela+6.)*.58);
       float chase=mix(.76,smoothstep(-.54,.57,cos(1.5708*uConcerto.y-1.44*fase+3.14159*lado)),uDimmer.w);
       brilho+=gel.rgb*passo*chase*pane(lateral)*(.027+.068*eddy)*(1.-smoothstep(1.67,4.08,dx));
      }
     }
     float ext=exp(-nevoa*uDimmer.y*acesa*1.78);
     vec3 fumaca=mix(uJanelaE.rgb,uJanelaD.rgb,.5+.37*rd.x)*.135+.014;
     color=color*ext+fumaca*(1.-ext)+acesa*brilho*uDimmer.y;
    }
    float dentro=1.-smoothstep(5.78,6.96,origin.x);
    // Persiste uma luz baixa para enxergar a sala nas quedas, sem afetar o HUD.
    color*=mix(1.,.067+.933*uDimmer.x,acesa*dentro);
   }
   gl_FragColor=vec4(color,1.);
 }`;
 const plane=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:airUniforms,vertexShader:vs,fragmentShader:fs,depthWrite:false,depthTest:false}));plane.frustumCulled=false;
 function compose(cam,raw,dest,reflect){
  const u=airUniforms,m=cam.projectionMatrix.elements;
  u.pinhole.value.set(1/m[0],1/m[5]);u.fromEye.value.copy(cam.matrixWorld);u.quality.value=reflect?(compact?.29:.48):compact?.59:1;
  u.sceneColor.value=raw.texture;u.sceneZ.value=raw.depthTexture;
  renderer.setRenderTarget(dest);renderer.render(plane,cam)
 }

 // Geometria em lotes. A mesma trajetória de cada partícula vale para a imagem normal e a espelhada.
 function sprites(sala,maps){
  fieldMap.value=maps.campo;
  pavios(T,world,sala,shared);
  let buffers=[];
  function particle(x,y,z,s,kind,lift=0,r=0,id=next()){
   let geo=new T.PlaneGeometry(1,1).toNonIndexed(),n=geo.attributes.position.count;
   let p=[],params=[];
   for(let k=0;k<n;k++){p.push(x,y,z);params.push(id,s,kind,r)}
   geo.setAttribute('orig',new T.BufferAttribute(new Float32Array(p),3));
   geo.setAttribute('life',new T.BufferAttribute(new Float32Array(params),4));
   geo.setAttribute('lift',new T.BufferAttribute(new Float32Array(n).fill(lift),1));buffers.push(geo);
  }
  // Um lote GPU para centelhas, halos e pó. Posições iniciais vêm do bake.
  let n=0;
  for(let [x,y,z,s,k] of sala.flames){
   particle(x,y,z,s,k,0,n*2.39);n++;
  }
  for(let [seed,x,z,lift,size,speed] of combustion.sparks)
   particle(-4.919+x,.435+seed*.097,-.61+z,size,2,lift,speed,seed);
  for(let j=0;j<(compact?58:117);j++)particle((j%2?2.68:-2.68)+(next()-.5)*1.16,1.36+2.49*next(),-5.665+next()*5.67,next(),3);
  const v=`
  uniform vec4 uConcerto,uBardo,uJanelaE,uJanelaD,uDimmer,uLumes,uNotas;attribute vec4 life;attribute vec3 orig;attribute float lift;uniform float uTime;
  varying vec2 q;varying vec4 params;
  void main(){
   vec3 center=orig;float id=life.x,size=life.y,k=life.z,r=life.w;
   float a=uTime*mix(5.3,8.5,id)+id*293.;
   float pulse=.6*sin(a)+.3*sin(a*1.822)+.1*sin(4.73*a);
   float age=0.;vec2 sc;
   if(k<1.5){
    center.y+=.005*size;
    center+=normalize(cameraPosition-center)*.009;
    float onda=.5+.5*cos(1.570796*uConcerto.y-orig.x*.8-orig.z*.65);
    float energia=mix(uLumes.x,uLumes.y,step(.5,k));
    float pulsoLocal=mix(1.,smoothstep(.13,.79,k>.5?1.-onda:onda),uDimmer.w);
    pulse+=uConcerto.x*(onda+energia);
    sc=vec2(size*(.205+.017*pulse))*mix(1.,(.36+energia*.84)*pulsoLocal*uDimmer.x,uConcerto.x);
   }else if(k<2.5){
    age=fract(id+uTime*r/3.);
    float h=age*(1.47-.47*age);
    center.y+=lift*h;
    center.z+=h*.083*sin(id*128.+5.*age)+sin(17.*age+id*33.)*.016;
    center.x+=.077*age*cos(age*7.+id*73.);
    sc=vec2(.010,.026)*size*(1.-.52*age);
   }else{
    float d=center.z+5.665;
    center.x+=-.417*d+.035*sin(a*.128);
    center.y+=-.615*d+.047*cos(a*.09);
    sc=vec2(.004+size*.008);
   }
   vec4 v=modelViewMatrix*vec4(center,1.);
   q=uv-.5;params=vec4(age,k,pulse,id);
   v.xy+=q*sc;
   if(k>1.5&&k<2.5)v.x+=q.y*sc.y*.27*sin(age*15.+id*33.);
   gl_Position=projectionMatrix*v;
  }`;
  const f=`
   uniform vec4 uConcerto,uBardo,uJanelaE,uJanelaD,uDimmer,uLumes,uNotas;
   varying vec2 q;varying vec4 params;
   void main(){
    float age=params.x,k=params.y,p=params.z;
    vec3 col;float dist=length(q);
    if(k<1.5)col=vec3(.39,.117,.014)*exp(-8.8*dist)*(1.+.22*p)*(1.-smoothstep(.36,.50,dist));
    else if(k<2.5){
     float fade=(1.-smoothstep(.44,1.,age))*smoothstep(.025,.132,age);
     col=vec3(5.1,1.94-1.58*age,.055)*fade*(1.-smoothstep(.035,.47,dist))*(1.+.32*p);
    }else col=vec3(.61,.81,1.)*(1.-smoothstep(.09,.5,dist))*(.223+.17*p);
    if(k<1.5)col=mix(col,(.016+mix(uJanelaE.rgb,uJanelaD.rgb,.5+.5*cos(params.w*47.)))*length(col)*1.52,uConcerto.x);
    if(k>2.5)col*=mix(vec3(1.),(.19+uJanelaD.rgb+uJanelaE.rgb)*uDimmer.x,uConcerto.x);
    gl_FragColor=vec4(col,1.);
   }`;
  let a=new T.Mesh(T.mergeGeometries(buffers),new T.ShaderMaterial({vertexShader:v,fragmentShader:f,uniforms:shared,depthWrite:false,transparent:true,blending:T.AdditiveBlending}));
  a.frustumCulled=false;a.name='fx:fagulhas';world.add(a)
 }
 function update(t){
  phase.value=t;
  let f=frame.value=(t*combustion.fps)%72,i=Math.floor(f),a=combustion.flux;
  flow.value=.24+.76*(a[i]+(a[(i+1)%72]-a[i])*(f-i));
  wicks.value.set(1+.082*Math.sin(5.7*t)+.051*Math.sin(13.1*t+.71),1+.103*Math.sin(4.4*t+.51)+.049*Math.cos(10.12*t));
  return flow.value
 }
 return {occlude,compose,sprites,update,shared,moon}
}
