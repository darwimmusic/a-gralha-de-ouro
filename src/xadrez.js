/* A Gralha de Ouro • Xadrez à lareira. Regras, busca, peças e interface locais.
   0 = a1, 63 = h8. Peças positivas são as brancas. Eixo +Z voltado para o jogador. */
(function(){
'use strict';
const dir=[1,-1,8,-8,9,-9,7,-7],kn=[17,-17,15,-15,10,-10,6,-6],cost=[0,100,320,335,505,930,20000];
const ok=(a,b)=>b>=0&&b<64&&Math.abs((a&7)-(b&7))<=1;
const initial=()=>{
 const b=new Int8Array(64); b.set([4,2,3,5,6,3,2,4]); b.fill(1,8,16); b.fill(-1,48,56);
 for(let i=0;i<8;i++)b[56+i]=-b[i];
 return {b,s:1,rights:15,ep:-1,half:0};
};
function attacked(b,k,s){
 for(const d of kn){const q=k+d;if(q>=0&&q<64&&Math.abs((k&7)-(q&7))<=2&&b[q]===s*2)return true}
 for(let i=0;i<8;i++){
  const d=dir[i];
  for(let p=k,q=k+d;ok(p,q);p=q,q+=d){
   if(!b[q])continue;
   const n=b[q]*s;
   if(n===5||n===(i<4?4:3))return true;
   if(p===k&&(n===6||(i>=4&&n===1&&s*d<0)))return true;
   break
  }
 }
 return false
}
const check=g=>attacked(g.b,g.b.indexOf(6*g.s),-g.s);
const rookRight={0:2,7:1,56:8,63:4};
function apply(g,m){
 const {s}=g,b=g.b.slice(),{a,z}=m,t=b[a]*s;
 let rights=g.rights&~((rookRight[a]||0)|(rookRight[z]||0)),ep=-1;
 if(t===6){
  rights&=s>0?12:3;
  if(Math.abs(a-z)===2){const d=z>a?1:-1;b[a+d]=s*4;b[a+(d>0?3:-4)]=0}
 }
 if(t===1){if(z===g.ep)b[z-s*8]=0;if(Math.abs(a-z)===16)ep=(a+z)/2}
 const half=t===1||b[z]?0:g.half+1;
 b[z]=m.pr?s*m.pr:b[a]; b[a]=0;
 return {b,s:-s,rights,ep,half}
}
function legal(g){
 const {b,s,ep,rights}=g,list=[],king=b.indexOf(s*6);
 function add(a,z,pr=0){
  const m={a,z,pr},t=b[a],v=b[z],en=t===s&&z===ep;
  b[z]=t;b[a]=0;if(en)b[z-s*8]=0;
  const safe=!attacked(b,a===king?z:king,-s);
  b[z]=v;b[a]=t;if(en)b[z-s*8]=-s;
  if(safe){
   if(Math.abs(t)===1&&(z<8||z>=56)&&!pr){
    for(let n=5;n>=2;n--)list.push({a,z,pr:n})
   }else list.push(m)
  }
 }
 for(let a=0;a<64;a++){
  const t=b[a]*s;if(t<=0)continue;
  if(t===1){
   const p=a+8*s;
   if(p>=0&&p<64&&!b[p]){
    add(a,p);
    if((a>>3)===(s===1?1:6)&&!b[p+8*s])add(a,p+8*s)
   }
   for(const q of [p-1,p+1])if(ok(a,q)&&(b[q]*s<0||q===ep))add(a,q);
  }else if(t===2){
   for(const d of kn){const q=a+d;if(q>=0&&q<64&&Math.abs((a&7)-(q&7))<=2&&b[q]*s<=0)add(a,q)}
  }else{
   for(let i=t===3?4:0;i<(t===4?4:8);i++){
    const d=dir[i];for(let p=a,q=a+d;ok(p,q);p=q,q+=d){
     if(b[q]*s>0)break;
     add(a,q);if(t===6||b[q])break
    }
   }
   if(t===6&&a===(s===1?4:60)&&!attacked(b,a,-s)){
    for(const d of [-1,1]){
     const r=a+(d>0?3:-4);
     if((rights&rookRight[r])&&b[r]===4*s&&!b[a+d]&&!b[a+2*d]&&(d>0||!b[a-3])&&!attacked(b,a+d,-s))add(a,a+2*d)
    }
   }
  }
 }
 return list
}
function signature(g,moves){
 const ep=g.ep!==-1&&moves.some(m=>m.z===g.ep&&g.b[m.a]===g.s)?g.ep:-1;
 return g.b.join(',')+'|'+g.s+'|'+g.rights+'|'+ep
}
function drawMaterial(b){
 let bishops=0,knights=0;
 for(let i=0;i<64;i++){
  const t=Math.abs(b[i]);if(!t||t===6)continue;
  if(t===2)knights++;
  else if(t===3)bishops|=1<<(((i>>3)+i)&1);
  else return false
 }
 return bishops?bishops!==3&&knights===0:knights<=1
}
function evaluate(g){
 let score=0;
 for(let i=0;i<64;i++){
  const t=Math.abs(g.b[i]);if(!t)continue;
  const s=Math.sign(g.b[i]),f=i&7,r=s>0?i>>3:7-(i>>3),mid=7-Math.abs(f-3.5)-Math.abs(r-3.5);
  let value=cost[t];
  if(t===1)value+=r*8+mid*2+(r===6?50:0);
  if(t===2||t===3)value+=mid*6+(r===0?-9:0);
  if(t===6)value+=r===0&&(f===2||f===6)?38:-mid*3;
  score+=s*value
 }
 return score*g.s
}
function cpu(g,ms=165){
 const stop=performance.now()+ms,expired={},start=legal(g);
 let best=start[0],nodes=0;
 function order(g,ls){
  for(const m of ls)m.weight=(cost[Math.abs(g.b[m.z])]*12-cost[Math.abs(g.b[m.a])])+cost[m.pr];
  return ls.sort((a,b)=>b.weight-a.weight)
 }
 function search(q,depth,alpha,beta,ply){
  if(!(++nodes%128)&&performance.now()>stop)throw expired;
  const moves=legal(q),inCheck=check(q);
  if(!moves.length)return inCheck?-30000+ply:0;
  if(drawMaterial(q.b)||q.half>=100)return 0;
  if(depth<=0){
   const score=evaluate(q);
   if(depth<=-2)return score;
   if(!inCheck){if(score>=beta)return score;alpha=Math.max(alpha,score)}
  }
  for(const m of order(q,moves)){
   if(depth<=0&&!inCheck&&!m.pr&&!q.b[m.z]&&m.z!==q.ep)continue;
   const v=-search(apply(q,m),depth-1,-beta,-alpha,ply+1);
   if(v>alpha)alpha=v;
   if(alpha>=beta)break
  }
  return alpha
 }
 for(let d=1;d<=4;d++){
  let top=-Infinity,pick=best;
  try{
   const prior=best;
   order(g,start);start.splice(start.indexOf(prior),1);start.unshift(prior);
   for(const m of start){
    const n=-search(apply(g,m),d-1,-31000,31000,1)+Math.random()*.8;
    if(n>top){top=n;pick=m}
   }
   best=pick
  }catch(e){if(e!==expired)throw e;break}
 }
 return best
}
// As posições são mantidas no módulo, sem acesso a serviços externos.
const algebric=q=>'abcdefgh'[q&7]+(1+(q>>3));
const roles=['','peão','cavalo','bispo','torre','dama','rei'];
window.criarXadrez=function(T,world,eye,canvas,tone=()=>{},premio=()=>{}){
 const PI=Math.PI,H=PI/2,scale=.093,Y=1.029,X=-2.90,Z=-.61;
 const px=q=>X+((q&7)-3.5)*scale,pz=q=>Z+(3.5-(q>>3))*scale;
 const root=new T.Group();root.name='08 • Xadrez';world.add(root);
 const body=new T.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.18,envMapIntensity:1.2,emissive:0x140d07});
 const shadow=new T.MeshBasicMaterial({color:0x25110a,transparent:true,opacity:.47,depthWrite:false});
 const shadowGeo=new T.CircleGeometry(.034,20).rotateX(-H);
 const geometries={};
 function carve(piece){
  if(geometries[piece])return geometries[piece];
  const type=Math.abs(piece),ivory=piece>0,C=ivory?0xffe6b2:0x24243b,G=ivory?0xbc7428:0xdb9b41,D=ivory?0x955521:0x080c18,J=ivory?0x126762:0xb61d30,parts=[];
  function put(geo,c,y,x=0,z=0,rx=0,ry=0,rz=0){
   if(geo.index)geo=geo.toNonIndexed();
   geo.rotateX(rx).rotateZ(rz).rotateY(ry).translate(x,y,z);
   const v=geo.attributes.position,colors=new Float32Array(v.count*3),base=new T.Color(c);
   for(let j=0;j<v.count;j++)base.toArray(colors,j*3);
   geo.setAttribute('color',new T.BufferAttribute(colors,3));parts.push(geo)
  }
  function lathe(a,b,low,high,col=C,n=20){put(new T.CylinderGeometry(high,low,b-a,n),col,(a+b)/2)}
  function bead(y,r,h=r,col=C,x=0,z=0){put(new T.SphereGeometry(1,12,8).scale(r,h,r),col,y,x,z)}
  function ringAt(y,r,t,col=G){put(new T.TorusGeometry(r,t,5,20),col,y,0,0,H)}
  function cut(poly,d,c){
   const shape=new T.Shape();poly.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
   const geo=new T.ExtrudeGeometry(shape,{depth:d,bevelThickness:1.4,bevelSize:1.25,bevelSegments:2,curveSegments:3});
   geo.translate(0,0,-d*.5);put(geo,c,0,0,0,0,type===2?H*(ivory?1:-1)-.34:0);
  }
  const f=type===1?.82:type===6?1.04:1;
  lathe(0,4,32,33,D);lathe(4,10,33,32,C);ringAt(6,32,1.65);
  lathe(10,18,31,23);lathe(18,21,23,24,G);
  lathe(21,27,24,type===4?20:16);ringAt(25,18,1.5,C);
  const ht=[0,47,33,63,59,70,79][type];
  lathe(27,ht,type===4?20:16,type===4?18:11);
  lathe(ht,ht+6,type===4?18:11,22);ringAt(ht+6,21,1.8,G);
  lathe(ht+6,ht+10,21,17);
  if(type===1){bead(72,18);ringAt(58,13,1.8)}
  if(type===2){
   cut([[-20,44],[-17,70],[-11,86],[3,95],[10,108],[13,93],[21,83],[31,65],[23,59],[8,66],[6,59],[18,44]],20,C);
   cut([[-20,46],[-26,62],[-23,78],[-27,78],[-16,89],[-19,91],[-6,99],[2,96],[-11,83],[-17,63]],18,G);
   for(let n of [-1,1]){
    const a=H*(ivory?1:-1)-.34;
    bead(83,3.3,3.3,D,12*Math.cos(a)+n*11*Math.sin(a),-12*Math.sin(a)+n*11*Math.cos(a))
   }
  }
  if(type===3){
   cut([[-3,70],[-16,77],[-17,88],[-12,96],[1,110],[10,101],[-4,83],[0,80],[14,95],[18,86],[13,75],[5,70]],22,C);
   bead(113,5.4,5.4,G)
  }
  if(type===4){
   lathe(69,81,25,26,C,16);lathe(81,83,23,23,D,16);
   for(let i=0;i<6;i++){
    const a=i*PI/3;
    put(new T.BoxGeometry(12,13,10),C,87,20*Math.sin(a),20*Math.cos(a),0,a)
   }
   ringAt(83,11,2.2)
  }
  if(type===5){
   lathe(80,100,14,24,C,16);ringAt(95,22,2.2);
   for(let i=0;i<8;i++){
    const a=i*PI/4,x=21*Math.sin(a),z=21*Math.cos(a);
    put(new T.CylinderGeometry(2,6,13,6),G,105,x,z,.29,a);
    bead(112,3.7,3.7,G,x*1.09,z*1.09)
   }
   bead(103,13,15,J);bead(119,4,4,G)
  }
  if(type===6){
   lathe(89,105,13,20,C,12);ringAt(104,20,2.5);bead(107,17,9);
   put(new T.BoxGeometry(9,32,10),G,127);put(new T.BoxGeometry(28,9,10),G,132);
   for(let d of [-1,1])bead(132,4.4,4.4,J,0,5*d)
  }
  const geo=T.mergeGeometries(parts).scale(f*.001,f*.001,f*.001);
  for(const g of parts)g.dispose();
  return geometries[piece]=geo
 }
 const marks=new T.Group();root.add(marks);
 const ring=new T.TorusGeometry(.036,.003,5,30).rotateX(-H),disc=new T.CircleGeometry(.011,12).rotateX(-H);
 const tints=[0xffca46,0x6cffc3,0xff6037,0x7aced6].map(c=>new T.MeshBasicMaterial({color:c,toneMapped:false}));
 function mark(q,i,geo=ring){
  const mesh=new T.Mesh(geo,tints[i]);mesh.position.set(px(q),Y+.003,pz(q));marks.add(mesh)
 }
 const pieces=new Map();
 function place(q,t){
  const mesh=new T.Mesh(carve(t),body);
  mesh.position.set(px(q),Y,pz(q));mesh.userData.square=q;mesh.name='Xadrez • '+roles[Math.abs(t)];
  const contact=new T.Mesh(shadowGeo,shadow);contact.position.y=.0008;mesh.add(contact);
  root.add(mesh);pieces.set(q,mesh)
 }
 function remove(q){
  if(!pieces.has(q))return;
  root.remove(pieces.get(q));pieces.delete(q)
 }
 const ui=document.createElement('div');
 ui.id='mesa-real';ui.hidden=true;
 ui.innerHTML=`<style>
 #mesa-real{position:fixed;z-index:20;left:2.3vw;top:3vh;max-width:min(224px,40vw);background:linear-gradient(120deg,#301a11f5,#140e0afa);border:1px solid #ca944d;padding:13px 15px;color:#f8e9c8;font:15px/1.38 Georgia,serif;box-shadow:0 5px 15px #12060385;pointer-events:auto}
 #mesa-real[hidden],#mesa-real [hidden]{display:none!important}
 #mesa-real strong{font:600 11px/1.4 system-ui;letter-spacing:1.5px;color:#e9bb72}
 #mesa-real button{font:14px Georgia,serif;background:#432714;color:#ffe3a7;border:1px solid #cb925454;padding:6px 8px;cursor:pointer;margin:5px 2px 0 0}
 #mesa-real button:hover,#mesa-real button:focus-visible{border-color:#efd697;color:#fff}
 #mesa-real small{font:12px/1.3 system-ui;color:#d6bd9b;display:block;margin:5px 0}
 @media(max-width:820px){#mesa-real{top:1vh;max-width:none;left:2vw;padding:4px 7px;font-size:13px}#mesa-real strong,#mesa-real small{display:none} #mesa-real button{padding:3px 5px;margin-top:1px;font-size:12px}}
 </style><strong>XADREZ À LAREIRA</strong><div data-state role="status"></div><small data-last></small><div data-pr hidden></div><button data-reset>Nova partida</button>`;
 document.body.appendChild(ui);
 const info=ui.querySelector('[data-state]'),log=ui.querySelector('[data-last]'),promote=ui.querySelector('[data-pr]'),reset=ui.querySelector('[data-reset]');
 let game,options,selected=-1,held=null,show=false,result='',counts,history,last,delay=0,flight=[],age=0,request=0,worker=null,pending=null;
 function status(){
  info.textContent=result||(held?'Promova o peão':(check(game)?'Xeque! ':'')+(game.s<0?'Oponente pensando…':selected<0?'Sua vez · Brancas':roles[game.b[selected]]+' em '+algebric(selected)));
  log.textContent=history.length?history.slice(-2).join('   ·   '):'Escolha a peça e depois a casa.';
  promote.hidden=!held;
  marks.clear();
  if(!show)return;
  if(last){mark(last.a,3);mark(last.z,3)}
  if(check(game))mark(game.b.indexOf(6*game.s),2);
  if(selected>=0){
   mark(selected,0);
   const used=new Set();
   for(const m of options)if(m.a===selected&&!used.has(m.z)){
    const hit=game.b[m.z]||m.z===game.ep;
    mark(m.z,hit?2:1,hit?ring:disc);used.add(m.z)
   }
  }
 }
 function restart(){
  request++;pending=null;game=initial();selected=-1;result='';held=last=null;history=[];flight=[];
  options=legal(game);counts=new Map([[signature(game,options),1]]);
  for(const q of [...pieces.keys()])remove(q);
  for(let i=0;i<64;i++)if(game.b[i])place(i,game.b[i]);
  status()
 }
 reset.onclick=restart;
 for(const pr of [5,4,3,2]){
  const button=document.createElement('button');button.textContent=roles[pr];
  button.onclick=()=>{if(held)play(held.find(m=>m.pr===pr))};promote.appendChild(button)
 }
 function move(a,z){
  const mesh=pieces.get(a);remove(z);pieces.delete(a);pieces.set(z,mesh);mesh.userData.square=z;
  flight.push({mesh,a,z});age=0
 }
 function play(m){
  if(!m)return;
  const {a,z}=m,kind=Math.abs(game.b[a]),en=kind===1&&z===game.ep,hit=en||game.b[z];
  const castle=kind===6&&Math.abs(a-z)===2;
  let word=castle?(z>a?'O-O':'O-O-O'):algebric(a)+(hit?'×':'–')+algebric(z)+(m.pr?'='+roles[m.pr]:'');
  if(en)remove(z-8*game.s);
  move(a,z);
  if(castle){const d=z>a?1:-1;move(a+(d>0?3:-4),a+d)}
  game=apply(game,m);options=legal(game);held=null;last=m;selected=-1;
  const id=signature(game,options),count=(counts.get(id)||0)+1;counts.set(id,count);
  if(!options.length)result=check(game)?(game.s===-1?'Xeque-mate! Você venceu.':'Xeque-mate. Vitória do oponente.'):'Empate por afogamento.';
  else if(drawMaterial(game.b))result='Empate por material insuficiente.';
  else if(count>=3)result='Empate por repetição.';
  else if(game.half>=100)result='Empate pela regra dos 50 lances.';
  if(result){
   const ganhou=!options.length&&check(game)&&game.s===-1;
   if(ganhou)result+=' +1 moeda';
   premio(1,ganhou?1:result.startsWith('Empate')?0:-1)
  }
  history.push(word+(check(game)?options.length?'+':'#':''));status();
  tone(hit?188:274,.13,.29,.265,72,'triangle');tone(895,.07,.09,.27,380);
  if(check(game))tone(538,.32,.18,.38,404,'triangle');
  if(game.s===-1&&!result){delay=.59;think()}
 }
 function think(){
  const n=++request;pending=null;
  if(!worker&&typeof Worker!=='undefined'){
   try{
    const src='const dir='+JSON.stringify(dir)+',kn='+JSON.stringify(kn)+',cost='+JSON.stringify(cost)+',rookRight='+JSON.stringify(rookRight)+',ok='+ok.toString()+',check='+check.toString()+';\n'+[attacked,apply,legal,drawMaterial,evaluate,cpu].map(fn=>fn.toString()).join('\n')+'\nonmessage=({data})=>postMessage([data[0],cpu(data[1],260)]);';
    const url=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));
    worker=new Worker(url);URL.revokeObjectURL(url);
    worker.onmessage=({data})=>{if(request===data[0])pending=data[1]};
    worker.onerror=()=>{worker?.terminate();worker=null}
   }catch(e){worker=null}
  }
  if(worker)worker.postMessage([n,game])
 }
 function update(dt){
  if(!show)return;
  if(flight.length){
   age+=dt;const t=Math.min(1,age/.27),u=t*t*(3-2*t);
   for(const {mesh,a,z} of flight){
    mesh.position.set(px(a)*(1-u)+px(z)*u,Y+Math.sin(t*PI)*.062,pz(a)*(1-u)+pz(z)*u);
    mesh.children[0].visible=t===1;
    if(t===1)mesh.geometry=carve(game.b[z])
   }
   if(t===1)flight=[]
  }
  if(game.s<0&&!result&&!flight.length){
   delay-=dt;
   if(delay<=0&&(pending||!worker||delay< -1.0)){
    const choice=pending||cpu(game,75);pending=null;request++;
    play(options.find(m=>m.a===choice.a&&m.z===choice.z&&m.pr===choice.pr))
   }
  }
 }
 const ray=new T.Raycaster(),ndc=new T.Vector2();
 function clique(ev){
  if(!show)return false;
  if(held||game.s<0||result||flight.length)return true;
  const r=canvas.getBoundingClientRect();
  ndc.set((ev.clientX-r.left)*2/r.width-1,1-(ev.clientY-r.top)*2/r.height);ray.setFromCamera(ndc,eye);
  const {origin:o,direction:d}=ray.ray;
  const t=(Y-o.y)/d.y,file=Math.floor((o.x+d.x*t-X)/scale+4),rank=Math.floor((Z-o.z-d.z*t)/scale+4);
  const hit=ray.intersectObjects([...pieces.values()],false)[0];
  const q=hit?hit.object.userData.square:(t>0&&file>=0&&file<8&&rank>=0&&rank<8?rank*8+file:-1);
  if(q>=0&&game.b[q]>0){selected=selected===q?-1:q;tone(492,.075,.095,0,280);status()}
  else if(selected>=0){
   const moves=options.filter(m=>m.a===selected&&m.z===q);
   if(moves.length>1){held=moves;status()}
   else if(moves.length)play(moves[0]);
   else{selected=-1;status()}
  }
  return true
 }
 restart();
 return {update,clique,entrar(){show=true;ui.hidden=false;status()},sair(){if(flight.length)update(.28);show=false;held=null;selected=-1;ui.hidden=true;marks.clear()},ativo:()=>show,painel:()=>ui};
};
})();
