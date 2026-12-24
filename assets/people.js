/* Character sprites for the gallery. Every frame is posed from a skeleton, shaded into a small pixel buffer
   and kept in a cache, so each person is a real multi-frame sprite sheet built while you play. */
(function(){'use strict';
const BW=88,BH=92,OX=44,OY=80,TAU=Math.PI*2;
const px=new Uint8ClampedArray(BW*BH*4),im=new ImageData(px,BW,BH),part=new Uint8Array(BW*BH);
let DXX=0,DYY=0;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t;
function rgb(c){if(c[0]==='#'){if(c.length===4)c='#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3];return[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)]}const m=c.match(/[\d.]+/g);return m?m.slice(0,3).map(Number):[128,128,128]}
/* five tones, dark to light; shadows lean violet, lights lean warm */
const RC=new Map();
function ramp(col,soft){const k=col+(soft?'s':'');let r=RC.get(k);if(r)return r;const b=rgb(col),l=(b[0]*.3+b[1]*.59+b[2]*.11)/255,s=soft?.72:1,lift=l<.16?1.25:1,W1=l<.16?[176,186,232]:[255,236,200],W2=l<.16?[190,204,246]:[255,244,220];
  const d=(t,c)=>b.map((v,i)=>v+(c[i]-v)*t);
  r=[d(.62*s,[24,14,44]),d(.34*s,[34,20,58]),b,d(.17*s*lift,W1),d(.36*s*lift,W2)].map(c=>c.map(Math.round));RC.set(k,r);return r}
function put(x,y,c,id){x+=OX+DXX;y+=OY+DYY;if(x<0||y<0||x>=BW||y>=BH)return;const i=(y*BW+x),j=i*4;px[j]=c[0];px[j+1]=c[1];px[j+2]=c[2];px[j+3]=255;if(id!==undefined)part[i]=id}
function has(x,y){x+=OX+DXX;y+=OY+DYY;return x>=0&&y>=0&&x<BW&&y<BH&&px[(y*BW+x)*4+3]>0}
function dot(x,y,c){put(Math.round(x),Math.round(y),typeof c==='string'?rgb(c):c)}
function box(x,y,w,h,c){if(typeof c==='string')c=rgb(c);x=Math.round(x);y=Math.round(y);for(let j=0;j<h;j++)for(let i=0;i<w;i++)put(x+i,y+j,c)}
function tone(nx,ny,b){const nz=Math.sqrt(Math.max(0,1-nx*nx-ny*ny)),l=-nx*.34-ny*.62+nz*.42+(b||0);return l<-.32?0:l<.06?1:l<.56?2:l<.86?3:4}
/* tapered limb with a rounded, lit surface. sep: dark line where it crosses what is already drawn */
function cap(x1,y1,r1,x2,y2,r2,R,o){o=o||{};const m=Math.max(r1,r2)+1.5,ax=Math.floor(Math.min(x1,x2)-m),bx=Math.ceil(Math.max(x1,x2)+m),ay=Math.floor(Math.min(y1,y2)-m),by=Math.ceil(Math.max(y1,y2)+m),dx=x2-x1,dy=y2-y1,L=dx*dx+dy*dy||1e-6;
  for(let y=ay;y<=by;y++)for(let x=ax;x<=bx;x++){const cx=x+.5,cy=y+.5,t=clamp(((cx-x1)*dx+(cy-y1)*dy)/L,0,1),qx=cx-(x1+dx*t),qy=cy-(y1+dy*t),r=r1+(r2-r1)*t,d=Math.hypot(qx,qy);
    if(o.line){if(d<r+.95&&has(x,y))put(x,y,R[0])}else if(d<r)put(x,y,R[clamp(tone(qx/r,qy/r,o.b)+(o.d||0),0,4)]);else if(o.sep&&d<r+.95&&has(x,y))put(x,y,R[0])}}
function line2(x1,y1,r1,x2,y2,r2,x3,y3,r3,R){cap(x1,y1,r1,x2,y2,r2,R,{line:1});cap(x2,y2,r2,x3,y3,r3,R,{line:1})}
function ell(cx,cy,rx,ry,R,o){o=o||{};for(let y=Math.floor(cy-ry-1);y<=Math.ceil(cy+ry);y++)for(let x=Math.floor(cx-rx-1);x<=Math.ceil(cx+rx);x++){const a=(x+.5-cx)/rx,b=(y+.5-cy)/ry;if(a*a+b*b>=1)continue;if(o.y0!==undefined&&y<o.y0||o.y1!==undefined&&y>o.y1)continue;put(x,y,R[clamp(tone(a*.95,b*.95,o.b)+(o.d||0),0,4)])}}
/* stack of rows, for torsos and coats: fn(t) gives left and right edges */
function rows(y0,y1,fn,R,o){o=o||{};y0=Math.round(y0);y1=Math.round(y1);for(let y=y0;y<=y1;y++){const t=(y-y0)/Math.max(1,y1-y0),[a,b]=fn(t),l=Math.round(a),r=Math.round(b);for(let x=l;x<r;x++){const n=((x+.5)-(a+b)/2)/((b-a)/2+.01);put(x,y,R[clamp(tone(n*.88,(o.v||0)-(t<.12?.5:0)+t*.18,o.b)+(o.d||0),0,4)])}}}
const px32=new Uint32Array(px.buffer),src=new Uint8ClampedArray(BW*BH*4),s32=new Uint32Array(src.buffer);
function outline(){s32.set(px32);let y0=BH,y1=-1;for(let y=0;y<BH;y++){let any=0;for(let i=y*BW,e=i+BW;i<e;i++)any|=s32[i];if(any){if(y<y0)y0=y;y1=y}}
  for(let y=Math.max(0,y0-1),ye=Math.min(BH-1,y1+1);y<=ye;y++)for(let x=0,q=y*BW;x<BW;x++,q++){if(s32[q]>>>24)continue;const a=x+1<BW&&s32[q+1]>>>24?q+1:-1,b=x>0&&s32[q-1]>>>24?q-1:-1,c=y+1<BH&&s32[q+BW]>>>24?q+BW:-1,d=y>0&&s32[q-BW]>>>24?q-BW:-1;if(a<0&&b<0&&c<0&&d<0)continue;let r=0,g=0,l=0,n=0;
    if(a>=0){r+=src[a*4];g+=src[a*4+1];l+=src[a*4+2];n++}if(b>=0){r+=src[b*4];g+=src[b*4+1];l+=src[b*4+2];n++}if(c>=0){r+=src[c*4];g+=src[c*4+1];l+=src[c*4+2];n++}if(d>=0){r+=src[d*4];g+=src[d*4+1];l+=src[d*4+2];n++}const i=q*4;px[i]=r/n*.30+8;px[i+1]=g/n*.24+5;px[i+2]=l/n*.30+16;px[i+3]=255}}
const hashP=P=>{let h=7;for(const c of(P.skin+P.pants+P.coat+P.hair))h=(h*31+c.charCodeAt(0))>>>0;return h};
function body(P){if(P.__b)return P.__b;const h=hashP(P),slim=P.hairStyle==='long'||P.hairStyle==='bun'||(P.hairStyle==='curly'&&h%2),pl=P.gait==='brisk'&&P.style==='suit';
  return P.__b={leg:pl?20:18+h%4,sh:slim?6.2:7.2,wa:slim?4.3:5.7,hip:slim?5.3:5.4,slim,head:1}}

/* ---- heads ---- */
/* short natural curls on top, sides faded into the skin */
function curlTop(H,cx,cy,rx,ry,y1){ell(cx,cy,rx,ry,H,{y1,b:-.06});for(let y=Math.floor(cy-ry);y<=y1;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){const a=(x+.5-cx)/rx,b=(y+.5-cy)/ry,d=a*a+b*b;if(d>=1)continue;const k=(x*2+y*3+(y&1))%5;if(k===0||k===-0)put(x,y,H[d>.72?1:x<cx?3:2]);else if((x+y*2)%4===0)put(x,y,H[0])}for(let i=-Math.floor(rx)+1;i<rx-1;i+=2){const e=Math.sqrt(1-((i+.5)/rx)**2)*ry;put(Math.round(cx+i),Math.round(cy-e-.4),H[i<0?2:1])}}
function fadeRow(S,H,x0,x1,y,t){for(let x=x0;x<=x1;x++)if(has(x,y))put(x,y,mixc(S[1],H[1],t))}
function veil(P,view,sw){const C=ramp(P.hij||'#f2f0ec',1);if(view==='side'){ell(-.6,-44,7.6,8.4,C);rows(-39,-21,t=>[-6.4-t*3.4+sw*t,5.4+t*4.2+sw*t*.6],C,{b:.03});for(let j=-37;j<-22;j++){put(-3+Math.round((j+37)*-.1),j,C[1]);put(3+Math.round((j+37)*.12),j,C[1])}}
  else{ell(0,-44,7.7,8.5,C);rows(-39,-21,t=>[-6.6-Math.pow(t,.45)*4.8,6.6+Math.pow(t,.45)*4.8],C,{b:.03});for(let j=-37;j<-22;j++){const q=(j+37)/15;put(Math.round(-3-q*3),j,C[1]);put(Math.round(2+q*3),j,C[1]);if(view==='back')put(0,j,C[1])}}}
function veilFace(P,S,cx,rx){ell(cx,-42.4,rx,6,S,{b:.14})}
function skirtOn(P,b,side,sw){const C=ramp(P.skirt),hip=-b.leg-3;rows(hip,-3,t=>side?[-4.8-t*2.6-(sw||0)*t,4.8+t*2.4+(sw||0)*t]:[-5.8-t*2.6,5.8+t*2.6],C,{b:.02});for(let j=hip+4;j<-3;j++){const q=(j-hip)/(-3-hip);put(Math.round(-2-q*2),j,C[1]);put(Math.round(2+q*2),j,C[1]);if(j%2)put(Math.round(q),j,C[3])}}
function hairBack(P,H,view,sw){const s=P.hairStyle,x=0;
  if(s==='long'){if(view==='side'){cap(-3,-44,5.2,-5.5+sw,-33,3.6,H);cap(-5,-37,3.4,-5.8+sw*1.4,-30,1.8,H)}else{cap(-5,-44,4,-6.2+sw*.4,-32,2.6,H,{d:-1});cap(5,-44,4,6.2+sw*.4,-32,2.6,H,{d:-1})}}
  if(s==='bun'){if(view==='side')ell(-7+sw*.4,-47,3.4,3.3,H);else ell(0,-53.4,3.8,3.2,H)}
  if(s==='curly'&&view!=='back')for(const[a,b,r]of view==='side'?[[-6,-40,3.4],[-7,-44,3.8],[-5,-48,3.8]]:[[-7,-40,3],[7,-40,3],[-7.4,-44.6,3.4],[7.4,-44.6,3.4]])ell(a+sw*.4,b,r,r,H,{d:-1})}
function faceFront(P,q,S){const lx=q.look||0,e=rgb('#1c1420'),hr=ramp(P.hair,1),br=/c8c8c8|d4d4d4/.test(P.hair)?rgb('#8a8a90'):P.hair==='#d9b26a'?rgb('#8a6030'):hr[1];
  const y=-43+(q.ed||0);
  if(q.blink){box(-4+lx,y+2,3,1,S[0]);box(2+lx,y+2,3,1,S[0])}
  else for(const X of[-4,2]){box(X+lx,y,3,3,e);dot(X+lx+(X<0?1:1),y,'#ffffff');dot(X+lx,y+2,rgb('#4a3440'));dot(X+lx+(X<0?-1:3)-lx*0,y+1,S[1])}
  const bu=q.brow?1:0;if(!P.glasses||1){box(-4+lx,y-2-bu,3,1,br);box(2+lx,y-2-bu,3,1,br)}
  dot(lx,y+3,S[1]);dot(lx-.6,y+4,S[1]);
  if(!P.beard){dot(-5+lx,y+4,mixc(S[2],[220,90,80],.28));dot(5+lx,y+4,mixc(S[2],[220,90,80],.28))}
  if(P.beard){const B=ramp(P.hair,1);for(let j=0;j<5;j++){const w=j<1?6:j<3?5.4-j*.3:4-(j-3)*1.4;for(let i=-Math.ceil(w);i<w;i++)if(j>0||Math.abs(i)>3)put(Math.round(i),y+4+j,B[i<-2?3:i>3?1:2])}}
  if(q.mouth===2){box(-1+lx,y+5,3,2,'#4a1a20');dot(lx,y+6,'#c86a6a')}else if(q.mouth===1){box(-2+lx,y+5,4,1,'#5a2020');dot(-2+lx,y+4.6,S[1]);box(-1+lx,y+6,2,1,'#f4e8e0')}else{box(-1+lx,y+5,2,1,rgb(P.mouth||'#7a3f2c'))}
  if(P.glasses){const g=rgb('#26222e');for(const X of[-5,1]){box(X+lx,y-1,5,1,g);box(X+lx,y+3,5,1,g);box(X+lx,y,1,3,g);box(X+lx+4,y,1,3,g);dot(X+lx+3,y,'#bcd8f0')}box(-1+lx,y,2,1,g)}}
const mixc=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
function headFront(P,q,back){const S=ramp(P.skin),H=ramp(P.hair,1),s=P.hairStyle,sw=q.hs||0;DXX+=q.hx||0;DYY+=q.hy||0;if(s==='hijab'){veil(P,back?'back':'front',0);if(!back){veilFace(P,S,0,5);q.face!==false&&faceFront(P,q,S);const C=ramp(P.hij||'#f2f0ec',1);cap(-5,-46.5,1.2,0,-48.6,1.3,C,{b:.1});cap(5,-46.5,1.2,0,-48.6,1.3,C)}DXX-=q.hx||0;DYY-=q.hy||0;return}
  if(!back)hairBack(P,H,'front',sw);
  /* ears, face */
  if(!back){ell(-6.4,-41.5,1.7,2.2,S,{d:-1});ell(6.4,-41.5,1.7,2.2,S,{d:-1})}
  ell(0,-43.4,6.4,6.9,S,{b:.16});rows(-42,-37,t=>[-5.7+t*t*2.4,5.7-t*t*2.4],S,{b:.02});
  for(let i=-3;i<3;i++)put(i,-36,S[1]);
  if(back){if(s==='long'){ell(0,-45,7.4,7.4,H);rows(-46,-30,t=>[-7+t*.8+sw*t*.5,7-t*.8+sw*t*.5],H);for(let i=-4;i<=4;i+=3)for(let j=-42;j<-32;j++)put(i,j,H[1])}
    else if(s==='curly'){for(const[a,b,r]of[[0,-47,6],[-5,-46,4.6],[5,-46,4.6],[-5.6,-41.4,3.8],[5.6,-41.4,3.8],[0,-41,5.4]])ell(a,b,r,r,H)}
    else if(s==='buzz')ell(0,-45,6.7,6.4,H,{y1:-41});
    else if(s==='fade'){for(let y=-47;y<-38;y++)fadeRow(S,H,-7,6,y,Math.max(.12,Math.min(1,(-39-y)/7)));curlTop(H,0,-47.6,6.9,4.9,-46);for(let i=-4;i<4;i++)put(i,-39,mixc(S[1],H[1],.35))}
    else{ell(0,-45.4,7.1,7,H,{y1:-39});box(-4,-39,8,2,H[1]);if(s==='bun')ell(0,-49,4.2,3.6,H)}}
  else{q.face!==false&&faceFront(P,q,S);
    if(s==='long'){ell(0,-47.6,7.3,5,H,{y1:-46});cap(-5.6,-47,2.4,-7+sw*.3,-36,1.7,H,{sep:1});cap(5.6,-47,2.4,7+sw*.3,-36,1.7,H,{sep:1});cap(1,-50.4,2.6,-4.6,-46.6,1.5,H,{b:.12});cap(1.4,-50.4,2.4,5,-46.8,1.4,H)}
    else if(s==='bun'){ell(0,-48,7,4.6,H,{y1:-47});cap(-5.8,-47,1.8,-6.6,-42.4,1.1,H);cap(5.8,-47,1.8,6.6,-42.4,1.1,H);for(let i=-3;i<4;i+=2)put(i,-49,H[4])}
    else if(s==='curly'){for(const[a,b,r]of[[-5.4,-48,3.6],[5.4,-48,3.6],[-2,-50.6,3.8],[2.4,-50.6,3.8],[-6.6,-44.4,2.6],[6.6,-44.4,2.6],[0,-48.4,3.4]])ell(a+sw*.2,b,r,r,H);for(const[a,b]of[[-4,-46],[0,-46],[3,-46]])ell(a+.5,b,1.8,1.6,H,{b:.1})}
    else if(s==='buzz'){ell(0,-46.6,6.7,4.6,H,{y1:-47});box(-6,-46,1,3,H[1]);box(5,-46,1,3,H[1])}
    else if(s==='fade'){for(let y=-47;y<-42;y++){const t=Math.max(.15,(-42-y)/5);for(const x of[-6,-7,5,6])if(has(x,y))put(x,y,mixc(S[1],H[1],t))}curlTop(H,0,-48.2,6.7,4.4,-48);for(let i=-5;i<5;i++)put(i,-47,H[i<-3||i>2?1:0])}
    else if(s==='mason'){ell(0,-47.6,7,4.6,H,{y1:-46});cap(-5,-47.5,2.6,4.4,-51.4,3,H,{b:.12});cap(-3,-49,2,6.4,-49,1.8,H);box(-7,-46,2,5,H[2]);box(5,-46,2,5,H[1])}
    else{ell(0,-47.8,7,4.8,H,{y1:-47});cap(-6,-47.4,1.7,-6.4,-43.4,1,H);cap(6,-47.4,1.7,6.4,-43.4,1,H);cap(3,-50.8,2.6,-4.6,-47.4,1.9,H,{b:.12});cap(1,-51.2,2,5.6,-47.6,1.6,H,{b:.05});ell(1.4,-52.2,2.4,1.5,H,{b:.2})}}
  hats(P,q,0);DXX-=q.hx||0;DYY-=q.hy||0}
function hats(P,q,side){const o=side?-1:0;
  if(P.headset){const r=ramp('#d8434a');for(let a=-3.05;a<-.1;a+=.12)dot(o+Math.cos(a)*7.8,-44+Math.sin(a)*8.6,r[a<-1.6?3:2]);if(side)ell(-1,-42.6,2.6,3.2,r);else{ell(-7.6,-42.4,1.9,3.1,r);ell(7.6,-42.4,1.9,3.1,r,{d:-1})}}
  if(P.toque){const w=ramp('#f2f0ea',1);rows(-54,-48,t=>[-6+o,6+o],w,{d:-1});ell(-3.6+o,-57,4.4,3.8,w);ell(3.6+o,-57,4.4,3.8,w);ell(o,-59.4,4.4,3.6,w);box(-6+o,-49,12,1,w[1])}
  if(P.hat){const h=ramp(P.hat);ell(o,-49,7.6,5,h,{y1:-48});box(-8+o,-48,side?17:16,2,h[0]);box(-1+o,-51,2,2,'#d8b45a')}}
function headSide(P,q){const S=ramp(P.skin),H=ramp(P.hair,1),s=P.hairStyle,sw=q.hs||0,hj=s==='hijab';DXX+=q.hx||0;DYY+=q.hy||0;if(hj)veil(P,'side',sw);
  hairBack(P,H,'side',sw);
  if(hj){ell(2.8,-42.6,4,5.8,S,{b:.14})}else{ell(.2,-43.6,6.3,7,S,{b:.14});rows(-42,-37,t=>[-4.5+t*1.4,6-t*t*1.7],S,{b:.04})}dot(6,-41,S[3]);dot(6,-40,S[1]);for(let i=0;i<4;i++)put(i,-36,S[1]);
  const y=-43+(q.ed||0),e=rgb('#1c1420'),br=/c8c8c8|d4d4d4/.test(P.hair)?rgb('#8a8a90'):P.hair==='#d9b26a'?rgb('#8a6030'):H[1];
  if(q.blink)box(2,y+2,3,1,S[0]);else{box(3,y,2,3,e);dot(3,y,'#ffffff');dot(2,y+1,S[1])}
  box(2,y-2-(q.brow?1:0),4,1,br);if(!P.beard)dot(1,y+4,mixc(S[2],[220,90,80],.28));
  if(P.beard){const B=ramp(P.hair,1);for(let j=0;j<5;j++)for(let i=-2+j*.4;i<6-j*.8;i++)if(j>0||i<2)put(Math.round(i),y+4+j,B[i<1?1:2])}
  if(q.mouth===2){box(4,y+5,2,2,'#4a1a20')}else box(4,y+5,2,1,q.mouth===1?'#5a2020':P.mouth||'#7a3f2c');
  if(!hj){ell(-1.8,-41.6,1.7,2.3,S,{sep:1});dot(-2,-42,S[1])}else{const C=ramp(P.hij||'#f2f0ec',1);cap(1,-49.4,1.6,6,-46.6,1,C,{b:.08});cap(-1,-46,1.6,.2,-38,1.4,C)}
  if(P.glasses){const g=rgb('#26222e');box(1,y-1,5,1,g);box(1,y+3,5,1,g);box(1,y,1,3,g);box(5,y,1,3,g);box(-3,y,4,1,g);dot(4,y,'#bcd8f0')}
  if(hj){}
  else if(s==='fade'){for(let y=-47;y<-39;y++)for(let x=-7;x<=(y<-44?3:-2);x++)if(has(x,y)&&!(x>-4&&x<1&&y>-44))put(x,y,mixc(S[1],H[1],Math.max(.12,Math.min(.95,(-39.5-y)/7))));curlTop(H,-.5,-48,6.7,4.6,-47);for(let i=2;i<6;i++)put(i,-47,H[1])}
  else if(s==='long'){ell(-.6,-47.6,7.2,5,H,{y1:-46});cap(-3,-47,3.6,-4.8+sw,-36,2.6,H,{sep:1});cap(1,-50.6,2.4,5,-46.8,1.4,H,{b:.1})}
  else if(s==='bun'){ell(-.8,-47.6,6.9,4.8,H,{y1:-46});cap(-4.6,-46,2.6,-4.4,-41,1.8,H);for(let i=-3;i<3;i+=2)put(i,-50,H[4])}
  else if(s==='curly'){for(const[a,b,r]of[[4,-48.4,3],[0,-50.6,3.8],[-4,-48.6,4],[-5.6,-44.6,3.4],[-4.6,-40.8,2.8],[1,-47.4,3]])ell(a+(a<0?sw*.3:0),b,r,r,H)}
  else if(s==='buzz'){ell(-.6,-46.4,6.7,5.2,H,{y1:-46});cap(-4.4,-46,2,-4.2,-42,1.4,H,{d:-1})}
  else if(s==='mason'){ell(-.6,-47.4,7,5,H,{y1:-46});cap(-3,-48.6,3,4.6,-51.4,3,H,{b:.12});cap(-4.2,-46,2.8,-4,-41.4,1.7,H)}
  else{ell(-.8,-47.4,7,5.2,H,{y1:-46});cap(-4.4,-46,2.8,-4.2,-41.2,1.7,H);cap(-1,-51,2.6,5.4,-47.8,1.8,H,{b:.12});ell(-2,-52.2,2.2,1.4,H,{b:.2})}
  hats(P,q,1);DXX-=q.hx||0;DYY-=q.hy||0}

/* ---- limbs ---- */
function ik(hx,hy,fx,fy,L1,L2,sgn){let dx=fx-hx,dy=fy-hy,d=Math.hypot(dx,dy)||.001;const m=L1+L2-.02;if(d>m){fx=hx+dx/d*m;fy=hy+dy/d*m;dx=fx-hx;dy=fy-hy;d=m}const a=(L1*L1-L2*L2+d*d)/(2*d),h=Math.sqrt(Math.max(0,L1*L1-a*a));return[hx+dx*a/d+dy/d*h*sgn,hy+dy*a/d-dx/d*h*sgn,fx,fy]}
function shoeSide(x,y,R,lift){x=Math.round(x);y=Math.round(y);if(lift){box(x-1,y-4,4,2,R[2]);box(x,y-2,4,1,R[2]);box(x+1,y-1,3,1,R[1]);return}box(x-2,y-3,4,1,R[3]);box(x-2,y-2,6,1,R[2]);box(x-2,y-1,7,1,R[0]);dot(x+3,y-2,R[3])}
function shoeFront(x,y,R){x=Math.round(x);y=Math.round(y);box(x-2,y-3,4,1,R[3]);box(x-2,y-2,4,1,R[2]);box(x-2,y-1,4,1,R[0])}
function hand(x,y,S,sep){ell(x,y,1.9,1.9,S,{b:.1})}
function item(kind,x,y,f){x=Math.round(x);y=Math.round(y);if(kind==='cup'){box(x-1,y-5,5,5,'#efe6d4');box(x-1,y-5,5,1,'#5a3420');box(x+3,y-5,1,5,'#c8bca4');box(x-1,y-3,5,1,'#2f6a56')}else if(kind==='phone'){box(x,y-5,3,5,'#17161f');box(x+1,y-4,1,3,'#8fd8ff')}}
function armS(sx,sy,u,f,P,R,S,d,sep,it){const ex=sx+Math.sin(u)*8,ey=sy+Math.cos(u)*8,hx=ex+Math.sin(f)*7.6,hy=ey+Math.cos(f)*7.6,short=P.style==='casual';
  const mx=mix(ex,hx,.8),my=mix(ey,hy,.8);if(sep)line2(sx,sy,2.6,ex,ey,2.2,hx,hy,1.8,R);cap(sx,sy,2.6,ex,ey,2.2,R,{d});
  if(short){cap(ex,ey,1.9,hx,hy,1.6,S,{d});cap(sx,sy,2.6,mix(sx,ex,.85),mix(sy,ey,.85),2.4,R,{d})}else{cap(ex,ey,2.2,mx,my,1.9,R,{d});if(P.style==='suit')ell(mix(ex,hx,.88),mix(ey,hy,.88),1.8,1.8,ramp(P.shirt,1),{d})}
  hand(hx,hy,d?S.map((c,i)=>S[Math.max(0,i-1)]):S);if(it)item(it,hx,hy);return[hx,hy]}

/* ---- torsos ---- */
function torsoFront(P,b,q,back){const C=ramp(P.coat),X=ramp(P.shirt||'#eeeeee',1),st=P.style,top=-36,hip=-b.leg-1,sh=b.sh,long=st==='cardigan'?4:st==='suit'||st==='blazer'?3:1;
  const w=t=>{const k=t<.12?mix(sh-2.2,sh,t/.12):t<.62?mix(sh,b.wa,(t-.12)/.5):mix(b.wa,b.hip+(long>1?.7:.2),(t-.62)/.38);return[-k,k]};
  if(st==='hoodie'&&!back)ell(0,-36.4,6.4,3,C,{d:-1});
  rows(top,hip+long,w,C,{b:.02});
  if(back){if(st==='hoodie')ell(0,-34.6,5.4,3.4,C,{b:.15});else{box(-3,-37,6,1,X[2])}for(let y=-31;y<hip+long;y++)put(0,y,C[1]);if(st==='suit'||st==='blazer'){box(-1,hip+long-2,1,3,C[0])}
    if(st==='apron'){const A=ramp(P.apron);box(-3,-27,6,1,A[2]);box(-4,-26,3,1,A[1]);box(1,-26,3,1,A[1]);box(-1,-26,1,5,A[2]);cap(-4,-36,.9,-3,-30,.9,A);cap(4,-36,.9,3,-30,.9,A)}return}
  for(let i=-3;i<3;i++)put(i,-37,ramp(P.skin)[1]);
  if(st==='suit'||st==='blazer'){const dl=st==='suit'?9:7;for(let j=0;j<dl;j++){const k=3.2-j*.36;for(let i=Math.round(-k);i<k;i++)put(i,-36+j,X[i<-1?3:2])}
    const Lp=st==='suit'?ramp(P.lapel):ramp(P.coatLo);for(let j=0;j<dl+1;j++){const k=Math.round(3.4-j*.36);put(-k-1,-36+j,Lp[j<4?3:2]);put(-k-2,-36+j,j<5?C[3]:C[2]);put(k,-36+j,Lp[1]);put(k+1,-36+j,j<5?C[2]:C[1])}
    if(st==='suit'){const T=ramp(P.tie);box(-1,-36,2,2,ramp(P.knot||P.tie)[3]);for(let j=2;j<11;j++){put(-1,-36+j,T[3]);put(0,-36+j,T[2]);if(j>5&&j<10){put(1,-36+j,T[1])}}box(3,-31,2,1,'#f0ead8')}
    for(let y=-36+dl;y<hip+long;y++)put(0,y,C[0]);dot(1,-25,C[4]);dot(1,-22,C[4]);box(-5,hip-1,3,1,C[1]);box(3,hip-1,3,1,C[0])}
  else if(st==='cardigan'){for(let y=-36;y<=hip+long;y++){const k=y<-32?3-(y+36)*.4:1.5;for(let i=Math.round(-k);i<k;i++)put(i,y,X[2]);put(Math.round(-k)-1,y,C[3]);put(Math.round(k),y,C[1])}for(let y=-30;y<hip;y+=4)dot(-3,y,C[4]);box(-6,hip,3,2,C[1]);box(3,hip,3,2,C[1])}
  else if(st==='hoodie'){cap(-3.4,-36,1.6,0,-34,1.4,C,{b:.2});cap(3.4,-36,1.6,0,-34,1.4,C,{b:-.05});const w=q.str||0;for(let j=0;j<5+(w>0?1:0);j++)put(-2,-33+j,X[3]);for(let j=0;j<5+(w<0?1:0);j++)put(1,-33+j,X[2]);for(let i=-4;i<4;i++){put(i,-24,C[1])}box(-5,-23,1,3,C[1]);box(4,-23,1,3,C[0]);for(let i=-6;i<6;i+=2)put(i,hip+1,C[1])}
  else if(st==='apron'){box(-2,-37,4,1,X[3]);box(-3,-36,2,1,X[3]);box(1,-36,2,1,X[2]);if(P.tie)box(-1,-36,2,1,rgb(P.tie))}
  else{for(let i=-3;i<3;i++)put(i,-36,X[2]);const v=hashP(P)%3;if(v===0)for(let y=-32;y<hip;y+=3)for(let i=-6;i<6;i++)if(has(i,y))put(i,y,C[i<-2?4:i>3?1:3]);if(v===1){box(-3,-31,6,4,C[3]);box(-2,-30,4,2,C[4])}}
  if(P.camera){for(let j=0;j<9;j++){put(Math.round(-4+j*.4),-36+j,[20,20,24]);put(Math.round(4-j*.4),-36+j,[20,20,24])}box(-3,-27,7,5,'#1c1c22');box(-2,-28,3,1,'#34343c');ell(.8,-24.4,1.9,1.9,ramp('#4a7a9a'));dot(3,-27,'#d84a3a')}}
function apronFront(P,b,fl){if(P.style!=='apron')return;const A=ramp(P.apron),hip=-b.leg-1;rows(-33,-27,t=>[-4,4],A,{b:.1});rows(-27,hip+9,t=>[-5.6-t*.7,5.6+t*.7+(fl||0)*.4],A,{b:.06});cap(-4,-33,.8,-3,-37,.8,A);cap(4,-33,.8,3,-37,.8,A);box(-6,-27,12,1,A[1]);box(-3,hip+1,6,1,A[1]);box(-3,hip+1,1,4,A[1]);box(2,hip+1,1,4,A[1]);box(-2,-32,3,2,A[4])}
function torsoSide(P,b,q){const C=ramp(P.coat),X=ramp(P.shirt||'#eeeeee',1),st=P.style,hip=-b.leg-1,L=q.lean||0,long=st==='cardigan'?4:st==='suit'||st==='blazer'?3:1,wd=b.slim?3.9:4.5;
  const fn=t=>{const o=L*(1-t),k=t<.1?wd-1.2:wd-(t>.4&&t<.75?.5:0);return[-k+o-(t>.85?(q.flap||0):0),k+o+(b.slim&&t>.15&&t<.45?.8:0)]};
  if(st==='hoodie')ell(-4+L,-36.4+(q.hb||0),3,2.8,C,{d:-1});
  rows(-36,hip+long,fn,C,{b:.02});for(let i=-1;i<3;i++)put(Math.round(i+L),-37,ramp(P.skin)[1]);
  const at=(x,y,c)=>put(Math.round(x+L*clamp((hip-y)/(hip+36),0,1)),y,c);
  if(st==='suit'||st==='blazer'){for(let j=0;j<7;j++){at(3,-36+j,X[2]);if(j<5)at(2,-36+j,X[3]);at(1-(j<2?1:0),-36+j,ramp(P.lapel||P.coatLo)[2])}if(st==='suit'){const T=ramp(P.tie);for(let j=1;j<9;j++)at(4,-36+j,T[2])}for(let y=-28;y<hip+long;y++)at(3,y,C[1]);at(-3,hip-1,C[0]);at(-2,hip-1,C[0])}
  else if(st==='cardigan'){for(let y=-36;y<hip+long;y++){at(3,y,X[2]);at(2,y,C[1])}}
  else if(st==='hoodie'){at(2,-34,X[3]);at(2,-33,X[3]);at(2,-32,X[2]);at(1,-24,C[1]);at(2,-24,C[1]);at(3,-24,C[1])}
  else if(st==='apron'){const A=ramp(P.apron);for(let y=-33;y<hip+1;y++)for(let i=1;i<5;i++)at(i,y,A[i<3?2:3]);for(let i=-5;i<5;i++)at(i,-27,A[1]);at(-5,-26,A[2]);at(-6,-25,A[2]);at(-5,-24,A[1])}
  else{for(let i=0;i<4;i++)at(i,-36,X[2])}
  if(P.camera){for(let j=0;j<9;j++)at(2+j*.2,-36+j,[20,20,24]);const c=Math.round(q.hx2||0);box(3+c,-27,4,5,'#1c1c22');box(7+c,-26,1,3,'#4a7a9a')}}

/* ---- whole people ---- */
function side(P,q){const b=body(P),S=ramp(P.skin),PN=ramp(P.pants),SH=ramp(P.shoe),SL=ramp(P.style==='apron'||P.style==='casual'?P.sleeve===undefined?P.coat:(P.style==='casual'?P.coat:P.sleeve):P.sleeve),hip=-b.leg-1,L=q.lean||0;let hd=null;
  DYY=-(q.bob||0);
  armS(L*.9-.6,-33,q.fu,q.ff,P,SL,S,-1);
  if(q.sit){const n=(x,y,d)=>{cap(-1,hip+1,3,8+x,hip+1,2.7,PN,{d,sep:!d});cap(8+x,hip+1,2.6,8.4+x+y,hip+14,2.1,PN,{d,sep:!d});shoeSide(9+x+y,hip+18,SH.map((c,i)=>SH[clamp(i+d,0,4)]))};n(1.5,1,-1);n(0,-(q.tap||0),0)}
  else{const by=q.bob||0;q.feet.forEach(([fx,fy,heel],i)=>{const d=i?0:-1,F=[fx,fy+by],[kx,ky,ax,ay]=ik(i?.5:-.5,hip+1,F[0],F[1]-2.4,b.leg/2-.9,b.leg/2-.9,1);if(i)line2(.5,hip+1,3.1,kx,ky,2.6,ax,ay,2,PN);cap(i?.5:-.5,hip+1,3.1,kx,ky,2.6,PN,{d});cap(kx,ky,2.6,ax,ay,2,PN,{d});shoeSide(ax,ay+2.4,SH.map((c,k)=>SH[clamp(k+d,0,4)]),heel)});
    if(P.style==='apron'){const A=ramp(P.apron),fl=q.flap||0;for(let j=0;j<9;j++)for(let i=1;i<6;i++)put(i+(j>5&&i>3?1:0)-(fl&&j>4?1:0),hip+1+j,A[i<3?2:3])}}
  if(P.skirt&&!q.sit)skirtOn(P,b,1,Math.abs((q.feet[1][0]-q.feet[0][0])*.12));torsoSide(P,b,q);
  const sv=[DXX,DYY];DXX+=Math.round(L);headSide(P,{...q,hx:q.hdx||0,hy:q.hdy||0});DXX=sv[0];DYY=sv[1];
  if(!q.noNear)hd=armS(L*.9+.4,-33,q.nu,q.nf,P,SL,S,0,1,q.item);if(hd)hd=[hd[0],hd[1]+DYY];DYY=0;return hd}
function front(P,q,back){const b=body(P),S=ramp(P.skin),PN=ramp(P.pants),SH=ramp(P.shoe),SL=ramp(P.style==='casual'?P.coat:P.sleeve),hip=-b.leg-1;let hd=null;const by=q.bob||0,sx=q.sx||0;
  if(!q.sit&&!q.nolegs)[[-3,q.a1||0],[3,q.a2||0]].forEach(([x,a],i)=>{const d=back?-1:0,lift=a,w=lift>1?.35:0;cap(x*.86+sx*.6,hip+1-by,3.2,x+(x<0?-.2:.2),hip+b.leg/2-lift*.6,2.6+w,PN,{d,sep:i});cap(x+(x<0?-.2:.2),hip+b.leg/2-lift*.6,2.6+w,x,-3-lift,2+w,PN,{d});shoeFront(x,0-lift,SH)});
  if(P.skirt&&!q.sit&&!q.nolegs)skirtOn(P,b,0);
  if(q.sit){[-4,4].forEach((x,i)=>{cap(x*.7,hip+1,3,x,hip+5,3.4,PN,{b:.12,sep:i});cap(x,hip+6,2.9,x,hip+16,2.1,PN,{sep:i});shoeFront(x,hip+20,SH)})}
  DXX=Math.round(sx);DYY=-by-(q.st||0);
  const arms=()=>{if(q.hands)q.hands.forEach(([hx,hy],i)=>{const s=i?1:-1,ox=s*(b.sh-.6),oy=-33.4,ex=q.el?q.el[i][0]:(ox+hx-DXX)/2+s*(3+Math.abs(hx-ox)*.06),ey=q.el?q.el[i][1]:(oy+hy-DYY)/2+2.4;line2(ox,oy+3,1.9,ex,ey,2,hx-DXX,hy-DYY,1.6,SL);cap(ox,oy,2.4,ex,ey,2.1,SL);cap(ex,ey,2.1,mix(ex,hx-DXX,.8),mix(ey,hy-DYY,.8),1.8,SL);if(P.style==='suit')ell(mix(ex,hx-DXX,.88),mix(ey,hy-DYY,.88),1.7,1.7,ramp(P.shirt,1));hand(hx-DXX,hy-DYY,S)});
    else[[-1,q.A[0],q.A[1]],[1,q.A[2],q.A[3]]].forEach(([s,u,f],i)=>{const ox=s*(b.sh-.7),oy=-33.4,ex=ox+s*(.9+Math.sin(u)*8),ey=oy+Math.cos(u)*8,hx=ex+s*Math.sin(f)*7.4,hy=ey+Math.cos(f)*7.4,dd=back?-0:0;
      line2(ox,oy+3,1.9,ex,ey,2,hx,hy,1.6,SL);cap(ox,oy,2.3,ex,ey,2,SL,{d:dd});if(P.style==='casual'){cap(ex,ey,1.8,hx,hy,1.5,S);cap(ox,oy,2.4,mix(ox,ex,.8),mix(oy,ey,.8),2.3,SL)}else{cap(ex,ey,2,mix(ex,hx,.8),mix(ey,hy,.8),1.8,SL);if(P.style==='suit')ell(mix(ex,hx,.88),mix(ey,hy,.88),1.7,1.7,ramp(P.shirt,1))}
      hand(hx,hy,S);if(i){if(q.item)item(q.item,hx-1,hy);hd=[hx+DXX,hy+DYY]}})};
  const armsBehind=back&&!q.hands&&!q.behind;if(armsBehind)arms();
  torsoFront(P,b,q,back);if(!back)apronFront(P,b,q.fl);
  if(!armsBehind&&!(q.over))arms();
  const s0=[DXX,DYY];headFront(P,{...q,hx:q.hdx||0,hy:q.hdy||0},back);[DXX,DYY]=s0;
  if(q.over)arms();DXX=DYY=0;return hd}
/* a stage bow, seen from the house. The torso is drawn once and foreshortened by the real angle, the head pitches
   forward with it and the hair rolls over the face a row at a time, so no part of it switches on or off */
function bow(P,b){const B=body(P),S=ramp(P.skin),PN=ramp(P.pants),SH=ramp(P.shoe),SL=ramp(P.style==='casual'?P.coat:P.sleeve),hip=-B.leg-1,H=ramp(P.hair,1),an=b*1.1,cs=Math.cos(an),sn=Math.sin(an);
  DXX=DYY=0;torsoFront(P,B,{A:[0,0,0,0]},false);apronFront(P,B,0);const T=px.slice();px.fill(0);
  [-3,3].forEach((x,i)=>{cap(x*.86,hip+1,3.2,x,-3,2.2,PN,{sep:i});shoeFront(x,0,SH)});
  const top=-38,low=hip+4,len=low-top,sy=low-len*cs-sn*2,y0=Math.round(sy),grow=1+sn*.1;
  /* arm folded behind the back shows only as a sleeve edge */
  cap(-B.sh*grow+.4,sy+5*cs+1,2.4,-B.sh*grow-1.6,mix(sy+13,low-3,sn),2.1,SL);
  for(let y=y0;y<=low;y++){const v=(y-y0)/Math.max(1,low-y0),Y=Math.max(sn>.3?-35:-99,Math.round(top+v*len)),w=mix(grow,1,v);for(let x=-14;x<=14;x++){const X=Math.round(x/w),i=((Y+OY)*BW+X+OX)*4;if(T[i+3])put(x,y,[T[i]*(1-sn*.1*v),T[i+1]*(1-sn*.12*v),T[i+2]*(1-sn*.08*v)])}}
  /* the other arm crosses the waist */
  const ax=B.sh*grow-.4,ay=sy+5*cs+1,ex=B.sh+2.6,ey=mix(ay+8.5,low-5,sn*.7),hx=mix(B.sh+2,-2.5,Math.min(1,b*1.7)),hy=mix(ay+15.5,mix(ey,low-7,.6),Math.min(1,b*1.7));line2(ax,ay,2.4,ex,ey,2.2,hx,hy,1.8,SL);cap(ax,ay,2.5,ex,ey,2.2,SL);cap(ex,ey,2.2,mix(ex,hx,.84),mix(ey,hy,.84),1.9,SL);if(P.style==='suit')ell(mix(ex,hx,.88),mix(ey,hy,.88),1.7,1.7,ramp(P.shirt,1));hand(hx,hy,S);
  /* head */
  const hy0=sy-top+sn*sn*7.5;DYY=Math.round(hy0);const f=Math.round(sn*5);headFront(P,{face:sn<.52,ed:Math.min(2,f),blink:b>.35?1:0,mouth:b>.35?0:1,hs:0},false);
  if(b>.04){const y1=Math.round(mix(-48,-33,Math.min(1,sn*1.16)));ell(0,-45.4+sn*2.6,7.1,7.2+sn*.6,H,{y1,b:.04});if(sn<.62)for(let i=-5;i<=5;i++){const e=y1+(((i*7)%3+3)%3)-1;if(Math.abs(i)<5.6-Math.max(0,(e+41)*.55))put(i,e,H[1])}if(sn>.35){dot(1,-48+sn*3,H[3]);dot(-1,-47+sn*3,H[1]);dot(0,-46+sn*3,H[3]);dot(1,-45+sn*3,H[1])}}
  DXX=DYY=0}

/* ---- cache ---- */
const C=new Map();let ids=0;const IDS=new WeakMap();const pid=P=>{let i=IDS.get(P);if(!i){i=++ids;IDS.set(P,i)}return i};
/* the three layers of a sprite (colour, material, shadow) are written straight from the pixels, and old canvases are used again */
const OLD=[],mpx=new Uint8ClampedArray(BW*BH*4),mim=new ImageData(mpx,BW,BH),new1=()=>{const c=document.createElement('canvas');c.width=BW;c.height=BH;c.g=c.getContext('2d',{willReadFrequently:false});return c};
function bake(e){outline();const t=e||OLD.pop()||{c:new1(),m:new1(),k:new1()},m32=new Uint32Array(mpx.buffer),p32=new Uint32Array(px.buffer);t.c.g.putImageData(im,0,0);for(let i=0;i<m32.length;i++)m32[i]=p32[i]>>>24?0xffff0000:0;t.m.g.putImageData(mim,0,0);for(let i=0;i<m32.length;i++)m32[i]=p32[i]>>>24?0xff000000:0;t.k.g.putImageData(mim,0,0);return{c:t.c,m:t.m,k:t.k}}
const R2=v=>Math.round(v*5)/5,Q=v=>Math.round(v*10)/10;
/* a pose that is new every frame (playing, bowing) keeps one canvas of its own instead of filling the cache */
const LV=new WeakMap();function live(P,kind,q){let e=LV.get(P);px.fill(0);DXX=DYY=0;const hd=kind==='side'?side(P,q):kind==='bow'?bow(P,q.b):front(P,q,kind==='back');e=bake(e);e.hand=hd;LV.set(P,e);return e}
function get(P,kind,q){const key=pid(P)+kind+JSON.stringify(q);let e=C.get(key);if(e){C.delete(key);C.set(key,e);return e}
  if(C.size>560){let n=0;for(const[k,e]of C){C.delete(k);if(OLD.length<200)OLD.push(e);if(++n>180)break}}
  px.fill(0);DXX=DYY=0;const hd=kind==='side'?side(P,q):kind==='bow'?bow(P,q.b):front(P,q,kind==='back');e=bake();e.hand=hd;C.set(key,e);return e}
/* draw anything with the same brushes and outline, straight onto another canvas */
function paint(g,fn){px.fill(0);DXX=DYY=0;fn({cap,ell,box,dot,put,has,ramp,rows});outline();g.putImageData(im,0,0)}
window.AZPeople={get,live,paint,ox:OX,oy:OY,w:BW,h:BH,ramp,body,q:Q,q2:R2,size:()=>C.size,forget(P){IDS.delete(P);delete P.__b}};
})();
