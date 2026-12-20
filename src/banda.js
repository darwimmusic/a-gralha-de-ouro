// Figuras da casa. Pivôs no assento, pescoço e ombros. Instrumentos em escala de mão.
function elenco(T,world,mesa,olho){
 const {PI,H,V,joint,loft,oval,cube,ring,stem,cord,finish}=oficina(T);
 const gold=0xdaa050,linen=0xe3c38c,leather=0x4a2418,ebony=0x1b1011,wood=0x98451e,pine=0xbc722f;
 const actors=[];
 function rosto(j,skin,hair,kind){
  const woman=kind===1,bar=kind===3,elder=kind===2||kind===4,light=kind===4?0xbc5f22:woman?0xd15a21:bar?0x733b21:elder?0xc4bab0:0x71452f;
  const chin=woman?.046:.063;
  loft(j,skin,[[-.108,.009,.015,.043],[-.1,chin*.66,.051,.033],[-.077,chin,.072,.019],[-.048,.077,.083,.011],[-.017,.087,.092,.004],[.014,.087,.088,-.001],[.035,.089,.097,-.003],[.072,.082,.09,-.009],[.102,.063,.073,-.012],[.125,.02,.029,-.018],[.126,.001]],40);
  // Nariz, maçãs do rosto, pálpebras e o arco da boca.
  loft(j,skin,[[-.048,.004,.003,.097],[-.041,.015,.014,.1],[-.031,.014,.016,woman?.096:.105],[-.016,.009,.014,.096],[.028,.009,.008,.087],[.035,.002,.002,.085]],20);
  const lip=woman?0x98473e:0x884933;
  cord(j,lip,[[-.027,-.055,.091],[-.016,-.058,.095],[0,-.06,.097],[.015,-.058,.095],[.027,-.054,.09]],[.0026,.0021]);
  oval(j,lip,0,-.063,.094,.016,.0034,.003);
  for(let side of [-1,1]){
   const s=side;
   oval(j,skin,.086*s,-.012,-.004,.015,.03,.017,-s*.16);
   oval(j,0x97482d,.093*s,-.012,.008,.007,.018,.004);
   if(woman||bar&&s===1)ring(j,gold,.093*s,-.044,.005,.011,.002);
   oval(j,skin,s*.012,-.038,.102,.009,.006,.008);
   oval(j,0x703722,s*.012,-.042,.109,.004,.0016,.002);
   const x=s*.034;
   let eye=joint(j,x,.002,.081,s*.31);
   oval(eye,0xe5c7a1,0,0,.001,.016,.0069,.005);
   oval(eye,woman?0x345143:0x4c341c,-s*.001,0,.006,.006,.0063,.0017);
   oval(eye,0x150d0a,-s*.001,0,.0072,.0034,.0041,.0011);
   oval(eye,0xffedc7,-.0029,.0024,.0082,.00135);
   cord(eye,hair,[[-.017,0,.003],[-.009,.005,.006],[.003,.0062,.006],[.016,0,.003]],.00135);
   cord(eye,hair,[[-s*.022,.017,.004],[-s*.012,.021,.007],[s*.009,.025,.005],[s*.026,.019,-.002]],[woman?.003:.0058,.002]);
   if(!woman){
    for(let q=0;q<7;q++){
     const t=q/6;
     cord(j,q%3===0?light:hair,[[s*.003,-.047+t*.006,.105],[s*.024,-.051+.003*t,.103],[s*(.05+t*.009),-.061+.012*t,.087],[s*(.06+t*.007),-.073+.022*t,.083]],[.0063,.0006]);
    }
   }
  }
  // Franja penteada em mechas afiladas, laterais e nuca.
  oval(j,hair,0,.033,-.041,.098,.112,.085);
  for(let i=0;i<24;i++){
   const a=i*PI/12,side=Math.sin(a),c=Math.cos(a),back=Math.max(0,-c);
   let y=c>.42?.063+.023*Math.cos(a+1.3):-.044-.084*back;
   if(woman&&c<.54)y-=.141;
   let v0=[.056*side,.092,-.007+c*.076],v1=[.091*side,.062,-.008+.098*c],v2=[.094*side+.008,y+.012,-.014+.104*c];
   if(c>.42){v0=[-.028,.12,.034];v1=[.063*side,.1+.013*c,.091*c];v2=[.089*side+.012,y-.018,.097*c]}
   if(c<=.42)v1=[.091*side,.014,-.013+.093*c];
   cord(j,hair,[v0,v1,v2],[c>.42?.031:.026,.006],false,9);
   if(i%2===0)cord(j,light,[v0,[v1[0]+side*.015,v1[1]+.008,v1[2]+.016*c],v2],[.0028,.0008]);
  }
  if(bar||elder){
   let len=elder?.191:.136;
   loft(j,hair,[[-len-.017,.004,.009,.061],[-len,.038,.041,.058],[-.106,.062,.071,.035],[-.081,.077,.079,.018],[-.069,.068,.044,.034]],26,8,.028);
   for(let u=-8;u<=8;u++){
    let v=u/8,q=Math.abs(v),x=v*.077;
    let pts=[[x,-.069+q*q*.063,.089-q*q*.052],[x*.97,-.093+.039*q,.1-.057*q*q],[x*.63,-len+.02*q,.083-.029*q],[x*.52-.008,-len-.014+.025*q,.067]];
    cord(j,hair,pts,[.014,.002]);
    cord(j,light,pts.map(([x,y,z])=>[x+.003,y,z+.011]),[.0024,.0008])
   }
  }
  if(kind===0||kind===2||kind===5){
   if(kind<3){j.userData.gorro=joint(j);j=j.userData.gorro}
   const cap=kind===5?0x741f29:elder?0x703928:0x224b45;
   loft(j,cap,[[.044,.105,.108],[.07,.112,.116,0,-.003],[.099,.119,.129,-.008,-.008],[.131,.111,.113,-.019,-.019],[.143,.08,.09,-.024,-.038],[.151,.001,.001,-.022,-.038]],40,10,.041);
   loft(j,leather,[[.045,.11,.113],[.073,.113,.119]],36);
   for(let a of [.045,.069])ring(j,gold,0,a,0,.112,.0021,H);
   oval(j,gold,-.085,.066,.082,.012,.015,.005);
   cord(j,linen,[[-.084,.073,.071],[-.146,.161,.023],[-.196,.21,-.041]],[.003,.0009]);
   for(let k=0;k<15;k++){
    let u=k/15;stem(j,k%4?0xaa6d35:linen,[-.098-u*.086,.091+.107*u,.064-.096*u],[-.127-u*.072,.101+.109*u,.054-.094*u],.004,.0004,5)
   }
  }else if(woman){
   ring(j,gold,0,.071,-.006,.105,.003,H);
   for(let i=-1;i<=1;i++)oval(j,gold,i*.014,.067,.104,.005,.008,.003);
   for(let i=0;i<10;i++){
    let u=i/10;oval(j,hair,.087+.036*u,.006-i*.032,.028+u*.101,.024-u*.01,.031,.026,(i%2?1:-1)*.52)
   }
  }
 }
 function actor(i,x,y,z,yaw){
  const bar=i===3,w=i===1,elder=i===2,forte=i===4,ivo=i===5;
  const shirt=[0x1f5853,0x883432,0x384763,0x4f3330,0x4a5754,0x235259][i],skin=[0xc8875d,0xe7a278,0xbd7854,0xd08c60,0xe59d66,0xad6a4a][i],hair=[0x38231e,0x933e18,0x807267,0x4a2719,0x8b3c1c,0x2a1916][i];
  const root=joint(world,x,y,z,yaw),body=joint(root),head=joint(body,0,.733,.022),scale=forte?1.18:bar?1.09:w?.92:1;
  root.scale.setScalar(scale);head.scale.setScalar(forte?1.23:1.077);
  const arms=[];
  actors.push({root,body,head,arms,i});
  loft(body,shirt,[[-.055,.178,.156],[.041,.202,.148],[.126,.158,.11],[.213,.155,.113],[.341,.185,.132],[.442,.218,.139],[.524,.219,.115],[.569,.14,.106],[.602,.082,.079]],44,11,.035);
  loft(body,skin,[[.534,.066,.072],[.721,.062,.069,.009]],20);
  loft(body,linen,[[.51,.12,.123],[.549,.098,.118],[.567,.118,.119],[.61,.082,.089],[.622,.077,.081]],36,12,.025);
  loft(body,leather,[[.127,.168,.12],[.197,.166,.122]],30);
  cube(body,gold,0,.162,.125,.075,.056,.013,.004);cube(body,leather,0,.162,.133,.052,.036,.006);
  if(bar){
   loft(body,0x62341f,[[-.356,.234,.166],[-.299,.222,.167],[.115,.195,.143],[.17,.17,.139]],36,12,.03);
   for(let s of [-1,1])cord(body,0x825337,[[s*.114,.564,.012],[s*.116,.511,.106],[s*.091,.423,.136],[s*.068,.249,.139]],.023);
   cube(body,0x754329,0,.323,.142,.256,.328,.036,.013);
   for(let s of [-1,1])oval(body,gold,s*.094,.457,.17,.01,.01,.004);
   for(let s of [-1,1])stem(root,ebony,[s*.102,-.01,0],[s*.135,-.83,0],.111,.079)
  }else{
   for(let k=0;k<6;k++)oval(body,gold,0,.234+.049*k,.124+.023*Math.sin(k*.42),.008);
   for(let s of [-1,1]){
    cord(body,gold,[[s*.088,.559,.091],[s*.052,.433,.142],[s*.021,.198,.118]],.004);
    stem(root,0x322829,[s*.11,.038,.011],[s*(elder?.251:.168),-.011,.352],.104,.09);
    oval(root,0x382724,s*(elder?.251:.168),-.011,.352,.089,.099,.099);
    stem(root,0x382724,[s*(elder?.251:.168),-.01,.352],[s*(elder?.251:.17),-.505,.391],.086,.056);
    stem(root,leather,[s*(elder?.251:.166),-.15,.362],[s*(elder?.251:.174),-.484,.395],.085,.06);
    stem(root,0x75452a,[s*(elder?.251:.17),-.155,.364],[s*(elder?.251:.17),-.222,.373],.094,.087);
    oval(root,leather,s*(elder?.251:.174),-.522,.447,.086,.065,.148)
   }
  }
  rosto(head,skin,hair,i);
  if(forte){
   // Saio de lã larga, cinto lavrado e uma gola de pele em mechas.
   loft(body,shirt,[[-.031,.224,.192,.016],[.068,.266,.216,.023],[.214,.279,.225,.043],[.336,.271,.218,.037],[.463,.279,.17,.021],[.528,.241,.143],[.559,.203,.123]],42,13,.025);
   loft(body,leather,[[.112,.284,.227,.029],[.176,.288,.234,.04]],42);
   cube(body,gold,0,.149,.279,.103,.069,.014,.004);
   cube(body,leather,0,.149,.287,.075,.044,.009,.004);
   cube(body,gold,0,.149,.295,.024,.024,.006,.002,.785,0,0,true);
   for(let lado of [-1,1]){
    for(let u=0;u<14;u++){
     const k=u/13,x=lado*(.097+.222*k),z=.139-.1*k*k;
     cord(body,[0x664334,0x997555,0xc9a576,0x81604c][u%4],[[x,.555-.066*k,z-.072],[x,.556-.052*k,z+.017],[x+lado*.027,.431-.032*Math.sin(u*2.8),z+.066]],[.04,.004],false,8)
    }
    oval(body,gold,.173*lado,.456,.218,.041,.043,.014,0,0,0,true);
    ring(body,0x7a371f,.173*lado,.456,.231,.029,.004);
    cord(body,gold,[[.149*lado,.441,.219],[.088*lado,.398,.244],[0,.381,.269]],.004,true);
    for(let n=0;n<8;n++)oval(head,n%2?0x8a401f:0xb15624,lado*(.065-.003*n),-.077-n*.016,.079+n*.003,.017,.021,.015,lado*(n%2?.45:-.55));
    ring(head,gold,lado*.047,-.172,.098,.018,.004,H)
   }
   ring(body,gold,0,.354,.27,.028,.006);
   cube(body,0xd3a052,0,.312,.272,.042,.042,.012,.002,.785,0,0,true);
   // Trança alta presa por um anel e sobrancelhas acobreadas.
   oval(head,hair,0,.099,-.025,.075,.06,.089);
   oval(head,hair,.005,.149,-.064,.046,.036,.051);
   ring(head,gold,.005,.132,-.064,.042,.005,H);
   for(let n=0;n<7;n++)cord(head,n%2?0xaa5429:0x68301c,[[(n-3)*.015,.082,.064],[(n-3)*.016,.14,.001],[(n-3)*.007,.153,-.078]],.008);
  }else if(ivo){
   // Colete azul-petróleo, boina vinho, um dado de osso pendurado.
   for(let s of [-1,1]){
    cord(body,0x9f4932,[[.129*s,.53,.089],[.073*s,.346,.137],[.045*s,.199,.119]],.028);
    cord(body,0xd29044,[[.106*s,.52,.104],[.053*s,.346,.152],[.021*s,.207,.128]],.004)
   }
   cube(body,linen,0,.271,.164,.06,.06,.048,.006,.26);
   for(let s of [-1,0,1])oval(body,ebony,.012*s,.27+s*.015,.189,.005)
  }

  for(let s of [-1,1]){
   const a=joint(body,s*(forte?.269:.213),.479,.013),b=joint(body),palm=joint(body);
   const cloth=bar?0xc6a77b:w?0xb07459:shirt;
   loft(a,cloth,[[-.052,.02],[-.01,.077],[.052,.092],[.141,.082],[.189,.077],[.235,.071],[.267,.073],[.31,.042]],26,7,.045);
   for(let t of [.064,.211])loft(a,bar?0xb59269:gold,[[t,t<.1?.094:.081],[t+.012,t<.1?.094:.081]],20);
   loft(b,bar?skin:linen,[[-.051,.021],[0,.072],[.072,.073],[.172,.055],[.246,.04],[.29,.032]],24,7,bar?0:.052);
   loft(b,bar?leather:shirt,[[.184,.054],[.237,.045]],20);
   loft(b,gold,[[.227,.048],[.234,.045]],20);
   if(bar||forte||ivo){
    oval(palm,skin,0,0,0,.042,.048,.034);
    for(let q=0;q<4;q++)oval(palm,skin,s*.019,.031-q*.019,.024,.034,.011,.016,-s*.08);
    oval(palm,skin,-s*.019,.024,.025,.018,.033,.019,s*.48)
   }else if(elder){
    // A pele fica a 30 mm do centro da palma. As pontas dos dedos tocam primeiro.
    oval(palm,skin,0,0,0,.046,.025,.053);
    for(let q=0;q<4;q++){
     const x=(q-1.5)*.019,z=.107-.009*Math.abs(q-1.4);
     cord(palm,skin,[[x,0,.029],[x*1.04,-.008,.065],[x*1.12,-.022,z]],[.011,.008]);
     oval(palm,skin,x*1.12,-.022,z,.008)
    }
    oval(palm,skin,-s*.041,-.002,.039,.015,.016,.039,0,0,-s*.42)
   }else if(s===1){
    // Dedos da mão esquerda pousados no braço do instrumento, polegar por trás.
    oval(palm,skin,0,0,0,.043,.027,.03);
    for(let q=0;q<4;q++){
     const x=(q-1.5)*.019;
     cord(palm,skin,[[x,-.009,.006],[x,.029,.019],[x,.061,.006],[x,.069,-.008]],[.011,.008]);
    }
    cord(palm,skin,[[.018,-.008,-.013],[.011,-.007,-.055],[-.017,.026,-.076]],[.016,.011])
   }else if(w){
    oval(palm,skin,0,0,0,.045,.037,.032);
    for(let q=0;q<4;q++){
     const y=(q-1.5)*.017;
     cord(palm,skin,[[-.014,y,.01],[.012,y,.022],[.033,y,.009],[.033,y,-.012]],[.011,.0075])
    }
    oval(palm,skin,-.004,.029,-.01,.029,.014,.014,-.2)
   }else{
    oval(palm,skin,0,0,0,.046,.036,.024);
    for(let q=0;q<4;q++){
     const y=(q-1.5)*.016;
     cord(palm,skin,[[.014,y,0],[.047,y-.005,-.009],[.061-.004*q,y-.013,-.036]],[.011,.008])
    }
    cord(palm,skin,[[.011,.017,0],[.037,.033,-.007],[.066,.021,-.03]],[.015,.009])
   }

   arms.push({a,b,palm,s})
  }
 }
 actor(0,2.426,.944,4.57,PI-.21);actor(1,3.47,.944,4.57,PI);actor(2,4.514,.944,4.57,PI+.21);actor(3,0,.915,-4.293,0);
 actor(4,3.799,.571,-1.555,0);actor(5,-3.65,.543,1.99,0);
 // Alaúde de caixa periforme, fídula com cintura e cravelhas, tambor com tirantes.
 function cordas(i){
  const lute=i===0,j=joint(actors[i].body,lute?-.125:.035,lute?.239:.482,lute?.177:.195,0,lute?0:-.31,lute?.296:.052);
  actors[i].instrumento=j;if(!lute)j.scale.setScalar(.82);
  const shape=new T.Shape(),pts=lute?[[-.22,0],[-.201,.075],[-.155,.135],[-.072,.157],[.043,.136],[.143,.083],[.231,.034],[.231,-.034],[.143,-.083],[.043,-.136],[-.072,-.157],[-.155,-.135],[-.201,-.075]]:[[-.19,0],[-.166,.086],[-.097,.124],[-.04,.103],[.01,.077],[.06,.092],[.118,.106],[.167,.074],[.211,.031],[.211,-.031],[.167,-.074],[.118,-.106],[.06,-.092],[.01,-.077],[-.04,-.103],[-.097,-.124],[-.166,-.086]];
  shape.moveTo(...pts[0]);for(let p of pts.slice(1))shape.lineTo(...p);shape.closePath();
  const thick=lute?.088:.061;
  const raw=new T.ExtrudeGeometry(shape,{depth:thick,bevelEnabled:true,bevelSegments:3,bevelSize:.011,bevelThickness:.009});
  const woodT=lute?0xd9903b:0xb65822;
  const mesh=new T.Mesh(raw,new T.MeshStandardMaterial({color:woodT,roughness:.46}));j.add(mesh);
  const borda=joint(j);j.userData.frente=[mesh,borda];
  cord(borda,leather,[...pts,pts[0]].map(([x,y])=>[x,y,thick+.009]),.003);
  const z=thick+.012;
  if(lute){
   oval(j,ebony,.029,0,z,.05,.05,.002);ring(j,gold,.029,0,z+.003,.047,.003);
   for(let i=0;i<7;i++)ring(j,pine,.029+.023*Math.sin(i*PI/3),.023*Math.cos(i*PI/3),z+.003,.019,.0015,0,0,false)
  }else for(let s of [-1,1])cord(j,ebony,[[-.059,s*.073,z],[0,s*.048,z],[.059,s*.073,z]],.006);
  cube(j,leather,.4,0,z-.013,.461,.055,.042,.004);
  cube(j,wood,.633,0,z-.024,.103,.076,.044,.004);
  for(let q=0;q<9;q++)cube(j,linen,.21+.039*q,0,z+.01,.002,.055,.003);
  cube(j,leather,-.096,0,z+.012,.018,.108,.031);
  for(let q=-2;q<=2;q++){
   stem(j,gold,[-.097,.009*q,z+.03],[.671,.006*q,z+.015],.0011);
   oval(j,ebony,.624+.022*q,(q%2?1:-1)*.052,z-.019,.009,.018,.013)
  }
 }
 cordas(0);cordas(1);
 const drum=joint(actors[2].body,0,-.05,.347,0,.063);drum.scale.set(.80,1,.80);
 loft(drum,wood,[[-.046,.16],[.03,.177],[.22,.201],[.235,.209]],36);
 stem(drum,linen,[0,.23,0],[0,.245,0],.202,.202,36);
 for(let i=0;i<16;i++){
  let a=i*PI/8;stem(drum,linen,[.168*Math.cos(a),-.044,.168*Math.sin(a)],[.211*Math.cos(a+.23),.233,.211*Math.sin(a+.23)],.005)
 }
 for(let y of [-.032,.227])ring(drum,gold,0,y,0,y>0?.207:.172,.011,H);
 // A crina desliza no plano das cordas. A mão, a crina e o arco avançam juntos.
 const arco=joint(actors[1].instrumento,.025,-.27,.103);
 stem(arco,linen,[0,-.026,0],[0,.59,0],.0028);
 cord(arco,leather,[[0,-.064,.023],[0,.24,.016],[0,.55,.027],[0,.59,0]],.005);
 cube(arco,ebony,0,.002,.013,.017,.064,.023,.002);
 ring(arco,gold,0,.045,.022,.007,.0017,H);
 finish();
 const axis=new V(0,1,0),dir=new V(),elbow=new V(),goal=new V(),paso=new V();
 function arm({a,b,palm,s},x,y,z,codo=null){
  goal.set(x,y,z);dir.copy(goal).sub(a.position);
  const d=Math.min(.61,dir.length()),height=Math.sqrt(Math.max(0,.307*.307-.25*d*d));
  dir.normalize();elbow.set(.69*s,-.88,-.15);elbow.addScaledVector(dir,-elbow.dot(dir)).normalize().multiplyScalar(height).addScaledVector(dir,d*.49).add(a.position);
  if(codo)elbow.copy(codo);
  function aim(o,start,end,length){dir.copy(end).sub(start);o.scale.y=dir.length()/length;o.quaternion.setFromUnitVectors(axis,dir.normalize())}
  aim(a,a.position,elbow,.30);b.position.copy(elbow);aim(b,elbow,goal,.27);palm.position.copy(goal);
 }
 function contacto(mano,inst,x,y,z,codo=null){
  paso.set(x,y,z).multiply(inst.scale).applyQuaternion(inst.quaternion).add(inst.position);
  arm(mano,paso.x,paso.y,paso.z,codo);mano.palm.quaternion.copy(inst.quaternion)
 }
 // A posição da faixa permite retomar os gestos após pausas e trocas de música.
 function pulso(lista,t){
  let i=0,j=lista.length;
  while(i<j){let m=i+j>>1;if((lista[m]/100|0)*.01<=t)i=m+1;else j=m}
  const antes=lista[i-1],despues=lista[i],a=antes?(antes/100|0)*.01:0,b=despues?(despues/100|0)*.01:a+.35;
  const f=Math.min(1,Math.max(0,(t-a)/Math.max(.01,b-a))),s=f*f*(3-2*f);
  const onda=-(i%2?1:-1)*((1-s)*((antes||0)%100/90)-s*((despues||0)%100/90));
  const strike=dt=>Math.exp(-((dt/.083)**2));
  return {i,onda,ataque:antes?strike(t-a):0,proximo:despues?strike(b-t):0,f};
 }
 const codo=new V();
 function update(t,vol,tema,serve,visitor,segundo,toca){
  const eventos=pulsosGralha[tema],energia=toca?Math.min(1,vol*2.64):0;
  for(let {root,body,head,arms,i,instrumento} of actors){
   if(i>3){
    const viking=i===4;
    const foco=viking?mesa.duelo:mesa.dados;
    const dose=viking?mesa.brinde:0,toss=viking?0:mesa.lance;
    root.visible=olho.position.distanceToSquared(root.position)>.48||olho.position.y<.58;
    body.rotation.z=.009*Math.sin(t*1.98+i)+(viking?-.04*dose:.045*toss);
    body.rotation.x=.018+.016*Math.sin(t*2.11+i)+.062*toss;
    head.rotation.x=(foco?.135:.034)+.028*Math.sin(t*1.68)-.38*dose-.13*toss-.09*(viking?mesa.susto:0);
    head.rotation.y=foco?.058*Math.cos(t*.944):Math.max(-.56,Math.min(.56,Math.atan2(visitor.x-root.position.x,Math.max(.22,visitor.z-root.position.z))));
    if(viking){
     body.updateWorldMatrix(true,false);
     const g=body.worldToLocal(mesa.mao.clone());
     codo.set(-.421,.373+.09*dose,.242+.076*dose);
     arm(arms[0],g.x,g.y,g.z,codo);
     arms[0].palm.rotation.set(-dose*1.06,-.19,.13);
     codo.set(.424,.32,.29);
     arm(arms[1],.31,.329+.015*Math.sin(t),.531,codo);
     arms[1].palm.rotation.set(-.83,.2,.34)
    }else{
     codo.set(-.306,.359+.11*toss,.271);
     arm(arms[0],-.158+.107*toss,.419+.146*Math.sin(toss*2.35),.562+.177*toss,codo);
     arms[0].palm.rotation.set(-.51-.39*toss,.41,-.43*toss);
     arm(arms[1],.275,.416+.01*Math.cos(t*2),.522);
     arms[1].palm.rotation.x=-.68
    }
    continue
   }

   if(i===3){
    const pass=Math.max(0,1-Math.abs(serve-.3)*2.04),u=1-Math.pow(1-pass,2);
    head.rotation.y=Math.max(-.58,Math.min(.58,Math.atan2(visitor.x,visitor.z+4.29)));
    head.rotation.x=.027+.28*u+.046*Math.cos(t*1.71);
    body.rotation.x=.023+.116*u+.013*Math.cos(t*1.48);
    arm(arms[0],-.344+.33*u,.242+.054*Math.sin(t*1.2)*(1-u),.293+.317*u);
    arm(arms[1],.338,.241+.025*Math.cos(t),.263+.035*Math.sin(t));
    continue
   }
   const p=pulso(eventos[i],segundo),k=energia,oscilacao=p.onda*k;
   body.rotation.z=.012*Math.sin(t*1.49+i)+.026*oscilacao;
   body.rotation.x=.021+.011*Math.cos(t*1.85)+.022*p.ataque*k;
   head.rotation.y=.08*Math.sin(t*.816+i*2)+(i===1?.28:.068);
   head.rotation.x=.13+.061*k*p.ataque+.022*Math.cos(t*1.9+i);
   if(i===0){
    // Cotovelo direito por cima da caixa. A mão só roça as cordas, a 13 cm do dorso.
    const a=p.f,palheta=Math.tanh(5*Math.min(a,1-a))*(p.i%2?-1:1);
    codo.set(-.402,.442+.017*oscilacao,.356);
    contacto(arms[0],instrumento,-.098,.009+.054*palheta*k,.175,codo);
    contacto(arms[1],instrumento,.402+.057*oscilacao,-.055,.137)
   }else if(i===1){
    arco.position.y=-.294+.178*oscilacao;
    codo.set(-.294,.24+.088*oscilacao,.258);
    contacto(arms[0],instrumento,-.009,arco.position.y,.14,codo);
    contacto(arms[1],instrumento,.401+.052*oscilacao,-.066,.119)
   }else{
    for(let h=0;h<2;h++){
     const s=h?1:-1,batida=(p.i%2===h?p.ataque:p.proximo);
     const y=.275+.137*(1-batida)*k+.038*(1-k);
     contacto(arms[h],drum,s*.097,y,-.035+.012*oscilacao);
     arms[h].palm.rotateY(-s*.18)
    }
   }
  }
 }
 update.figurino=guardaRoupa(T,actors,drum,arco);
 return update
}
