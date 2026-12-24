/* The audience. Smaller, truer proportions than the main cast: each person is a bust shaded per pixel in seven tones,
   seen from behind (the stalls) or three-quarter on (the balconies), with their own face, hair and clothes. */
(function(){'use strict';
/* two canvases to paint on: the usual one, and a big one for people sitting close to you */
const mkPad=(w,h,x,y)=>{const p=new Uint8ClampedArray(w*h*4);return{w,h,x,y,p,i:new ImageData(p,w,h)}},PADS=[mkPad(84,100,42,66),null];
let BW=84,BH=100,OX=42,OY=66,px=PADS[0].p,im=PADS[0].i;const usePad=n=>{const q=PADS[n]||(PADS[n]=mkPad(128,176,64,122));BW=q.w;BH=q.h;OX=q.x;OY=q.y;px=q.p;im=q.i};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,lerp3=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
function hash(x,y){let h=(x|0)*374761393+(y|0)*668265263;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296}
function noise(x,y){const X=Math.floor(x),Y=Math.floor(y);let a=x-X,b=y-Y;a=a*a*(3-2*a);b=b*b*(3-2*b);return mix(mix(hash(X,Y),hash(X+1,Y),a),mix(hash(X,Y+1),hash(X+1,Y+1),a),b)}
const R7=new Map();function ramp(col){let r=R7.get(col);if(r)return r;const q=window.AZPeople.ramp(col);r=[];for(let i=0;i<7;i++){const f=i/6*4,j=Math.min(3,Math.floor(f));r.push(lerp3(q[j],q[j+1],f-j))}R7.set(col,r);return r}
let K=1,HY=0;
function put(x,y,c,a){x+=OX;y+=OY+HY;if(x<0||y<0||x>=BW||y>=BH)return;const i=(y*BW+x)*4;if(a!=null&&a<1&&px[i+3]){px[i]+=(c[0]-px[i])*a;px[i+1]+=(c[1]-px[i+1])*a;px[i+2]+=(c[2]-px[i+2])*a;return}px[i]=c[0];px[i+1]=c[1];px[i+2]=c[2];px[i+3]=255}
const has=(x,y)=>{x+=OX;y+=OY+HY;return x>=0&&y>=0&&x<BW&&y<BH&&px[(y*BW+x)*4+3]>0};
const T=(r,t)=>r[clamp(Math.floor(t*7),0,6)];
/* o: b brightness, tex(x,y) extra tone, y0/y1 limits in body units, n edge roughness */
function sph(cx,cy,rx,ry,R,o){o=o||{};cx*=K;cy*=K;rx*=K;ry*=K;const n=(o.n||0)*K;for(let y=Math.floor(cy-ry-n-1);y<=cy+ry+n+1;y++)for(let x=Math.floor(cx-rx-n-1);x<=cx+rx+n+1;x++){let a=(x+.5-cx)/rx,b=(y+.5-cy)/ry;if(n){const w=(noise(x*.6,y*.6)-.5)*2*n/rx;a*=1+w;b*=1+w}const d=a*a+b*b;if(d>=1)continue;if(o.y0!==undefined&&y+.5<o.y0*K||o.y1!==undefined&&y+.5>o.y1*K)continue;const z=Math.sqrt(1-d);let t=.5-a*.2-b*.3+(z-.6)*.3+(o.b||0);if(o.tex)t+=o.tex(x/K,y/K);put(x,y,T(R,t))}}
function limb(x1,y1,r1,x2,y2,r2,R,o){o=o||{};x1*=K;y1*=K;x2*=K;y2*=K;r1*=K;r2*=K;const m=Math.max(r1,r2)+1.6,dx=x2-x1,dy=y2-y1,L=dx*dx+dy*dy||1e-6;for(let y=Math.floor(Math.min(y1,y2)-m);y<=Math.max(y1,y2)+m;y++)for(let x=Math.floor(Math.min(x1,x2)-m);x<=Math.max(x1,x2)+m;x++){const t=clamp(((x+.5-x1)*dx+(y+.5-y1)*dy)/L,0,1),qx=x+.5-x1-dx*t,qy=y+.5-y1-dy*t,r=mix(r1,r2,t),d=Math.hypot(qx,qy);if(d<r)put(x,y,T(R,.52-qx/r*.26-qy/r*.24+(o.b||0)));else if(d<r+.95&&has(x,y))put(x,y,R[0],.8)}}
function span(y0,y1,f,R,o){o=o||{};for(let y=Math.round(y0*K);y<Math.round(y1*K);y++){const t=(y/K-y0)/(y1-y0),[l,r]=f(t),a=Math.round(l*K),b=Math.round(r*K);for(let x=a;x<b;x++){const n=((x+.5)-(a+b)/2)/((b-a)/2+.01);let v=.52-n*.18-Math.abs(n*n*n)*.24+(o.b||0);if(o.tex)v+=o.tex(x/K,y/K,n,t);put(x,y,T(R,v))}}}
const box=(x,y,w,h,c,a)=>{for(let j=0;j<Math.max(1,Math.round(h*K));j++)for(let i=0;i<Math.max(1,Math.round(w*K));i++)put(Math.round(x*K)+i,Math.round(y*K)+j,c,a)};
const hx=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];

/* ---- who is here tonight ---- */
const SK=['#f2cba8','#e6b48c','#d69c70','#c08456','#a26a44','#855234','#643c28','#4c2c1e'],HR=['#17110f','#1e1613','#2c1c14','#3e2618','#5a3820','#7e5630','#a87c46','#c9a868','#8a3a20','#b8b4b2','#dcd8d4','#17110f','#1e1613'],
 CT=['#1f2438','#24242c','#3a2230','#5a1f30','#20443e','#2a3f66','#6a4a34','#4a2a5a','#7a5a3a','#3a3a44','#b8a890','#8a2f3a','#285a6a','#c4b8a8','#a86a72','#d8c8a0'],HJ=['#e8dcd0','#2a5a6a','#7a3a52','#b88a90','#3a4a3a','#c8a050','#20202c','#8aa0b8'];
function look(seed){const h=i=>hash(seed*7+3,i*13+1),pick=(a,i)=>a[Math.floor(h(i)*a.length)],fem=h(0)<.52,sk=Math.floor(h(1)*8),L={id:seed,fem,skin:SK[sk],hair:h(2)<.72||sk>4?pick(HR.slice(0,5),3):pick(HR,3),coat:pick(CT,4),shirt:h(5)<.7?'#f0ece6':pick(['#c8d4e8','#e8c8c8','#e8dcb8'],6),tie:pick(['#8a2230','#c09a40','#2a4a7a','#3a6a5a'],7)};
 L.cut=fem?pick(['long','long','bun','pony','bob','curls','afro','hijab','braids','long','hijab','wave'],8):pick(['short','short','side','fade','fade','afro','bald','curls','short','kufi','locs','side'],8);if(sk<4&&(L.cut==='afro'||L.cut==='locs'||L.cut==='braids'))L.cut=fem?'wave':'side';
 L.wear=fem?pick(['dress','dress','coat','knit','blazer','shawl'],9):pick(['suit','suit','suit','blazer','knit','coat'],9);if(L.cut==='hijab'){L.hij=pick(HJ,10);if(L.wear==='dress')L.wear='coat'}L.beard=!fem&&h(11)<.42?(h(12)<.5?1:2):0;L.glass=h(13)<.2;L.old=/#(b8b4b2|dcd8d4)/.test(L.hair);L.w=fem?mix(.86,.97,h(14)):mix(.98,1.12,h(14));L.hh=mix(.96,1.05,h(15));L.ear=fem&&h(16)<.6;return L}

const strand=(x,y)=>(hash(Math.round(x*1.25),7)-.5)*.34+(noise(x*1.1,y*.18)-.5)*.2;
function torso(L,back,q){const C=ramp(L.coat),w=13.2*L.w,S=ramp(L.skin),f=t=>{const k=t<.1?mix(3.6,8.4,t/.1):t<.26?mix(8.4,w,Math.pow((t-.1)/.16,.72)):w-Math.max(0,t-.6)*2.2;return[-k,k]};
 span(-12,30,f,C,{b:.03,tex:(x,y,n,t)=>(t<.2?.16-t*.5:0)+(noise(x*.35+L.id,y*.16)-.5)*.3+(L.wear==='knit'?((Math.round(y*K)&1)?.05:-.05):0)});
 if(L.wear==='shawl')span(-10,6,t=>[-(6+t*8.6)*L.w,(6+t*8.6)*L.w],ramp(L.tie),{b:.1,tex:(x,y)=>Math.sin(x*1.3+y*.8)*.12});
 if(back){if(L.wear==='dress'){span(-11.5,-1,t=>[-(3.4+t*2),(3.4+t*2)],S,{b:.06});for(let y=-1;y<20;y++)box(0,y,.8,1,C[1],.8)}else if(L.wear==='suit'||L.wear==='blazer'){for(let y=-9;y<30;y++)box(-.4,y,.8,1,C[1],.85);span(-13.4,-11.2,()=>[-3.6,3.6],ramp(L.shirt));span(-11.8,-9.4,()=>[-4.6,4.6],C,{b:.16});box(-5.4,-9.6,11,.8,C[1],.7)}else if(L.wear==='coat'){span(-13.4,-9,t=>[-5-t,5+t],C,{b:.14})}else if(L.wear==='knit')span(-12.8,-10,()=>[-4.2,4.2],C,{b:.12});else if(L.wear==='shirt'){span(-13.6,-10.4,t=>[-3.8-t*1.6,3.8+t*1.6],C,{b:.2});box(-5.2,-10.4,10.4,.8,C[1],.6);for(let x=-10;x<11;x+=1/K)box(x,-4.6+Math.abs(x)*.12,.8,.7,C[2],.55);for(let y=-4;y<26;y++)box(-.3+Math.sin(y*.3)*.4,y,.7,1,C[2],.4)}}
 else{const lx=q.lx||0;if(L.wear==='dress'){span(-11.5,-3.5,t=>[-(4.2-t*3.4)+lx*.3,(4.2-t*3.4)+lx*.3],S,{b:.1});for(let i=-3;i<=3;i++)box(i+lx*.3,-7.6+(3-Math.abs(i))*.5,.8,.8,[250,226,160])}
  else if(L.wear==='suit'||L.wear==='blazer'){span(-12,1,t=>[-(3.8-t*3.4)+lx*.3,(3.8-t*3.4)+lx*.3],ramp(L.shirt),{b:.08});if(L.wear==='suit'){const t2=ramp(L.tie);if(hash(L.id,99)<.35){box(-2+lx*.3,-11.4,4,1.8,t2[2]);box(-.4+lx*.3,-11.4,1,1.8,t2[4])}else{box(-1+lx*.3,-11.4,2,1.8,t2[4]);span(-9.8,1,t=>[-(.8+t*.4)+lx*.3,(.8+t*.4)+lx*.3],t2)}}for(let j=0;j<13;j++){const k=4-j*.3;box(-k-1.6+lx*.3,-11.6+j,1.9,1,C[5]);box(k-.2+lx*.3,-11.6+j,1.9,1,C[3]);box(-k+.2+lx*.3,-11.6+j,.7,1,C[0],.8);box(k-.8+lx*.3,-11.6+j,.7,1,C[0],.8)}for(let y=1;y<30;y++)box(-.3,y,.7,1,C[0],.8);box(-8*L.w,-3,2.4,.9,[240,236,226])}
  else if(L.wear==='coat'){span(-13,-8,t=>[-5.4,5.4],C,{b:.12});span(-11.6,-4,t=>[-(2.6-t*2.4)+lx*.3,(2.6-t*2.4)+lx*.3],ramp(L.shirt));for(let y=-4;y<30;y+=5)box(1.4,y,1.1,1.1,C[5]);for(let y=-5;y<30;y++)box(-.2,y,.6,1,C[1],.8)}
  else if(L.wear==='knit'){span(-12.6,-10,()=>[-4,4],C,{b:.14})}}}
function hairBack(L,sw){const H=ramp(L.hair),S=ramp(L.skin),tex=strand;switch(L.cut){
 case'long':sph(0,-22.6,6.7,7.2,H,{tex});span(-23,-3,t=>[-(6.6+Math.sin(t*2.6)*.9-t*t*1.2)+sw*t,(6.6+Math.sin(t*2.6)*.9-t*t*1.2)+sw*t],H,{tex:(x,y,n,t)=>strand(x-sw*t,y)+(t<.25?.05:-.03)+(t>.9?-.1:0)});break;
 case'wave':sph(0,-22.6,7,7.4,H,{tex,n:.4});span(-22,-1,t=>[-(6.8+Math.sin(t*9)*.8+t*.5)+sw*t,(6.8+Math.sin(t*9+1)*.8+t*.5)+sw*t],H,{tex:(x,y)=>Math.sin(y*.9+Math.sin(x*.7)*1.6)*.17+strand(x,y)*.5});break;
 case'bob':sph(0,-22.4,7.1,7.5,H,{tex});span(-22,-13,t=>[-7.2+t*.5,7.2-t*.5],H,{tex});break;
 case'bun':sph(0,-22.6,6.4,7,H,{tex:(x,y)=>(hash(Math.round(Math.atan2(y+28,x)*9),3)-.5)*.3});sph(.2,-28.6,3.5,3.1,H,{b:.08,tex:(x,y)=>Math.sin(x*2+y)*.12});break;
 case'pony':sph(0,-22.6,6.4,7,H,{tex:(x,y)=>(hash(Math.round(Math.atan2(y+24,x)*9),3)-.5)*.3});limb(0,-24,2.4,sw*.6,-16,2.6,H,{b:.05});limb(sw*.6,-16,2.6,sw*1.6,-5,1,H);box(-1.6,-24.6,3.2,1,ramp(L.tie)[4]);break;
 case'curls':for(const[a,b,r]of[[0,-24,6.4],[-5,-22,4.3],[5,-22,4.3],[-5,-16.6,3.8],[5,-16.6,3.8],[0,-16,5],[-3,-28,3.6],[3,-28,3.6]])sph(a+sw*.2,b,r,r,H,{n:.7,tex:(x,y)=>(hash(Math.round(x*1.6),Math.round(y*1.6))-.5)*.4});break;
 case'afro':sph(0,-23.4,9,8.7,H,{n:.8,tex:(x,y)=>(hash(Math.round(x*1.8),Math.round(y*1.8))-.5)*.36});break;
 case'braids':sph(0,-22.8,6.5,7,H,{tex:(x)=>Math.cos(x*2.6)*.2});for(let i=-3;i<=3;i++)for(let j=0;j<9;j++)sph(i*1.9+sw*j*.12,-16.6+j*1.7,1.15,1.15,H,{b:.06});break;
 case'locs':sph(0,-23,6.8,7,H,{tex:(x)=>Math.cos(x*2.2)*.2});for(let i=-3;i<=3;i++)limb(i*2,-19,1.1,i*2.2+sw*.3,-10.6+Math.abs(i)*.6,.9,H,{b:.05});break;
 case'bald':sph(0,-19,6.1,3.6,H,{y0:-20.5,y1:-15.8,tex});break;
 case'kufi':sph(0,-21.4,6,5.6,H,{y1:-16,tex});sph(0,-24.4,6.5,5.4,ramp(L.shirt),{y1:-22.4});for(let i=-5;i<6;i+=2)box(i,-24,1,1,ramp(L.tie)[4]);break;
 case'fade':sph(0,-22.6,6.05,6.9,H,{y1:-16.4,tex:(x,y)=>(hash(Math.round(x*2),Math.round(y*2))-.5)*.16});for(let y=-20;y<-15;y+=1/K)for(let x=-6;x<6;x+=1/K)if(has(Math.round(x*K),Math.round(y*K)))put(Math.round(x*K),Math.round(y*K),S[2],clamp((y+20.5)/6,0,.75));break;
 case'side':sph(.5,-23,6.6,6.9,H,{y1:-16.6,tex:(x,y)=>strand(y*.9,x)});span(-17,-14.6,t=>[-4.6+t*1.4,4.6-t*1.4],H,{b:-.1});break;
 default:sph(0,-22.8,6.4,6.9,H,{y1:-17,tex});span(-17.4,-14.8,t=>[-5+t*1.6,5-t*1.6],H,{b:-.12,tex})}}
function hijab(L,front,lx){const C=ramp(L.hij),fold=(x,y)=>Math.sin(x*.9+y*.42)*.13+(noise(x*.4,y*.3)-.5)*.2;if(!front){sph(0,-21.8,7,8.2,C,{tex:fold});span(-17,-1,t=>[-(6.4+t*t*6.4),6.4+t*t*6.4],C,{b:.03,tex:(x,y)=>Math.sin(x*.6)*.12+fold(x,y)*.6});return}
 span(-15.6,-3,t=>[-(6.2+t*5.4),6.2+t*5.4],C,{b:.05,tex:(x,y)=>Math.sin((x-lx)*.7+y*.6)*.15})}
function headBack(L,q){HY=Math.round(2.4*K);headBack0(L,q);HY=0}
function headFront(L,q){HY=Math.round(2.4*K);headFront0(L,q);HY=0}
function headBack0(L,q){const S=ramp(L.skin),sh=L.wear==='shirt';if(sh)limb(0,-14.2,2.7,0,-16,2.9,S,{b:-.2});else limb(0,-10,3.2,0,-16,3.1,S,{b:-.14});sph(0,-21.4,5.8,7.1,S,{b:-.04});if(L.cut!=='hijab'&&L.cut!=='afro'&&L.cut!=='bob')for(const s of[-1,1]){sph(s*6,-20.4,1.3,2.1,S,{b:.04});if(L.ear)box(s*6-.5,-18.2,1,1,[255,230,160])}L.cut==='hijab'?hijab(L):hairBack(L,q.sw||0)}
function headFront0(L,q){const S=ramp(L.skin),H=ramp(L.hair),lx=q.lx||0,old=L.old;
 if(L.cut==='hijab')sph(lx*.2,-21.6,7,8.1,ramp(L.hij),{tex:(x,y)=>Math.sin(x*.8+y*.5)*.12});else if(/long|wave|braids|locs|bob|curls/.test(L.cut)){const yb=L.cut==='bob'?-12:L.cut==='curls'?-13:L.cut==='locs'?-9:-3;span(-24,yb,t=>[-(6.9+Math.sin(t*2.6)*.8)-lx*.4,(6.9+Math.sin(t*2.6)*.8)-lx*.4],H,{b:-.14,tex:strand})}else if(L.cut==='afro')sph(-lx*.3,-23.4,9,8.7,H,{n:.8,tex:(x,y)=>(hash(Math.round(x*1.8),Math.round(y*1.8))-.5)*.36});
 limb(0,-10,3.1,lx*.3,-15.4,2.9,S,{b:-.2});
 /* skull, then jaw */
 const jaw=L.fem?4.1:4.9;sph(lx*.3,-22,5.7,6.6,S,{b:.05});span(-22,-13.6,t=>{const k=t<.45?5.6:mix(5.6,jaw*.62,Math.pow((t-.45)/.55,1.35));return[-k+lx*.45,k+lx*.45]},S,{b:.05,tex:(x,y,n,t)=>-lx*n*.1+(t>.9?-.12:0)});
 if(L.cut!=='hijab'){const s=lx>0?-1:1;sph(s*5.9+lx*.2,-20.2,1.2,2,S,{b:-.06});if(!lx)sph(-s*5.9,-20.2,1.2,2,S);if(L.ear)box(s*5.9-.4+lx*.2,-18.2,1,1,[255,230,160])}
 /* features sit toward the side the face is turned */
 const f=lx*1.15,ey=-21.2+(q.dn||0),dark=[34,20,26],br=old?[150,144,142]:lerp3(H[1],S[1],.2);
 for(const s of[-1,1]){const X=s*2.5+f-(s===Math.sign(-lx)&&lx?0:0),w=(s===Math.sign(lx)&&lx)?1.5:1.9;box(X-1.3,ey-1.4,2.6,1.1,S[2],.5);if(q.bl){box(X-w/2,ey+.5,w,.7,S[1])}else{box(X-w/2,ey-.1,w,1.1,dark);if(K>.95){put(Math.round((X-w/2)*K),Math.round((ey-.1)*K),[238,232,228]);}box(X-w/2,ey+1.1,w,.6,S[2],.45)}box(X-1.3,ey-2.4-(q.hap?.4:0),2.6,.8,br,L.fem?.75:.95)}
 box(f*1.3-.2,ey+.4,.8,2.4,S[5],.55);box(f*1.3+(lx<0?-1.2:.8),ey+1.6,.8,1.4,S[2],.6);box(f*1.25-1,ey+3,2.2,.7,S[1],.65);
 const my=ey+4.9,lip=lerp3(S[2],[170,40,50],L.fem?.42:.22);if(q.hap===2){box(f*1.15-1.8,my-.5,3.6,2.1,[74,22,28]);box(f*1.15-1.4,my-.5,2.8,.8,[246,238,232])}else if(q.hap){box(f*1.15-1.9,my-.2,3.8,.9,[88,28,32]);box(f*1.15-1.3,my-.1,2.6,.6,[240,230,224],.9)}else box(f*1.15-1.4,my,2.8,.8,lip);box(f*1.15-1,my+1.1,2,.6,S[2],.5);
 for(const s of[-1,1])box(s*3.6+f*.6-.9,ey+2.6,1.8,1.3,lerp3(S[3],[214,96,90],.4),.32);
 if(old)for(const s of[-1,1])box(s*2.8+f,ey+3.2,.7,1.8,S[2],.45);
 if(L.beard){for(let y=-18.6;y<-12.8;y+=1/K)for(let x=-6;x<6;x+=1/K){const X=Math.round((x+lx*.45)*K),Y=Math.round(y*K);if(!has(X,Y))continue;const mouth=Math.abs(x-f*.7)<2&&Math.abs(y-my-.2)<1.1,up=y<my-1.6&&Math.abs(x)<3.6,j=L.beard===1?.42:.9;if(mouth||up)continue;put(X,Y,T(H,.4-x*.03+(hash(X,Y)-.5)*.25),j)}}
 if(L.glass){for(const s of[-1,1]){const X=s*2.6+f;for(let i=-1.9;i<=1.9;i+=.5){box(X+i,ey-1.2,.6,.6,dark);box(X+i,ey+1.7,.6,.6,dark)}box(X-2,ey-1,.6,2.6,dark);box(X+1.6,ey-1,.6,2.6,dark);box(X+.4,ey-.6,.7,.7,[220,236,250],.8)}box(f-.8,ey-.4,1.6,.6,dark)}
 const tex=strand;switch(L.cut){case'hijab':{const C=ramp(L.hij);for(let a=0;a<6.3;a+=.05){const X=Math.cos(a)*5.5+lx*.5,Y=-20.6+Math.sin(a)*7.3;if(Y>-14)continue;box(X-.7,Y-.7,1.6,1.6,T(C,.55-Math.cos(a)*.2-Math.sin(a)*.2))}hijab(L,1,lx);break}
 case'bald':if(1){for(const s of[-1,1])sph(s*5.7,-20.6,1.2,2.6,H,{tex})}box(-2.6+lx,-27.2,2.4,1,S[6],.7);break;
 case'kufi':sph(lx*.2,-24.6,6.4,5.2,ramp(L.shirt),{y1:-24});for(let i=-5;i<6;i+=2)box(i+lx*.2,-25.4,1,1,ramp(L.tie)[4]);break;
 case'afro':sph(lx*.2,-26.6,6.6,4,H,{n:.7,y1:-24.6,tex:(x,y)=>(hash(Math.round(x*1.8),Math.round(y*1.8))-.5)*.36});break;
 case'fade':sph(lx*.2,-23.6,5.9,5.6,H,{y1:-25,tex:(x,y)=>(hash(Math.round(x*2),Math.round(y*2))-.5)*.16});for(const s of[-1,1])box(s*5.2-.5+lx*.2,-25,1.1,3.6,H[2],.7);break;
 case'curls':for(const[a,b,r]of[[-4.6,-25.4,3.2],[4.6,-25.4,3.2],[0,-27.4,4],[-6.2,-21,2.6],[6.2,-21,2.6],[-2,-26,2.8],[2.4,-26,2.8]])sph(a+lx*.2,b,r,r*.95,H,{n:.6,tex:(x,y)=>(hash(Math.round(x*1.6),Math.round(y*1.6))-.5)*.4});break;
 case'side':sph(lx*.2,-24.6,6.2,5,H,{y1:-24.6,tex:(x,y)=>strand(y,x)});limb(-3.4+lx*.4,-28,2.2,4.4+lx*.4,-25.8,1.4,H,{b:.1});for(const s of[-1,1])box(s*5.4-.5+lx*.2,-25,1.2,4,H[2]);break;
 case'short':sph(lx*.2,-24.4,6.1,5.2,H,{y1:-24.8,tex});for(const s of[-1,1])box(s*5.4-.5+lx*.2,-25,1.2,3.8,H[2]);break;
 default:sph(lx*.15,-24.4,6.7,5.6,H,{y1:-25,tex});for(const s of[-1,1])limb(s*2.2+lx*.3,-28,1.9,s*5.9+lx*.25,-19.6,1.1,H,{b:s<0?.06:-.04});if(L.cut==='bun')sph(lx*-.3,-30,3,2.6,H,{b:.06});if(L.cut==='braids')for(let i=-5;i<6;i+=2)box(i+lx*.2,-28,.7,3.4,H[1],.8)}}
function arm(L,s,ex,ey,hx1,hy1,fist){const C=ramp(L.coat),S=ramp(L.skin),bare=L.wear==='dress',R=bare?S:C;limb(s*11*L.w,-5,3.1,ex,ey,2.6,R);limb(ex,ey,2.5,mix(ex,hx1,.8),mix(ey,hy1,.8),2,R);if(!bare&&(L.wear==='suit'||L.wear==='blazer'))limb(mix(ex,hx1,.8),mix(ey,hy1,.8),2,mix(ex,hx1,.86),mix(ey,hy1,.86),2,ramp(L.shirt));sph(hx1,hy1,2.1,fist?2.1:2.7,S,{b:.08})}
let PH=null;
function phone(x,y,w,h,back){x=Math.round(x*K);y=Math.round(y*K);w=Math.round(w*K);h=Math.round(h*K);for(let j=-1;j<=h;j++)for(let i=-1;i<=w;i++)put(x+i,y+j,[18,17,24]);if(back){for(let j=0;j<h;j++)for(let i=0;i<w;i++)put(x+i,y+j,i<1?[72,74,92]:[44,45,60]);put(x+1,y+1,[190,210,240]);put(x+1,y+3,[190,210,240]);put(x+3,y+1,[255,250,226])}else{for(let j=0;j<h;j++)for(let i=0;i<w;i++)put(x+i,y+j,[120,60,60]);PH=[x,y,w,h]}}
/* a school shirt seen from behind: the collar folds over and hides the bottom of the neck */
function collar(L){if(L.wear!=='shirt')return;const C=ramp(L.coat);span(-12.6,-8.8,t=>[-(3.9+t*1.5),3.9+t*1.5],C,{b:.16});span(-12.9,-12.1,()=>[-3.7,3.7],C,{b:-.2});box(-5.2,-8.9,10.4,.7,C[1],.75);for(const s of[-1,1])box(s*5.1-.4,-10,.8,1.4,C[2],.6)}
function paint(L,view,st,f){const q={};PH=null;if(view==='back'){q.sw=f?.8:0;torso(L,1,q);if(st==='film'){headBack(L,q);if(L.id%2){arm(L,1,14.5,-15,9.6,-29);phone(6.6,-39,6,11);sph(10.4,-31,2.3,2.4,ramp(L.skin),{b:.05})}else{arm(L,1,15,-16,8.4,-33);arm(L,-1,-15,-16,-8.4,-33);phone(-7,-38,14,8);sph(8.2,-33.4,1.8,2.5,ramp(L.skin));sph(-8.2,-33.4,1.8,2.5,ramp(L.skin),{b:.08})}return}
   if(st==='write'){HY=Math.round((f?6.2:5.6)*K);headBack0(L,q);HY=0;if(L.wear==='shirt'){span(-9.4,-4.2,t=>[-(5.4+t*2),5.4+t*2],ramp(L.coat),{b:.1});for(let x=-7;x<7.5;x+=1/K)box(x,-4.6+Math.abs(x)*.12,.8,.7,ramp(L.coat)[2],.55)}collar(L);return}if(st==='turn'){HY=Math.round(2.4*K);const lx=f?-1:1;limb(0,-13,2.8,0,-16,2.9,ramp(L.skin),{b:-.14});HY=0;q.lx=lx*1.5;q.hap=1;headFront(L,q);collar(L);return}if(st==='hand'){headBack(L,q);collar(L);arm(L,1,14.6,-17,f?12:13.4,-33);return}
   if(st==='clap'){const o=f?4.8:1.6;if(L.id%3===0){headBack(L,q);arm(L,1,15,-17,o,-32);arm(L,-1,-15,-17,-o,-32)}else{arm(L,1,14.6,-9+(f?1:0),f?6:3,-21);arm(L,-1,-14.6,-9+(f?1:0),f?-6:-3,-21);headBack(L,q)}return}
   if(st==='cheer'){headBack(L,q);arm(L,1,15.5,-17,f?13:15,f?-33:-30,1);if(L.id%2)arm(L,-1,-15.5,-17,f?-15:-13,f?-30:-33,1);return}headBack(L,q);collar(L);return}
  q.lx=st==='look'?0:1.5;q.bl=f===2?1:0;q.hap=st==='clap'||st==='cheer'?(st==='cheer'||L.id%3===0?2:1):st==='smile'||st==='film'?1:0;torso(L,0,q);headFront(L,q);
  if(st==='clap'){const o=f===1?4:1.2;arm(L,-1,-13*L.w,5,-o+2,-5);arm(L,1,13*L.w,5,o+2,-6)}else if(st==='cheer'){arm(L,1,14.5,-16,f?12:14,-31,1);if(L.id%2)arm(L,-1,-14.5,-16,f?-14:-12,-31,1)}else if(st==='film'){arm(L,1,13*L.w,2,7.5,-10);phone(4.6,-19,5.4,9.6,1);sph(8,-11.4,2.2,2.2,ramp(L.skin),{b:.06})}}
function finish(rim,dim){const src=px.slice(),at=(x,y)=>x<0||y<0||x>=BW||y>=BH?0:src[(y*BW+x)*4+3];for(let y=0;y<BH;y++)for(let x=0;x<BW;x++){const i=(y*BW+x)*4;if(src[i+3]){if(rim&&!at(x,y-1)){for(let c=0;c<3;c++)px[i+c]+=([255,196,140][c]-px[i+c])*.42}else if(rim&&!at(x,y-2)){for(let c=0;c<3;c++)px[i+c]+=([255,180,130][c]-px[i+c])*.18}continue}let r=0,g=0,b=0,n=0;for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])if(at(x+a,y+c)){const j=((y+c)*BW+x+a)*4;r+=src[j];g+=src[j+1];b+=src[j+2];n++}if(n){px[i]=r/n*.26+8;px[i+1]=g/n*.2+5;px[i+2]=b/n*.28+16;px[i+3]=255}}
  if(dim<1)for(let i=0;i<px.length;i+=4)if(px[i+3]){px[i]=px[i]*dim+10*(1-dim);px[i+1]=px[i+1]*dim+4*(1-dim);px[i+2]=px[i+2]*dim+22*(1-dim)}}
