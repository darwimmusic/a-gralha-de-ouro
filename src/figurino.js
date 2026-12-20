// O figurino é preso aos mesmos ossos que já posicionam as mãos.
// Os tampos são alternáveis. Cordas, cavalete, crina e pele continuam nas posições calibradas.
function guardaRoupa(T,atores,tambor,arco){
 const {joint,loft,cord,cube,stem,ring,oval,H,PI,finish}=oficina(T);
 const ferro=0x424357,aco=0xcecbda,breu=0x1e1824,pele=0x301c20,ouro=0xf1c670;
 const estrela=0xd2fff0,hortela=0x43d5ac;
 function recorte(j,pts,z,altura,cor,met=.45){
  const f=new T.Shape();pts.forEach(([x,y],i)=>i?f.lineTo(x,y):f.moveTo(x,y));f.closePath();
  let g=new T.ExtrudeGeometry(f,{depth:altura,bevelEnabled:true,bevelThickness:.002,bevelSize:.002,bevelSegments:2});
  const ob=new T.Mesh(g,new T.MeshStandardMaterial({color:cor,metalness:met,roughness:.34}));
  ob.position.z=z;j.add(ob);return ob
 }
 function roupa(a,elfo){
  const {i,body,head,arms,instrumento}=a,grupos=[];
  const tom=elfo?[0x105a42,0x144946,0x22376c][i]:[0x1b1721,0x581528,0x201923][i];
  const metal=elfo?ouro:aco,cor=elfo?hortela:0xb01c35,claro=elfo?estrela:0xff8147;
  function fixar(origem){const g=joint(origem);grupos.push(g);g.visible=false;return g}
  const peito=fixar(body),coroa=fixar(head);
  // Colete, gola e talabarte.
  loft(peito,tom,[[.105,.174,.128],[.206,.168,.127],[.342,.201,.145],[.455,.228,.149],[.51,.236,.138],[.545,.209,.121],[.579,.142,.114],[.608,.093,.093]],36,12,.018);
  loft(peito,elfo?0x0f6856:breu,[[.518,.201,.135],[.581,.139,.125],[.614,.097,.09],[.654,.1,.099]],30,5,.024);
  for(let s of [-1,1]){
   cord(peito,metal,[[s*.128,.566,.086],[s*.089,.482,.144],[s*.035,.403,.154],[s*.021,.287,.151],[s*.038,.154,.133]],.004,true);
   cord(peito,elfo?0x34785e:pele,[[s*.148,.54,.09],[s*.097,.419,.142],[s*.029,.316,.153],[s*.009,.18,.131]],.015);
   if(elfo){
    for(let k=0;k<5;k++){
     let b=joint(peito,s*(.101+k*.033),.526-k*.006,.122-.009*k,0,0,-s*(.39+.138*k));
     const len=.107-k*.006;
     recorte(b,[[0,-.044],[-.028,.012],[-.019,.051],[0,len],[.027,.026]],0,.009,k%2?0x3a8b69:0x194f45,.18);
     stem(b,ouro,[0,-.022,.014],[0,len-.009,.014],.003,.001,6,true)
    }
   }else{
    oval(peito,ferro,s*.217,.536,.013,.114,.066,.143,s*-.134,0,0,true);
    for(let k=0;k<4;k++){
     let x=s*(.157+k*.044),h=.602-.006*k;
     stem(peito,aco,[x,h-.019,.038],[x+s*(.014+k*.009),h+.064-k*.005,.04],.018,.001,8,true);
     oval(peito,aco,x,.536,.149-.007*k,.009,.009,.008,0,0,0,true)
    }
    for(let k=0;k<8;k++)oval(peito,metal,s*(.028+.01*k),.32+.023*k,.163,.005,.005,.006,0,0,0,true)
   }
   // Os punhos acompanham o antebraço na troca, sem tocar o instrumento.
   const punho=fixar(arms[s<0?0:1].b);
   loft(punho,elfo?tom:breu,[[.011,.078],[.07,.082],[.17,.06],[.222,.052]],22,5,.03);
   for(let y of [.071,.159,.216])ring(punho,metal,0,y,0,y<.1?.083:y<.18?.063:.053,.005,H);
   for(let k=0;k<8;k++){
    const ang=k*PI/4,x=Math.sin(ang),z=Math.cos(ang);
    if(elfo)stem(punho,ouro,[x*.08,.09,z*.08],[x*.059,.192,z*.061],.0024,.003,5,true);
    else stem(punho,aco,[x*.063,.144,z*.063],[x*.086,.144,z*.086],.01,.001,7,true)
   }
  }
  ring(peito,metal,0,.473,.166,.034,.005);
  cube(peito,cor,0,.473,.168,.038,.038,.015,.004,.785);
  if(!elfo){
   // Couro preto, ilhoses, crista de crina ou coroa de pontas.
   loft(coroa,breu,[[.032,.105,.11],[.071,.113,.115],[.106,.094,.1],[.124,.061,.068],[.141,.004,.007]],30);
   ring(coroa,cor,0,.049,0,.111,.011,H,0,false);
   for(let k=-5;k<=5;k++){
    let ang=k*.292;
    oval(coroa,metal,.112*Math.sin(ang),.057,.115*Math.cos(ang),.006,.007,.007,0,0,0,true)
   }
   if(i===0){
    for(let k=0;k<14;k++){
     let u=k/13;
     cord(coroa,k%3===0?0xe98435:0xae1522,[[0,.11,.085-u*.18],[.015,.19,.067-u*.206],[.016,.247+.032*Math.sin(u*4),.042-u*.246]],[.031,.002],false,8)
    }
   }else for(let s of [-1,1]){
    if(i===2){
     cord(coroa,aco,[[s*.089,.068,0],[s*.16,.093,.005],[s*.199,.155,.016],[s*.195,.209,.044]],[.038,.001],true,10);
     oval(coroa,ferro,s*.104,.065,0,.038,.047,.05,0,0,0,true)
    }else{
     for(let k=0;k<4;k++){
      let ang=.16+k*.337;
      stem(coroa,k%2?cor:aco,[s*.101*Math.sin(ang),.078,.101*Math.cos(ang)],[s*.147*Math.sin(ang),.178-k*.012,.139*Math.cos(ang)],.014,.001,6,true)
     }
     cord(coroa,0x48213d,[[s*.096,.068,-.016],[s*.111,.014,-.055],[s*.122,-.126,.021],[s*.144,-.214,.073]],[.033,.004])
    }
   }
   cube(coroa,0xf35322,0,.053,.123,.024,.024,.011,.002,.785)
  }else{
   // Uma tiara de ramos contorna as orelhas pontudas.
   for(let s of [-1,1]){
    const orelha=joint(coroa,s*.083,-.004,0,-s*.24);
    recorte(orelha,[[0,-.027],[s*.047,-.007],[s*.106,.079],[s*.025,.034],[0,.022]],-.004,.022,i===1?0xf4b990:0xd69971,.025);
    recorte(orelha,[[s*.019,-.008],[s*.076,.05],[s*.019,.017]],.019,.003,0xa45d4c,.018);
    cord(coroa,ouro,[[s*.114,.058,-.011],[s*.095,.084,.065],[s*.043,.064,.112],[0,.039,.119]],.006,true);
    for(let k=0;k<5;k++){
     let b=joint(coroa,s*(.024+.021*k),.064+k*.006,.109-k*.012,0,0,-s*(.128*k+.13));
     const altura=.064+.045*Math.sin(PI*k/5)+(i===1?.034:0);
     recorte(b,[[0,0],[-.017,.037],[0,altura],[.018,.027]],0,.006,k%2?hortela:ouro,.43);
     stem(b,estrela,[0,.013,.009],[0,altura-.008,.009],.002,.001,5,true)
    }
    ring(coroa,ouro,s*.122,-.016,.026,.015,.003);
    oval(coroa,cor,s*.122,-.041,.026,.007,.014,.007)
   }
   cube(coroa,hortela,0,.054,.119,.027,.027,.011,.003,.785);
   oval(coroa,estrela,0,.055,.127,.006)
  }
  if(i<2){
   const caixa=fixar(instrumento),lute=i===0,z=lute?.088:.061;
   const pts=elfo?[[-.226,0],[-.187,.09],[-.085,.152],[-.002,.136],[.09,.084],[.169,.098],[.222,.142],[.204,.058],[.251,0],[.204,-.058],[.222,-.142],[.169,-.098],[.09,-.084],[-.002,-.136],[-.085,-.152],[-.187,-.09]]:
   [[-.264,.176],[-.148,.062],[-.052,.089],[.081,.079],[.234,.162],[.192,.066],[.25,0],[.192,-.066],[.234,-.162],[.081,-.079],[-.052,-.089],[-.148,-.062],[-.264,-.176],[-.22,-.037],[-.165,0],[-.22,.037]];
   let forma=pts.map(([x,y])=>[x,y*(lute?1:.77)]);
   recorte(caixa,forma,0,z+.004,elfo?0x166854:0x391426,elfo?.36:.76);
   for(let k=0;k<forma.length;k++){
    let p=forma[k],q=forma[(k+1)%forma.length];
    stem(caixa,metal,[...p,z+.007],[...q,z+.007],.005,.005,7,true)
   }
   for(let s of [-1,1]){
    if(elfo)cord(caixa,ouro,[[-.174,s*.046,z+.008],[-.073,s*.102,z+.01],[.044,s*.073,z+.008],[.116,s*.046,z+.008]],.0035,true);
    else recorte(caixa,[[-.216,.129*s],[-.067,.044*s],[-.046,.064*s],[.111,.029*s],[-.056,.085*s],[-.079,.063*s]],z+.009,.003,0xf87721,.42);
    for(let k=0;k<7;k++)oval(caixa,claro,.238+.048*k,s*.021,z+.024,.0035)
   }
   if(i===1){
    const haste=fixar(arco);
    stem(haste,metal,[0,-.042,.029],[0,.549,.029],.005,.004,7,true);
    for(let k=0;k<4;k++)stem(haste,k%2?metal:cor,[0,.493+.025*k,.019],[.029,.545+.025*k,.028],.009,.001,7,true)
   }
  }else{
   const d=fixar(tambor);
   loft(d,tom,[[-.037,.178],[.042,.194],[.195,.214],[.222,.22]],36,8,.003);
   for(let y of [-.028,.045,.19,.222])ring(d,metal,0,y,0,y>.08?.22:y<0?.181:.196,.011,H);
   for(let k=0;k<16;k++){
    const a=PI*k/8;
    let j=joint(d,.208*Math.sin(a),.116,.208*Math.cos(a),a);
    if(elfo)recorte(j,[[0,-.064],[-.029,0],[0,.069],[.028,0]],.005,.012,k%2?ouro:hortela);
    else{cube(j,ferro,0,0,.015,.062,.083,.016,.005,.15);
     stem(j,aco,[0,0,.026],[0,.014,.071],.02,.001,7,true)}
   }
  }
  return grupos
 }
 const trocas=atores.slice(0,3).map(a=>({a,base:a.root.rotation.y,y:a.root.position.y,esc:a.root.scale.x,vestido:0,
  modelos:[null,roupa(a,false),roupa(a,true)]}));
 finish();
 function vestir(c,tipo){
  if(c.vestido===tipo)return;
  const a=c.a;
  if(a.head.userData.gorro)a.head.userData.gorro.visible=!tipo;
  if(a.instrumento)a.instrumento.userData.frente.forEach(o=>o.visible=!tipo);
  for(let n of [1,2])for(const j of c.modelos[n])j.visible=n===tipo;
  c.vestido=tipo
 }
 const lim=x=>Math.min(1,Math.max(0,x));
 return function coreografia(cue){
  const tema=cue.tema;
  let trajes=0;
  for(let c of trocas){
   const {a,base,esc,y}=c;
   const inicio=(tema===1?.59:.84)+a.i*(tema===1?.174:.247);
   const dur=tema===1?.684:.865;
   const u=cue.leve?(tema?1:0):tema?lim((cue.t-inicio)/dur):0;
   const salto=Math.sin(PI*u)**2;
   const ang=u*u*(3-2*u)*2*PI;
   a.root.rotation.y=base+(a.i===1?-ang:ang);
   a.root.position.y=y+salto*.151;
   a.root.scale.set(esc*(1-.093*salto),esc*(1+.123*salto),esc*(1-.093*salto));
   const tipo=cue.troca&&u>=.5?tema:0;
   vestir(c,tipo);
   if(tipo)trajes++;
   if(tipo&&!cue.leve){
    a.head.rotation.x+=(tema===1?.122:.047)*Math.cos(PI*cue.onda+a.i*.78)*(.48+cue.ataque);
    a.body.rotation.z+=.038*Math.sin(.5*PI*cue.onda+a.i)
   }
  }
  document.body.dataset.trajes=trajes?String(tema)+'-'+trajes:'0'
 }
}
