// Colunas de fagulhas no palco e dimmers dos grupos de iluminação.
function espetaculo(T,world,air,luzes){
 // Brasas acima das candeias do tablado. Os pontos têm parábolas e tempos de vida independentes.
 const plumas=new T.Group();world.add(plumas);plumas.name='fx:candeias do palco';
 for(let s of [-1,1]){
  const malhas=[];
  for(let k=0;k<59;k++){
   const geo=new T.PlaneGeometry(1,1).toNonIndexed();
   const pts=geo.attributes.position;
   for(let j=0;j<6;j++)pts.setXYZ(j,s*(1.42+.14*(k%2)),.35+(k%2?.39:.25),-.97);
   geo.setAttribute('lote',new T.BufferAttribute(new Float32Array(6).fill(k+.32*s),1));
   malhas.push(geo)
  }
  let m=new T.Mesh(T.mergeGeometries(malhas),new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:air.shared,
   vertexShader:`
   uniform vec4 uConcerto,uBardo;
   attribute float lote; varying float vida;varying vec2 xy;
   void main(){
    float a=lote*2.39996;
    float u=fract(lote*.618+uBardo.w*(.49+.14*cos(a)));
    vec3 centro=position;
    centro.x-=sign(position.x)*u*(.23+.7*(.5+.5*cos(a))+.4*uConcerto.w)+sin(a+u*8.)*.063;
    centro.z+=u*(.44+.56*sin(a));
    centro.y+=u*(2.1+.62*sin(a)+.32*uConcerto.w)-u*u*.72;
    vec4 p=modelViewMatrix*vec4(centro,1.);
    xy=uv-.5;vida=(1.-u*u)*smoothstep(0.,.14,u)*(.7+.3*sin(a+u*15.));
    p.xy+=xy*vec2(.012,.039)*(.82+.43*sin(a));
    gl_Position=projectionMatrix*p;
   }`,fragmentShader:`
   uniform vec4 uConcerto,uBardo; varying float vida;varying vec2 xy;
   void main(){
    vec3 c=mix(vec3(4.,1.41,.16),vec3(.35,2.6,1.82),uBardo.x);
    gl_FragColor=vec4(c,vida*uConcerto.x*(1.-smoothstep(.1,.5,length(xy)))*(.63+uConcerto.z));
   }`
  }));m.frustumCulled=false;plumas.add(m)
 }
 plumas.position.set(3.47,0,4.53);
 const ler=mesaDeLuz(T),u=air.shared;
 const orig=[...luzes.grupos].map(([l,canal])=>[l,canal,l.color.clone(),l.intensity]);
 const matiz=new T.Color(),tinta=new T.Color();
 let tema=0,forca=0,tempoLocal=0,last='0';
 const dados=document.body.dataset;
 const interp=(a,b,v)=>a+(b-a)*v;
 const sat=x=>Math.max(0,Math.min(1,x));
 const atribuir=(h,a,b,c,d)=>{let v=h.value;v[0]=a;v[1]=b;v[2]=c;v[3]=d};
 const estado={tema:0,t:0,troca:0,leve:false,ataque:0,onda:0};
 function update(dt,track,player,leve,dedicada){
  const especial=dedicada&&track>=5,t=player.currentTime;
  const toca=dedicada&&!player.paused&&player.readyState>=2;
  if(dedicada){tema=(track+2)%7;tempoLocal=t}
  const fim=dedicada&&Number.isFinite(player.duration)?sat((player.duration-t)/1.1):1;
  const v=toca?fim:0;
  forca+= (v-forca)*(1-Math.exp(-dt*(toca?6.7:5)));
  if(!v&&forca<.003)forca=0;
  const e=forca,h=ler(tema,tempoLocal,leve),m=h.dimmer;
  const corTroca=leve?0:(.34*Math.sin(h.batida*Math.PI/8)+.34)*(.54+.46*h.solo);
  matiz.copy(h.a).lerp(h.b,corTroca);
  tinta.copy(h.b).lerp(h.a,corTroca*.63);
  const fase=leve?0:h.batida*(tema?.5:1),regente=leve?0:tempoLocal;
  atribuir(u.uConcerto,e,fase,h.bumbo,h.sala);
  atribuir(u.uBardo,tema===1?1:0,h.pan,h.corda,regente);
  atribuir(u.uDimmer,m,h.fog,h.forma,leve?0:1);
  atribuir(u.uLumes,h.vela,h.lamp,h.tocha,h.fogueira);
  atribuir(u.uJanelaE,matiz.r,matiz.g,matiz.b,h.esquerda);
  atribuir(u.uJanelaD,tinta.r,tinta.g,tinta.b,h.direita);
  atribuir(u.uNotas,h.corda,h.solo,h.agudo,h.bumbo);
  plumas.visible=e>.02&&m>.12&&!leve;
  const id=e>.01?(tema>1?'casa':tema?'elfico':'metal'):'0';
  if(id!==last||!dados.show){dados.show=last=id}
  if(e||dedicada){
   dados.tempoShow=tempoLocal.toFixed(3);
   dados.cena=String(h.cena+1);
   dados.luzes=[m,h.esquerda,h.direita,h.vela,h.lamp,h.tocha,h.fogueira].map(x=>x.toFixed(2)).join(',')
  }
  // Cada foco tem um vínculo musical, além do sinal espacial impresso no cenário.
  for(const [l,tipo,cor,padrao] of orig){
   let canal=h.sala,gel=matiz,quant=.74,base=padrao;
   switch(tipo){
    case 'palco':base=l.intensity;canal=.69+.85*h.corda+.52*h.bumbo;quant=.47;break;
    case 'cordas':gel=tinta;canal=.3+h.solo*4.5;break;
    case 'contra':gel=tinta;canal=.12+h.agudo*1.93;break;
    case 'janelaE':canal=3.19*h.esquerda;quant=.98;break;
    case 'janelaD':gel=tinta;canal=3.19*h.direita;quant=.98;break;
    case 'lampiao':gel=tinta;canal=h.lamp;break;
    case 'lar':base=l.intensity;canal=h.fogueira;quant=.46;break;
    case 'velas':base=l.intensity;canal=h.vela;break;
    case 'mesaE':canal=h.vela*(.5+h.pan);quant=.59;break;
    case 'mesaD':gel=tinta;canal=h.vela*(1.5-h.pan);quant=.63;break;
    case 'pátio':gel=tinta;canal=h.tocha;quant=.61;break;
    case 'atendente':canal=.56+h.corda;quant=.49;break;
   }
   l.color.copy(cor).lerp(gel,e*quant);l.intensity=base*interp(1,canal*(.04+.96*m),e)
  }
  estado.t=tempoLocal;estado.tema=especial?tema+1:0;estado.leve=leve;
  estado.troca=especial&&fim>.14?1:0;estado.onda=fase;estado.ataque=h.bumbo;
  return estado
 }
 return update
}
