const TAU = Math.PI * 2;
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
const OR='244,123,32', AM='249,163,64';
const sprite=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.25,'rgba(255,190,110,.8)');gr.addColorStop(1,'rgba(244,123,32,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return c})();
function bg(g,W,H,th){g.globalCompositeOperation='source-over';g.fillStyle=th==='light'?'#f4f2ed':'#06070a';g.fillRect(0,0,W,H);g.globalCompositeOperation=th==='light'?'multiply':'lighter';}
const S={};

S.flow=(g,W,H,p,th)=>{bg(g,W,H,th);const ink=th==='light'?'17,18,20':'255,255,255';
 for(let r=0;r<12;r++){g.beginPath();for(let i=0;i<=170;i++){const u=i/170;const x=u*W*1.1-W*.05;
  const y=H*.54+Math.sin(TAU*(u*1.3+p+r*.06))*H*.17*(.55+r*.04)+Math.sin(TAU*(u*2.7-2*p+r*.1))*H*.06+(r-5.5)*H*.02*Math.sin(TAU*(u*.8+p));
  i?g.lineTo(x,y):g.moveTo(x,y);}
  g.strokeStyle=r%3===0?`rgba(${OR},${th==='light'?.8:.7})`:`rgba(${ink},${th==='light'?.28:.22})`;g.lineWidth=r%3===0?1.8:1;g.stroke();}
 const R=rng(7);for(let k=0;k<320;k++){const r=Math.floor(R()*12),u=R();const x=u*W*1.1-W*.05;
  const y=H*.54+Math.sin(TAU*(u*1.3+p+r*.06))*H*.17*(.55+r*.04)+Math.sin(TAU*(u*2.7-2*p+r*.1))*H*.06+(r-5.5)*H*.02*Math.sin(TAU*(u*.8+p));
  const tw=.5+.5*Math.sin(TAU*(p*(1+k%3)+R()));const s=2+tw*3;
  if(th==='light'){g.fillStyle=`rgba(${OR},${.35+tw*.5})`;g.beginPath();g.arc(x,y,s*.6,0,TAU);g.fill();}
  else{g.globalAlpha=.3+tw*.7;g.drawImage(sprite,x-s*3,y-s*3,s*6,s*6);g.globalAlpha=1;}}};

S.orbit=(g,W,H,p,th)=>{bg(g,W,H,th);const cx=W*.68,cy=H*.5,R0=H*.34,N=900,a=p*TAU,tx=.45;
 const proj=(x,y,z)=>{const c=Math.cos(a),s=Math.sin(a);let X=x*c+z*s,Z=-x*s+z*c;const ct=Math.cos(tx),st=Math.sin(tx);let Y=y*ct-Z*st;Z=y*st+Z*ct;const f=1.8/(2.4-Z);return[cx+X*R0*f,cy+Y*R0*f,Z];};
 const gr=g.createRadialGradient(cx,cy,0,cx,cy,R0*1.6);gr.addColorStop(0,`rgba(${OR},${.28+.08*Math.sin(a)})`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,W,H);
 for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),th2=i*2.399963;const[x,yy,z]=proj(Math.cos(th2)*r,y,Math.sin(th2)*r);
  const d=(z+1)/2,s=1+d*2.4;g.globalAlpha=.15+d*.85;g.fillStyle=d>.7?`rgb(${AM})`:`rgb(${OR})`;g.fillRect(x-s/2,y===0?yy:yy-s/2,s,s);}
 g.globalAlpha=1;
 for(let k=0;k<3;k++){g.beginPath();for(let i=0;i<=160;i++){const t=i/160*TAU;const x=Math.cos(t)*(1.25+k*.18),z=Math.sin(t)*(1.25+k*.18);
  const rot=a*(k%2?-1:1)*(k+1)+k;const xr=x*Math.cos(rot),yr=x*Math.sin(rot)*.35*(k+1),zr=z;const[px,py]=proj(xr,yr+z*.15*(k-1),zr);i?g.lineTo(px,py):g.moveTo(px,py);}
  g.strokeStyle=`rgba(255,255,255,${.22-k*.04})`;g.lineWidth=1;g.stroke();}};

S.pulse=(g,W,H,p,th)=>{bg(g,W,H,th);const cx=W*.7,cy=H*.55;
 for(let i=0;i<16;i++){const x=i/16*W;g.strokeStyle='rgba(255,255,255,.05)';g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke();}
 for(let k=0;k<14;k++){const s=((k/14)+p)%1,r=s*W*.62,al=Math.pow(1-s,1.6)*Math.min(1,s/.06);
  g.beginPath();g.ellipse(cx,cy,r,r*.42,0,0,TAU);g.strokeStyle=`rgba(${OR},${al*.9})`;g.lineWidth=1+(1-s)*2;g.stroke();
  if(k%4===0){g.beginPath();g.ellipse(cx,cy,r*.985,r*.42*.985,0,0,TAU);g.strokeStyle=`rgba(255,255,255,${al*.35})`;g.lineWidth=1;g.stroke();}}
 const gr=g.createRadialGradient(cx,cy,0,cx,cy,H*.35);gr.addColorStop(0,`rgba(${OR},${.5+.15*Math.sin(TAU*p)})`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,W,H);
 for(let i=0;i<60;i++){const t=i/60*TAU+p*TAU;g.strokeStyle=`rgba(255,255,255,${i%5?.2:.7})`;const r1=H*.44,r2=r1+(i%5?8:18);
  g.beginPath();g.moveTo(cx+Math.cos(t)*r1*1.6,cy+Math.sin(t)*r1*.67);g.lineTo(cx+Math.cos(t)*r2*1.6,cy+Math.sin(t)*r2*.67);g.stroke();}};

