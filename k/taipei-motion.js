// 雲端信義: skyline stays in place while two layers of morning cloud drift in front.
(() => {
  const image=document.querySelector('#stone'), canvas=document.querySelector('#glow');
  const ctx=canvas.getContext('2d'), home=document.querySelector('#calculator');
  if(!ctx) return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const W=1795, H=876, {sin,cos,PI,exp}=Math;
  const tower=new Path2D('M1267 216 1331 191 1394 216 1387 265 1394 271 1387 314 1394 323 1387 368 1394 379 1387 421 1394 431 1387 476 1394 483 1387 536 1395 540 1387 588 1394 594 1387 646 1400 766 1260 766 1273 646 1267 594 1274 588 1267 540 1274 536 1267 483 1274 476 1267 431 1274 421 1267 379 1274 368 1267 323 1274 314 1267 271 1274 265Z');
  const blocks=new Path2D('M1589 370 1642 354 1697 365 1697 691 1589 688Z M1526 467 1542 464 1584 470 1584 688 1526 688Z');
  let visible=true, raf=0, last=0,t=0,flash=0,level=.017,position=.017;
  function cloud(sx,sy,w,h) {
    const strip=document.createElement('canvas');
    strip.width=w;strip.height=h;
    const c=strip.getContext('2d');
    c.drawImage(image,sx,sy,w,h,0,0,w,h);
    c.scale(w/2,h/2);
    const fog=c.createRadialGradient(1,1,0,1,1,1);
    fog.addColorStop(0,'white');fog.addColorStop(.55,'#ffffffdb');fog.addColorStop(1,'#ffffff00');
    c.globalCompositeOperation='destination-in';
    c.fillStyle=fog;c.fillRect(0,0,2,2);
    return strip;
  }
  let near,far;
  function sun(x,y,r,alpha,stretch=1){
    ctx.save();
    ctx.globalAlpha=Math.min(1,alpha);
    ctx.translate(x,y);
    ctx.scale(1,stretch);
    const halo=ctx.createRadialGradient(0,0,0,0,0,r);
    halo.addColorStop(0,'white');halo.addColorStop(.12,'#fff8dcf2');
    halo.addColorStop(.36,'#ffdc99aa');halo.addColorStop(1,'#ffc78000');
    ctx.fillStyle=halo;
    ctx.fillRect(-r,-r,2*r,2*r);
    ctx.restore();
  }
  function reflection(mask,y,opacity) {
    ctx.save();ctx.clip(mask);
    const band=ctx.createLinearGradient(1280,y-55,1300,y+45);
    band.addColorStop(0,'#ffebb400');band.addColorStop(.47,'#fff6d3b3');
    band.addColorStop(.55,'#ffffffde');band.addColorStop(1,'#a7dfff00');
    ctx.globalAlpha=opacity;
    ctx.fillStyle=band;ctx.fillRect(1255,160,460,586);
    ctx.restore();
  }
  function render(now){
    raf=requestAnimationFrame(render);
    if(last && now-last<32)return;
    const dt=last?Math.min(.07,(now-last)*.001):0;
    t+=dt;last=now;
    position+=(level-position)*(1-exp(-dt*6));flash*=exp(-dt*1.5);
    ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
    ctx.clearRect(0,0,W,H);
    const row=700-500*(.5-.5*cos(t*.98));
    reflection(tower,row*(1-flash)+flash*(668-position*437),.42+flash*.25);
    reflection(blocks,526+162*sin(t*.99),.34);
    const intensity=.48+.31*sin(t*1.6)+flash*.43;
    sun(1437,574,177+flash*98,intensity);
    sun(1437,574,242,.36+intensity*.46,.035);
    sun(1437,574,76,intensity*.64,.18);
    sun(1329,60,39,Math.max(0,sin(t*2.3))**7*.9+flash*.8);
    for(const [i,y] of [215,268,322,375,430,482,537,591].entries()){
      const sparkle=Math.max(0,1-Math.abs(row-y)/76);
      const x=1272+6*cos(t*1.1+i*3);
      sun(x,y,67,sparkle*.94);
      sun(x,y,89,sparkle,.066);
    }
    ctx.globalAlpha=.84;
    ctx.drawImage(far,501+166*sin(t*.21)+100*position,548+13*cos(t*.5),719,179);
    ctx.globalAlpha=.88;
    ctx.drawImage(near,875+210*sin(t*.26-.7)-140*position,703+22*cos(t*.6)-35*flash,872,248);
    ctx.globalAlpha=.66;
    ctx.drawImage(near,70+191*cos(t*.32),695+23*sin(t*.4),815,267);
    ctx.globalAlpha=1;
  }
  function sync(){
    if(document.hidden||home.hidden||!visible||reduced.matches||!image.naturalWidth||!canvas.clientWidth){
      cancelAnimationFrame(raf);raf=last=flash=0;ctx.resetTransform();ctx.clearRect(0,0,canvas.width,canvas.height);
      return;
    }
    if(!near){near=cloud(895,744,356,132);far=cloud(532,601,493,94)}
    const width=Math.min(1280,Math.round(canvas.clientWidth*Math.min(3,devicePixelRatio)));
    if(width!==canvas.width){canvas.width=width;canvas.height=Math.round(width*H/W)}
    if(!raf)raf=requestAnimationFrame(render);
  }
  window.addEventListener('jade-pulse',({detail})=>{level=detail.level;flash=1});
  new ResizeObserver(sync).observe(image);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(image);
  new MutationObserver(sync).observe(home,{attributeFilter:['hidden']});
  image.addEventListener('load',sync);reduced.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);sync();
})();
