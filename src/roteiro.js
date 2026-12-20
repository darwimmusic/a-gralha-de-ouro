// Mesas do espetáculo. Segundos absolutos do MP3, duração de crossfade, dois filtros,
// nível da sala, densidade da névoa, abertura dos vitrais e desenho da onda.
// 0 alvorada, 1 resposta alternada, 2 corrida, 3 sustentação, 4 canhão central.
const deixaGralha=[
 [
 [0,0,0xe85519,0x4368ff,.43,.11,.43,0],
 [2.12,.35,0xff3c0a,0x9c24fc,.84,.45,1.02,1],
 [5.78,.22,0xff911c,0xc80732,.97,.36,.9,2],
 [12.48,1.06,0xe30f43,0x4f85ff,.66,.77,.91,4],
 [18.94,.76,0x91d3ff,0xec5725,.64,.91,.79,2],
 [25.4,.44,0x343aef,0xce1d49,.32,1.0,.3,0],
 [26.72,.26,0xff270c,0xffb433,1.06,.69,1.18,3],
 [37,.56,0xf41253,0x753aff,.88,.85,1.04,2],
 [48.82,.59,0x3238e4,0x82d6ff,.58,.86,.92,1],
 [53.56,.46,0xff6919,0x65afff,1.08,.58,1.18,4],
 [67.48,.84,0x4c39e2,0xd70c37,.49,.84,.43,0],
 [73.4,1.03,0xf92513,0xffc54a,.63,.44,.79,1],
 [77.28,.32,0xff310a,0x7771ff,1.02,.85,1.15,2],
 [93.4,1.39,0x11b5ef,0x3c24bc,.58,1,.8,3],
 [102.52,.41,0xc9123e,0xff9817,1.05,.71,1.09,1],
 [113.66,.6,0xff861c,0x8e31ff,.96,.7,.83,4],
 [119.6,.85,0x566aff,0xb033b2,.68,.92,.67,2],
 [128.56,1.31,0xff1733,0x4d51ff,.52,.88,.68,0],
 [135.16,.32,0xff3413,0xffc36a,1.08,.9,1.27,3],
 [146.0,1.2,0xff6224,0x6351b6,.47,.28,.38,4]
 ],
 [
 [0,0,0x149873,0x6280c7,.46,.38,.56,0],
 [2.9,1.6,0x20f89e,0x46bdff,.82,.76,.92,2],
 [6.54,2,0x27e2a9,0x9464ff,.91,.64,1.0,3],
 [18.56,2.2,0x37d9ff,0x38d974,.69,.83,.87,1],
 [25.58,1.9,0x2988b4,0xbbaaff,.58,1,.88,4],
 [36.56,.91,0x59f7ac,0xffd681,1,.84,1.14,3],
 [41.2,2,0x35ffc5,0x4a81ff,.83,.91,.95,2],
 [55.8,1.87,0xbb71fa,0x47fdc3,.91,.81,1.08,1],
 [71.04,2.6,0xffbe58,0x55e595,.98,.61,1.09,4],
 [83.84,1.8,0x3c8caa,0x42d167,.57,.92,.65,0],
 [92.92,1.2,0x41e5a7,0xc3a1ff,.96,.73,1.18,3],
 [107.24,1.87,0x4582e7,0x32fbba,.84,.81,1.01,2],
 [125.76,2.88,0x2a8279,0x5158bc,.54,1,.69,4],
 [135.44,2.1,0x389583,0xa6b7eb,.68,.9,.82,0],
 [148.68,2.21,0xe1b055,0x4bcddf,.89,.89,.9,1],
 [167,1.44,0x45f2a4,0xffdda6,1.03,.68,1.11,3],
 [195.08,1.26,0xa094fe,0x38d4ba,.75,.74,.77,4],
 [204.4,2,0x5cf5a9,0x70ceff,.96,.8,1.1,2],
 [221.4,2.91,0x33ae91,0x6154b6,.44,.39,.48,0]
 ]
];
// Início da queda, mínimo, fim da sustentação, fim da volta e nível mínimo.
const cortesGralha=[
 [[.23,.76,1.02,1.5,.14],[5.18,5.6,5.75,6.04,.09],[18.44,18.87,19.03,19.55,.19],
  [25.33,26.16,26.57,26.94,.042],[37.16,37.58,37.7,38.07,.09],[48.19,48.74,48.87,49.37,.12],
  [68.28,69.26,69.65,70.48,.06],[76.54,77.02,77.2,77.5,.07],[96.68,97.38,97.7,98.6,.16],
  [113.07,113.58,113.71,114.13,.09],[124.01,124.75,125,125.65,.14],[133.69,134.57,135.01,135.44,.035],[146,147.44,147.84,149.42,.13]],
 [[.46,1.23,1.49,2.53,.27],[16.11,17.11,17.37,18.81,.31],[34.05,35.11,36.34,37.42,.105],
  [53.38,54.23,54.56,55.93,.31],[84.14,85.64,85.87,87.46,.22],[127,128.68,129.13,131.54,.18],
  [143.4,144.73,145.24,146.62,.16],[161.63,163.4,164,166.97,.12],[198.57,200.32,201,203.84,.12],
  [222,223.82,224.17,226.28,.2]]
];
// As cinco faixas da casa ganham luz própria só quando o visitante deixa uma moeda.
// As mudanças seguem as batidas medidas na gravação. Os dois temas especiais mantêm seus roteiros.
function luzDaCasa(){
 const pares=[[0xffad40,0x479bea],[0xffbc52,0x27ba90],[0xff791f,0xd93962],[0x57b78c,0xffb73b],[0xf55b31,0x8052de]];
 for(let n=0;n<5;n++){
  const b=temposDaCasa[n].beat,[ouro,cor]=pares[n];
  const roteiro=[[0,0,ouro,cor,.68,.26,.53,0]];
  for(let i=8;i<b.length-3;i+=16){
   const j=(i-8)/16%4,virar=j===1||j===2;
   roteiro.push([b[i]*.001,(b[i+2]-b[i])*.001,virar?cor:ouro,virar?ouro:cor,
    [.89,.69,.96,.58][j],[.46,.39,.58,.29][j],[.94,.78,1.03,.67][j],[1,2,3,0][j]])
  }
  deixaGralha[2+n]=roteiro;cortesGralha[2+n]=[]
 }
}

