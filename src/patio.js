// Céu celeste contínuo e vegetação com silhuetas variadas. Sem textura panorâmica.
function noite(T,scene,eye,air,lamp){
 const {PI,H,V,joint,cube,ring,stem,cord,oval,finish,put}=oficina(T);
 const time={value:0},sky=new T.Mesh(new T.SphereGeometry(24,52,32),new T.ShaderMaterial({
 side:T.DoubleSide,depthWrite:false,uniforms:{tempo:time},
 vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`
 varying vec3 d;uniform float tempo;
 float hash(vec2 p){vec3 h=fract(p.xyx*vec3(.1031,.11369,.13787));h+=dot(h,h.yzx+19.19);return fract((h.x+h.y)*h.z);}
 float n(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),u.x),u.y);}
 float fbm(vec2 p){float f=0.,a=.5;for(int i=0;i<6;i++){f+=a*n(p);p=mat2(1.54,1.32,-1.32,1.54)*p+3.5;a*=.5;}return f;}
 float star(vec2 p){vec2 i=floor(p);float x=hash(i);return smoothstep(.957,1.,x)*(1.-smoothstep(.008,.032+hash(i+34.)*.072,length(fract(p)-.14-.7*vec2(hash(i+2.),hash(i+4.)))))*(.75+.22*sin(tempo*1.6+305.*x));}
 void main(){
  vec3 v=normalize(d);float y=max(0.,v.y);
  vec3 m=normalize(vec3(.417,.615,-1.));float l=distance(v,m);
  vec3 col=mix(vec3(.205,.154,.223),vec3(.029,.071,.165),smoothstep(-.02,.38,y));
  col=mix(col,vec3(.0025,.009,.046),smoothstep(.24,.87,y));
  vec2 sphere=v.xz/(y+1.);
  float milky=pow(max(0.,1.-abs(dot(v,normalize(vec3(-.52,.29,.78))))),9.)*fbm(sphere*11.);
  col+=vec3(.043,.057,.135)*milky;
  col+=(.62*star(sphere*131.)+star(sphere*216.+22.)*.43+star(sphere*360.)*.29)*vec3(.94,.94,1.)*smoothstep(.16,.51,y);
  col+=vec3(.33,.55,.96)*(.46*exp(-l*8.)+.48*exp(-l*35.));
  vec2 moon=(v.xy-m.xy)/.052;float marble=fbm(moon*4.);
  float face=1.-smoothstep(.049,.051,l);
  col=mix(col,vec3(1.4,1.55,1.67)*(.42+.84*marble),face);
  vec2 p=v.xz/(y+.156)*vec2(1.65,2.07)+vec2(.005*tempo,.74);
  float cloud=fbm(p+fbm(p*1.7-.006*tempo)*.64);
  float a=smoothstep(.455,.736,cloud)*smoothstep(.89,.45,y);
  vec3 shade=mix(vec3(.036,.042,.088),vec3(.129,.157,.249),.57+.34*sin(v.x*6.));
  col=mix(col,shade+vec3(.34,.49,.85)*exp(-l*4.2)*(.44+fbm(p*6.)),a*.86);
  gl_FragColor=vec4(col,1.);
 }`.replace('smoothstep(.89,.45,y)','(1.-smoothstep(.45,.89,y))')}));
 sky.name='fx:ceu';scene.add(sky);sky.position.copy(eye.position);
 let seed=7241;const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),between=(a,b)=>a+(b-a)*r();
 const pines=joint(scene),herbs=joint(scene),iron=0x332725,brass=0x925627;
 // Agulhas e heras são folhas em malha, não painéis que acompanham a câmera.
 let pos=[],col=[];
 function tri(a,b,c,color,k){
  pos.push(...a,...b,...c);const v=new T.Color(color);
  for(let f of [.66,.95,1.21])col.push(v.r*f*k,v.g*f*k,v.b*f*k)
 }
 function leaf(a,b,w,c,f){
  const mid=a.map((q,i)=>q*.45+b[i]*.55),l=[mid[0]+w[0],mid[1]+w[1],mid[2]+w[2]],h=[mid[0]-w[0],mid[1]-w[1],mid[2]-w[2]];
  tri(a,l,b,c,f);tri(a,b,h,c,f*.84)
 }
 function flush(name,sw){
  const g=new T.BoxGeometry().toNonIndexed();g.deleteAttribute('uv');g.deleteAttribute('normal');
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(col),3));g.computeVertexNormals();
  const m=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.93,emissive:0x050d11});
  m.onBeforeCompile=sh=>{sh.uniforms.tVento=time;sh.vertexShader='uniform float tVento;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.x+=sin(position.x*2.+position.z+position.y*1.13+tVento*1.4)*'+sw+';');};m.customProgramCacheKey=()=>name;
  let ob=new T.Mesh(g,m);ob.name=name;scene.add(ob);pos=[];col=[]
 }
 for(let i=0;i<59;i++){
  const x=i<25?between(13.81,19):between(.4,19),z=i<25?between(-13,9):i%2?-between(11.4,16.2):between(7.7,13),h=between(3.5,9.5);
  stem(pines,0x312420,[x,-.5,z],[x,h,z],.198,.027,8);
  for(let k=0;k<15;k++){
   const y=h*(.29+k*.047),L=h*(.03+.174*(1-k/15)),ang=k*2.37;
   for(let j=0;j<7;j++){
    const a=ang+j*.898,radius=L*between(.53,1.17),X=x+Math.cos(a)*radius,Z=z+Math.sin(a)*radius;
    let A=[x,y+h*.11,z],B=[X,y-.14*radius,Z];
    let w=[Math.sin(a)*radius*.44,.02,-Math.cos(a)*radius*.44];
    leaf(A,B,w,k%3?0x264941:0x1b423f,between(.43,.89));
    for(let q=0;q<4;q++){
     const d=(q%2?1:-1)*.41,t=between(.37,.86);
     leaf([x+(X-x)*t,y+.26*(1-t),z+(Z-z)*t],[X+d*w[0],B[1]-.38*L*r(),Z+d*w[2]],[w[0]*.31,-.08,w[2]*.31],0x315346,between(.37,.93))
    }
   }
  }
 }
 flush('Pinhal','(.009*max(position.y-1.,0.))');
 for(let i=0;i<850;i++){
  let x=between(6.3,12.72),z=between(-9.77,5.72);
  if(i%3===0){x=between(12.48,12.78)}
  else if(i%3===1){z=i%2?between(-9.86,-9.28):between(5.31,5.74)}
  else{x=9.49+between(-.19,.22);z=between(-9.72,1.32)}
  const size=between(.098,.52);
  for(let k=0;k<9;k++){
   const a=k*2.4,dx=Math.sin(a),dz=Math.cos(a),t=size*r(),radius=size*.079;
   leaf([x,-.008,z],[x+dx*t,size*between(.32,1.22),z+dz*t],[dz*radius,.015,-dx*radius],[0x748540,0x27573d,0x385328,0x456e43][k%4],between(.58,1.3))
  }
  if(i%8===0)for(let j=0;j<6;j++){
   const a=PI*j/3;
   leaf([x,size*.8,z],[x+.039*Math.sin(a),size*.84,z+.039*Math.cos(a)],[.013*Math.cos(a),.009,-.013*Math.sin(a)],i%16?0xe5bd69:0xd3bcd9,1)
  }
 }
 for(let i=0;i<62;i++){
  let x=i<18?between(6.3,12.65):12.76,z=i<18?-9.738:between(-9.38,5.37),y=i<18?2.78:2.21,sz=between(.47,1.99);
  for(let k=0;k<21;k++){
   let dx=i<18?.071*Math.sin(k*.42):-.038,dz=i<18?.042:.078*Math.sin(k*.42),h=y-sz*k/21;
   let a=[x+dx,h,z+dz],b=[x+dx*2+(i<18?(k%2?1:-1)*.078:-.076),h-.109,z+dz*2+(i>=18?(k%2?1:-1)*.086:.06)];
   leaf(a,b,i<18?[.069,.023,.007]:[-.015,.016,.067],k%2?0x355729:0x678339,1)
  }
 }
 flush('Folhas','(.015*min(1.,position.y*4.))');
 const lamps=[];
 for(let [x,y,z] of [[6.35,1.97,1.34],[12.59,2.1,2.3],[9.5,2.17,-5.51],[9.61,2.17,5.58],[6.28,2.08,-8.09],[12.62,2.02,-7.71]]){
  let base=joint(herbs,x,y,z);
  stem(base,0x60301b,[0,-y,0],[0,-.064,0],.059,.073);
  for(let h of [-.67,-.36,-.245,-.09])ring(base,h===-.36?brass:iron,0,h,0,h>-.4?.118:.079,.015,H);
  for(let j=0;j<8;j++){
    let a=j*PI/4;stem(base,iron,[.067*Math.cos(a),-.39,.067*Math.sin(a)],[.137*Math.cos(a),0,.137*Math.sin(a)],.017)
  }
  stem(base,0x261b15,[0,-.316,0],[0,-.078,0],.079,.106);
  let L=lamp(x,y+.2,z,0xff8437,4.6,3.84);lamps.push(L);
  for(let j=0;j<4;j++){
   const mat=new T.ShaderMaterial({uniforms:{...air.shared,t:time,seed:{value:j*1.79+x}},side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`uniform float t,seed;uniform vec4 uConcerto,uBardo,uJanelaE,uJanelaD,uDimmer,uLumes,uNotas;varying vec2 st;void main(){st=uv;vec3 v=position; v.x+=.052*uv.y*uv.y*sin(seed+6.3*t+uv.y*3.);v.y+=uv.y*uConcerto.x*uLumes.z*.19;v.y+=uv.y*.052*(sin(seed+5.*t)+.63*cos(seed+8.31*t));gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);}`,
    fragmentShader:`varying vec2 st;uniform float t,seed;uniform vec4 uConcerto,uBardo,uJanelaE,uJanelaD,uDimmer,uLumes,uNotas;void main(){float h=st.y;float u=st.x-.5+.098*sin(h*8.-t*7.+seed)+.033*sin(21.*h-t*9.);
    float q=1.-smoothstep(.045,.49,abs(u)/max(.001,1.-h*.88));q*=smoothstep(.0,.18,h)*(1.-smoothstep(.48,.998,h));
    float chase=.5+.5*cos(1.570796*uConcerto.y+floor(seed*.25));
    float power=mix(1.,uDimmer.x*uLumes.z*mix(1.,smoothstep(.06,.71,chase),uDimmer.w),uConcerto.x);
    vec3 calor=mix(vec3(2.3,.19,.005),vec3(3.,1.94,.27),q*q*(1.-h));
    vec3 arco=mix(uJanelaE.rgb,uJanelaD.rgb,chase);
    gl_FragColor=vec4(mix(calor,(arco+.12)*length(calor),uConcerto.x*.86),q*.88*min(1.2,power));}`});
   let mesh=new T.Mesh(new T.PlaneGeometry(.331,.686,7,18),mat);mesh.position.y=.22;mesh.rotation.y=j*PI/4;base.add(mesh)
  }
 }
 // O pátio se estende além da alvenaria. Completar o muro baixo e o madeiramento do tiro.
 const viga=0x5b351e, cobre=0xc08346, palha=0x995a2b, arvore=0x374736;
 for(let i=0;i<21;i++){
  const z=-6.03-i*.195;
  cube(herbs,i%2?0x64452f:0x4e3325,6.01,1.22,z,.134,2.48+r()*.19,.193,.008);
 }
 for(let j of [.37,1.97])cube(herbs,viga,6.08,j,-7.987,.166,.152,4.18,.014);
 for(let z of [-6.16,-7.98,-9.85])cube(herbs,viga,6.07,1.32,z,.239,2.66,.19,.015);
 for(let [x,z,cor] of [[7.75,-8.5,0x9e3022],[11.25,-6.03,0x205054]]){
  // Bandeirola com debrum e recorte em V, presa às travessas dos dois alvos.
  const atr=joint(herbs,x,0,z-.47);
  for(let s of [-1,1]){
   cube(atr,viga,1.07*s,1.34,0,.109,2.71,.117,.013);
   stem(atr,cobre,[1.07*s,2.69,0],[1.07*s,2.85,0],.083,.009,8,true);
   stem(atr,viga,[1.07*s,2.59,0],[1.37*s,2.59,0],.027);
   for(let k=-5;k<=5;k++)cube(atr,Math.abs(k)===5?0xd19447:cor,1.222*s+k*.024,2.13-Math.abs(k)*.011,.015,.025,.882+.022*Math.abs(k),.022,.002);
   cube(atr,0xe3bb74,1.222*s,2.17,.034,.116,.116,.012,.002,.785);
   cube(atr,cor,1.222*s,2.17,.042,.063,.063,.009,.001,.785);
   for(let y of [1.81,2.44])cube(atr,cobre,1.222*s,y,.033,.251,.019,.017);
   for(let j=0;j<3;j++){
    const f=joint(atr,s*(.428+.374*j),.189,.022,between(-.07,.07));
    cube(f,palha,0,0,0,.383,.366,.55,.062);
    for(let k of [-1,1])cube(f,0x59391e,k*.112,0,0,.022,.37,.554,.005);
    for(let m=0;m<25;m++)cube(f,m%2?0xde9e47:0x724222,between(-.133,.133),between(-.135,.135),.277,.102,.005,.005,.001,between(-.19,.19));
   }
  }
 }
 for(let i=0;i<79;i++){
  let x=i%2?12.74:9.51,z=between(-9.24,1.06);
  oval(herbs,i%3?0x4e4e44:arvore,x+between(-.11,.12),.014,z,between(.052,.168),between(.05,.217),between(.076,.22),r(),r(),r());
 }
 for(let j=0;j<20;j++){
  let x=between(.3,19),h=between(2.6,5.56),z=between(-14.7,-12.86);
  stem(herbs,j%2?0x354154:0x2c3846,[x,-.96,z],[x+.21,h,z],between(1.8,3.19),.04,6)
 }
 // Estacas e ferros fixam as quatro lanternas das baias.
 for(const [x,y,z,back] of [[8.625,2.18,-8.43,-8.97],[12.125,2.18,-5.96,-6.5],[7.75,2.13,5.54,5.82],[11.25,2.13,5.54,5.82]]){
  const yo=y+(back>0?.308:.278);
  stem(herbs,iron,[x,0,back],[x,yo+.06,back],.047,.036);
  stem(herbs,iron,[x,yo+.05,back],[x,yo+.05,z],.018);
  stem(herbs,iron,[x,yo+.07,z],[x,yo,z],.016);
  stem(herbs,iron,[x,yo-.25,back],[x,yo+.05,(back+z)*.5],.012)
 }

 finish();
 return (t)=>{time.value=t;sky.position.copy(eye.position);
  const {uConcerto:c,uDimmer:d,uLumes:l,uJanelaE:e,uJanelaD:g}=air.shared;
  for(let i=0;i<lamps.length;i++){
   let f=.5+.5*Math.cos(1.570796*c.value[1]+i*1.42),v=i%2?e.value:g.value;
   let brilho=(1-c.value[0])+c.value[0]*d.value[0]*l.value[2]*(d.value[3]?Math.min(1.22,Math.max(0,1.72*f-.22)):1);
   const ob=lamps[i];
   ob.color.set(0xff8437);
   ob.color.r+=(v[0]-ob.color.r)*c.value[0];ob.color.g+=(v[1]-ob.color.g)*c.value[0];ob.color.b+=(v[2]-ob.color.b)*c.value[0];
   ob.intensity=brilho*(5.38+.74*Math.sin(t*9.46+i*8)+.43*Math.sin(t*16.09+i)+.25*Math.cos(t*27.21))
  }
 }
}
