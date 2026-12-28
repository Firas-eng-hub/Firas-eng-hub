// Tiny film engine: capsules + polygons in HDR, bloom, crisp 2D text on top.
// Light is drawn in three inks (violet, copper, white) and coloured from theme.js at the end.
const V3=k=>'vec3('+[1,3,5].map(i=>(parseInt(TH[k].slice(i,i+2),16)/255).toFixed(4)).join(',')+')';
const BLUE=[1,0,0], YEL=[0,1,0], WHITE=[0,0,1], BG=TH.bg;
const TAU=Math.PI*2, clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x, mix=(a,b,t)=>a+(b-a)*t;
const seg01=(t,a,b)=>clamp((t-a)/(b-a)), smooth=t=>t*t*(3-2*t);
const inExpo=t=>t<=0?0:Math.pow(2,10*t-10), outExpo=t=>t>=1?1:1-Math.pow(2,-10*t);
const inOut=t=>t<.5?8*t*t*t*t:1-Math.pow(-2*t+2,4)/2, inCubic=t=>t*t*t, outCubic=t=>1-Math.pow(1-t,3);
const mod=(a,b)=>((a%b)+b)%b;
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hash(x,y){let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296}
function noise(x,y){const X=Math.floor(x),Y=Math.floor(y),u=smooth(x-X),v=smooth(y-Y);return mix(mix(hash(X,Y),hash(X+1,Y),u),mix(hash(X,Y+1),hash(X+1,Y+1),u),v)}
class Film{
 constructor(W,H){this.W=W;this.H=H;const c=this.c=document.createElement('canvas');c.width=W;c.height=H;document.body.append(c);
  const g=this.g=c.getContext('webgl2',{preserveDrawingBuffer:true,antialias:false,alpha:false});g.getExtension('EXT_color_buffer_float');g.getExtension('OES_texture_float_linear');
  this.t2=document.createElement('canvas');this.t2.width=W;this.t2.height=H;this.x=this.t2.getContext('2d');
  this.max=260000;this.S=new Float32Array(this.max*9);this.P=new Float32Array(600000*6);
  const vs='#version 300 es\n',fs='#version 300 es\nprecision highp float;';
  const prog=(v,f)=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(h));g.attachShader(p,h)}g.linkProgram(p);return p};
  this.pS=prog(vs+'layout(location=0)in vec4 a;layout(location=1)in float w;layout(location=2)in vec4 c;uniform vec2 R;out vec2 q;out float L;out float r;out vec4 C;void main(){vec2 d=a.zw-a.xy;float l=length(d);vec2 u=l>1e-4?d/l:vec2(1,0),n=vec2(-u.y,u.x);float e=w+1.;vec2 k=vec2(float(gl_VertexID&1),float(gl_VertexID>>1));q=vec2(mix(-e,l+e,k.x),mix(-e,e,k.y));L=l;r=w;C=c;vec2 p=a.xy+u*q.x+n*q.y;gl_Position=vec4(p/R*2.-1.,0,1);gl_Position.y*=-1.;}',
   fs+'in vec2 q;in float L;in float r;in vec4 C;out vec4 o;void main(){float d=length(vec2(q.x-clamp(q.x,0.,L),q.y));o=C*smoothstep(r+.7,r-.7,d);}');
  this.pP=prog(vs+'layout(location=0)in vec2 a;layout(location=1)in vec4 c;uniform vec2 R;out vec4 C;void main(){C=c;gl_Position=vec4(a/R*2.-1.,0,1);gl_Position.y*=-1.;}',fs+'in vec4 C;out vec4 o;void main(){o=C;}');
  const q=vs+'out vec2 v;void main(){v=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;gl_Position=vec4(v*2.-1.,0,1);}';
  this.pB=prog(q,fs+'in vec2 v;uniform sampler2D s;uniform vec2 d;out vec4 o;void main(){vec3 c=vec3(0);float t=0.;for(int i=-6;i<=6;i++){float w=exp(-float(i*i)/14.);c+=min(texture(s,v+d*float(i)).rgb,vec3(6.))*w;t+=w;}o=vec4(c/t,1);}');
  this.pF=prog(q,fs+'in vec2 v;uniform sampler2D s,b1,b2,b3,tx;uniform float fl,k;out vec4 o;void main(){vec3 c=texture(s,v).rgb*k;c+=(texture(b1,v).rgb*.35+texture(b2,v).rgb*.4+texture(b3,v).rgb*.45)*k;vec2 u=v-.5;c*=1.-dot(u,u)*.7;vec3 w=1.-exp(-c*1.7);c='+V3('bg')+';c=mix(c,mix('+V3('main')+','+V3('hot')+',smoothstep(.72,1.,w.r)),w.r);c=mix(c,mix('+V3('hi')+','+V3('hiHot')+',smoothstep(.8,1.,w.g)),w.g);c=mix(c,vec3(1.),w.b);c=mix(c,'+V3('hi')+',min(fl*.7,1.));vec4 t=texture(tx,vec2(v.x,1.-v.y));o=vec4(c*(1.-t.a)+t.rgb,1);}');
  const fbo=(w,h)=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA16F,w,h,0,g.RGBA,g.HALF_FLOAT,null);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);const f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);return{t,f,w,h}};
  this.main=fbo(W,H);this.bl=[2,5,12].map(d=>[fbo(W/d|0,H/d|0),fbo(W/d|0,H/d|0)]);
  this.tt=g.createTexture();g.bindTexture(g.TEXTURE_2D,this.tt);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
  this.e=g.createVertexArray();
  this.vS=g.createVertexArray();g.bindVertexArray(this.vS);this.bS=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,this.bS);g.bufferData(g.ARRAY_BUFFER,this.S.byteLength,g.DYNAMIC_DRAW);
  this.vP=g.createVertexArray();g.bindVertexArray(this.vP);this.bP=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,this.bP);g.bufferData(g.ARRAY_BUFFER,this.P.byteLength,g.DYNAMIC_DRAW);
  g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,24,0);g.enableVertexAttribArray(1);g.vertexAttribPointer(1,4,g.FLOAT,false,24,8);}
 begin(){this.n=0;this.m=0;this.cmd=[];this.gain=1;this.flash=0;this.k=1;const x=this.x;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.clearRect(0,0,this.W,this.H)}
 _c(k,at,ct){const l=this.cmd[this.cmd.length-1];if(l&&l[0]===k)l[2]+=ct;else this.cmd.push([k,at,ct])}
 // screen-space capsule; a=0 adds light, a=1 covers what is behind it
 line(x0,y0,x1,y1,w,c,i=1,a=0){if(i<.002&&!a||this.n>=this.max)return;const W=this.W,H=this.H;if(Math.max(x0,x1)<-40||Math.min(x0,x1)>W+40||Math.max(y0,y1)<-40||Math.min(y0,y1)>H+40)return;
  if(w<.6){i*=w/.6;w=.6}i*=this.gain;const o=this.n*9,S=this.S;S[o]=x0;S[o+1]=y0;S[o+2]=x1;S[o+3]=y1;S[o+4]=w;S[o+5]=c[0]*i;S[o+6]=c[1]*i;S[o+7]=c[2]*i;S[o+8]=a*this.gain;this._c(0,this.n++,1)}
 poly(pts,c,i=1,a=1){const P=this.P,g=this.gain;for(let k=1;k<pts.length-1;k++)for(const p of[pts[0],pts[k],pts[k+1]]){const o=this.m*6;P[o]=p[0];P[o+1]=p[1];P[o+2]=c[0]*i*g;P[o+3]=c[1]*i*g;P[o+4]=c[2]*i*g;P[o+5]=a*g;this._c(1,this.m++,1)}}
 end(){const g=this.g,{W,H}=this;g.bindFramebuffer(g.FRAMEBUFFER,this.main.f);g.viewport(0,0,W,H);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
  g.bindBuffer(g.ARRAY_BUFFER,this.bS);g.bufferSubData(g.ARRAY_BUFFER,0,this.S,0,this.n*9);g.bindBuffer(g.ARRAY_BUFFER,this.bP);g.bufferSubData(g.ARRAY_BUFFER,0,this.P,0,this.m*6);
  for(const[k,at,ct]of this.cmd){if(k){g.useProgram(this.pP);g.uniform2f(g.getUniformLocation(this.pP,'R'),W,H);g.bindVertexArray(this.vP);g.drawArrays(g.TRIANGLES,at,ct)}
   else{g.useProgram(this.pS);g.uniform2f(g.getUniformLocation(this.pS,'R'),W,H);g.bindVertexArray(this.vS);g.bindBuffer(g.ARRAY_BUFFER,this.bS);let o=at*36;[[0,4,0],[1,1,16],[2,4,20]].forEach(([l,s,f])=>{g.enableVertexAttribArray(l);g.vertexAttribPointer(l,s,g.FLOAT,false,36,o+f);g.vertexAttribDivisor(l,1)});g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,ct)}}
  g.disable(g.BLEND);g.bindVertexArray(this.e);g.useProgram(this.pB);g.activeTexture(g.TEXTURE0);let src=this.main;
  for(const[a,b]of this.bl){for(const[s,d,x,y]of[[src,a,1,0],[a,b,0,1]]){g.bindFramebuffer(g.FRAMEBUFFER,d.f);g.viewport(0,0,d.w,d.h);g.bindTexture(g.TEXTURE_2D,s.t);g.uniform2f(g.getUniformLocation(this.pB,'d'),x/d.w,y/d.h);g.drawArrays(g.TRIANGLES,0,3)}src=b}
  g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,W,H);g.useProgram(this.pF);[this.main.t,...this.bl.map(b=>b[1].t)].forEach((t,i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);g.uniform1i(g.getUniformLocation(this.pF,['s','b1','b2','b3'][i]),i)});
  g.activeTexture(g.TEXTURE4);g.bindTexture(g.TEXTURE_2D,this.tt);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,this.t2);g.uniform1i(g.getUniformLocation(this.pF,'tx'),4);
  g.uniform1f(g.getUniformLocation(this.pF,'fl'),this.flash);g.uniform1f(g.getUniformLocation(this.pF,'k'),this.k);g.drawArrays(g.TRIANGLES,0,3);g.activeTexture(g.TEXTURE0)}
}
// camera: returns view-space [x,y,z], z forward
function cam(eye,at,roll=0){let f=[at[0]-eye[0],at[1]-eye[1],at[2]-eye[2]],l=Math.hypot(...f);f=f.map(v=>v/l);let r=[f[2],0,-f[0]];l=Math.hypot(...r)||1;r=r.map(v=>v/l);const u=[f[1]*r[2]-f[2]*r[1],f[2]*r[0]-f[0]*r[2],f[0]*r[1]-f[1]*r[0]];const c=Math.cos(roll),s=Math.sin(roll);
 return(x,y,z)=>{x-=eye[0];y-=eye[1];z-=eye[2];const a=x*r[0]+y*r[1]+z*r[2],b=x*u[0]+y*u[1]+z*u[2];return[a*c-b*s,a*s+b*c,x*f[0]+y*f[1]+z*f[2]]}}
