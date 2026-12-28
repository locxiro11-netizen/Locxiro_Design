/* The gallery owns one copy of the spine and the particle field across archives. */
function archiveSpine(T,scene,mobile){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const time={value:0},center={value:0},energy={value:0},intro={value:1};
  const accent={value:new T.Color()},turn={value:0},ratio={value:1};
  const U={uTime:time,uCenter:center,uEnergy:energy,uIntro:intro,uAccent:accent,uTurn:turn,uRatio:ratio};
  // Decode interleaved, quantized position / normal data. No external loader.
  const packed=Uint8Array.from(atob(window.vertebraData),c=>c.charCodeAt(0));
  const data=new Int16Array(packed.buffer),n=data[0];
  const positions=new Float32Array(n*3),normals=new Float32Array(n*3);
  for(let i=0;i<n;i++)for(let k=0;k<3;k++){
    positions[i*3+k]=data[1+6*i+k]/15000;
    normals[i*3+k]=data[4+6*i+k]/32767;
  }
  const model=new T.BufferGeometry();
  model.setAttribute('position',new T.BufferAttribute(positions,3));
  model.setAttribute('normal',new T.BufferAttribute(normals,3));
  model.setIndex(new T.BufferAttribute(new Uint16Array(packed.buffer,2+12*n),1));

  // Analytic strip lights and a second, displaced reflection give the edges
  // a thin magenta/cyan split without a per-object transmission render pass.
  function glass(metal){
    return new T.ShaderMaterial({uniforms:U,defines:metal?{EMBLEM:1}:{},toneMapped:false,
      vertexShader:`
      varying vec3 vN,vP,vLocal;
      uniform float uTime,uCenter,uEnergy;
      void main(){
        vec3 p=position,n=normal;vLocal=p;
        #ifdef USE_INSTANCING
          p=(instanceMatrix*vec4(p,1.)).xyz;
          n=mat3(instanceMatrix)*n;
          float angle=.12*sin(p.y*.62+uTime*.4)+.09*uEnergy*sin(p.y-uCenter);
          mat2 spin=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
          p.xz=spin*p.xz;n.xz=spin*n.xz;
          p.x+=.14*sin(p.y*.55+uTime*.32);
        #endif
        vec4 mv=modelViewMatrix*vec4(p,1.);
        vP=mv.xyz;vN=normalMatrix*n;
        gl_Position=projectionMatrix*mv;
      }`,
      fragmentShader:`
      varying vec3 vN,vP,vLocal;
      uniform float uTime,uEnergy;
      uniform vec3 uAccent;
      float strip(float x,float width){return exp(-abs(x)/width);}
      void main(){
        vec3 n=normalize(vN),v=normalize(-vP);
        #ifndef EMBLEM
          n=normalize(n+.024*sin(vLocal.zxy*28.+sin(vLocal.yzx*13.)));
        #endif
        vec3 r=reflect(-v,n);
        float edge=pow(1.-clamp(dot(n,v),0.,1.),2.1);
        float a=dot(r,vec3(.52,.84,.13)),b=dot(r,vec3(-.91,.12,.4));
        float rim=strip(a-.43,.046)+strip(b+.45,.025)+.36*strip(a+.68,.12);
        vec3 ice=vec3(.17,.85,1.),rose=mix(vec3(1.,.19,.56),uAccent,.24);
        float phase=sin(4.*r.x+2.*r.z+vP.y*.58+uTime*.43);
        vec3 tint=mix(rose,ice,.5+.5*phase);
        vec3 c=vec3(.014,.018,.042)+vec3(.13,.043,.24)*(.5+.5*r.y);
        c+=tint*(.13+.46*edge+.36*strip(a+.24,.17));
        c+=ice*.58*strip(b+.51,.041)+rose*.49*strip(a-.5,.06);
        c+=vec3(.8,.88,1.)*(rim+.32*pow(edge,4.));
        #ifdef EMBLEM
          float streak=sin(vLocal.x*.86+vLocal.y*1.32+uTime*.49);
          vec3 face=mix(vec3(.135,.065,.235),vec3(.49,.25,.54),.5+.5*streak);
          face+=vec3(.32,.45,.49)*strip(streak+.34,.34);
          c=mix(c,face,.62);
          c+=vec3(.7,.82,1.)*strip(streak+.49,.08)*.37;
          c+=vec3(.78,.87,1.)*(.54*rim+.43*edge+.24*strip(r.x+.2,.19));
        #else
          c*=.83+.17*cos(vP.y*.97+uTime*.55)+.2*uEnergy;
          c+=vec3(.29,.28,.44)*pow(max(n.y,0.),4.)+.085*tint;
          c+=ice*.39*strip(n.y-.74,.07)*max(0.,-n.x);
          c+=tint*.27*strip(n.y+.46,.18);
        #endif
        gl_FragColor=vec4(c,1.);
      }`});
  }
  const joints=new T.InstancedMesh(model,glass(false),mobile?24:20);
  joints.frustumCulled=false;
  scene.add(joints);
  const dummy=new T.Object3D(),step=1.12;
  let first=null;
  function place(y){
    // Only the visible segment is resident. Preserve each bone's world-space
    // identity while the window advances through the long archives.
    const start=Math.round(y/step)-Math.floor(joints.count/2);
    if(first===start)return;
    first=start;
    for(let i=0;i<joints.count;i++){
      const j=start+i,s=.94+.075*Math.cos(.8*j);
      dummy.position.set(.08*Math.cos(j*.37),j*step,.25*Math.sin(.45*j));
      dummy.rotation.set(.055*Math.cos(j*.54),.28*Math.sin(.42*j)+j*.041,.05*Math.sin(j*.6));
      dummy.scale.set(s,.96,s);
      dummy.updateMatrix();joints.setMatrixAt(i,dummy.matrix);
    }
    joints.instanceMatrix.needsUpdate=true;
  }

  // A continuous beveled infinity contour with two apertures.
  const seal=new T.Group(),alloy=glass(true);
  const outline=new T.Shape();
  outline.moveTo(0,.34);
  for(const sign of [1,-1]){
    outline.bezierCurveTo(sign*.66,.97*sign,sign*1.38,1.49*sign,sign*2.06,.82*sign);
    outline.bezierCurveTo(sign*2.9,-.02*sign,sign*2.07,-1.61*sign,sign*.98,-1.01*sign);
    outline.quadraticCurveTo(sign*.57,-.85*sign,0,-.34*sign);
    const hole=new T.Path();
    hole.moveTo(sign*.36,0);
    hole.bezierCurveTo(sign*1.15,-.8,sign*1.93,-.9,sign*1.93,0);
    hole.bezierCurveTo(sign*1.93,.9,sign*1.15,.8,sign*.36,0);
    outline.holes.push(hole);
  }
  const emblem=new T.ExtrudeGeometry(outline,{depth:.26,curveSegments:32,bevelThickness:.065,bevelSize:.055,bevelSegments:5});
  emblem.translate(0,0,-.13);
  seal.add(new T.Mesh(emblem,alloy));
  for(const sign of [-1,1]){
    const bar=new T.Mesh(new T.BoxGeometry(.79,.108,.22),alloy);
    bar.position.x=sign*1.48;seal.add(bar);
    if(sign<0){const plus=bar.clone();plus.rotation.z=Math.PI/2;seal.add(plus)}
  }
  const hit=new T.Mesh(new T.PlaneGeometry(4.95,2.4),new T.MeshBasicMaterial({visible:false}));
  hit.userData.j=-1;seal.add(hit);
  scene.add(seal);
  const helix=new T.Group();
  for(const sign of [-1,1]){
    const path=[];
    for(let i=0;i<=120;i++){
      const u=i/120,phi=5.8*u;
      path.push(new T.Vector3(sign*1.57*Math.cos(phi),-.92-u*7.3,sign*1.28*Math.sin(phi)));
    }
    helix.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(path),132,.035,8,false),alloy));
  }
  scene.add(helix);

  // Wrapped Gaussian ribbons around the camera's current archive height.
  const count=mobile?15500:46000,cloud=new T.BufferGeometry();
  let seed=571;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  cloud.setAttribute('position',new T.BufferAttribute(Float32Array.from({length:count*3},random),3));
  cloud.setAttribute('jitter',new T.BufferAttribute(Float32Array.from({length:count*3},random),3));
  const motes=new T.Points(cloud,new T.ShaderMaterial({uniforms:U,transparent:true,
    blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,
    vertexShader:`
      attribute vec3 jitter; varying vec4 vColor;
      uniform float uTime,uCenter,uEnergy,uTurn,uRatio,uIntro;
      uniform vec3 uAccent;
      void main(){
        float t=uTime*.12;
        float y=(fract(position.y+t*.016*(.5+jitter.y)-uCenter/19.)-.5)*19.;
        float world=y+uCenter;
        float strand=floor(position.z*3.);
        float phi=world*.69+t+strand*2.094+uTurn*.17;
        float spread=.15+.56*pow(.5+.5*sin(world*1.6+strand+t),2.);
        float a=phi+spread*(jitter.x+jitter.y+position.x-1.5)+.13*sin(world*4.+t*4.+jitter.x);
        float r=3.16+.71*sin(phi*1.8+t)+(.48+spread)*(jitter.y+position.x-1.)+uEnergy*.5;
        float dust=step(.84,position.z);
        r=mix(r,2.+7.*jitter.y,dust);
        a=mix(a,position.x*6.283+t*.2,dust);
        vec3 p=vec3(sin(a)*r,world,cos(a)*r);
        // Concentrate the opening cloud below the crest; unwind as cards rise.
        float s=position.x*6.283+t*.55;
        float ring=.46+pow(jitter.y,1.6)*3.8;
        vec3 pool=vec3(ring*cos(s),uCenter-2.73+.56*sin(s*3.+t)+y*(.06+.28*pow(jitter.x,5.)),ring*sin(s));
        p=mix(p,pool,uIntro*(1.-dust));
        vec4 eye=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*eye;
        float light=pow(jitter.z,5.);
        gl_PointSize=clamp(uRatio*(1.8+4.3*light+dust*1.3)*16./max(1.,-eye.z),1.,8.);
        vec3 col=mix(vec3(.31,.21,.85),mix(vec3(.98,.18,.57),uAccent,.32),.5+.5*sin(phi+strand));
        col=mix(col,vec3(.42,.92,1.),.72*pow(jitter.x,4.));
        col=mix(col,mix(vec3(.43,.65,.59),vec3(1.,.89,.61),jitter.x),uIntro);
        float alpha=(.33+.56*light+.14*uEnergy)*(1.-smoothstep(6.,9.,abs(y)));
        vColor=vec4(mix(col,vec3(1.),light*.65),alpha*(.74+.26*sin(a*3.+t*8.+position.z*49.)));
      }`,
    fragmentShader:`
      varying vec4 vColor;
      void main(){
        float d=length(gl_PointCoord-.5);
        gl_FragColor=vec4(vColor.rgb,vColor.a*(1.-smoothstep(.08,.5,d)));
      }`
  }));
  motes.frustumCulled=false;motes.renderOrder=-5;scene.add(motes);
  let elapsed=0;
  function reset(color){elapsed=0;accent.value.set(color)}
  function update(t,v,f,y,theta,dt,hover){
    elapsed+=dt;
    const age=reduced?4:elapsed;
    time.value=reduced?0:t;center.value=y;turn.value=theta;
    energy.value=reduced?0:Math.min(Math.abs(v)*.4,1);intro.value=1-f;
    place(y);
    const spread=T.MathUtils.smoothstep(f,.04,.87);
    joints.visible=spread>.002;
    joints.scale.set( spread,1,spread );
    joints.rotation.y=.08*time.value;
    const spin=1-T.MathUtils.smootherstep(age,0,1.75);
    const z=3.35;
    seal.position.set(Math.sin(theta)*z,y+.25+f*5.4+hover*.14,Math.cos(theta)*z);
    seal.rotation.y=theta+spin*2.65+.16*Math.sin(time.value*.73);
    seal.scale.setScalar((mobile?.77:.73)*(1-.52*spin));
    seal.visible=f<.97;
    helix.position.copy(seal.position);helix.rotation.y=theta+.19*Math.sin(time.value);
    helix.visible=f<.88;helix.scale.set(.74*(1-f),1-f,.74*(1-f));
  }
  return {hit,reset,update,ratio};
}
