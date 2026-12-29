// A single falling archive, its reflected image and the wake share a waterline.
function tideScene(g,w,h,plate){
  const random=Math.random,tau=Math.PI*2,s=Math.min(w/1600,h/900);
  const cx=w/2-310*s,cy=h/2+17*s,x=w*.42,y=h*.815;
  const unit=Math.min(w,h*1.6),scale=Math.max(.6,s);
  const smooth=(v,a,b)=>{const f=Math.max(0,Math.min(1,(v-a)/(b-a)));return f*f*(3-2*f)};
  const mix=(a,b,t)=>a+(b-a)*t;
  const spray=Array.from({length:w<650?850:2300},(_,i)=>{
    const angle=random()*tau,speed=.1+random()**2*.46;
    return {angle,dx:Math.cos(angle)*speed,dy:Math.sin(angle)*speed*.22,
      vy:.12+random()**2*.94,size:(.74+random()**4*2.6)*scale,seed:random(),lag:random()*.18,stream:i%3===0};
  });
  function glow(px,py,rx,ry,col,opacity){
    g.save();g.translate(px,py);g.scale(rx,ry);
    const grad=g.createRadialGradient(0,0,0,0,0,1);
    grad.addColorStop(0,'rgba('+col+','+opacity+')');grad.addColorStop(1,'rgba('+col+',0)');
    g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore();
  }
  // Reusable soft focus pearls for airborne mist and reflected starlight.
  const pearl=document.createElement('canvas');pearl.width=pearl.height=64;
  const b=pearl.getContext('2d'),halo=b.createRadialGradient(32,32,0,32,32,32);
  for(const [pos,c] of [[0,'#fffaff'],[.095,'#e8daff'],[.24,'#acbbff80'],[.55,'#9b87ff23'],[1,'#806bff00']])halo.addColorStop(pos,c);
  b.fillStyle=halo;b.fillRect(0,0,64,64);
  return t=>{
    const u=t-.72,night=smooth(t,0,.32),reveal=smooth(t,1.28,2.62);
    g.clearRect(0,0,w,h);
    g.save();g.globalAlpha=night;
    const sky=g.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#03060f');sky.addColorStop(.76,'#101a33');sky.addColorStop(1,'#050920');
    g.fillStyle=sky;g.fillRect(0,0,w,h);
    glow(x,y,w*.63,h*.33,'66,100,163',.41);
    // Open the dark veil from the impact point onto the live gallery.
    if(reveal>0){
      g.globalCompositeOperation='destination-out';
      const r=Math.hypot(w,h)*1.48*reveal;
      const opening=g.createRadialGradient(x,y,0,x,y,r);
      opening.addColorStop(0,'rgba(0,0,0,'+Math.min(1,reveal*4)+')');
      opening.addColorStop(.59,'rgba(0,0,0,'+reveal+')');opening.addColorStop(1,'transparent');
      g.fillStyle=opening;g.fillRect(0,0,w,h);
    }
    g.restore();
    const water=night*(1-smooth(t,1.46,2.48));
    g.save();g.globalAlpha=water;
    g.globalCompositeOperation='lighter';
    glow(x,y,w*.51,h*.21,'76,42,149',.46);
    glow(x-w*.12,y+h*.08,w*.36,h*.14,'26,102,145',.35);
    for(let i=0;i<210;i++){
      const p=spray[i],xx=(p.angle/tau)*w,yy=y-h*p.seed*.84-h*.035*Math.sin(i+t);
      const r=scale*(i%17===0?20:4+8*p.lag);
      g.globalAlpha=water*(.23+.19*Math.sin(t*2+i));
      g.drawImage(pearl,xx-r,yy-r,r*2,r*2);
    }
    g.globalAlpha=water;
    for(let i=0;i<330;i++){
      const p=spray[i],d=p.seed**2;
      g.fillStyle='rgba(157,202,255,'+(.04+.17*p.lag*5)+')';
      g.fillRect(w*(.5+Math.cos(p.angle)*.53)+Math.sin(t*2+i)*4,y+h*(d*.31-.11),unit*(.001+.046*d),.45+scale*d);
    }
    g.restore();
    if(plate&&u<.23){
      const f=smooth(t,.04,.76),fall=Math.max(0,(t-.115)/.605);
      const px=mix(cx,x,f),py=cy-36*s*smooth(t,0,.18)+(y-cy-26*s)*fall**2;
      function folder(reflect){
        g.save();g.beginPath();g.rect(0,reflect?y:0,w,reflect?h-y:y);g.clip();
        if(reflect){g.translate(0,2*y);g.scale(1,-1);g.globalAlpha=.24*night}
        g.translate(px,py);g.rotate(-.104*f);g.transform(1-.49*f,0,.1*f,1-.77*f,0,0);
        g.drawImage(plate,-cx,-cy,w,h);g.restore();
      }
      folder(true);folder(false);
    }
    if(u<0)return;
    g.save();g.globalCompositeOperation='lighter';
    const bloom=Math.sin(Math.PI*Math.min(1,u/1.84))**.65;
    glow(x,y-h*.035,unit*.39,h*.29,'89,58,191',bloom*.67);
    glow(x,y,unit*.27,h*.16,'67,159,217',bloom*.48);
    glow(x,y,unit*.35,h*.032,'246,177,242',bloom*.53);
    // A drifting, backlit veil rises from the wake. Each filament has its own phase.
    for(let j=0;j<54;j++){
      const f=j/53,wave=Math.sin(f*5+u*3);
      g.beginPath();
      for(let l=0;l<=84;l++){
        const m=l/42-1,edge=1-m*m;
        const xx=x+unit*(m*(.115+.24*u)+.16*u*u*edge);
        const yy=y-h*edge*(.02+u*(.12+.085*wave+.07*Math.sin(m*6-u*4+f*3))+.035*Math.sin(m*11+f*5)*u);
        g.lineTo(xx,yy);
      }
      g.lineWidth=(j%5===0?3:1)*scale;
      g.strokeStyle='rgba('+(j<27?'138,192,255':'244,151,255')+','+bloom*.061+')';
      g.stroke();
    }
    glow(x,y,unit*(.12+.32*u),h*.088,'125,174,255',.75*Math.exp(-u*3));
    glow(x,y,unit*.19,h*.013,'255,228,200',.9*Math.exp(-u*5));
    for(let i=0;i<6;i++){
      const age=u-i*.106;if(age<=0)continue;
      const radius=unit*(.049+.59*(1-Math.exp(-age*1.6)));
      const fade=water*Math.exp(-age*1.48)*(1-i*.105);
      for(let j=0;j<3;j++){
        g.beginPath();
        for(let k=0;k<=230;k++){
          const a=k*tau/230,rr=radius+j*scale*3+Math.sin(a*14-age*7+i)*scale*1.7+Math.cos(a*39+age*6)*scale;
          g.lineTo(x+rr*Math.cos(a),y+rr*.172*Math.sin(a)*(1+.24*Math.sin(a)));
        }
        g.lineWidth=(j===0?9:j===1?2:1)*scale;
        g.strokeStyle='rgba(154,196,255,'+fade*[.1,.56,.23][j]+')';g.stroke();
      }
    }
    // Broken glints along each travelling wave crest.
    for(let i=0;i<780&&water>0;i++){
      const p=spray[i],age=u-(i%5)*.106;
      if(age<0)continue;
      const rr=unit*(.049+.59*(1-Math.exp(-age*1.6)))+scale*(p.seed-.45)*19;
      const sn=Math.sin(p.angle);
      g.fillStyle='rgba(183,213,255,'+water*Math.exp(-age*1.6)*p.seed*.8+')';
      g.fillRect(x+rr*Math.cos(p.angle),y+rr*.172*sn*(1+.24*sn),scale*(2+6*p.seed),scale*1.2);
    }
    for(const p of spray){
      const a=u-p.lag;if(a<=0)continue;
      const slow=a<.27?a:.27+(a-.27)*.53;
      const flight=Math.max(0,p.vy*slow-.91*slow*slow);
      let px=x+unit*p.dx*(.085+Math.min(a,.46)),py=y+unit*p.dy*a-h*flight;
      let alpha=(1-smooth(slow,p.vy*.54,p.vy*1.12+.18));
      if(p.stream){
        const v=smooth(a,.16+p.seed*.38,1.5+p.seed*.48);
        const endX=w*.80+unit*.078*Math.sin(p.angle),endY=h*.37+h*.068*Math.sin(2*p.angle);
        px=mix(px,endX,v)+unit*.1*Math.sin(v*Math.PI);
        py=mix(py,endY,v)-h*(.08+.17*p.seed)*Math.sin(Math.PI*v);
        alpha=1-smooth(u,1.52+p.seed*.29,2.19);
      }
      if(alpha<=0)continue;
      g.globalAlpha=alpha*(.44+.54*p.seed);
      g.fillStyle=p.stream?'#d3b6ff':p.seed>.91?'#ffe0bf':'#abd7ff';
      const size=p.size*(p.stream?1.35:1);
      if(p.seed>.66||p.stream){
        const r=size*(3+2*Math.sin(t*5+p.angle));
        g.drawImage(pearl,px-r,py-r,r*2,r*2);
        if(p.seed>.974){
          const ray=r*Math.pow(Math.max(0,Math.sin(t*9+p.angle)),5);
          g.fillRect(px-ray,py,ray*2,.7);g.fillRect(px,py-ray*1.4,.7,ray*2.8);
        }
      }else g.fillRect(px,py,size,size*(1+Math.max(0,.29-a)*9));
    }
    g.restore();
  };
}
async function tideTransition(selected,k,swap){
  if(!selected||matchMedia('(prefers-reduced-motion: reduce)').matches){swap();return}
  const cv=document.createElement('canvas'),w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio||1,1.5);
  cv.width=w*d;cv.height=h*d;cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:99999;touch-action:none';
  const g=cv.getContext('2d');g.scale(d,d);
  let mounted=false;
  try{
    let plate;
    if(window.A3?.ok)plate=A3.surfacePlate();
    else{
      plate=document.createElement('canvas');plate.width=w;plate.height=h;
      const s=Math.min(w/1600,h/900);
      plate.getContext('2d').drawImage(mkFront(k,2,true),w/2-624*s,h/2-288*s,628*s,610*s);
    }
    const paint=tideScene(g,w,h,plate);
    document.body.append(cv);
    let last=performance.now();
    for(let t=0;t<3;){
      paint(t);
      if(t>=1.02&&!mounted){mounted=true;swap()}
      await nf();
      // Texture uploads must not skip the impact on slow GPUs.
      const now=performance.now();
      t+=Math.min(.05,(now-last)/1000);last=now;
    }
  }finally{cv.remove();if(!mounted)swap()}
}