const proj=(F,foc)=>v=>[F.W/2+v[0]/v[2]*foc,(F.cy??F.H/2)-v[1]/v[2]*foc];
// solid label so type never competes with the motion behind it
function plate(x,t,px,y,h,col,right){const w=x.measureText(t).width,p=h*.32,X=right?px-w-p*2:px;x.textAlign='left';x.fillStyle=TH.bg;x.fillRect(X,y,w+p*2,h);x.fillStyle=col;x.textBaseline='middle';x.fillText(t,X+p,y+h*.54);x.textBaseline='alphabetic'}
function line3(F,V,foc,a,b,w,c,i=1,al=0){let p=V(...a),q=V(...b);const N=.08;if(p[2]<N&&q[2]<N)return;if(p[2]<N||q[2]<N){const t=(N-p[2])/(q[2]-p[2]),m=[mix(p[0],q[0],t),mix(p[1],q[1],t),N];if(p[2]<N)p=m;else q=m}
 const z=(p[2]+q[2])/2,P=proj(F,foc),A=P(p),B=P(q);F.line(A[0],A[1],B[0],B[1],Math.min(w*foc/z,9),c,i,al)}
const big=(x,s)=>{x.font=s+'px AX';x.textBaseline='alphabetic'},mono=(x,s)=>{x.font=s+'px JB';x.textBaseline='alphabetic'};
// standard panel caption: solid black floor, short fade above it
const capH=size=>size*.78+98;
function caption(F,title,sub,size=64,pad=30){const x=F.x;big(x,size);const tw=x.measureText(title).width;if(tw>F.W-pad*2)size*=(F.W-pad*2)/tw;const h=capH(size),y=F.H-h,g=x.createLinearGradient(0,y-46,0,y);g.addColorStop(0,TH.bg+'00');g.addColorStop(1,TH.bg);x.fillStyle=g;x.fillRect(0,y-46,F.W,47);x.fillStyle=TH.bg;x.fillRect(0,y,F.W,h);
 x.textAlign='left';big(x,size);x.fillStyle=TH.fg;x.fillText(title,pad-size*.05,F.H-pad-42);mono(x,29);x.fillStyle=TH.hi;x.fillText(sub,pad,F.H-pad+5)}
