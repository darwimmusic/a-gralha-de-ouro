// A posição fracionária entre dois ataques vem do MP3 já em reprodução.
// Faixas lentas contam também o contratempo. Não reiniciamos o áudio ao sentar.
function pulsoDaFaixa(player,indice,ativo){
 let ultima=-1,offset=0,acum=0,prev=0,escutava=false;
 const mapa=()=>temposDaCasa[indice()],mult=()=>mapa().bpm<76?2:1;
 function medicao(){
  const {beat,bpm}=mapa(),p=player.currentTime*1000;
  let i=0,j=beat.length-1;
  if(p<beat[0])return ((p-beat[0])*bpm/60000)*mult();
  while(i<j){let m=(i+j+1)>>1;if(beat[m]<=p)i=m;else j=m-1}
  return (i+(p-beat[i])/((beat[i+1]||beat[i]+6e4/bpm)-beat[i]))*mult()
 }
 function atualizar(dt){
  const faixa=indice(),t=medicao(),ouvindo=ativo()&&!player.paused;
  if(ouvindo){
   if(faixa!==ultima||!escutava||t<prev-.3)offset=Math.ceil(acum-t-.0001);
   acum=Math.max(acum,t+offset)
  }else if(!ativo())acum+=dt*mapa().bpm*mult()/60;
  ultima=faixa;prev=t;escutava=ouvindo
 }
 function batida(){
  if(escutava&&ativo()&&ultima===indice())return Math.max(acum,medicao()+offset);
  return acum
 }
 return {batida,bpm:()=>mapa().bpm*mult(),atualizar}
}

function paisagemSonora(ctx,master){
 const sr=ctx.sampleRate,rand=Math.random;
 function buffer(len,fn){
  const b=ctx.createBuffer(1,Math.floor(sr*len),sr),a=b.getChannelData(0);
  for(let j=0;j<a.length;j++)a[j]=fn(j/sr,j/a.length);
  return b
 }
 function vol(v){const g=ctx.createGain();g.gain.value=v;return g}
 function filtro(type,freq,q){
  const f=ctx.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q;return f
 }
 function stereo(p){const pan=ctx.createStereoPanner();pan.pan.value=p;return pan}
 const ar=vol(0);ar.connect(master);
 const noise=buffer(5.7,()=>rand()*2-1),vento=ctx.createBufferSource();
 vento.loop=true;vento.buffer=noise;
 const graves=filtro('lowpass',380,.74),folhas=filtro('bandpass',2400,.61),esq=stereo(-.37),dir=stereo(.41);
 vento.connect(graves).connect(vol(.78)).connect(esq).connect(ar);
 vento.connect(folhas).connect(vol(.075)).connect(dir).connect(ar);vento.start();
 const pi=Math.PI;
 let proximo=0,prevArroto=-1,prevGole=-1;
 function ave(dist){
  const pan=stereo(rand()*1.6-.8);pan.connect(ar);
  let t=ctx.currentTime+.03;const grave=rand()<.46,base=grave?380+rand()*75:1800+rand()*720;
  const n=grave?2:2+Math.floor(rand()*3);
  for(let i=0;i<n;i++){
   const o=ctx.createOscillator(),g=vol(0),d=grave?(i?.51:.22):.082+rand()*.114,f=base*(i?.94:1);
   o.frequency.setValueAtTime(f*.91,t);o.frequency.exponentialRampToValueAtTime(f*(grave?1.08:1.34),t+d*.26);
   o.frequency.exponentialRampToValueAtTime(f*(grave?.95:.78+rand()*.46),t+d);
   g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime((grave?.142:.068)*dist,t+.031);
   g.gain.exponentialRampToValueAtTime(.00001,t+d);
   o.connect(g).connect(pan);o.start(t);o.stop(t+d+.018);t+=d+(grave?.28:.04+rand()*.09)
  }
 }
 // Excitação áspera e ressonâncias de garganta, com queda de altura e pausa de ar.
 const eructos=[.54,.71,.42].map((d,i)=>{
  let fase=0,m=0;
  return buffer(d,(t,k)=>{
   m=.965*m+.035*(rand()*2-1);
   let hz=(115-i*12-58*k+16*Math.sin(pi*k)+12*Math.sin(t*33))*(1+1.8*m);
   fase+=hz/sr;
   const f=fase%1;
   const pulso=Math.sin(2*pi*f)*.5+Math.sin(4*pi*f)*.26+Math.exp(-f*15)*1.6-.13;
   return (.082*(rand()*2-1)+pulso*(.74+1.43*m))*Math.min(1,40*k)*Math.pow(1-k,.48)*(.74+.26*Math.sin(t*44))
  })
 });
 const goles=[0,1,2].map(i=>{
  let p=0;
  return buffer(.27,(t,k)=>{
   const f=(305+i*32)*(1-k*.65)+110*Math.sin(k*7.7)+42*Math.cos(k*12);
   p+=2*pi*f/sr;return (Math.sin(p)+Math.sin(p*1.98)*.37+.13*(rand()*2-1))*Math.sin(pi*k)**2*(.65+.32*Math.cos(k*10))
  })
 });
 function evento(cpu,burp){
  let t=ctx.currentTime;
  if(burp&&t-prevArroto<.82||!burp&&t-prevGole<.106)return;
  if(burp)prevArroto=t;else prevGole=t;
  const src=ctx.createBufferSource(),pan=stereo(cpu?.32:-.19);
  pan.connect(master);src.buffer=(burp?eructos:goles)[Math.floor(rand()*3)];src.playbackRate.value=(cpu?.8:1.04)*(.93+rand()*.12);
  if(burp){
   const f=filtro('bandpass',440,2.8),g=filtro('bandpass',1070,3.2);
   f.frequency.exponentialRampToValueAtTime(258,t+.43);
   src.connect(f).connect(vol(.74)).connect(pan);src.connect(g).connect(vol(.4)).connect(pan)
  }
  src.connect(filtro('lowpass',burp?1150:733,1.15)).connect(vol(burp?.53:.61)).connect(pan);src.start()
 }
 function atualizar(exterior){
  const t=ctx.currentTime,rajada=.5+.24*Math.sin(.78*t)+.17*Math.sin(1.6*t+.2)+.09*Math.sin(3.7*t);
  ar.gain.setTargetAtTime(exterior*(.31+.54*rajada),t,.35);
  graves.frequency.setTargetAtTime(244+rajada*331,t,.26);
  folhas.frequency.setTargetAtTime(1780+rajada*1430,t,.24);
  if(exterior>.2&&t>=proximo){ave(.55+.45*rand());proximo=t+4.2+rand()*6.7}
 }
 return {atualizar,gole:cpu=>evento(cpu,false),arroto:cpu=>evento(cpu,true)}
}
