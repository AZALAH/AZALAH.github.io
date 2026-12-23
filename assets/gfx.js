/* Lighting and post-processing for the gallery. WebGL2, no dependencies.
   The game draws flat, unlit pixel art to a 2D canvas. This file lights it one art pixel at a time,
   then adds reflections, light beams, dust, bloom and a colour grade.
   If WebGL2 is missing, create() returns null and the game keeps its 2D lighting. */
(function(){'use strict';
const VS=`#version 300 es
in vec2 a;out vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}`;
const HEAD=`#version 300 es
precision highp float;in vec2 v;`;
/* light buffer: one texel per art pixel */
const LIGHT=HEAD+`
layout(location=0) out vec4 oL;layout(location=1) out vec4 oV;
uniform sampler2D uA,uM;uniform vec2 uRes,uCam,uOrg,uSize;uniform float uS,uT,uRelief,uDust,uHaze;
uniform vec3 uAmb,uAmbLo;uniform int uN,uB;uniform vec4 uL[40],uLC[40],uBA[12],uBW[12],uBC[12];
vec2 auv(vec2 p){return (p-uCam)*uS/uRes;}
float lum(vec2 p){return dot(texture(uA,auv(p)).rgb,vec3(.3,.59,.11));}
float act(vec2 p){return texture(uM,(p-uOrg)/uSize).b;}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){
  vec2 p=uOrg+floor(v*uSize)+.5;vec4 m=texture(uM,(p-uOrg)/uSize);
  float k=uRelief*clamp(1.-m.r*2.,0.,1.)*(m.b>.5?.75:1.);
  float dx=lum(p+vec2(1,0))-lum(p-vec2(1,0)),dy=lum(p+vec2(0,1))-lum(p-vec2(0,1));
  vec3 n=normalize(vec3(-dx*k,-dy*k,1.));
  vec2 rim=vec2(0.);if(m.b>.5)rim=-vec2(act(p+vec2(1,0))-act(p-vec2(1,0)),act(p+vec2(0,1))-act(p-vec2(0,1)));
  float up=clamp((p.y-24.)/150.,0.,1.);
  vec3 L=mix(uAmb,uAmbLo,up)*(.86+.14*n.z-.10*n.y),V=vec3(0.),R=vec3(0.),near=vec3(0.);
  for(int i=0;i<40;i++){if(i>=uN)break;vec4 l=uL[i],c=uLC[i];vec2 d=l.xy-p;float r=length(d);if(r>=l.z)continue;
    float q=1.-r/l.z,a=q*q*(3.-2.*q);vec3 dir=normalize(vec3(d,c.w));float nl=max(dot(n,dir),0.);
    vec3 e=c.rgb*l.w;L+=e*a*(.35+.95*nl);near+=e*a;
    if(m.b>.5)R+=e*a*max(dot(rim,normalize(d+vec2(0.,-.01))),0.);
    float s=1.-min(r/(l.z*.62),1.);V+=e*s*s*s*uHaze;}
  for(int i=0;i<12;i++){if(i>=uB)break;vec4 b=uBA[i],w=uBW[i];vec2 ab=b.zw-b.xy;float len=length(ab);vec2 dr=ab/len,pa=p-b.xy;float t=dot(pa,dr)/len;if(t<0.||t>1.)continue;
    float pd=dot(pa,vec2(-dr.y,dr.x)),hw=mix(w.x,w.y,t),x=abs(pd)/hw;if(x>=1.)continue;
    float e=(1.-x*x);e*=e;e=mix(e,smoothstep(1.,.82,x),w.w);
    float st=.78+.22*sin(pd/hw*9.+uT*.25+float(i)*2.1)*sin(pd/hw*4.-uT*.17);
    float f=mix(1.,1.-t,.75)*smoothstep(0.,.03,t);vec3 c=uBC[i].rgb*w.z*e;V+=c*f*st*uBC[i].w;L+=c*(.35+.9*t);near+=c*.8;}
  if(uDust>0.){vec2 g=p+vec2(sin(uT*.21+p.y*.02)*5.,-uT*2.2);vec2 ce=floor(g/17.);vec2 o=vec2(h2(ce),h2(ce+7.3))*15.;vec2 q=floor(g-ce*17.)-floor(o);
    if(h2(ce+3.1)>.55&&q.x==0.&&q.y==0.)V+=near*uDust*(.5+.5*sin(uT*1.3+h2(ce)*40.));}
  L+=R*1.1;float pk=max(L.r,max(L.g,L.b)),lim=m.b>.5?1.12:1.45;if(pk>lim)L*=(lim+(pk-lim)/(1.+(pk-lim)*1.6))/pk;   /* soft ceiling, so lamps never burn a face out */
  oL=vec4(L,1.);oV=vec4(V,1.);
}`;
const COMP=HEAD+`
out vec4 o;uniform sampler2D uA,uE,uM,uLt,uV,uBl;uniform vec2 uRes,uCam,uOrg,uSize;
uniform float uS,uT,uFloor,uFeet,uRef,uRip,uBloom,uVig,uPass,uExp,uSat,uFlat,uFlash;uniform vec3 uLift,uGain;
vec3 lin(vec3 c){return c*(c*(c*.305306+.682171)+.012523);}   /* sRGB decode */
vec3 lit(vec2 p){vec2 q=(p-uCam)*uS/uRes;vec3 a=lin(texture(uA,q).rgb);vec2 g=(p-uOrg)/uSize;vec3 l=texture(uLt,g).rgb;
  a=mix(a*l,a,max(uFlat,smoothstep(.55,1.,texture(uM,g).r)));vec4 e=texture(uE,q);a=mix(a,lin(e.rgb/max(e.a,.001))*1.12,e.a);return a;}
void main(){vec2 fr=vec2(v.x,1.-v.y)*uRes;vec2 p=uCam+fr/uS;vec2 g=(p-uOrg)/uSize;
  vec3 c=lit(p);vec4 m=texture(uM,g);
  if(uRef>0.&&p.y>uFloor&&m.g>.02&&m.b<.5){float yl=p.y<uFeet?uFloor:uFeet;float d=p.y-yl;vec2 ip=floor(p);
    float rp=uRip*sin(ip.y*1.7+uT*2.)*sin(ip.y*.6-uT*1.3);
    vec2 q=vec2(p.x+rp*(1.+d*.05),2.*yl-p.y);vec3 r=lit(q)*.6+lit(q+vec2(1.5,-1.))*.2+lit(q-vec2(1.5,1.))*.2;
    float f=uRef*m.g*exp(-d*(p.y<uFeet?.045:.03));c=mix(c,r*(.75+.5*c),f*.75)+r*f*.22;}
  c+=texture(uV,g).rgb*(1.-uFlat);
  if(uPass<.5){o=vec4(max(c-vec3(.55),0.)*1.1+texture(uE,(p-uCam)*uS/uRes).rgb*.2,1.);return;}
  c+=texture(uBl,vec2(v.x,v.y)).rgb*uBloom;c*=uExp;
  float lu=dot(c,vec3(.25,.65,.1));c=mix(vec3(lu),c,uSat);c=c*uGain+uLift*(1.-clamp(lu*2.5,0.,1.));
  vec3 x=max(c-.68,0.);c=min(c,.68)+x/(1.+x*2.6);
  vec2 q=(v-.5)*vec2(1.,.92);c*=1.-uVig*smoothstep(.12,.62,dot(q,q)*1.6);
  c=pow(max(c,0.),vec3(1./2.15));c+=uFlash;
  float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));o=vec4(c+(n-.5)/200.,1.);
}`;
const DOWN=HEAD+`out vec4 o;uniform sampler2D uX;uniform vec2 uP;void main(){vec3 c=texture(uX,v).rgb*.25;
 c+=(texture(uX,v+uP*vec2(1,1)).rgb+texture(uX,v+uP*vec2(-1,1)).rgb+texture(uX,v+uP*vec2(1,-1)).rgb+texture(uX,v+uP*vec2(-1,-1)).rgb)*.1875;o=vec4(c,1.);}`;
const UP=HEAD+`out vec4 o;uniform sampler2D uX;uniform vec2 uP;uniform float uK;void main(){vec3 c=texture(uX,v).rgb*4.;
 c+=(texture(uX,v+uP*vec2(1,0)).rgb+texture(uX,v-uP*vec2(1,0)).rgb+texture(uX,v+uP*vec2(0,1)).rgb+texture(uX,v-uP*vec2(0,1)).rgb)*2.;
 c+=texture(uX,v+uP).rgb+texture(uX,v-uP).rgb+texture(uX,v+uP*vec2(1,-1)).rgb+texture(uX,v+uP*vec2(-1,1)).rgb;o=vec4(c/16.*uK,1.);}`;

function create(out){
  const gl=out.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'high-performance',desynchronized:false});if(!gl)return null;
  const HF=!!gl.getExtension('EXT_color_buffer_float')||!!gl.getExtension('EXT_color_buffer_half_float');if(!HF)return null;
  let lost=false;out.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true});
  function prog(fs){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}
    gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
    const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a.replace('[0]','')]=gl.getUniformLocation(p,a)}return{p,u}}
  let PL,PC,PD,PU;try{PL=prog(LIGHT);PC=prog(COMP);PD=prog(DOWN);PU=prog(UP)}catch(e){console.warn('gfx off:',e.message);return null}
  const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const tex=(f)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t};
  const tA=tex(gl.NEAREST),tE=tex(gl.NEAREST),tM=tex(gl.NEAREST);
  const target=(f)=>({t:tex(f),w:0,h:0,f:gl.createFramebuffer()});
  const alloc=(o,w,h)=>{if(o.w===w&&o.h===h)return;o.w=w;o.h=h;gl.bindTexture(gl.TEXTURE_2D,o.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null)};
  const L0={t:tex(gl.NEAREST),v:tex(gl.LINEAR),w:0,h:0,f:gl.createFramebuffer()},BL=[0,1,2,3,4].map(()=>target(gl.LINEAR));
  const bind=(u,t,i,p)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(p.u[u],i)};
  const la=new Float32Array(160),lc=new Float32Array(160),ba=new Float32Array(48),bw=new Float32Array(48),bc=new Float32Array(48);
  const up=(t,c)=>{gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c)};
  const tri=()=>gl.drawArrays(gl.TRIANGLES,0,3);
  return{gl,get lost(){return lost},render(q){if(lost)return;const W=q.W,H=q.H;if(out.width!==W||out.height!==H){out.width=W;out.height=H}
    gl.disable(gl.BLEND);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);up(tA,q.albedo);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);up(tE,q.emis);up(tM,q.mat);
    const mw=q.mat.width,mh=q.mat.height;
    if(L0.w!==mw||L0.h!==mh){L0.w=mw;L0.h=mh;for(const t of[L0.t,L0.v]){gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,mw,mh,0,gl.RGBA,gl.HALF_FLOAT,null)}
      gl.bindFramebuffer(gl.FRAMEBUFFER,L0.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,L0.t,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT1,gl.TEXTURE_2D,L0.v,0);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1])}
    const common=p=>{gl.useProgram(p.p);const u=p.u;gl.uniform2f(u.uRes,W,H);gl.uniform2f(u.uCam,q.cx,q.cy);gl.uniform2f(u.uOrg,q.ox,q.oy);gl.uniform2f(u.uSize,mw,mh);gl.uniform1f(u.uS,q.S);gl.uniform1f(u.uT,q.t)};
    /* light */
    common(PL);let u=PL.u;gl.bindFramebuffer(gl.FRAMEBUFFER,L0.f);gl.viewport(0,0,mw,mh);bind('uA',tA,0,PL);bind('uM',tM,1,PL);
    gl.uniform1f(u.uRelief,q.relief);gl.uniform1f(u.uDust,q.dust);gl.uniform1f(u.uHaze,q.haze);gl.uniform3fv(u.uAmb,q.amb);gl.uniform3fv(u.uAmbLo,q.ambLo||q.amb);
    const n=Math.min(40,q.lights.length);for(let i=0;i<n;i++){const l=q.lights[i];la.set([l.x,l.y,l.r,l.i],i*4);lc.set([l.c[0],l.c[1],l.c[2],l.z||22],i*4)}
    const b=Math.min(12,q.beams.length);for(let i=0;i<b;i++){const z=q.beams[i];ba.set([z.x0,z.y0,z.x1,z.y1],i*4);bw.set([z.w0,z.w1,z.i,z.hard||0],i*4);bc.set([z.c[0],z.c[1],z.c[2],z.v===undefined?.5:z.v],i*4)}
    gl.uniform1i(u.uN,n);gl.uniform1i(u.uB,b);gl.uniform4fv(u.uL,la);gl.uniform4fv(u.uLC,lc);gl.uniform4fv(u.uBA,ba);gl.uniform4fv(u.uBW,bw);gl.uniform4fv(u.uBC,bc);tri();
    /* bright pass, then a blur pyramid */
    const G=q.grade,comp=(ps)=>{common(PC);const u=PC.u;bind('uA',tA,0,PC);bind('uE',tE,1,PC);bind('uM',tM,2,PC);bind('uLt',L0.t,3,PC);bind('uV',L0.v,4,PC);bind('uBl',ps?BL[0].t:tM,5,PC);
      gl.uniform1f(u.uFloor,q.floor);gl.uniform1f(u.uFeet,q.feet);gl.uniform1f(u.uRef,q.reflect);gl.uniform1f(u.uRip,q.ripple||0);gl.uniform1f(u.uBloom,G.bloom);gl.uniform1f(u.uVig,G.vig);gl.uniform1f(u.uPass,ps);gl.uniform1f(u.uExp,G.exp);gl.uniform1f(u.uSat,G.sat);gl.uniform1f(u.uFlat,q.flat||0);gl.uniform1f(u.uFlash,q.flash||0);gl.uniform3fv(u.uLift,G.lift);gl.uniform3fv(u.uGain,G.gain);tri()};
    let w=Math.max(8,W>>2),h=Math.max(8,H>>2);for(const o of BL){alloc(o,Math.max(2,w),Math.max(2,h));gl.bindFramebuffer(gl.FRAMEBUFFER,o.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,o.t,0);w>>=1;h>>=1}
    const to=o=>{gl.bindFramebuffer(gl.FRAMEBUFFER,o.f);gl.viewport(0,0,o.w,o.h)};
    to(BL[0]);comp(0);
    gl.useProgram(PD.p);for(let i=1;i<BL.length;i++){to(BL[i]);bind('uX',BL[i-1].t,0,PD);gl.uniform2f(PD.u.uP,1/BL[i-1].w,1/BL[i-1].h);tri()}
    gl.useProgram(PU.p);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);for(let i=BL.length-2;i>=0;i--){to(BL[i]);bind('uX',BL[i+1].t,0,PU);gl.uniform2f(PU.u.uP,1/BL[i+1].w,1/BL[i+1].h);gl.uniform1f(PU.u.uK,.8);tri()}gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);comp(1);
  }}}
window.AZGfx={create};
})();
