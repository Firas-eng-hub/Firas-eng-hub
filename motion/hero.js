// Name -> spectrum flight -> vortex -> cluster -> vortex -> name. 12 s seamless loop.
SCENES.hero={W:1200,H:580,T:12,fps:24,init(F){
 const{W,H}=F,r=rng(7),N=this.N=46000,ROW=100,COL=300;this.ROW=ROW;this.COL=COL;
 const m=document.createElement('canvas');m.width=W;m.height=H;const x=m.getContext('2d');
 // the lockup: symbol on the left, name beside it. fill colours the name; mk false draws it all in one colour
 this.name=(x,s,fill,mk=true)=>{x.save();x.translate(W/2,H/2);x.scale(s,s);x.translate(-W/2,-H/2);
  const X=78,Y=142,D=99;x.strokeStyle=mk?TH.main:fill;x.lineWidth=9;x.beginPath();x.moveTo(X+3*D,Y);x.lineTo(X,Y);x.lineTo(X,Y+3*D);x.moveTo(X,Y+2*D);x.lineTo(X+2*D,Y+2*D);x.stroke();
  for(let r=0;r<4;r++)for(let c=0;c<4;c++){const on=TH.on(c,r);x.fillStyle=mk?(on?TH.hi:TH.main):fill;x.beginPath();x.arc(X+c*D,Y+r*D,on?25:8,0,TAU);x.fill()}
  x.fillStyle=fill;x.textAlign='left';x.textBaseline='alphabetic';x.font='200px AX';const q=200*672/x.measureText('Berriri').width;x.font=q+'px AX';x.fillText('Firas',470,118+q*.7);x.fillText('Berriri',470,464);x.restore()};
 this.name(x,1,TH.fg,false);const d=x.getImageData(0,0,W,H).data,px=[];for(let y=0;y<H;y+=1)for(let X=0;X<W;X+=1)if(d[(y*W+X)*4+3]>128)px.push(X,y);
 this.tx=new Float32Array(N);this.ty=new Float32Array(N);this.rn=new Float32Array(N*4);
 for(let i=0;i<N;i++){const k=(r()*px.length/2|0)*2;this.tx[i]=px[k];this.ty[i]=px[k+1];for(let j=0;j<4;j++)this.rn[i*4+j]=r()}
 // cluster: containers in a lattice
 this.cubes=[];for(let a=-3;a<=3;a++)for(let b=-1;b<=1;b++)for(let c=-3;c<=3;c++)if(r()<.82)this.cubes.push([a,b,c,r()<.2?1:0,r()]);
 this.E=[];for(let a=0;a<8;a++)for(const b of[1,2,4])if(!(a&b))this.E.push([a,a|b]);
 this.stars=Array.from({length:1500},()=>[r()*2-1,r()*2-1,r(),1+(r()*3|0),r()]);
 },
 height(x,z){const v=Math.abs(x);const n=noise(x*.55+40,z*.5);const p=Math.pow(noise(x*1.5+9,z*.9+5),4);return (Math.pow(n,2.2)*4.2+p*4)*smooth(clamp((v-.7)/5))+p*.5},
 tcam(t){const d=(t-2.4)*5.6;return{d,V:cam([Math.sin(t*1.5)*1.3,1.7+Math.sin(t*2.1)*.5,0],[Math.sin(t*1.5+.8)*1.6,1.35,8],Math.sin(t*1.5+.4)*-.16)}},
 ccam(t){const u=t-7.3,a=.5+u*1.25,R=mix(17,8.6,smooth(clamp(u/2.6)));return cam([Math.sin(a)*R,4.6-u*1.7,Math.cos(a)*R],[0,0,0],.12*Math.sin(u*2))},
 // e.g. weights of each state for a particle with its own delay
 pos(i,t,C,out){const q=this.rn,a=q[i*4],b=q[i*4+1],c=q[i*4+2],e=q[i*4+3],foc=C.foc,W=C.W,H=C.H,D=9;
  const nx=(this.tx[i]-W/2)/foc*D*C.s,ny=-(this.ty[i]-H/2)/foc*D*C.s;
  const disc=()=>{const R=.95+Math.pow(a,1.35)*5,w=t*(5.5/(.35+R*.55))+b*TAU,h=(c-.5)*.25*R*.4;const X=Math.cos(w)*R,Z=Math.sin(w)*R,ti=.42,ro=.35;const Y=h*Math.cos(ti)-Z*Math.sin(ti),Z2=h*Math.sin(ti)+Z*Math.cos(ti);return[X*Math.cos(ro)-Y*Math.sin(ro),X*Math.sin(ro)+Y*Math.cos(ro),8.2+Z2]};
  const terr=()=>{const row=i%this.ROW,k=(i/this.ROW|0),L=26;let zz=mod(row/this.ROW*L-C.d,L);if(k<this.COL){const x=(k/(this.COL-1)*2-1)*13;const wz=Math.round((zz+C.d)/L*this.ROW);return C.VT(x,this.height(x,wz*.26),zz)}const x=(b*2-1)*13;return C.VT(x,this.height(x,(zz+C.d)*.38)+mod(c*5+t*(1+e*2),5)*.9,mod(zz+a,L))};
  const clus=()=>{const Q=this.cubes[i%this.cubes.length],E=this.E[(i/this.cubes.length|0)%12],sp=C.sp,h=C.hs;const f=k=>[(k&1?h:-h),(k&2?h:-h),(k&4?h:-h)],p=f(E[0]),g=f(E[1]);return C.VC(Q[0]*sp+mix(p[0],g[0],b),Q[1]*sp+mix(p[1],g[1],b),Q[2]*sp+mix(p[2],g[2],b))};
  let A,B,w,sw=0,hot;const xr=this.tx[i]/W;
  if(t<3.75){const st=2.35+xr*.6+a*.15;w=seg01(t,st,st+.65);A=[nx,ny,D];if(w<=0){hot=1;B=A}else{B=terr();w=inOut(w);sw=1;hot=1-w*.75}}
  else if(t<5.9){w=0;A=B=terr();hot=.25}
  else if(t<7.2){const st=5.9+a*.35;w=inOut(seg01(t,st,st+.75));A=w<1?terr():0;B=disc();if(!A)A=B;sw=.35;hot=.25+w*.5*(1-a)}
  else if(t<9.6){const st=7.2+a*.12;w=outExpo(seg01(t,st,st+.8));A=w<1?disc():0;B=clus();if(!A)A=B;hot=.4*(1-w)}
  else if(t<10.72){const st=9.6+a*.25;w=inOut(seg01(t,st,st+.55));A=w<1?clus():0;B=disc();if(!A)A=B;sw=.3;hot=.2+w*.7*(1-a)}
  else{w=inExpo(seg01(t,10.72,11.0));A=w<1?disc():0;B=[nx,ny,D];if(!A)A=B;hot=.6+.4*w}
  const s=Math.sin(Math.PI*w)*sw,th=(b-.5)*TAU;out[0]=mix(A[0],B[0],w)+Math.cos(th+t)*s*2.2*c+s*1.5*(sw===1?1:0);out[1]=mix(A[1],B[1],w)+Math.sin(th*1.3+t)*s*2*e;out[2]=mix(A[2],B[2],w)-s*3*b;out[3]=hot},
 ctx(F,t){const foc=760,k=this.tcam(t),hit=t-11,imp=hit>=0?hit:t+1;const s=1+.16*Math.exp(-imp*7)-.0+ .018*(imp/3.4);const u=clamp((t-7.2)/2.4);
  return{foc,W:F.W,H:F.H,d:k.d,VT:k.V,VC:this.ccam(t),s:t<4||t>10.6?s:1,sp:mix(.8,2.1,outExpo(clamp(u*2.2))),hs:.52}},
 draw(F,t){const{W,H}=F,dt=1/24*.62,C0=this.ctx(F,t),t1=(t+dt),C1=this.ctx(F,t1),foc=C0.foc,p=[0,0,0,0],q=[0,0,0,0];
  // hyperspace streaks: always on, integer cycles so the loop closes
  const warp=t<2.4||t>11?.55:t<5.9?.5:1.1;for(const s of this.stars){const z0=1-mod(s[2]+t/12*s[3]*3,1),z1=z0-.012*s[3]*warp;if(z1<.02)continue;const X=s[0]*W*.5,Y=s[1]*H*.6;const c=s[4]<.12?YEL:BLUE;F.line(W/2+X/z0*.6,H/2+Y/z0*.6,W/2+X/z1*.6,H/2+Y/z1*.6,.5+.9*(1-z0),c,(1-z0)*.9*smooth(clamp((z0)/.15)))}
  // solid ridgelines, far to near
  const tw=seg01(t,3.2,3.8)*(1-seg01(t,5.9,6.25));if(tw>0){const L=26,R=this.ROW,K=this.COL,V=C0.VT;const rows=[];for(let r=0;r<R;r++)rows.push([mod(r/R*L-C0.d,L),r]);rows.sort((a,b)=>b[0]-a[0]);
   for(const[zz]of rows){if(zz<.5)continue;const wz=Math.round((zz+C0.d)/L*R)*.26,fade=smooth(clamp((L-zz)/9))*tw;let l=null;const seg=[];for(let k=0;k<K;k+=1){const x=(k/(K-1)*2-1)*13,h=this.height(x,wz),v=V(x,h,zz),b=V(x,-1.5,zz);if(v[2]<.15){l=null;continue}const P=[W/2+v[0]/v[2]*foc,H/2-v[1]/v[2]*foc],B=[W/2+b[0]/b[2]*foc,H/2-b[1]/b[2]*foc];if(l){if(Math.max(P[0],l[0][0])>-20&&Math.min(P[0],l[0][0])<W+20){F.poly([l[0],P,B,l[1]],BLUE,.004*fade,.93*tw);seg.push([l[0],P,h])}}l=[P,B]}
    for(const[a,b,h]of seg){const y=smooth(clamp((h-1.5)/2.2)),c=[mix(BLUE[0],YEL[0],y),mix(BLUE[1],YEL[1],y),mix(BLUE[2],YEL[2],y)];F.line(a[0],a[1],b[0],b[1],clamp(5/zz,.55,1.6),c,(.5+y*.9)*fade)}}}
  // containers
  const cw=seg01(t,7.45,7.8)*(1-seg01(t,9.6,9.85));if(cw>0){const V=C0.VC,sp=C0.sp,h=C0.hs;const cs=this.cubes.map(c=>[c,V(c[0]*sp,c[1]*sp,c[2]*sp)[2]]).sort((a,b)=>b[1]-a[1]);
   for(const[c,z]of cs){if(z<.9)continue;const f=k=>[c[0]*sp+(k&1?h:-h),c[1]*sp+(k&2?h:-h),c[2]*sp+(k&4?h:-h)];const v=[0,1,2,3,4,5,6,7].map(k=>V(...f(k)));if(v.some(a=>a[2]<.15))continue;const P=v.map(a=>[W/2+a[0]/a[2]*foc,H/2-a[1]/a[2]*foc]);const on=c[3]||mod(c[4]*4-t*1.6,4)<.35,col=on?YEL:BLUE,fd=clamp(1.5-z/14,.12,1)*cw;
    for(const[a,b,d,e,s]of[[0,1,3,2,.5],[4,5,7,6,.5],[0,1,5,4,.2],[2,3,7,6,1],[0,2,6,4,.7],[1,3,7,5,.7]]){const ar=(P[b][0]-P[a][0])*(P[d][1]-P[a][1])-(P[b][1]-P[a][1])*(P[d][0]-P[a][0]);F.poly([P[a],P[b],P[d],P[e]],col,(on?.42:.10)*s*fd*.5,.72*cw)}
    for(const[a,b]of this.E)F.line(P[a][0],P[a][1],P[b][0],P[b][1],clamp(6/z,.6,2.4),col,(on?1.5:.8)*fd)}}
  // particles as motion-blurred streaks
  const inName=(t<2.35||t>=11);const g=t>2.3&&t<3.9?1:t>=3.9&&t<5.9?.35:t>=7.8&&t<9.6?.35:.8;
  if(!inName)for(let i=0;i<this.N;i++){this.pos(i,t,C0,p);if(t<3.1&&p[3]===1)continue;this.pos(i,Math.min(t1,11.0),C1,q);if(p[2]<.2||q[2]<.2)continue;const x0=W/2+p[0]/p[2]*foc,y0=H/2-p[1]/p[2]*foc,x1=W/2+q[0]/q[2]*foc,y1=H/2-q[1]/q[2]*foc,l=Math.hypot(x1-x0,y1-y0);if(l>420)continue;const hh=p[3],rr=this.rn[i*4+2],y=clamp(hh*1.5-rr*.7);const w=clamp(6/p[2],.45,1.7);F.line(x0,y0,x1,y1,w,[mix(BLUE[0],YEL[0],y),mix(BLUE[1],YEL[1],y),mix(BLUE[2],YEL[2],y)],g*(t>10.72?.5:1)*1.5/(1+l*.13)*(t>5.9&&t<10.72&&(t<7.3||t>9.6)?.42:1)*clamp(1.4-p[2]/26,.1,1))}
  // vortex core
  const core=Math.max(seg01(t,6.3,7.15)*(t<7.2?1:0),seg01(t,10,10.72)*(t<11?1:0));if(core>0)F.line(W/2,H/2,W/2,H/2,mix(1,9,core*core),WHITE,2*core);
  // shockwaves
  for(const[t0,c,m]of[[7.2,BLUE,1],[11,YEL,1.3],[-1,YEL,1.3]]){const u=t-t0;if(u>0&&u<1.1){const R=outCubic(u/1.1)*900*m,n=140,i=Math.pow(1-u/1.1,2)*2;for(let k=0;k<n;k++){const a=k/n*TAU,b=(k+1)/n*TAU;F.line(W/2+Math.cos(a)*R,H/2+Math.sin(a)*R*.5,W/2+Math.cos(b)*R,H/2+Math.sin(b)*R*.5,3.5*(1-u/1.2)+.6,c,i)}}}
  F.flash=.75*Math.exp(-Math.max(0,t-7.2)*11)*(t>=7.2&&t<8?1:0)+.95*Math.exp(-Math.max(0,t-11)*9)*(t>=11?1:0);
  // crisp type
  const x=F.x;const shown=t>=11||t<3.15;if(shown){const imp=t>=11?t-11:t+1;x.save();
   if(t>2.3&&t<4){x.beginPath();const e=(t-2.35)/.6*W;for(let y=0;y<H;y+=5){const j=(hash(y,3)-.2)*110+Math.sin(y*.05)*24;x.rect(e+j,y,W*1.3,5)}x.clip()}
   if(imp<.5){const o=26*Math.exp(-imp*9);x.globalAlpha=.8;x.save();x.translate(-o,0);this.name(x,C0.s,TH.main,false);x.restore();x.save();x.translate(o,0);this.name(x,C0.s,TH.hi,false);x.restore();x.globalAlpha=1}
   const gl=mod((imp-.7)/1.5,10),gr=x.createLinearGradient(0,0,W,H*.5);if(gl<1){const c=mix(-.2,1.2,gl);for(const[o,l]of[[-.16,TH.fg],[0,TH.hi],[.05,TH.fg]])gr.addColorStop(clamp(c+o),l)}else gr.addColorStop(0,TH.fg);this.name(x,C0.s,gr);x.restore();
   const a=outCubic(seg01(imp,.25,.7))*(1-seg01(t<4?t:0,2.2,2.5));if(a>0){x.globalAlpha=a;for(const y of[0,H-72]){x.fillStyle=TH.bg;x.fillRect(0,y,W,72)}mono(x,29);x.fillStyle=TH.fg;x.textAlign='left';x.fillText('Mohamed Firas Berriri',45-(1-a)*60,46);x.textAlign='right';x.fillText('ENIT, Tunis',W-45+(1-a)*60,46);x.textAlign='left';x.fillText('Cloud, DevOps, AI',45-(1-a)*60,H-26);x.textAlign='right';x.fillStyle=TH.hi;x.fillText('Open to a 6-month PFE, Feb/Mar 2027',W-45+(1-a)*60,H-26);x.globalAlpha=1}}
  const word=(s,a,b)=>{if(t<a||t>b)return;const i=outExpo(seg01(t,a,a+.5)),o=inCubic(seg01(t,b-.3,b));x.save();big(x,140);const w=x.measureText(s).width+76;x.beginPath();x.rect(0,H-176,w*i*(1-o),146);x.clip();x.fillStyle=TH.bg;x.fillRect(0,H-176,w,146);x.textAlign='left';x.fillStyle=TH.fg;x.fillText(s,38,H-54);x.restore()};word('Telecom',3.6,6.0);word('Cloud',7.6,9.75);
 }};
