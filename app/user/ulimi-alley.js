/* 울림이가 낮의 한옥 마을 골목을 달려오는 로딩 화면. ulimiAlley.html(문구, 작은 문구, 그림 주소) 로 넣으면 저절로 움직인다 */
window.ulimiAlley=(function(){
const CAM=1.6,W=2.9,ROAD=1.55,P=3.2,ZN=0.55,ZF=46,LOOP=5000,SPEED=1.9,HAZE=[223,233,239];
const STONE=[176,168,154],PLAS=[243,237,224],WOOD=[139,100,70],DARKW=[112,80,56],TILE=[86,92,101],TILE2=[66,70,78];
const T0=performance.now();let on=false;
const still=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const escH=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function draw(el,t){
 const cv=el.querySelector('canvas'),U=el.querySelector('img'),BAR=el.querySelector('.ua-bar b');
 const w=el.clientWidth,h=el.clientHeight;if(!cv||!w||!h)return;
 const dpr=Math.min(2,window.devicePixelRatio||1),cw=Math.round(w*dpr),ch=Math.round(h*dpr);
 if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch}
 const ctx=cv.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);
 const f=h*0.95,cx=w/2,cy=h*0.40;
 const drop=z=>z>7?-0.075*Math.pow(z-7,1.3):0;            // 멀리 갈수록 내리막
 const px=(X,Y,z)=>[cx+f*X/z,cy-f*(Y+drop(z)-CAM)/z];
 const mix=(c,z)=>{const k=Math.min(.6,Math.max(0,(z-12)/40));return `rgb(${c.map((v,i)=>Math.round(v+(HAZE[i]-v)*k)).join()})`};
 const quad=(X1,Y1,X2,Y2,z1,z2,c)=>{z1=Math.max(z1,ZN);if(z2<=z1)return;const a=px(X1,Y1,z1),b=px(X2,Y2,z1),c2=px(X2,Y2,z2),d=px(X1,Y1,z2);
  ctx.fillStyle=mix(c,(z1+z2)/2);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c2[0],c2[1]);ctx.lineTo(d[0],d[1]);ctx.closePath();ctx.fill()};
 const wall=(X,Y1,Y2,z1,z2,c)=>quad(X,Y1,X,Y2,z1,z2,c);
 const line=(p,q,z,c,lw)=>{ctx.strokeStyle=mix(c,z);ctx.lineWidth=Math.max(.5,lw*f/z);ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.stroke()};
 // 하늘·구름·먼 산·먼 마을
 const g=ctx.createLinearGradient(0,0,0,cy+20);g.addColorStop(0,'#86bde6');g.addColorStop(1,'#e2eef5');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 ctx.fillStyle='rgba(255,255,255,.9)';
 [[.16,.13,1],[.72,.09,.8],[.9,.22,.6],[.4,.05,.55]].forEach(([x,y,s])=>{const X=x*w,Y=y*h,r=26*s*h/340;ctx.beginPath();ctx.ellipse(X,Y,r*2.2,r*.8,0,0,7);ctx.ellipse(X-r*1.1,Y+r*.15,r*1.2,r*.62,0,0,7);ctx.ellipse(X+r*.9,Y-r*.35,r*1.2,r*.8,0,0,7);ctx.fill()});
 const hill=(base,amp,col,ph)=>{ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(0,h);for(let x=0;x<=w;x+=8)ctx.lineTo(x,base-amp*(Math.sin(x/w*5+ph)*.5+Math.sin(x/w*11+ph*2)*.25+.6));ctx.lineTo(w,h);ctx.fill()};
 hill(cy+12,h*.12,'#b7cdc4',1.3);hill(cy+30,h*.09,'#9dbaa6',2.6);
 for(let i=0;i<26;i++){const x=(i/25)*w+((i*37)%11)-5,y=cy+36+((i*53)%7),s=10+((i*29)%8);ctx.fillStyle='#7d8a90';ctx.beginPath();ctx.moveTo(x-s,y);ctx.quadraticCurveTo(x,y-s*.75,x+s,y);ctx.closePath();ctx.fill();ctx.fillStyle='#e8e2d4';ctx.fillRect(x-s*.7,y,s*1.4,s*.45)}
 // 박석길
 const off=(t/1000*SPEED)%(3*P);
 for(let z=ZF;z>ZN;z-=0.5){const z1=Math.max(ZN,z-0.5);quad(-W,0,W,0,z1,z,[214,207,193]);quad(-W,0,-ROAD,0,z1,z,[196,189,176]);quad(ROAD,0,W,0,z1,z,[196,189,176])}
 for(let z=0.7-(off%0.7)+ZN;z<ZF;z+=0.7){line(px(-ROAD,0,z),px(ROAD,0,z),z,[178,170,156],0.02);line(px(-W,0,z),px(-ROAD,0,z),z,[170,162,148],0.02);line(px(ROAD,0,z),px(W,0,z),z,[170,162,148],0.02)}
 for(let z=0.7-(off%0.7)+ZN-0.7,row=Math.floor(off/0.7);z<ZF;z+=0.7,row--){const sh=(row&1)?0.32:0;for(let x=-ROAD+0.32+sh;x<ROAD;x+=0.65)line(px(x,0,Math.max(z,ZN)),px(x,0,z+0.7),z+0.35,[184,176,162],0.015)}
 [-ROAD,ROAD].forEach(x=>line(px(x,0,ZN),px(x,0,ZF),20,[160,150,136],0.04));
 // 한옥 담과 지붕
 const house=(sg,z1,z2,k)=>{const X=sg*W;
  wall(X,0,0.7,z1,z2,STONE);for(const y of [0.23,0.46]){const a=Math.max(z1,ZN);line(px(X,y,a),px(X,y,z2),(a+z2)/2,[150,142,128],0.015)}
  wall(X,0.7,1.95,z1,z2,PLAS);
  if(k===1){const a=z1+1.0,b=z1+2.2;wall(X,0,1.95,a-0.12,b+0.12,DARKW);wall(X,0.05,1.85,a,(a+b)/2-0.02,WOOD);wall(X,0.05,1.85,(a+b)/2+0.02,b,WOOD)}
  else{const c=[132,132,138];
   for(const [a,b] of [[z1+0.4,z1+P/2-0.12],[z1+P/2+0.12,z2-0.25]]){wall(X,0.88,1.8,a,b,[228,221,206]);
    const box=(y1,y2,za,zb,lw)=>{za=Math.max(za,ZN);if(zb<=za)return;const m=(za+zb)/2;line(px(X,y1,za),px(X,y1,zb),m,c,lw);line(px(X,y2,za),px(X,y2,zb),m,c,lw);line(px(X,y1,za),px(X,y2,za),m,c,lw);line(px(X,y1,zb),px(X,y2,zb),m,c,lw)};
    box(0.98,1.7,a+0.12,b-0.12,0.018);box(1.14,1.54,a+0.36,b-0.36,0.018);box(1.27,1.41,a+0.58,b-0.58,0.016)}}
  wall(X,1.95,2.18,z1,z2,WOOD);wall(X,0.7,2.18,z1,z1+0.2,DARKW);
  quad(X,2.18,X-sg*0.6,2.4,z1,z2,[122,90,62]);for(let r=z1+0.15;r<z2;r+=0.3)if(r>ZN)line(px(X,2.18,r),px(X-sg*0.6,2.4,r),r,[96,70,48],0.03);
  quad(X+sg*1.9,3.45,X-sg*0.65,2.56,z1,z2,TILE);
  for(let i=1;i<5;i++){const s=i/5,xx=X-sg*0.65+sg*2.55*s,yy=2.56+0.89*s,a=Math.max(z1,ZN);line(px(xx,yy,a),px(xx,yy,z2),(a+z2)/2,TILE2,0.02)}
  quad(X-sg*0.6,2.4,X-sg*0.65,2.6,z1,z2,TILE2);const a=Math.max(z1,ZN);line(px(X+sg*1.9,3.45,a),px(X+sg*1.9,3.45,z2),(a+z2)/2,[60,64,70],0.09)};
 const tree=(sg,z)=>{if(z<ZN+0.3)return;const [x,y]=px(sg*(W+1.3),3.4,z),r=f*1.05/z;ctx.fillStyle=mix([96,138,80],z);ctx.beginPath();ctx.arc(x-r*.45,y+r*.2,r*.8,0,7);ctx.arc(x+r*.5,y+r*.25,r*.75,0,7);ctx.fill();ctx.fillStyle=mix([120,160,96],z);ctx.beginPath();ctx.arc(x,y-r*.2,r*.85,0,7);ctx.fill()};
 const segs=[];for(let k=-1;k*P<ZF+3*P;k++){const z1=k*P+((3*P-off)%(3*P))-3*P;if(z1+P>ZN&&z1<ZF)segs.push([z1,k])}
 segs.sort((a,b)=>b[0]-a[0]);
 for(const [z1,k] of segs){const kk=((k%3)+3)%3;if(kk===2)tree(1,z1+P/2);if(kk===0)tree(-1,z1+P/2);house(-1,z1,z1+P,kk);house(1,z1,z1+P,(kk+1)%3)}
 // 울림이: 멀리(z=26)서 가까이(z=3.2)로, 크기가 고르게 커지도록
 const p=(t%LOOP)/LOOP,e=Math.min(1,p/0.9),z=1/(1/26+(1/3.2-1/26)*e),q=px(0,0,z),H=f*1.55/z;
 if(U){U.style.width=U.style.height=H+'px';U.style.transform=`translate(${q[0]-H/2}px,${q[1]-H*0.93}px)`;U.style.opacity=p<0.04?p/0.04:(p>0.94?(1-p)/0.06:1)}
 if(BAR)BAR.style.width=(e*100)+'%';
}
function tick(now){const els=document.querySelectorAll('.ua');if(!els.length){on=false;return}
 const s=still();els.forEach(el=>{if(s){if(el.dataset.uaw!==String(el.clientWidth)){el.dataset.uaw=el.clientWidth;draw(el,LOOP*0.8)}}else draw(el,now-T0)});
 requestAnimationFrame(tick)}
function start(){if(on)return;on=true;requestAnimationFrame(tick)}
function html(msg,sub,src){setTimeout(start,0);
 return `<div class="ua" role="status"><canvas aria-hidden="true"></canvas><img src="${escH(src)}" alt="" aria-hidden="true"><div class="ua-say">${escH(msg)}${sub?`<small>${escH(sub)}</small>`:''}</div><div class="ua-bar"><b></b></div></div>`}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{if(document.querySelector('.ua'))start()});else setTimeout(()=>{if(document.querySelector('.ua'))start()},0);
return {html,start};
})();