const C=new Map(),LK=[];
function get(id,view,st,f,k,dim){const key=id+view+st+f+'|'+k+'|'+dim;let e=C.get(key);if(e){return e}if(C.size>1900){let n=0;for(const q of C.keys()){C.delete(q);if(++n>400)break}}const L=LK[id]||(LK[id]=look(id));usePad(k>1.25?1:0);px.fill(0);K=k;paint(L,view,st,f);const ph=PH;finish(view==='back',dim);const c=document.createElement('canvas');c.width=BW;c.height=BH;c.getContext('2d').putImageData(im,0,0);const m=document.createElement('canvas');m.width=BW;m.height=BH;const g=m.getContext('2d');g.drawImage(c,0,0);g.globalCompositeOperation='source-in';g.fillStyle='rgb(0,0,255)';g.fillRect(0,0,BW,BH);e={c,m,phone:ph,ox:OX,oy:OY};usePad(0);C.set(key,e);return e}
/* art is painted a few people at a time, so a whole room can change pose without a hitch */
let budget=6;function soft(id,view,st,f,k,dim){const key=id+view+st+f+'|'+k+'|'+dim;let e=C.get(key);if(e)return e;if(budget>0){budget--;return get(id,view,st,f,k,dim)}return C.get(id+view+'idle0|'+k+'|'+dim)||get(id,view,'idle',0,k,dim)}
function define(id,o){LK[id]=Object.assign(look(id),o);for(const k of C.keys())if(k.startsWith(id+'back')||k.startsWith(id+'front'))C.delete(k);return id}
window.AZCrowd={get,soft,define,refill(n){budget=n},look,ox:42,oy:66,w:84,h:100,size:()=>C.size};
})();
