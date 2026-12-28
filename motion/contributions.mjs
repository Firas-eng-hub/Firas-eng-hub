// node motion/contributions.mjs contributions.json   -> assets/contributions.svg
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';import {head} from './graphics.mjs';const {hi,fg,panel}=globalThis.TH;
const cal=JSON.parse(fs.readFileSync(process.argv[2])).data.user.contributionsCollection.contributionCalendar;
const weeks=cal.weeks.slice(-53),W=1200,H=520,wx=18.6,wy=-3.6,dx=11,dy=12.5,ox=42,oy=372;
const days=weeks.flatMap((w,i)=>w.contributionDays.map(d=>({n:d.contributionCount,date:d.date,w:i,d:new Date(d.date+'T00:00:00Z').getUTCDay()})));
const max=Math.max(1,...days.map(d=>d.n)),active=days.filter(d=>d.n).length;
const rgb=(c,k=1)=>'rgb('+c.map(v=>Math.round(v*k)).join(',')+')';
let s=head(W,H,cal.totalContributions+' contributions in the last year','@keyframes f{0%,100%{transform:scaleY(.22)}50%{transform:scaleY(1)}}@keyframes t{0%,100%{transform:translateY(calc(var(--h)*-.22px))}50%{transform:translateY(calc(var(--h)*-1px))}}.f{animation:f 3.6s ease-in-out infinite;animation-delay:var(--d)}.t{animation:t 3.6s ease-in-out infinite;animation-delay:var(--d)}');
days.sort((a,b)=>a.d-b.d||b.w-a.w);const g=.84;
for(const q of days){const x=(ox+q.w*wx+q.d*dx).toFixed(1),y=(oy+q.w*wy+q.d*dy).toFixed(1),p=(a,b)=>(a*wx+b*dx).toFixed(1)+' '+(a*wy+b*dy).toFixed(1),top='M0 0L'+p(g,0)+'L'+p(g,g)+'L'+p(0,g)+'Z';
 if(!q.n){s+='<path transform="translate('+x+' '+y+')" d="'+top+'" fill="'+panel+'"/>';continue}
 const k=Math.sqrt(q.n/max),h=Math.round(16+k*160),c=k>.42?[255,Math.round(165+45*k),Math.round(120+70*k)]:[Math.round(110+70*k),Math.round(60+130*k),255],del=(-(q.w*.13+q.d*.16)%3.6).toFixed(2);
 s+='<g transform="translate('+x+' '+y+')"><g style="--h:'+h+';--d:'+del+'s"><g transform="matrix(1 '+(dy/dx).toFixed(4)+' 0 1 0 0)"><rect class="f" y="-'+h+'" width="'+(dx*g).toFixed(1)+'" height="'+h+'" fill="'+rgb(c,.38)+'"/></g><g transform="matrix(1 '+(wy/wx).toFixed(4)+' 0 1 '+(dx*g).toFixed(2)+' '+(dy*g).toFixed(2)+')"><rect class="f" y="-'+h+'" width="'+(wx*g).toFixed(1)+'" height="'+h+'" fill="'+rgb(c,.68)+'"/></g><path class="t" style="transform:translateY(-'+h+'px)" d="'+top+'" fill="'+rgb(c)+'"/></g></g>'}
s+='<text class="a" x="34" y="112" font-size="112" fill="'+fg+'">'+cal.totalContributions+'</text><text class="m" x="40" y="150" font-size="26" fill="'+hi+'">contributions in the last year</text><text class="m" x="40" y="182" font-size="21" fill="'+fg+'">'+active+' active days, best day '+max+'</text></svg>';
fs.writeFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)),'../assets/contributions.svg'),s);console.log('contributions.svg',(s.length/1024|0)+' KB');