S.beams=(g,W,H,p,th)=>{bg(g,W,H,th);const R=rng(21);
 for(let i=0;i<110;i++){const x=R()*W,sp=1+Math.floor(R()*3),y0=R(),len=60+R()*260,w=R()<.2?2:1,hot=R()<.35;
  const y=((y0+p*sp)%1)*(H+len)-len;const gr=g.createLinearGradient(0,y-len,0,y);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,hot?`rgba(${OR},.9)`:'rgba(255,255,255,.55)');
  g.fillStyle=gr;g.fillRect(x,y-len,w,len);g.globalAlpha=.9;g.drawImage(sprite,x-6,y-6,12+w*2,12+w*2);g.globalAlpha=1;}
 const gr=g.createLinearGradient(0,H*.7,0,H);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,`rgba(${OR},.35)`);g.fillStyle=gr;g.fillRect(0,0,W,H);};

S.embers=(g,W,H,p,th)=>{bg(g,W,H,th);const R=rng(33);
 const gr=g.createRadialGradient(W*.5,H*1.15,0,W*.5,H*1.15,H*.9);gr.addColorStop(0,`rgba(${OR},${.5+.1*Math.sin(TAU*p)})`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,W,H);
 for(let i=0;i<260;i++){const x0=R()*W,y0=R(),k=1+Math.floor(R()*3),m=1+Math.floor(R()*2),ph=R(),sz=2+R()*5;
  const y=H-((y0+p*k)%1)*H*1.15+H*.08,x=x0+Math.sin(TAU*(p*m+ph))*(20+sz*6);const fade=Math.min(1,(y/H)*1.6)*Math.min(1,(H-y)/60+.2);
  g.globalAlpha=Math.max(0,fade)*(.4+.6*Math.abs(Math.sin(TAU*(p*2+ph))));g.drawImage(sprite,x-sz*2,y-sz*2,sz*4,sz*4);}g.globalAlpha=1;};

S.terrain=(g,W,H,p,th)=>{bg(g,W,H,th);const hz=H*.46;
 const gr=g.createRadialGradient(W*.5,hz,0,W*.5,hz,W*.5);gr.addColorStop(0,`rgba(${OR},.55)`);gr.addColorStop(.35,`rgba(${OR},.14)`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,W,H);
 const ridge=x=>Math.max(0,Math.abs(x)*2.2-.32)**1.4*H*.55;
 for(let j=0;j<44;j++){const z=((j+p)/44),zz=Math.pow(z,2.1),y=hz+(H-hz)*zz;g.beginPath();
  for(let x=0;x<=W;x+=10){const xr=(x/W-.5);const yy=y-ridge(xr)*zz*.9;x?g.lineTo(x,yy):g.moveTo(x,yy);}
  g.strokeStyle=`rgba(${j%4===0?OR:'255,255,255'},${.12+zz*.55})`;g.lineWidth=.6+zz*1.4;g.stroke();}
 for(let k=-24;k<=24;k++){g.beginPath();g.moveTo(W/2,hz);const bx=W/2+k*W*.11;g.lineTo(bx,H);g.strokeStyle='rgba(255,255,255,.12)';g.lineWidth=1;g.stroke();}
 g.fillStyle=`rgba(${AM},.95)`;g.beginPath();g.arc(W/2,hz-6,16,0,TAU);g.fill();};

S.lattice=(g,W,H,p,th)=>{bg(g,W,H,th);const cols=64,rows=30;const pts=[];
 for(let j=0;j<rows;j++){const row=[];for(let i=0;i<cols;i++){const u=i/cols,v=j/rows;
  const z=Math.sin(TAU*(u*3+v*2-p))*16+Math.sin(TAU*(u*1.5-v*3+2*p))*10;
  const d=Math.pow(v,1.3);const x=W*(.5+(u-.5)*(1.05+v*.9)),y=H*(.32+d*.66)-z*(.4+v);row.push([x,y,z,v]);}pts.push(row);}
 for(let j=0;j<rows;j++){g.beginPath();pts[j].forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=`rgba(255,255,255,${.06+pts[j][0][3]*.2})`;g.lineWidth=1;g.stroke();}
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const[x,y,z,v]=pts[j][i];const t=(z+26)/52;const s=1+v*2.2+t*2;
  g.fillStyle=t>.62?`rgba(${AM},${.35+v*.6})`:`rgba(${OR},${.15+v*.5})`;g.fillRect(x-s/2,y-s/2,s,s);}};
module.exports=S;
if(typeof window!=='undefined')window.S=S;
