// Resume only. The city and condensation remain still while the rivulets
// share the ribbon's clock, so no extra render loop survives a view change.
function resumeWindow(scene,glass,clearTrails=false){
  const sky=scene.getContext('2d'),pane=glass.getContext('2d');
  let seed=37;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const pick=items=>items[Math.floor(random()*items.length)];
  const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});

  // Distant waterfront. Defocus the skyline and the lights separately, then
  // scale the same composition to cover the viewport at all aspect ratios.
  const city=canvas(1280,720),ctx=city.getContext('2d');
  const plate=canvas(1440,880),g=plate.getContext('2d');
  g.translate(80,80);
  function glow(x,y,r,color,power){
    const grad=g.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,color);grad.addColorStop(1,color+'00');
    g.globalAlpha=power;g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2);g.globalAlpha=1;
  }
  // Record the same skyline before diffusing each layer through the mist.
  const sharp=clearTrails?canvas(1280,720).getContext('2d'):null;
  function composite(blur){
    if(sharp){
      sharp.filter='blur(1.4px)';
      sharp.drawImage(plate,-80,-80);
    }
    if('filter' in ctx){
      ctx.filter='blur('+blur+'px)';
      ctx.drawImage(plate,-80,-80);
    }else{
      // Defocus on browsers without CanvasRenderingContext2D.filter.
      const small=canvas(1440/(blur*1.6),880/(blur*1.6));
      const down=small.getContext('2d');
      down.imageSmoothingQuality='high';
      down.drawImage(plate,0,0,small.width,small.height);
      ctx.drawImage(small,-80,-80,1440,880);
    }
    g.clearRect(-80,-80,1440,880);
  }
  const dusk=g.createLinearGradient(0,0,0,720);
  ['#293f55','#7594a3','#57778b','#1c3645','#0f1b2a','#060d18'].forEach((c,i)=>dusk.addColorStop(i/5,c));
  g.fillStyle=dusk;g.fillRect(-80,-80,1440,880);
  glow(846,82,520,'#c2d8dd',.7);glow(437,275,480,'#ba99be',.41);
  for(let i=0;i<65;i++){
    const x=random()*1440-80,y=random()*315+68;
    g.fillStyle=pick(['#32455890','#24374a8c','#1d304970']);g.fillRect(x,y,25+random()*91,445-y);
  }
  for(const [x,y,w] of [[-65,-60,173],[76,110,84],[174,52,74],[245,203,126],[392,157,62],[516,248,73],
                         [602,328,95],[765,213,70],[885,106,56],[943,82,105],[1046,155,74],[1135,-56,176]]){
    g.fillStyle=pick(['#0e2234','#112436','#1e3244']);g.fillRect(x,y,w,457-y);
    for(let j=0;j<26;j++){
      g.fillStyle=pick(['#ffc59e65','#d3f7ff85','#69f0ff66']);
      g.fillRect(x+random()*(w-9),y+random()*(421-y),9,6);
    }
  }
  g.fillStyle='#0d1927';g.fillRect(-80,395,1440,137);
  composite(19);
  const amber='#ffb577',pink='#ff7891',ice='#ace9ff',mint='#5ae4e1';
  const lamps=[[329,111,12,amber],[358,114,7,amber],[192,339,25,ice],[448,405,17,amber],
    [717,366,9,amber],[738,366,7,amber],[893,142,15,ice],[916,144,11,ice],[1000,94,10,pink],
    [1045,206,15,mint],[1234,349,26,amber],[1263,346,18,amber],[97,410,13,pink],
    [290,466,14,pink],[310,469,12,pink],[744,436,12,amber],[775,433,9,amber]];
  for(let i=0;i<59;i++){
    const x=random()*1360-40;
    lamps.push([x,370+random()*92,2+random()**3*10,pick([amber,ice,pink,mint])]);
  }
  for(const [x,y,r,color] of lamps){
    glow(x,y,r*6,color,.48);
    if(y<310)continue;
    g.save();g.translate(x,461);g.scale(1,5+random()*5);
    glow(0,12,r*2.6,color,.45);glow(0,7,r,color,.75);
    g.restore();
  }
  composite(13);
  for(const [x,y,r,color] of lamps){
    g.fillStyle=color;g.globalAlpha=.68;
    g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
    g.globalAlpha=1;glow(x,y,r*.84,'#ffffed',.68);
  }
  composite(5);
  // A handful of nearer, out-of-focus lights on the wet street.
  for(const [x,y,r,color] of [[298,483,10,pink],[316,482,6,pink],[648,456,13,amber],
      [672,454,9,amber],[689,452,4,ice],[357,122,7,amber],[1084,619,13,ice],[1216,591,8,pink]]){
    glow(x,y,r*4.2,color,.44);
    g.fillStyle=color;g.globalAlpha=.77;
    g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
    g.globalAlpha=1;
  }
  composite(3);
  ctx.filter='none';
  // Keep the left column and the clock quiet.
  const shade=ctx.createRadialGradient(667,235,38,620,255,680);
  shade.addColorStop(0,'#09172522');shade.addColorStop(.53,'#09132566');shade.addColorStop(1,'#050e1dde');
  ctx.fillStyle=shade;ctx.fillRect(0,0,1280,720);

  if(sharp){
    sharp.filter='none';
    sharp.fillStyle=shade;sharp.fillRect(0,0,1280,720);
    sharp.fillStyle='#071c3338';sharp.fillRect(0,0,1280,720);
  }
  // A dark upper meniscus, inverted horizon and bright lower lip. Slightly
  // different outlines keep larger drops from looking like circular dots.
  function lens(lean){
    const img=canvas(64,76),b=img.getContext('2d');
    b.translate(32,37);
    b.beginPath();b.moveTo(lean,-30);
    b.bezierCurveTo(28,-29,32,1,23,17);
    b.bezierCurveTo(14,34,-14,34,-24,17);
    b.bezierCurveTo(-34,0,-22,-29,lean,-30);b.closePath();
    b.shadowColor='#020c1dde';b.shadowOffsetY=3;b.shadowBlur=5;
    const film=b.createLinearGradient(-5,-28,5,29);
    ['#020611ef','#061322d0','#15233977','#a6dcf055','#ecfbffff'].forEach((v,i)=>film.addColorStop(i*.25,v));
    b.fillStyle=film;b.fill();b.shadowColor='transparent';
    b.strokeStyle='#b4e4ff59';b.lineWidth=1.4;b.stroke();
    b.fillStyle='#f0ffff';b.beginPath();b.ellipse(lean-9,-21,7,4,-.47,0,2*Math.PI);b.fill();
    b.beginPath();b.ellipse(7,21,11,4,-.3,0,2*Math.PI);b.fill();
    return img;
  }
  const beads=[lens(-7),lens(0),lens(6)];
  const grain=canvas(192,192),noise=grain.getContext('2d'),data=noise.createImageData(192,192);
  for(let i=0;i<data.data.length;i+=4){
    const v=random()>.5?255:0;
    data.data.set([v,v,v,random()*13],i);
  }
  noise.putImageData(data,0,0);
  let w,h,scale,runs,clearView;
  const trails=[];
  function drop(x,y){
    const r=3+Math.random()*4.6;
    return {x,y,r,bead:pick(beads),p:Math.random()*10,v:0,wait:Math.random()*1.65,slide:0};
  }
  function fall(x,dt,now){
    // Preserve the path even after a drop stops or falls off the window.
    for(let i=0;i<runs.length;i++){
      const d=runs[i];
      if(d.wait>0){
        d.wait-=dt;
        if(d.wait<=0){d.slide=.24+Math.random()*1.14;d.speed=d.r*(16+Math.random()*30)}
      }else if((d.slide-=dt)<=0)d.wait=.12+Math.random()*2.6;
      d.v+=((d.wait>0?0:d.speed)-d.v)*(1-Math.exp(-dt*(d.wait>0?17:6)));
      const y=d.y+d.v*dt;
      const a=d.x+(y-d.y)*(.065*Math.sin(y*.058+d.p)+.038*Math.sin(y*.13));
      if(y-d.y>.015){
        const prev=trails[trails.length-1];
        if(!prev||now-prev.time>.065)trails.push({time:now,paths:[]});
        trails[trails.length-1].paths.push([d.x,d.y,a,y,d.r]);
      }
      d.x=a;d.y=y;
      if(y>h+12)runs[i]=drop(Math.random()*w,Math.random()<.55?-8:Math.random()*h*.7);
    }
    while(trails.length&&now-trails[0].time>2.4)trails.shift();
    x.lineCap='round';x.strokeStyle=clearView;
    for(const batch of trails){
      const fade=(1-(now-batch.time)/2.4)**1.65;
      for(const [a,b,u,v,r] of batch.paths){
        x.beginPath();x.moveTo(a,b);x.lineTo(u,v);
        x.globalAlpha=.22*fade;x.lineWidth=r*2.65*fade+r*.7;x.stroke();
        x.globalAlpha=.86*fade;x.lineWidth=r*(.72+1.16*fade);x.stroke();
      }
    }
    for(const d of runs){
      const height=d.r*(2.45+d.v*.003);
      x.globalAlpha=.96;
      x.drawImage(d.bead,d.x-d.r,d.y-height*.56,2*d.r,height);
    }
  }
  function resize(pw,ph){
    seed=237;
    for(const layer of [scene,glass]){layer.width=pw;layer.height=ph}
    const fit=Math.max(pw/1280,ph/720);
    sky.drawImage(city,(pw-1280*fit)/2,(ph-720*fit)/2,1280*fit,720*fit);
    pane.fillStyle=pane.createPattern(grain,'repeat');pane.fillRect(0,0,pw,ph);
    scale=Math.max(.55,Math.sqrt(pw*ph/1440000));w=pw/scale;h=ph/scale;
    pane.scale(scale,scale);
    for(let i=0;i<w*h/240;i++){
      const x=random()*w,y=random()*h,r=.62+random()**5*4.6;
      const density=.65+.23*Math.sin(x*.022+y*.003)+.12*Math.cos(y*.037-x*.04);
      pane.globalAlpha=density*(.54+random()*.45);
      pane.drawImage(pick(beads),x-r,y-r,r*2,r*(2.1+random()*.78));
    }
    // Finer beads cling to the paths left by earlier drops.
    for(let i=0;i<44;i++){
      const a=random()*w,b=random()*h;
      for(let j=0;j<21;j++){
        const dy=random()*134,r=.7+random()**3*1.85;
        const dx=Math.sin(dy*.077)*2+random()*9;
        pane.globalAlpha=.25+random()*.44;
        pane.drawImage(beads[j%3],a+dx,b+dy,r*2,r*2.45);
      }
    }
    if(sharp){
      clearView=sky.createPattern(sharp.canvas,'no-repeat');
      clearView.setTransform(new DOMMatrix().translate((pw-1280*fit)/(2*scale),(ph-720*fit)/(2*scale)).scale(fit/scale));
      trails.length=0;
      runs=Array.from({length:34},(_,i)=>drop((i+Math.random())*w/34,Math.random()*h));
      return;
    }
    runs=Array.from({length:29},(_,i)=>({
      x:(i+random())*w/29,y:random(),p:random()*10,r:2+random()*4.3,
      speed:24+random()*75,bead:pick(beads)
    }));
  }
  function draw(x,dt,seconds){
    x.save();x.setTransform(scale,0,0,scale,0,0);
    if(sharp){fall(x,dt,seconds);x.restore();return}
    for(const d of runs){
      const v=d.speed*(.035+2.7*(.5+.5*Math.sin(seconds*2.3+d.p))**3);
      d.y=(d.y+dt*v/(h+180))%1;
      const y=d.y*(h+180)-14,r=d.r;
      if(y < -10 || y > h+100)continue;
      const path=b=>d.x+2.3*Math.sin(d.p+b*.044)+1.3*Math.sin(b*.093);
      const length=r*14;
      const trail=x.createLinearGradient(0,y-length,0,y);
      trail.addColorStop(0,'#08182900');trail.addColorStop(1,'#06152785');
      x.beginPath();x.moveTo(path(y-length),y-length);
      for(let b=y-length;b<y;b+=4)x.lineTo(path(b),b);
      x.globalAlpha=.77;x.strokeStyle=trail;x.lineWidth=r*.72;x.stroke();
      x.lineWidth=.75;x.strokeStyle='#c7eafa2e';x.stroke();
      const stretch=r*(2.45+v*.004);
      x.drawImage(d.bead,path(y)-r,y-stretch*.6,2*r,stretch);
    }
    x.restore();
  }
  return {resize,draw};
}
