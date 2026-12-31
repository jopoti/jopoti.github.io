(()=>{
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');
if(!ctx)return;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let seed=123, time=0,last=0,frame=0,visible=true;
const random=()=> (seed=seed*16807%2147483647)/2147483647;
const {sin,cos,PI}=Math;
const nodes=Array.from({length:218},(_,i)=>{
 const y=1-2*(i+.5)/218,a=i*2.399963+random()*.09,r=Math.sqrt(1-y*y),k=.93+.09*random();
 return {x:k*r*cos(a),y:k*y,z:k*r*sin(a),phase:random()*6.28,size:random()**3};
});
const edges=[];
nodes.forEach((p,i)=>nodes.slice(i+1).forEach(q=>{
 const d=Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z);
 if(d<.32||(d<.73&&random()<.035))edges.push({p,q,phase:random()*27,d});
}));
function draw(){
 const a=time*.145,b=.34+.14*sin(time*.24);
 ctx.clearRect(-300,-300,600,600);
 const glow=ctx.createRadialGradient(0,0,20,0,0,297);
 glow.addColorStop(0,'#1c102c');glow.addColorStop(.72,'#381a594f');glow.addColorStop(1,'#37155c00');
 ctx.fillStyle=glow;ctx.fillRect(-300,-300,600,600);
 for(const p of nodes){
 const x=p.x*cos(a)+p.z*sin(a),z=p.z*cos(a)-p.x*sin(a);
 const depth=z*cos(b)+p.y*sin(b),s=(244+4*sin(time*.67+p.phase))/(1-.16*depth);
 p.X=x*s;p.Y=(p.y*cos(b)-z*sin(b))*s;p.light=(depth+1)/2;
 }
 for(const {p,q,phase,d} of edges){
 const l=(p.light+q.light)/2;
 ctx.lineWidth=.68+l*.78;ctx.strokeStyle='rgba(177,115,255,'+((.13+.56*l*l)*(d>.32?.5:1))+')';
 ctx.beginPath();ctx.moveTo(p.X,p.Y);ctx.lineTo(q.X,q.Y);ctx.stroke();
 const t=(time*.68+phase)%27;
 if(t<1&&!motion.matches){
 ctx.fillStyle='#f6eaff';ctx.beginPath();ctx.arc(p.X+(q.X-p.X)*t,p.Y+(q.Y-p.Y)*t,1.8,0,PI*2);ctx.fill();
 }
 }
 for(const p of nodes){
 const r=(1.35+2.35*p.size)*(.68+.69*p.light),x=p.X,y=p.Y;
 ctx.globalAlpha=.35+.64*p.light;
 const g=ctx.createRadialGradient(x,y,0,x,y,6*r);
 g.addColorStop(0,'#bf83ff');g.addColorStop(.24,'#9944ff8a');g.addColorStop(1,'#7021ff00');
 ctx.fillStyle=g;ctx.fillRect(x-6*r,y-6*r,12*r,12*r);
 ctx.fillStyle=p.size>.4?'#faf2ff':'#d7adff';ctx.beginPath();ctx.arc(x,y,r,0,PI*2);ctx.fill();
 }
 ctx.globalAlpha=1;
}
function tick(now){
 if(!last||now-last>=32){if(last)time+=Math.min(.08,(now-last)/1000);last=now;draw()}
 frame=requestAnimationFrame(tick);
}
function refresh(){
 cancelAnimationFrame(frame);last=0;
 if(document.hidden||!visible)return;
 const w=Math.max(1,Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2)));
 canvas.width=canvas.height=w;ctx.setTransform(w/600,0,0,w/600,w/2,w/2);
 draw();if(!motion.matches)frame=requestAnimationFrame(tick);
}
new ResizeObserver(refresh).observe(canvas);
new IntersectionObserver(([e])=>{visible=e.isIntersecting;refresh()}).observe(canvas);
document.addEventListener('visibilitychange',refresh);motion.addEventListener('change',refresh);refresh();
})();
