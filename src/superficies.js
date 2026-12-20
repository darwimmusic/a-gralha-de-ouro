// Adaptado de Playable Portfolio, MIT, TheDudeCommits.
// Build a small family of physical finishes. Batch by surface, but keep the
// baked lighting chart and the original dye of every panel, bolt and dial.
window.acabamento = function (T, maps, lens, art, air) {
  const materials = new Map();
  function enamel(key, style) {
    const mat = new T.MeshStandardMaterial({ vertexColors: true, ...style });
    const floor = key === 'floor',
      tube = key === 'tube';
    const variant = 'gralha-'+key;
    mat.customProgramCacheKey = () => variant;
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, air.shared, {
        incident: { value: maps.luz },
        hearthMap: {value: maps.lar}, candleMap:{value: maps.velas}, lampMap:{value: maps.lamparinas},
        wear: { value: maps.wear },
        oil: { value: maps.oil },
        reflected: { value: lens.reflections },
        viewportSize: { value: lens.dimensions },
        pavement: { value: maps.stone },
        scuff: { value: maps.stoneN },
      });
      shader.vertexShader =
        `attribute vec2 bake;
     varying vec2 atlas;
     varying vec3 metric;
     ` +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `
       #include <begin_vertex>
       atlas=bake;
       metric=(modelMatrix*vec4(transformed,1.)).xyz;
     `,
        );
      shader.fragmentShader = air.moon +
        `
      varying vec2 atlas;
      varying vec3 metric;
      uniform sampler2D incident, wear, oil, hearthMap, candleMap, lampMap;
      uniform vec2 uWicks;
      vec3 decodeLight(vec3 c){return (exp2(c*5.61470984)-1.)*(1./12.);}
      ${floor ? 'uniform sampler2D reflected,pavement,scuff;uniform vec2 viewportSize;' : ''}
    ` +
        shader.fragmentShader
          .replace(
            '#include <roughnessmap_fragment>',
            `
       #include <roughnessmap_fragment>
       vec2 realUV=metric.xy+vec2(metric.z*.778,metric.z*.493);
       float patina=texture2D(wear,realUV*.914).r;
       float stains=texture2D(oil,realUV*2.04).r;
       roughnessFactor=clamp(roughnessFactor+(patina-.653)*.397+stains*.327,.075,.94);
       diffuseColor.rgb*=1.+(patina-.644)*.43-stains*.12;
       ${
         floor
           ? `
        vec2 u=metric.xz;
        float mortar=smoothstep(.38,.98,abs(normalize(cross(dFdx(metric),dFdy(metric))).y));
        vec2 bump=texture2D(scuff,u*.73).rg-.5;
        float reflectance=texture2D(wear,u*.58).r;
        float mottling=texture2D(oil,u*.42).r;
        float slick=smoothstep(.12,.78,1.-reflectance+.31*mottling);
        float channel=1.-smoothstep(.22,1.56,abs(metric.x+.34*sin(metric.z*2.1)));
        slick=clamp(.21+.65*slick+.17*channel,0.,1.);
        roughnessFactor=.498-.246*slick+stains*.138;
       `
           : ''
       }
     `,
          )
          .replace(
            '#include <emissivemap_fragment>',
            `
       #include <emissivemap_fragment>
       ${
         tube
           ? `
         vec2 center=vEmissiveMapUv-.5;
         float tubeFade=smoothstep(.94,1.0,max(abs(center.x),abs(center.y))*2.);
         float scan=cos(vEmissiveMapUv.y*1507.96)*(1.-smoothstep(.32,.72,fwidth(vEmissiveMapUv.y)*240.));
         totalEmissiveRadiance*=1.00-.71*dot(center,center)+.087*scan-.33*tubeFade;
         totalEmissiveRadiance+=vec3(.006,.010,.018);
       `
           : ''
       }
     `,
          )
          .replace(
            '#include <lights_fragment_end>',
            `
       #include <lights_fragment_end>
       if(atlas.x>.00001){
         vec3 energy=decodeLight(texture2D(incident,atlas).rgb);
         vec3 flame=decodeLight(texture2D(hearthMap,atlas).rgb);
         vec3 candle=decodeLight(texture2D(candleMap,atlas).rgb);
         vec3 lamp=decodeLight(texture2D(lampMap,atlas).rgb);
         // Fundo neutro repetido nos passes do Cycles. Mantém uma única contribuição base.
         vec3 commonPart=min(min(flame,candle),lamp);
         float base=min(.05,min(min(commonPart.r,commonPart.g),commonPart.b));
         float localDraft=sin(7.1*uTime+metric.x*.97+metric.z*.76);
         float onda=.5+.5*cos(1.570796*uConcerto.y-metric.x*.8-metric.z*.65);
         float forca=uConcerto.x;
         vec3 chama=mix(uJanelaE.rgb,uJanelaD.rgb,onda);
         vec3 tinta=vec3(.18)+1.58*chama;
         float chase=mix(1.,.06+1.44*smoothstep(.16,.78,onda),uDimmer.w);
         vec3 tonic=energy*mix(vec3(1.),vec3(.37,.34,.4)+chama*.44,forca);
         tonic+=max(vec3(0.),flame-base)*uBreath*mix(vec3(1.),(.41+tinta*.78)*uLumes.w,forca);
         tonic+=max(vec3(0.),candle-base)*(uWicks.x+.045*localDraft)*mix(vec3(1.),tinta*uLumes.x*chase,forca);
         tonic+=max(vec3(0.),lamp-base)*(uWicks.y-.048*localDraft)*mix(vec3(1.),(vec3(.13)+1.89*mix(uJanelaD.rgb,uJanelaE.rgb,onda))*uLumes.y*(1.53-.64*chase),forca);
         vec3 palco=metric-vec3(3.47,1.95,4.52);
         vec3 palcoCol=mix(uJanelaE.rgb,uJanelaD.rgb,smoothstep(-1.3,1.3,palco.x+uBardo.y*2.-1.));
         energy=tonic+forca*(.06+palcoCol)*(.56+uNotas.y+uConcerto.w*.47)/(.96+dot(palco,palco));
         vec3 palcoE=metric-vec3(-2.68,2.6,-5.44),palcoD=metric-vec3(2.68,2.6,-5.44);
         energy+=forca*(uJanelaE.rgb*uJanelaE.w/(.41+dot(palcoE,palcoE))+uJanelaD.rgb*uJanelaD.w/(.41+dot(palcoD,palcoD)))*.77;
         reflectedLight.directDiffuse*=.12;
         reflectedLight.indirectDiffuse=reflectedLight.indirectDiffuse*.061+material.diffuseColor*energy*1.16;
         reflectedLight.indirectSpecular*=.53;
       }
       vec3 wn=inverseTransformDirection(normal,viewMatrix);
       if(metric.x>6.08){
        vec3 delta=vec3(6.35,2.16,1.34)-metric;
        float power=max(0.,dot(wn,normalize(delta)))/(.67+dot(delta,delta));
        delta=vec3(12.59,2.29,2.3)-metric;
        power+=max(0.,dot(wn,normalize(delta)))/(.67+dot(delta,delta));
        delta=vec3(9.5,2.35,-5.51)-metric;
        power+=max(0.,dot(wn,normalize(delta)))/(.67+dot(delta,delta));
        delta=vec3(9.61,2.37,5.58)-metric;
        power+=max(0.,dot(wn,normalize(delta)))/(.67+dot(delta,delta));
        delta=vec3(6.28,2.29,-8.09)-metric;
        power+=max(0.,dot(wn,normalize(delta)))/(.67+dot(delta,delta));
        delta=vec3(12.62,2.22,-7.71)-metric;
        power+=max(0.,dot(wn,normalize(delta)))/(.67+dot(delta,delta));
        reflectedLight.directDiffuse+=material.diffuseColor*(mix(vec3(.93,.26,.036),(.04+uJanelaE.rgb)*uLumes.z*uDimmer.x,uConcerto.x)*power*uWicks.y+vec3(.029,.062,.151)*max(0.,dot(wn,normalize(vec3(.34,.7,-.4)))));
       }
       vec4 janelaCena=mix(uJanelaE,uJanelaD,step(0.,metric.x+.417*(metric.z+5.665)));
       float moon=moonLit(metric+wn*.005)*max(0.,dot(wn,normalize(vec3(.417,.615,-1.))));
       reflectedLight.directDiffuse+=material.diffuseColor*mix(vec3(.325,1.01,1.895),(.08+janelaCena.rgb)*janelaCena.w*3.92,uConcerto.x)*moon;
       vec3 toHearth=vec3(-4.91,.659,-.61)-metric;
       float firePool=max(0.,dot(wn,normalize(toHearth)))/(dot(toHearth,toHearth)+.177);
       reflectedLight.directDiffuse+=material.diffuseColor*firePool*vec3(.209,.045,.009)*uBreath*(atlas.x>.00001?.35:1.);
       ${key==='log'||key==='cinder'? `
        vec3 po=metric*vec3(32.,35.,7.);
        float q=turb(po)+.37*turb(po*3.65);
        float crack=1.-smoothstep(.014,.115,abs(q-.701));
        float heat=clamp(1.44-3.*abs(metric.z+.61)-.41*abs(metric.x+4.87),.08,1.);
        totalEmissiveRadiance+=vec3(3.45,.343,.007)*heat*(.027+.973*crack*crack)*uBreath*max(.04,.50+.55*sin(9.*q+uTime*1.9+po.z));
        `:''}
       ${key==='soot'?`float sootH=1.-smoothstep(.48,1.41,metric.y);totalEmissiveRadiance+=vec3(.18,.026,.001)*sootH*uBreath;`:''}
       ${
         floor
           ? `
         vec2 sampleAt=gl_FragCoord.xy/viewportSize;
         sampleAt.y=1.-sampleAt.y;
         float distanceFade=smoothstep(1.,9.,length(vViewPosition));
         sampleAt+=bump*vec2(.030,.057)+.0037*(reflectance-.63)+.003*vec2(mottling-.5,0.);
         float mip=clamp(2.59+distanceFade*1.11+log2(viewportSize.y/885.)-1.81*slick+.76*(1.-mortar),.65,5.5);
         vec3 scatter=textureLod(reflected,sampleAt,mip).rgb;
         scatter=mix(scatter,textureLod(reflected,sampleAt,mip+1.66).rgb,.29);
         float edge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
         float gloss=(.055+edge*.423)*mortar*(.38+1.56*slick)*(.925+.56*mottling);
         totalEmissiveRadiance+=min(scatter,vec3(3.35))*gloss*vec3(.95,.975,1.12);
         reflectedLight.indirectSpecular*=.08;
         reflectedLight.directSpecular*=.31;
       `
           : ''
       }
     `,
          );
    };
    return mat;
  }
  const normal = (map, scale) => ({ normalMap: maps[map], normalScale: new T.Vector2(scale, scale) });

 const styles={
 floor:{map:maps.stone,color:new T.Color(2.05,2.62,3.16),...normal('stoneN',.44),roughness:.4},
 wood:{map:maps.wood,color:new T.Color(2.85,4.16,6.11),...normal('woodN',.57),roughness:.415},
 stone:{map:maps.stone,color:new T.Color(1.72,2,2.37),...normal('stoneN',.8),roughness:.66},
 brick:{map:maps.brick,color:new T.Color(2.38,2.77,3.29),...normal('brickN',.89),roughness:.74},
 leather:{map:maps.vinyl,...normal('vinylN',.84),roughness:.337,metalness:.094,color:new T.Color(4.89,3.32,3.88),envMapIntensity:1.42},
 welt:{roughness:.29,metalness:.18,...normal('vinylN',.47)}, thread:{roughness:.86},
 log:{map:maps.wood,color:new T.Color(1.18,1.42,1.33),roughness:.807,...normal('woodN',1.12)},
 cinder:{map:maps.stone,roughness:.884,...normal('stoneN',1.25)},
 soot:{map:maps.brick,color:new T.Color(1.62,1.51,1.64),roughness:.91,...normal('brickN',1.09)},
 metal:{metalness:.72,roughness:.241,...normal('metal',.32),envMapIntensity:1.36},
 iron:{metalness:.57,roughness:.412,...normal('metal',.45)},
 paint:{metalness:.21,roughness:.32,...normal('woodN',.28),color:new T.Color(1.27,1.27,1.27)},
 glass:{metalness:.38,roughness:.147,envMapIntensity:1.78},
 tile:{metalness:.125,roughness:.308},paper:{roughness:.75},
 wax:{roughness:.68,emissive:0x321004}};
 return key=>{
  if(materials.has(key))return materials.get(key);
  let m;
  if(key==='ember')m=new T.MeshBasicMaterial({vertexColors:true,color:new T.Color(3.32,2.1,1.1)});
  else if(key==='window')m=vitralVivo(T,art.window,air);
  else if(key==='lanternGlass'){
    m=new T.MeshStandardMaterial({transparent:true,opacity:.18,depthWrite:false,roughness:.113,color:0xf8b76d,envMapIntensity:2.21,metalness:.31,side:T.FrontSide});
    m.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,air.shared);
      shader.vertexShader='varying vec2 glassUV;varying vec3 posLan;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nglassUV=uv;posLan=(modelMatrix*vec4(position,1.)).xyz;');
      shader.fragmentShader='varying vec2 glassUV;varying vec3 posLan;uniform vec2 uWicks;uniform vec4 uConcerto,uBardo,uJanelaE,uJanelaD,uDimmer,uLumes,uNotas;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
       float f=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.);
       float rim=pow(abs(2.*fract(glassUV.x*6.+.12)-1.),21.)*(1.-smoothstep(.7,1.,glassUV.y));
       diffuseColor.a=clamp(.11+.35*f+.025*rim,.11,.5);
       float onda=.5+.5*cos(1.570796*uConcerto.y-posLan.x*.8-posLan.z*.65);
       float liga=mix(1.,smoothstep(.13,.79,1.-onda),uDimmer.w)*uLumes.y;
       vec3 foco=mix(uJanelaE.rgb,uJanelaD.rgb,step(0.,posLan.x));
       outgoingLight+=mix(vec3(.65,.17,.021),(.04+foco)*liga,uConcerto.x)*uWicks.y*(.38+f)+vec3(1.,.7,.31)*rim*.55;
       #include <opaque_fragment>
      `);
    }
  }
  else if(key==='shine')m=new T.MeshStandardMaterial({color:0xc89461,transparent:true,opacity:.155,side:T.DoubleSide,depthWrite:false,metalness:.09,roughness:.174,envMapIntensity:1.2,emissive:0x7c3011});
  else if(key==='gem')m=new T.MeshBasicMaterial({vertexColors:true,color:new T.Color().setScalar(1.57)});
  else if(art[key]){
    if(['runner','blue'].includes(key))m=new T.MeshStandardMaterial({map:art[key],roughness:.92,emissiveMap:art[key],emissive:0x554032,side:T.DoubleSide});
    else if(key.startsWith('herald'))m=new T.MeshStandardMaterial({map:art[key],alphaTest:.42,roughness:.791,emissiveMap:art[key],emissive:0x393535,side:T.DoubleSide});
    else if(key.startsWith('screen'))m=new T.MeshStandardMaterial({color:0x09101e,emissiveMap:art[key],emissive:0xffffff,emissiveIntensity:1.07,roughness:.185,metalness:.06,envMapIntensity:.72});
    else m=new T.MeshBasicMaterial({map:art[key],color:new T.Color().setScalar(key==='window'?1.49:key==='sign'?.96:.974),alphaTest:.33})
  }
  else m=enamel(key,styles[key]||{});
  materials.set(key,m);return m;
 }
}
