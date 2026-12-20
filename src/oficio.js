// Peças modeladas por perfis seccionados em metros. Lotes em espaço local de cada articulação.
function oficina(T){
 const PI=Math.PI,H=PI/2,V=T.Vector3,M=T.Matrix4;
 const batches=new Map(),rough=new T.MeshStandardMaterial({vertexColors:true,roughness:.81,side:T.DoubleSide}),
       brass=new T.MeshStandardMaterial({vertexColors:true,roughness:.36,metalness:.65,side:T.DoubleSide});
 function joint(parent,x=0,y=0,z=0,a=0,rx=0,rz=0){
  let g=new T.Group();parent.add(g);g.position.set(x,y,z);g.rotation.set(rx,a,rz,'YXZ');return g
 }
 function mat(x,y,z,rz=0,rx=0,ry=0){return new M().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z)}
 let num=0;
 function put(j,geo,col,m,metal=false){
  if(!batches.has(j))batches.set(j,[[],[]]);
  if(m)geo.applyMatrix4(m);
  const p=geo.attributes.position,arr=new Float32Array(p.count*3),color=new T.Color(col);
  for(let i=0;i<p.count;i++){
   let w=1+.028*Math.sin((i+num)*7.71);
   arr[3*i]=color.r*w;arr[3*i+1]=color.g*w;arr[3*i+2]=color.b*w;
  }
  geo.setAttribute('color',new T.BufferAttribute(arr,3));
  if(geo.index)geo=geo.toNonIndexed();
  geo.deleteAttribute('uv');batches.get(j)[+metal].push(geo);num++
 }
 function loft(j,col,rows,n=20,flutes=0,k=0,shine=false){
  const g=new T.PlaneGeometry(1,1,n,rows.length-1),v=g.attributes.position;
  for(let l=0;l<rows.length;l++){
   const [y,w,d=w,z=0,x=0,f=1]=rows[rows.length-1-l];
   for(let i=0;i<=n;i++){
    const a=i*2*PI/n,r=1+k*f*Math.cos(a*flutes+.32*l);
    v.setXYZ(l*(n+1)+i,x+w*Math.sin(a)*r,y,z+d*Math.cos(a)*r);
   }
  }
  g.computeVertexNormals();
  const norm=g.attributes.normal;
  for(let l=0;l<rows.length;l++){
   let i=l*(n+1),a=new V().fromBufferAttribute(norm,i).add(new V().fromBufferAttribute(norm,i+n)).normalize();
   norm.setXYZ(i,a.x,a.y,a.z);norm.setXYZ(i+n,a.x,a.y,a.z)
  }
  put(j,g,col,null,shine)
 }
 function oval(j,c,x,y,z,w,h=w,d=w,rz=0,rx=0,ry=0,sh=false){
  put(j,new T.SphereGeometry(1,14,10).scale(w,h,d),c,mat(x,y,z,rz,rx,ry),sh)
 }
 function cube(j,c,x,y,z,w,h,d,b=.002,rz=0,rx=0,ry=0,sh=false){
  put(j,new T.RoundedBoxGeometry(w,h,d,1,b),c,mat(x,y,z,rz,rx,ry),sh)
 }
 function ring(j,c,x,y,z,r,t,rx=0,ry=0,sh=true){
  put(j,new T.TorusGeometry(r,t,6,32),c,mat(x,y,z,0,rx,ry),sh)
 }
 function stem(j,c,a,b,ra,rb=ra,n=10,sh=false){
  let p=new V(...a),d=new V(...b).sub(p),len=d.length();if(len<.00001)return;
  const m=new M().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),d.normalize())).setPosition(p.addScaledVector(d,len*.5));
  put(j,new T.CylinderGeometry(rb,ra,len,n),c,m,sh)
 }
 function cord(j,c,pts,r,sh=false,n=6){
  const path=new T.CatmullRomCurve3(pts.map(v=>new V(...v))),steps=pts.length*3,g=new T.TubeGeometry(path,steps,1,n,false),p=g.attributes.position;
  for(let i=0;i<=steps;i++){
   let a=i/steps,o=path.getPointAt(a),s=Array.isArray(r)?r[0]+(r[1]-r[0])*a:r;
   for(let q=0;q<=n;q++){
    let k=i*(n+1)+q,t=new V().fromBufferAttribute(p,k).sub(o).multiplyScalar(s).add(o);
    p.setXYZ(k,t.x,t.y,t.z);
   }
  }
  put(j,g,c,null,sh)
 }
 function finish(){
  for(const [j,sets] of batches)sets.forEach((arr,i)=>{
   if(!arr.length)return;const mesh=new T.Mesh(T.mergeGeometries(arr),i?brass:rough);j.add(mesh)
  });
  batches.clear()
 }
 return {PI,H,V,joint,loft,oval,cube,ring,stem,cord,finish,put,mat}
}
