// Reading panels: large still type on solid colour. node motion/text.mjs -> assets/text/*.svg
// Every panel has a phone version (-m). *stars* mark the words to stress.
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const here=path.dirname(fileURLToPath(import.meta.url)),out=path.join(here,'../assets/text');fs.mkdirSync(out,{recursive:true});
const A=JSON.parse(fs.readFileSync(path.join(here,'fonts/advances.json'))),B='#2447ff',Y='#ffd91a',K='#04050b';
const face=(n,f)=>'@font-face{font-family:'+n+';src:url(data:font/woff2;base64,'+fs.readFileSync(path.join(here,'fonts',f+'.woff2')).toString('base64')+')}';
const css='<style>'+face('AX','ax')+face('AT','at')+face('JB','jb')+'.AX{font-family:AX,Arial Black,sans-serif}.AT{font-family:AT,Arial,sans-serif}.JB{font-family:JB,ui-monospace,monospace}</style>';
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const width=(s,f,z)=>[...s].reduce((a,c)=>a+(A[f][c.codePointAt(0)]??.6),0)*z;
// wrap to lines of [word, stressed]
function wrap(text,f,z,max){let on=false;const words=text.split(' ').map(w=>{let s=on;if(w.startsWith('*')){s=on=true;w=w.slice(1)}const m=w.match(/\*([.,:;]?)$/);let tail='';if(m){w=w.slice(0,-m[0].length);tail=m[1];on=false}return{w,s,tail}});
 const L=[[]];let x=0;for(const k of words){const n=width(k.w+k.tail,f,z),g=width(' ',f,z);if(x&&x+g+n>max){L.push([]);x=0}x+=(x?g:0)+n;L[L.length-1].push(k)}return L}