function mesaDeLuz(T){
 luzDaCasa();
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>(x=clamp(x),x*x*(3-2*x)),mix=(x,y,k)=>x+(y-x)*k;
 const dados=curvasGralha.map(c=>Uint8Array.from(atob(c.dados),a=>a.charCodeAt(0)));
 const tints=deixaGralha.map(list=>list.map(r=>[new T.Color(r[2]),new T.Color(r[3])]));
 const c={a:new T.Color(),b:new T.Color(),banda:new Float32Array(5)};
 return function ler(m,t,leve=false){
  let x=dados[m],pos=Math.min(x.length/5-1.001,Math.max(0,t*curvasGralha[m].fps)),k=Math.floor(pos);
  for(let n=0;n<5;n++)c.banda[n]=mix(x[k*5+n],x[k*5+n+5],pos-k)/255;
  const mapa=temposDaCasa[(5+m)%7].beat;
  let i=0,j=mapa.length-1;while(i+1<j){let q=i+j>>1;if(mapa[q]>1000*t)j=q;else i=q}
  const tempo=c.batida=i+(1000*t-mapa[i])/(mapa[j]-mapa[i]);
  const lista=deixaGralha[m];let index=0;
  while(index+1<lista.length&&lista[index+1][0]<=t)index++;
  const atual=lista[index],ant=lista[Math.max(0,index-1)],f=index?ease((t-atual[0])/atual[1]):1;
  c.cena=index;
  let mask=1;
  for(let [a,b,d,e,l] of cortesGralha[m]){
   if(t<a)break;
   if(t<=e){mask=1-(1-l)*ease((t-a)/(b-a))*(1-ease((t-d)/(e-d)));break}
  }
  const cores=tints[m],prev=cores[Math.max(0,index-1)];
  c.a.copy(prev[0]).lerp(cores[index][0],f);
  c.b.copy(prev[1]).lerp(cores[index][1],f);
  let [kick,baixo,corda,solo,agudo]=c.banda;
  const q=m?.5:1,trilho=tempo*q;
  const onda=.5+.5*Math.cos(trilho*Math.PI*.5),abre=.5+.5*Math.cos(Math.PI*trilho);
  const acento=Math.pow(.5+.5*Math.cos(2*Math.PI*tempo),3);
  const forma=atual[7],troca=forma===1?ease(onda*1.7-.35):forma===2?.5+.5*Math.sin(trilho*Math.PI*.25):forma===4?abre:onda;
  const fixa=leve?.5:troca;
  const pot=leve?.8:mix(ant[4],atual[4],f);
  const fog=mix(ant[5],atual[5],f),janelas=mix(ant[6],atual[6],f);
  c.dimmer=leve?.92:mask;
  c.sala=pot;c.fog=fog;c.forma=forma;c.pan=fixa;
  c.bumbo=leve?.33:clamp(.86*kick+.19*acento);
  c.fogueira=leve?.94:pot*(.24+1.52*kick+.31*acento);
  c.lamp=leve?.82:pot*(.035+1.3*ease(1.39*baixo-.21)+.74*solo+.32*abre);
  c.vela=leve?1:pot*(.12+1.31*corda+.96*agudo);
  c.tocha=leve?.9:pot*(.12+1.61*kick+.78*agudo);
  c.agudo=leve?.27:agudo;c.solo=leve?.34:solo;c.corda=leve?.32:corda;
  const largura=forma===0?.46:forma===3?1.16:forma===4?.94:1;
  const teto=janelas*largura;
  let esq=.15+1.37*solo,dir=.16+1.23*corda+.36*agudo;
  if(forma===1||forma===2){esq*=ease(troca*1.56-.29);dir*=ease((1-troca)*1.56-.29)}
  else if(forma===4){esq*=.25+troca;dir*=.25+troca}
  else if(forma===3){esq=.44+esq;dir=.39+dir}
  c.esquerda=leve?.91:teto*esq;c.direita=leve?.89:teto*dir;
  if(!leve&&forma===2&&troca<.23)c.lamp*=ease(troca/.23);
  if(!leve&&forma===4&&troca<.21)c.vela*=ease(troca/.21);
  return c
 }
}
