// Finger-written strokes in a 100-unit square. Keep the wet edges and drips
// attached to the same strokes as the message at every viewport size.
const mistLetters={
游:'M9 14l9 7M5 39l10 6M6 82l14-24 M37 9l5 10M23 34l29-6M36 34Q33 63 19 86M34 48l15-3Q46 100 34 83 M66 8l-12 24M64 20l26-5 M59 42l26-6-14 17Q83 95 64 86M53 63l40-7',
戏:'M8 27Q24 24 43 19Q38 54 5 81M12 44Q31 55 43 69 M43 45l49-12M56 7Q60 68 88 87L94 69M81 47Q67 72 43 87M75 11l9 8',
尚:'M48 6l1 29M17 15l11 13M80 10L67 27 M13 37l1 51M14 40Q57 33 87 34Q91 102 73 86 M33 53l2 20M34 54l31-3-3 18-27 3',
在:'M8 31Q40 25 90 19M49 6Q34 46 6 63 M25 47l-1 43 M37 57l47-6M59 35l-1 46M32 86l60-7',
测:'M7 13l10 7M5 36l11 8M5 80l16-25 M29 65l-1-47 30-4-1 49 M43 30Q46 74 21 88 M45 71l16 14 M70 23l-1 43M87 9Q93 103 72 86',
试:'M12 10l12 10 M5 43l17-5-2 41 19-17 M32 36l59-10M35 53l26-5M47 54l-1 23M33 82l32-12 M63 6Q67 70 89 88l5-18M78 9l9 8',
'，':'M22 80q2 9-10 18',
部:'M28 8l4 9M8 27l46-6M17 34l7 12M44 29L34 48M5 52l51-6 M15 62l3 25M16 63l31-4-3 22-26 3 M63 17l1 74M64 17l26-5-15 31Q109 78 74 73',
分:'M34 11Q24 34 6 46M56 9Q72 33 94 39 M23 49l51-6Q67 104 49 83 M44 49Q37 76 16 87',
界:'M17 14l4 34M18 15l63-5-4 34-55 3M22 31l56-4M48 14l2 30 M46 47Q27 65 6 70M54 46Q71 61 94 63 M36 61Q36 81 23 90M65 60l1 30',
面:'M7 20l84-7 M50 19L38 35 M13 36l2 53M14 37l72-6-3 54M34 38l2 45M61 35l-2 46M36 53l23-3M36 68l23-3M16 86l67-5',
无:'M20 19l60-6M7 45l84-7M49 18Q44 69 8 88M55 43Q42 105 91 80L89 67',
法:'M10 12l12 8M5 37l12 7M6 83l18-26 M34 31l48-6M59 7l-2 42M26 55l67-7 M57 54Q48 71 32 85L81 76M70 64l18 23',
释:'M46 8L9 19M27 17l-1 73M8 28l8 10M46 23l-11 13M5 48l42-7M25 48L5 76M29 52l15 13 M51 16l38-5Q77 35 48 43M56 22Q70 35 95 39 M50 55l39-5M44 72l50-5M69 43l1 48',
出:'M17 20l2 28 61-5 2-26M49 6l1 76M10 63l2 23 76-6 1-23'
};
function mistNote(){
  let paths='';
  for(const [line,text] of ['游戏尚在测试，','部分界面无法释出'].entries()){
    [...text].forEach((c,i)=>{
      const x=(line?12:69)+i*97,y=(line?159:26)+6*Math.sin(i*4+line);
      paths+='<g transform="translate('+x+' '+y+') rotate('+(5*Math.sin(i*2+line))+' 50 50)">';
      for(const stroke of mistLetters[c].split(/ (?=M)/)){
        paths+='<path d="'+stroke+'"/>';
      }
      paths+='</g>';
    });
  }
  return '<svg class="mist-note" viewBox="0 0 810 335" aria-label="游戏尚在测试，部分界面无法释出">'+paths+
    '<path class="sketch" d="M134 281Q371 256 646 277Q502 277 421 289 M681 282C658 245 627 284 688 309Q742 244 681 282"/>'+
    '<path class="drips" d="M125 107q-3 39 0 48m-1-2v4M272 246q-3 42 0 71M561 241q2 24 0 35"/></svg>';
}
function showRain(next, proceed){
  if(document.getElementById('rainScene'))return;
  const dialog=document.createElement('dialog');
  dialog.id='rainScene';
  dialog.setAttribute('aria-label','Chasing Kaleido · 雨中定格');
  dialog.innerHTML=`
    <canvas></canvas><canvas></canvas><canvas></canvas><canvas></canvas><canvas></canvas>
    <header><span>LTY ARCHIVE <b>■</b> OS</span><span>FILE NO.001　 /　 END</span></header>
    ${mistNote()}
    <footer><button>↑　返回作品</button><button>NEXT FILE　 /　 <span></span>　↓</button></footer>`;
  dialog.querySelector('footer span').textContent=next.cn;
  document.body.append(dialog);
  dialog.showModal();
  const [glass,clear,writing,still,rain]=dialog.querySelectorAll('canvas');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const img=new Image(),ctx=rain.getContext('2d');
  let w,h,drops,frame,last=0;
  function focus(x,y){
    clear.style.maskImage=`radial-gradient(circle at ${x}px ${y}px,#0008 1vmin,transparent 36vmin)`;
  }
  // Sample the pen trajectory once. Each pass clears a soft-edged channel
  // through the condensation, tapering as the finger lifts.
  const ink=writing.getContext('2d');
  let marks,at,started;
  function prepareWriting(scale){
    const portrait=w<=h,unit=(portrait?w*.92:Math.min(w*.57,h*1.05))/810;
    const matrix=new DOMMatrix().translate(w*(portrait?.5:.345),h*(portrait?.62:.54))
      .rotate(-4).scale(unit).translate(-405,-167.5);
    const view=dialog.querySelector('.mist-note').getScreenCTM().inverse();
    const texture=document.createElement('canvas');
    texture.width=writing.width;texture.height=writing.height;
    const t=texture.getContext('2d');
    t.filter='brightness(54%) saturate(60%) blur(1px)';
    t.drawImage(clear,0,0);
    t.filter='none';t.fillStyle='#10243935';t.fillRect(0,0,texture.width,texture.height);
    const pattern=ink.createPattern(texture,'no-repeat');
    pattern.setTransform(new DOMMatrix().scale(1/scale));
    marks=[];at=0;
    let time=150;
    for(const path of dialog.querySelectorAll('.mist-note path')){
      const transform=matrix.multiply(view.multiply(path.getScreenCTM()));
      const length=path.getTotalLength(),thin=path.classList.contains('drips');
      const radius=thin ? .92 :path.classList.contains('sketch')?2.1:3.25+.36*Math.sin(time);
      for(let i=0;i<=Math.ceil(length);i++){
        const p=transform.transformPoint(path.getPointAtLength(i));
        const lift=Math.min(1,Math.max(0,length-i)/Math.min(13,length*.35));
        const pressure=(.96+.10*Math.sin(i*.09+time))*(.51+.49*lift);
        marks.push({x:p.x+unit*.54*Math.sin(i*.12),y:p.y+unit*.57*Math.cos(i*.11),
          r:radius*unit*pressure,time:time+i*(thin?5:.34)});
      }
      time+=length*(thin?5:.34)+7;
      if(path===path.parentNode.lastElementChild)time+=42;
    }
    ink.fillStyle=pattern;
    started??=performance.now();
  }
  function trace(now){
    while(at<marks.length&&(reduced||marks[at].time<=now-started)){
      const {x,y,r}=marks[at++];
      ink.beginPath();ink.arc(x,y,r,0,Math.PI*2);ink.fill();
    }
  }
  function resize(){
    if(!img.naturalWidth)return;
    w=dialog.clientWidth;h=dialog.clientHeight;
    const scale=Math.min(devicePixelRatio,2,2200/Math.max(w,h));
    for(const layer of [glass,clear,writing,still,rain]){
      layer.width=Math.round(w*scale);layer.height=Math.round(h*scale);
      layer.getContext('2d').scale(scale,scale);
    }
    const zoom=Math.max(w/img.width,h/img.height),iw=img.width*zoom,ih=img.height*zoom;
    const left=(w-iw)*.64,top=(h-ih)/2;
    const g=glass.getContext('2d'),sharp=clear.getContext('2d');
    // The mist is denser near the edges and under the finger writing.
    g.filter='blur('+Math.max(5,h*.022)*scale+'px) saturate(65%)';
    g.drawImage(img,left-20,top-20,iw+40,ih+40);
    g.filter='none';
    const veil=g.createLinearGradient(0,0,0,h);
    veil.addColorStop(0,'#c1d4deda');veil.addColorStop(.6,'#b9cbd89c');veil.addColorStop(1,'#14283aba');
    g.fillStyle=veil;g.fillRect(0,0,w,h);
    for(let i=0;i<64;i++){
      const x=Math.random()*w,y=Math.random()*h,r=Math.max(w,h)*(.05+.18*Math.random());
      const cloud=g.createRadialGradient(x,y,0,x,y,r);
      cloud.addColorStop(0,'#ecf7ff2a');cloud.addColorStop(1,'#ecf7ff00');
      g.fillStyle=cloud;g.fillRect(x-r,y-r,2*r,2*r);
    }
    // Fine, stationary condensation grain.
    const grain=g.createImageData(160,160);
    for(let j=0;j<grain.data.length;j+=4){
      const value=Math.random()>.5?255:20;
      grain.data.set([value,value,value,Math.random()*18],j);
    }
    const tile=document.createElement('canvas');
    tile.width=tile.height=160;tile.getContext('2d').putImageData(grain,0,0);
    g.fillStyle=g.createPattern(tile,'repeat');g.fillRect(0,0,w,h);
    sharp.filter='blur('+scale*2.6+'px) saturate(83%)';
    sharp.drawImage(img,left,top,iw,ih);
    focus(left+iw*.62,top+ih*.34);
    prepareWriting(scale);
    drops=Array.from({length:Math.round(w*h/450)},()=>{
      const r=.55+Math.random()**5*3.6;
      return {x:Math.random()*w,y:Math.random()*h,r,v:r>3.4&&Math.random()<.24?12+Math.random()*66:0};
    });
    // Bake stationary condensation once at the same pixel density as the rain.
    const beads=still.getContext('2d');
    drops=drops.filter(({x,y,r,v})=>{
      if(v)return true;
      beads.drawImage(bead,x-r,y-r,2*r,2.2*r);
      return false;
    });
    motionClock.cancel(frame);draw(performance.now());
  }
  // A shared meniscus texture keeps small stationary beads inexpensive.
  const bead=document.createElement('canvas');
  bead.width=bead.height=32;
  const b=bead.getContext('2d'),grad=b.createLinearGradient(0,0,6,32);
  ['#020824cf','#0c183560','#ffffff15','#ffffffdf'].forEach((c,i)=>grad.addColorStop(i/3,c));
  b.fillStyle=grad;b.beginPath();b.arc(16,16,15,0,Math.PI*2);b.fill();
  b.fillStyle='white';b.beginPath();b.arc(10,8,3,0,Math.PI*2);b.fill();
  function draw(now){
    if(!reduced)frame=motionClock.next(draw);
    const dt=Math.min(.08,(now-last)/1000);last=now;
    trace(now);
    ctx.clearRect(0,0,w,h);
    for(const d of drops){
      const {x,r,v}=d;
      if(v&&!reduced){
        d.y+=v*dt*(1+.87*Math.sin(now*.003+x));
        if(d.y>h+90){d.y=-8;d.x=Math.random()*w}
      }
      if(v){
        const trail=ctx.createLinearGradient(0,d.y-v,0,d.y);
        trail.addColorStop(0,'#fff0');trail.addColorStop(1,'#ffffff60');
        ctx.fillStyle=trail;ctx.fillRect(x-r*.3,d.y-v,r*.6,v);
      }
      ctx.drawImage(bead,x-r,d.y-r,2*r,r*(v?3:2.2));
    }
  }
  const events=new AbortController(),options={signal:events.signal,capture:true};
  function leave(forward){
    events.abort();motionClock.cancel(frame);img.onload=null;
    dialog.close();dialog.remove();
    if(forward)proceed();
  }
  const [back,forward]=dialog.querySelectorAll('button');
  back.onclick=()=>leave(false);forward.onclick=()=>leave(true);
  dialog.oncancel=e=>{e.preventDefault();leave(false)};
  let start,previous=performance.now(),distance=0,armed=false;
  dialog.onpointerdown=e=>{start=e.clientY};
  dialog.onpointermove=e=>{if(!reduced)focus(e.clientX,e.clientY)};
  dialog.onpointerup=e=>{if(Math.abs(start-e.clientY)>55)leave(start>e.clientY)};
  window.addEventListener('wheel',e=>{
    e.preventDefault();e.stopImmediatePropagation();
    const now=performance.now();
    if(now-previous>160){distance=0;armed=true}
    previous=now;
    if(now-entered<650){armed=false;return}
    if(!armed)return;
    distance+=e.deltaY*(e.deltaMode?20:1);
    if(Math.abs(distance)>=90)leave(distance>0);
  },{...options,passive:false});
  let entered=Infinity;
  requestAnimationFrame(()=>{entered=performance.now()});
  window.addEventListener('keydown',e=>{
    e.stopImmediatePropagation();
    if(e.repeat)return;
    if(['ArrowDown','PageDown',' ','ArrowUp','PageUp'].includes(e.key)){
      e.preventDefault();leave(!e.key.endsWith('Up'));
    }
  },options);
  window.addEventListener('resize',resize,options);
  img.onload=resize;img.src='assets/rain.png';
}