function block(text,f,z,lh,x,y,max,col,hi){const L=wrap(text,f,z,max);return{h:L.length*lh,svg:L.map((l,i)=>'<text class="'+f+'" x="'+x+'" y="'+(y+i*lh+z*.8).toFixed(1)+'" font-size="'+z+'" fill="'+col+'">'+l.map((k,j)=>{const sp=j?' ':'';return(k.s?(l[j-1]?.s?'<tspan fill="'+hi+'">'+sp:sp+'<tspan fill="'+hi+'">')+esc(k.w)+'</tspan>':sp+esc(k.w))+esc(k.tail)}).join('')+'</text>').join('')}}
const plain=s=>s.replace(/\*/g,'');
const save=(n,w,h,label,body)=>fs.writeFileSync(path.join(out,n+'.svg'),'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+Math.round(h)+'" width="'+w+'" height="'+Math.round(h)+'" role="img" aria-label="'+esc(label)+'">'+css+body+'</svg>');
const arrow=(x,y,s,c)=>'<path transform="translate('+x+' '+y+') scale('+s+')" d="M2 30L30 2M6 2H30V26" fill="none" stroke="'+c+'" stroke-width="6.5"/>';

// intro
const intro=["I'm *Mohamed Firas Berriri*, a final-year telecommunications engineering student at *ENIT* in Tunis, specialising in cloud.",'I build things that run: Kubernetes clusters, CI/CD pipelines, machine learning on a microcontroller, a modem made of sound.','6-month PFE in Cloud, DevOps or AI','From February or March 2027. Housing available in Lyon and Paris.'];
for(const m of[0,1]){const W=m?640:1200,p=m?36:48,z=m?44:50,z2=m?33:34,a=block(intro[0],'AT',z,z*1.2,p,p+4,W-2*p,'#fff',Y),b=block(intro[1],'AT',z2,z2*1.36,p,p+a.h+(m?28:26),W-2*p,'#fff',Y),y=p+a.h+b.h+(m?28:26)+p,
 c=block(intro[2],'AX',m?43:44,m?52:52,p,y+34,W-2*p,K,K),d=block(intro[3],'AT',z2,z2*1.34,p,y+34+c.h+10,W-2*p,K,K),H=y+34+c.h+10+d.h+30;
 save('intro'+(m?'-m':''),W,H,plain(intro.join(' ')),'<rect width="'+W+'" height="'+H+'" fill="'+B+'"/><rect y="'+y+'" width="'+W+'" height="'+(H-y)+'" fill="'+Y+'"/>'+a.svg+b.svg+c.svg+d.svg)}

// rows: [name, small line, text, link?]
function rows(file,list,start=0){for(const m of[0,1]){const W=m?640:1200;let y=0,s='';list.forEach(([name,sub,text,link],i)=>{const c=(i+start)%2?B:Y,ink=(i+start)%2?'#fff':K,p=m?32:28,bw=m?W:350,nz=m?40:32,inner=bw-2*p-(link&&m?50:0);
  let z=nz;while(Math.max(...name.split(' ').map(w=>width(w,'AX',z)))>inner)z--;
  if(m){const n=block(name,'AX',z,z*1.12,p,y+24,inner,ink,ink),u=block(sub,'JB',22,30,p,y+24+n.h+8,W-2*p,ink,ink),h1=24+n.h+8+u.h+16,t=block(text,'AT',33,45,p,y+h1+26,W-2*p,'#fff',Y),h=h1+26+t.h+34;
   s+='<rect y="'+y+'" width="'+W+'" height="'+h+'" fill="'+K+'"/><rect y="'+y+'" width="'+W+'" height="'+h1+'" fill="'+c+'"/>'+n.svg+u.svg+t.svg+(link?arrow(W-p-32,y+28,1,ink):'');y+=h}
  else{const n=block(name,'AX',z,z*1.12,p,0,inner,ink,ink),u=block(sub,'JB',18,25,p,0,inner,ink,ink),t=block(text,'AT',29,40,bw+36,0,W-bw-72-(link?46:0),'#fff',Y),h=Math.max(n.h+10+u.h,t.h)+56,g=(b,o)=>'<g transform="translate(0 '+(y+o).toFixed(1)+')">'+b.svg+'</g>',o=(h-n.h-10-u.h)/2;
   s+='<rect y="'+y+'" width="'+W+'" height="'+h+'" fill="'+K+'"/><rect y="'+y+'" width="'+bw+'" height="'+h+'" fill="'+c+'"/>'+g(n,o)+g(u,o+n.h+10)+g(t,(h-t.h)/2+2)+(link?arrow(W-64,y+28,1,Y):'');y+=h}
  if(i<list.length-1)y+=8});save(file+(m?'-m':''),W,y,list.map(r=>r[0]+', '+r[1]+'. '+plain(r[2])).join(' '),s)}}
export const projects={
 airwave:['Airwave','TypeScript, OFDM','Sends text between two phones through speaker and microphone, *even in airplane mode*. The modem is written from scratch.'],
 bazaar:['AgentBazaar','FastAPI, Dapr, k3s, Helm, Argo CD, Ansible','AI buyer agents negotiate with three sellers inside a signed spending limit. *9 microservices*, GitOps on k3s, push to production in *about 8 minutes*. Team of 2.'],
 chicago:['Chicago Forecast','Spark, FastAPI, Elasticsearch','Forecasts daily reported crimes for 77 areas. *Average error 2.41*, against 3.29 for "same day last week". A person approves every retraining.'],
 chess:['Chess Endgame AI','Reinforcement learning, Python, NumPy, JavaScript','*Play the lone king* against agents trained to mate you. The best Deep Q-Network mates in *58.3%* of 1,000 test games; the exact solver never misses.'],
 nids:['NIDS on a chip','Python, C, STM32','Intrusion detector compressed *about 400 times* to run on an STM32: *87.25% accuracy* in 100 KB of flash and 1 KB of RAM.'],
 olive:['OliveBranch','JavaScript, n8n, Qdrant','Finds public IT tenders, matches them with internal CVs and references, and *drafts an editable proposal* in PPTX or PDF.'],
 connect:['ENIT Connect','React, Express, PostgreSQL, Docker','*Career platform* for ENIT students, alumni and companies, with Docker and automated CI/CD.']};
Object.entries(projects).forEach(([k,r],i)=>rows('p-'+k,[[...r,1]],i));
rows('infra',[['NetDevOps security lab','GNS3, GitHub Actions, AWS. Nov to Dec 2026','*Network as code*: a pipeline deploys, configures and tests a 4-router OSPF lab, secured with pfSense and Suricata, monitored with Zabbix, linked to *AWS over WireGuard*.'],['SDN data center routing','OpenFlow, Mininet. In progress, team of 3','A Python controller that watches link load and *reroutes large flows* across a fat-tree network.']],1);
rows('experience',[['DRÄXLMAIER','Process Automation Intern. Jul to Aug 2026','Built a visitor and intern badge workflow from requirements to deployment, with status tracking and automatic emails. *Adopted company-wide.*'],['ACTIA','Research project (PFA2) with ENIT. Dec 2025 to May 2026','Put a network intrusion detector on an STM32, trained on 19M+ flows and tested with live traffic: *87.25% accuracy, 99.7% brute-force recall*.'],['L2T Sousse','Cloud Infrastructure Intern. Jun to Jul 2025','Deployed *multi-node Kubernetes clusters* with Kubespray and Ansible, plus HAProxy, RBAC and Network Policies. *Reused for a migration.*']]);
rows('more',[['Certified','2024 to 2026','*Fundamentals of MLOps* (KodeKloud), *CCNA: Introduction to Networks* (Cisco), *Efficient LLM Customization* (NVIDIA / DeepLearning.AI)'],['Leadership','ENIT','*Treasurer, IEEE Computer Society*. Co-organized IEEEXtreme, WIEAct and IEEE LUMEN. Member of Enactus, Golden Member of G2FOSS.'],['Languages','Spoken and written','Arabic (native), *French (B2)*, *English (B2)*, German (A2), Japanese (A1)']],1);
