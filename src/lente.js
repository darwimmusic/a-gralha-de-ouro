// Adaptado de Playable Portfolio, MIT, TheDudeCommits.
// A single composite in scene-linear light. Mips from the HDR scene
// provide the broad scatter around each lamp without a blur pyramid pass.
window.roomLens = function (T, renderer, scene, eye, compact, air) {
  const hdr = renderer.extensions.has('EXT_color_buffer_float');
  const type = hdr ? T.HalfFloatType : T.UnsignedByteType;
  const target = (depth = false) =>
    new T.WebGLRenderTarget(2, 2, {
      type,
      minFilter: T.LinearMipmapLinearFilter,
      generateMipmaps: true,
      depthTexture: depth ? new T.DepthTexture(2, 2) : null,
    });
  const floor = target(),reflectionInput=target(true),
    sceneInput=target(true),film = target(),
    reflection = eye.clone();
  const dimensions = new T.Vector2();
  const uniforms = {
    photo: { value: film.texture },
    depthMap: { value: sceneInput.depthTexture },
    nearFar: { value: new T.Vector2(eye.near, eye.far) },
    pixels: { value: dimensions },
    focus: { value: 3.2 }, pov:{value:0}, embriagado:{value:0}, tBebida:{value:0},
    gain: { value: hdr ? 1.09 : 1.23 },
  };
  const grade = new T.ShaderMaterial({
    uniforms,
    depthWrite: false,
    depthTest: false,
    vertexShader: `varying vec2 screen;
     void main(){screen=uv;gl_Position=vec4(position.xy,0.0,1.0);}`,
    fragmentShader: `varying vec2 screen;
    uniform sampler2D photo,depthMap;
    uniform vec2 pixels,nearFar;
    uniform float pov,focus,gain,embriagado,tBebida;
    float rangeAt(vec2 p){
      return nearFar.x/(1.0-texture2D(depthMap,p).r*(1.0-nearFar.x/nearFar.y));
    }
    float grain(vec2 p){
      return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));
    }
    vec3 halation(vec2 uv,float level){
      vec3 l=textureLod(photo,uv,level).rgb;
      return l*smoothstep(.077,.91,max(l.g,max(l.r,l.b)));
    }
    void main(){
     vec2 uv=screen, aspect=1./pixels, edge=uv-.5;
     float vignette=dot(edge,edge);
     float pulse=tBebida*3.4;
     vec2 drift=vec2(sin(pulse),cos(pulse*.74))*.006*embriagado;
     uv+=drift+vec2(edge.y,-edge.x)*sin(uv.y*6.+pulse)*.016*embriagado;
     float z=rangeAt(uv);
     float noise=grain(gl_FragCoord.xy);
     float diameter=clamp(abs(1.-focus/z)*pixels.y*.00136,0.,7.);
     diameter*=mix(1.,.052+.948*smoothstep(.98,1.56,z),pov);
     float blur=smoothstep(.2,1.7,diameter);
     vec3 c=texture2D(photo,uv).rgb;
     vec3 tint=vec3(0.);float count=0.,shade=0.;
     vec2 spoke=vec2(cos(noise*6.28),sin(noise*6.28));
     float size=clamp(17./z,2.5,18.)*pixels.y/900.;
     for(int i=0;i<${compact ? 6 : 12};++i){
       float k=(float(i)+.42)/${compact ? '6.' : '12.'};
       spoke=mat2(-.7374,-.6755,.6755,-.7374)*spoke;
       vec2 off=spoke*aspect;
       float delta=z-rangeAt(uv+off*size*k);
       shade+=smoothstep(.003,.038,delta)*(1.-smoothstep(.058,.26,delta));
       if(blur>0.){
         vec2 tap=uv+off*sqrt(k)*diameter;
         float keep=1.-smoothstep(.10,.48,z-rangeAt(tap));
         tint+=textureLod(photo,tap,clamp(log2(diameter)-.67,0.,2.3)).rgb*keep;
         count+=keep;
       }
     }
     if(count>0.)c=mix(c,tint/count,blur*.91);
     c*=1.-min(.57,shade*${compact ? '.118' : '.067'});
     vec2 fr=edge*aspect*vignette*3.8;
     c.rb=mix(c.rb,vec2(texture2D(photo,uv+fr).r,texture2D(photo,uv-fr).b),.47-.4*blur);
     if(embriagado>.001){
       vec2 dist=embriagado*(vec2(.004,.002)+edge*(.009+.023*vignette));
       vec2 trail=vec2(cos(pulse),-sin(pulse*.74))*.014*embriagado;
       vec3 smear=vec3(0.);
       for(int k=-3;k<=3;k++){
          float r=float(k)*.33333;
          smear+=textureLod(photo,uv+r*trail,2.68+vignette*1.75+.49*sin(pulse*.63)).rgb;
       }
       vec3 prism=vec3(textureLod(photo,uv+dist,2.1).r,smear.g/7.,textureLod(photo,uv-dist,2.1).b);
       c=mix(c,mix(prism,smear/7.,.54),.98*embriagado);
     }
     float f=log2(pixels.y/900.);
     vec3 flare=halation(uv,2.75+f)*.131+halation(uv,4.5+f)*.15+
        halation(uv,6.1+f)*.18+halation(uv,7.32+f)*.227;
     c=(c+flare*vec3(.535,.48,.465))*gain*(1.034-vignette*.866);
     // Warm shoulder, cool blacks and a small non-temporal grain.
     float lum=dot(c,vec3(.2126,.7152,.0722));
     c=max(vec3(.0),c*mix(vec3(.812,.969,1.16),vec3(.986,.986,1.035),smoothstep(.005,.271,lum)));
     vec3 excess=max(c-vec3(.64),vec3(0.));
     c=min(c,vec3(.64))+excess/(1.+excess*.25);
     c=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);
     c=mix(c,vec3(dot(c,vec3(.22,.65,.13))),.109);
     c+=vec3(.00174,.00226,.00424);
     gl_FragColor=vec4(c,1.);
     #include <colorspace_fragment>
     gl_FragColor.rgb+=(noise-.5)*.006*(.5+.5*smoothstep(.01,.24,lum));
    }`,
  });
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), grade);
  quad.frustumCulled = false;
  const floors = [];
  return {
    floors,
    dimensions,
    reflections: floor.texture,
    type,
    resize(w, h) {
      dimensions.set(w, h);
      film.setSize(w, h);sceneInput.setSize(w,h);
      const scale = compact ? 0.36 : 0.56;
      floor.setSize(Math.ceil(w * scale), Math.ceil(h * scale));
      reflectionInput.setSize(floor.width,floor.height);reflection.copy(eye);
    },
    embriaguez(e,t){uniforms.embriagado.value=e;uniforms.tBebida.value=t},
    draw(mirror, focus,emMao=false) {
      uniforms.pov.value=+emMao;
      if (mirror) {
        reflection.position.copy(eye.position);
        reflection.position.y = 0.002 - eye.position.y;
        reflection.rotation.set(-eye.rotation.x, eye.rotation.y, 0, 'YXZ');
        floors.forEach((m) => (m.visible = false));
        renderer.setRenderTarget(reflectionInput);
        renderer.render(scene, reflection);
        air.compose(reflection,reflectionInput,floor,true);
        floors.forEach((m) => (m.visible = true));
      }
      renderer.setRenderTarget(sceneInput);
      renderer.render(scene, eye);
      air.compose(eye,sceneInput,film,false);
      renderer.setRenderTarget(null);
      uniforms.focus.value = focus;
      renderer.render(quad, eye);
    },
  };
};
