/* 🔥 フェニックス（2026-12-31〜）：コミットライン最上位の 演出。絵は すべて オリジナル（この ファイルの 中で 羽を 1まいずつ 描く。画像は 使わない）。
   鳥を 立体の 骨組みで 持ち、向き・羽ばたき・着地を 計算して canvas に 描く。
   Phx.pose(ctx,opt)＝1まい 描く／Phx.show(題を出すか)＝正面から 近づく→飛び回る→右上に 着地／Phx.fly()＝もう一度 飛び回る／Phx.rest()＝着地した すがただけ 出す／Phx.off()＝しまう */
(function(){
var V=function(x,y,z){return [x,y,z];},add=function(a,b,k){k=k==null?1:k;return [a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];},dot=function(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];},
  cross=function(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];},nrm=function(a){var l=Math.sqrt(dot(a,a))||1;return [a[0]/l,a[1]/l,a[2]/l];},
  mix=function(a,b,t){return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];},cl=function(x,a,b){return x<a?a:x>b?b:x;},sm=function(x){x=cl(x,0,1);return x*x*(3-2*x);};
function rgb(h){return [parseInt(h.substr(1,2),16),parseInt(h.substr(3,2),16),parseInt(h.substr(5,2),16)];}
function ramp(cs,t){t=cl(t,0,1)*(cs.length-1);var i=Math.min(cs.length-2,Math.floor(t)),c=mix(rgb(cs[i]),rgb(cs[i+1]),t-i);return 'rgb('+c.map(Math.round).join(',')+')';}
/* 羽の 型（右向き・根もとが 左）。朝焼けの 色：金→さんご→あかね→すみれ */
var FW=160,FH=48,SP={};
function mk(name,cols,edge,round){var c=document.createElement('canvas');c.width=FW;c.height=FH;var x=c.getContext('2d'),g=x.createLinearGradient(0,0,FW,0);cols.forEach(function(k,i){g.addColorStop(i/(cols.length-1),k);});
  x.beginPath();x.moveTo(2,FH*.5);x.bezierCurveTo(FW*.18,FH*.06,FW*(round?.7:.62),-FH*.02,FW-3,FH*(round?.45:.62));x.bezierCurveTo(FW*(round?.86:.8),FH*(round?1.02:.86),FW*.3,FH*1.0,2,FH*.5);x.closePath();x.fillStyle=g;x.fill();x.lineWidth=2.6;x.strokeStyle=edge;x.stroke();
  x.save();x.clip();x.lineWidth=1.5;x.strokeStyle='rgba(255,255,255,.28)';for(var i=1;i<11;i++){var u=i/11*FW;x.beginPath();x.moveTo(u-10,FH*.5);x.quadraticCurveTo(u+4,FH*.3,u+16,0);x.moveTo(u-10,FH*.5);x.quadraticCurveTo(u+4,FH*.74,u+13,FH);x.stroke();}
  x.fillStyle='rgba(255,255,255,.2)';x.fillRect(0,0,FW,FH*.36);x.restore();
  x.beginPath();x.moveTo(2,FH*.5);x.quadraticCurveTo(FW*.5,FH*.42,FW-10,FH*(round?.47:.6));x.lineWidth=2;x.strokeStyle='rgba(255,250,215,.85)';x.stroke();SP[name]=c;}
function init(){if(SP.p)return;
  mk('p',['#ffe07a','#ffb347','#ff7a59','#e8447f','#8a43d6'],'#8c2f6b');mk('s',['#ffd766','#ff9a4d','#fb5f63','#c93f98'],'#a33a5e',1);
  mk('c1',['#fff0a6','#ffc04f','#ff8748'],'#c4632f',1);mk('c2',['#fffbe0','#ffe588','#ffbd52'],'#d18a35',1);
  mk('b',['#ff9d52','#ff7a50','#ee5468'],'#b8455a',1);mk('v',['#fffdf0','#ffefb0','#ffcf6b'],'#dda24a',1);mk('n',['#ffc763','#ff9650','#f86a57'],'#c1553f',1);
  mk('cr',['#ff8b4d','#ff5d74','#c147c4','#5fd6e0'],'#8c3a86');
  var c=document.createElement('canvas');c.width=c.height=64;var x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,235,1)');g.addColorStop(.25,'rgba(255,214,110,.85)');g.addColorStop(.6,'rgba(255,110,80,.3)');g.addColorStop(1,'rgba(200,60,160,0)');x.fillStyle=g;x.fillRect(0,0,64,64);SP.glow=c;}
/* opt：x,y＝胸の 画面上の 位置／s＝大きさ（体の 長さ 1 の 画素数）／F＝進む向き／U＝上の向き／ph＝羽ばたきの 位相／amp＝羽ばたきの 大きさ／fold＝0 ひらく〜1 たたむ／t＝時間（しっぽの ゆれ）／look＝首の 上げ下げ */
function pose(ctx,o){init();var F=nrm(o.F),U0=o.U||V(0,1,0);if(Math.abs(dot(F,U0))>.97)U0=V(0,.3,-1);var R=nrm(cross(F,U0)),U=nrm(cross(R,F)),S=o.s,f=o.fold||0,t=o.t||0,ph=o.ph||0,A=(o.amp==null?1:o.amp)*(1-f),L=[];
  var W=function(p){return [F[0]*p[0]+U[0]*p[1]+R[0]*p[2],F[1]*p[0]+U[1]*p[1]+R[1]*p[2],F[2]*p[0]+U[2]*p[1]+R[2]*p[2]];};
  var P=function(p){var w=W(p),k=1/Math.max(.35,1-w[2]*.2);return [o.x+w[0]*S*k,o.y-w[1]*S*k,w[2],k];};
  var push=function(z,fn){L.push([z,fn]);};
  function feather(n,b,d,len,wv,wid,z){var B=P(b),T=P(add(b,d,len)),C=P(add(b,wv,wid)),ax=T[0]-B[0],ay=T[1]-B[1],bx=C[0]-B[0],by=C[1]-B[1],al=Math.sqrt(ax*ax+ay*ay)||1;
    /* 真横から 見て 細くなりすぎた羽は、少しだけ 厚みを 残す */
    var cr=(ax*by-ay*bx)/al,mn=wid*S*.24;if(Math.abs(cr)<mn){var q=(mn-Math.abs(cr))*(cr<0?-1:1);bx+=-ay/al*q;by+=ax/al*q;}
    push(z==null?(B[2]+T[2])/2:z,function(){ctx.save();ctx.transform(ax/FW,ay/FW,bx/FH,by/FH,B[0]-bx*.5,B[1]-by*.5);ctx.drawImage(SP[n],0,0);ctx.restore();});}
  /* しっぽ：長い 7本。先に ひかる しずく */
  var TC=['#ffcf5c','#ff8f4d','#f4557a','#a845d0','#5a5be0'],rump=V(-.36,-.03,0),NT=7;
  for(var j=0;j<NT;j++){(function(j){var q=j-(NT-1)/2,len=(1.55-Math.abs(q)*.17)*(f?1-.32*f:1),pts=[],N=13;for(var i=0;i<=N;i++){var u=i/N,sw=Math.sin(t*2.1-u*3.6+q*.55)*.11*u*(1-f*.72),dr=u*u*(.2+.1*Math.abs(q));
      var back=add(rump,V(-len*u*(1-f*.42),-dr-sw-f*len*u*(.62+.28*u),q*(.05+.17*u*(1-f*.45))+Math.cos(t*1.7-u*3+q)*.05*u));pts.push(P(back));}
    push(pts[5][2]-.25,function(){ctx.lineCap='round';for(var pass=0;pass<3;pass++)for(var i=0;i<N;i++){var u=(i+.5)/N,w=S*(.03+.06*Math.sin(Math.min(1,u*1.12)*Math.PI*.86))*pts[i][3];ctx.beginPath();ctx.moveTo(pts[i][0],pts[i][1]);ctx.lineTo(pts[i+1][0],pts[i+1][1]);ctx.lineWidth=pass===0?w+S*.022:pass===1?w:w*.22;ctx.strokeStyle=pass===0?'#8f2f63':pass===1?ramp(TC,u):'rgba(255,247,205,.8)';ctx.stroke();}
      var e=pts[N],b=pts[N-1],a=Math.atan2(e[1]-b[1],e[0]-b[0]),r=S*(.085-.006*Math.abs(q))*e[3];ctx.save();ctx.translate(e[0],e[1]);ctx.rotate(a);var drop=function(k,c){ctx.beginPath();ctx.moveTo(-r*1.7*k,0);ctx.bezierCurveTo(-r*.6*k,-r*1.15*k,r*1.15*k,-r*1.1*k,r*1.25*k,0);ctx.bezierCurveTo(r*1.15*k,r*1.1*k,-r*.6*k,r*1.15*k,-r*1.7*k,0);ctx.fillStyle=c;ctx.fill();};
      drop(1.18,'#5b2a86');drop(1,'#ffd35e');drop(.7,'#38c6d0');drop(.4,'#4b3fc4');ctx.beginPath();ctx.arc(r*.28,-r*.24,r*.16,0,7);ctx.fillStyle='#fff';ctx.fill();ctx.restore();});})(j);}
  /* つばさ */
  [-1,1].forEach(function(s){var a1=(Math.sin(ph)*.62+.2)*A+.1,a2=(Math.sin(ph-.85)*.95+.12)*A+.02,sw=Math.cos(ph)*.12*A;
    var d1=nrm(mix(V(.12+sw,Math.sin(a1),s*Math.cos(a1)),V(-.55,.12,s*.3),f)),d2=nrm(mix(V(-.1+sw*1.6,Math.sin(a2),s*Math.cos(a2)),V(-.95,-.22,s*.02),f));
    var sh=V(.16,.12,s*.12),el=add(sh,d1,mixn(.36,.12,f)),wr=add(el,nrm(mix(add(d1,V(.32,0,0)),V(-.2,-.1,s*.1),f)),mixn(.38,.1,f)),tp=add(wr,d2,mixn(.42,.2,f)),c0=nrm(mix(V(-1,-.06,0),V(-.3,-1,0),cl(o.wp==null?.12:o.wp,0,1))),zb=P(add(sh,mix(d1,d2,.5),.5))[2];
    var up=nrm(cross(d1,c0));if(up[1]+up[0]*.5<0)up=[-up[0],-up[1],-up[2]];
    function row(n,cnt,A0,B0,dirOf,len,wid,lift,zo){for(var i=0;i<cnt;i++){var u=cnt>1?i/(cnt-1):0,b=add(mix(A0,B0,u),up,lift),dw=dirOf(u),d=nrm(mix(dw[0],V(-1,-.3+u*.06,s*.015),f)),w=nrm(mix(dw[1],V(-.28,.95,s*.12),f));feather(n,b,d,typeof len==='function'?len(u):len,w,wid,zb+zo+i*.0006*(s));}}
    var fan=function(u){var a=.3+u*1.18;return [add(add(V(0,0,0),c0,Math.cos(a)),d2,Math.sin(a)),add(add(V(0,0,0),c0,-Math.sin(a)),d2,Math.cos(a))];},bk=function(u){var a=u*.3;return [add(add(V(0,0,0),c0,Math.cos(a)),d1,Math.sin(a)),add(add(V(0,0,0),c0,-Math.sin(a)),d1,Math.cos(a))];};
    row('s',5,add(sh,c0,.05),el,bk,mixn(.5,.44,f),.19,0,.000);row('s',7,el,wr,bk,function(u){return mixn(.56+.06*u,.52,f);},.17,0,.006);row('p',10,wr,tp,fan,function(u){return mixn(.66+.3*Math.sin(u*2.5),.74-.1*u,f);},.16,0,.012);
    row('c1',5,sh,el,bk,.31,.16,.012,.022);row('c1',6,el,wr,bk,.34,.15,.012,.026);row('c1',7,wr,tp,fan,function(u){return .36+.1*u;},.12,.012,.03);
    row('c2',4,sh,el,bk,.18,.13,.022,.04);row('c2',5,el,wr,bk,.19,.12,.022,.044);row('c2',5,wr,tp,fan,.2,.1,.022,.048);});
  function mixn(a,b,k){return a+(b-a)*k;}
  /* 体：だ円に 小さな羽を ならべる（こちらを 向いている面だけ） */
  var hx=.53-.1*f,hy=.27+.15*f+(o.look||0)*.06,parts=[{a:V(-.4,-.03,0),b:V(.4,.04,0),r:function(u){return .055+.17*Math.sin(Math.pow(u,.8)*2.98);},n:9,m:15},{a:V(.2,.08,0),b:V(hx-.02,hy-.03,0),r:function(u){return .18-.075*u;},n:6,m:12}];
  parts.forEach(function(q,pi){var ax=nrm(add(q.b,q.a,-1)),s1=V(0,0,1),s2=nrm(cross(s1,ax));
    for(var k=0;k<=8;k++){(function(k){var u=k/8,c=P(mix(q.a,q.b,u)),r=q.r(u)*S*c[3]*(!pi&&u>.7?.95-(u-.7)*2.2:.95);push(c[2]-.05,function(){ctx.beginPath();ctx.arc(c[0],c[1],Math.max(1,r),0,7);ctx.fillStyle=pi?'#ff9650':'#ff8a50';ctx.fill();});})(k);}
    for(var i=q.n-1;i>=0;i--)for(var j=0;j<q.m;j++){var u=(i+.6)/q.n,an=(j+(i%2)*.5)/q.m*Math.PI*2,no=add(add(V(0,0,0),s1,Math.sin(an)),s2,Math.cos(an)),r=q.r(u);var nw=W(no);if(nw[2]<-.12)continue;var b=add(mix(q.a,q.b,u),no,r*.86),under=no[1]<-.18,chest=(no[1]<.25&&u>.5)||u>.74;
      feather(under||(!pi&&chest)?'v':(pi?'n':'b'),add(b,ax,.05),nrm(add([-ax[0],-ax[1],-ax[2]],no,.12)),pi?.15:.19,nrm(cross(no,ax)),pi?.085:.12,P(b)[2]+.02+u*.01+(pi?.03:0));}});
  /* 頭・かんむり・くちばし・目 */
  var H=V(hx,hy,0),hr=.145,hd=nrm(V(1,-.12+(o.look||0)*.1,0)),hp=P(H),hR=hr*S*hp[3];
  for(var k=0;k<6;k++){var kk=k-2.5;feather('cr',add(H,V(-.03,.09,kk*.022)),nrm(V(-.72-.05*Math.abs(kk)+Math.sin(t*2.4+k)*.05,.75-.13*Math.abs(kk)+Math.sin(t*3+k*1.3)*.05,kk*.2)),.34-.035*Math.abs(kk),nrm(V(.7,.7,.25)),.075,hp[2]-.03+k*.001);}
  push(hp[2]+.09,function(){var g=ctx.createRadialGradient(hp[0]-hR*.35,hp[1]-hR*.45,hR*.1,hp[0],hp[1],hR*1.05);g.addColorStop(0,'#fff3b8');g.addColorStop(.45,'#ffc25c');g.addColorStop(1,'#ff8350');ctx.beginPath();ctx.arc(hp[0],hp[1],hR,0,7);ctx.fillStyle=g;ctx.fill();ctx.lineWidth=Math.max(.6,S*.006);ctx.strokeStyle='#c4603d';ctx.stroke();});
  var tip=add(H,V(.27,-.075,0)),fz=W(hd)[2];
  push(hp[2]+(fz>-.25?.12:-.1),function(){var a=P(add(H,V(.09,.045,0))),b=P(add(H,V(.085,-.06,0))),l=P(add(H,V(.09,-.005,.05))),r=P(add(H,V(.09,-.005,-.05))),e=P(tip),m=P(add(H,V(.2,.0,0)));
    [[a,l,r],[b,r,l]].forEach(function(q,i){ctx.beginPath();ctx.moveTo(q[0][0],q[0][1]);ctx.quadraticCurveTo(m[0]+(q[1][0]-hp[0])*.4,m[1]+(q[1][1]-hp[1])*.2,e[0],e[1]);ctx.lineTo(q[1][0],q[1][1]);ctx.closePath();ctx.moveTo(q[0][0],q[0][1]);ctx.quadraticCurveTo(m[0]+(q[2][0]-hp[0])*.4,m[1]+(q[2][1]-hp[1])*.2,e[0],e[1]);ctx.lineTo(q[2][0],q[2][1]);ctx.closePath();ctx.fillStyle=i?'#4a3f8f':'#6b5cc0';ctx.fill();ctx.lineWidth=Math.max(.6,S*.006);ctx.lineJoin='round';ctx.strokeStyle='#33296b';ctx.stroke();});});
  [-1,1].forEach(function(s){var n=nrm(V(.62,.14,s*.78)),w=W(n);if(w[2]<.06)return;var e=P(add(H,n,hr*.93)),r=hR*.36,sq=cl(.45+w[2]*.7,.5,1),side=w[0]>0?1:-1;
    push(hp[2]+.14,function(){ctx.save();ctx.translate(e[0],e[1]);ctx.scale(Math.abs(w[0])>.5?sq:1,1);ctx.beginPath();ctx.ellipse(0,0,r*1.12,r*1.2,0,0,7);ctx.fillStyle='#fff8dc';ctx.fill();ctx.beginPath();ctx.ellipse(0,0,r*.9,r,0,0,7);ctx.fillStyle='#2c1a55';ctx.fill();ctx.beginPath();ctx.ellipse(0,r*.3,r*.58,r*.5,0,0,7);ctx.fillStyle='#2fb7c4';ctx.fill();ctx.beginPath();ctx.arc(-r*.25,-r*.35,r*.33,0,7);ctx.arc(r*.3,r*.28,r*.14,0,7);ctx.fillStyle='#fff';ctx.fill();
      ctx.beginPath();ctx.moveTo(-r*1.2,-r*.75);ctx.quadraticCurveTo(0,-r*1.7,r*1.25,-r*.7);ctx.lineWidth=r*.26;ctx.lineCap='round';ctx.strokeStyle='#a83b63';ctx.stroke();ctx.restore();});});
  /* 足（着地したときだけ） */
  if(f>.5)[-1,1].forEach(function(s){var a=P(V(-.02,-.17,s*.07)),b=P(V(.02,-.34,s*.07));push(hp[2]-.2,function(){ctx.globalAlpha=cl((f-.5)*2,0,1);ctx.lineCap='round';ctx.lineWidth=S*.032;ctx.strokeStyle='#a493ee';ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);[-.05,.02,.08].forEach(function(d){ctx.moveTo(b[0],b[1]);ctx.lineTo(b[0]+d*S,b[1]+S*.035);});ctx.stroke();ctx.globalAlpha=1;});});
  L.sort(function(a,b){return a[0]-b[0];});L.forEach(function(q){q[1]();});return {tip:[P(add(V(0,0,0),V(-.2,.2,1.1))),P(V(-.2,.2,-1.1))],tail:P(V(-1.5,-.2,0))};}

/* ===== 動き ===== */
var cv,cx,DPR=1,W0=0,H0=0,mode='off',T0=0,last=0,raf=0,parts=[],pet,pctx,ptm=0,path=null,cb=null,dir=[0,.05,1],up=[0,1,0];
var fn=0,fs=0,low=0;
function size(){DPR=low?1:Math.min(2,window.devicePixelRatio||1);W0=window.innerWidth;H0=window.innerHeight;cv.width=W0*DPR;cv.height=H0*DPR;}
function stage(){if(cv)return;cv=document.createElement('canvas');cv.id='phxSky';cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:97;pointer-events:none';document.body.appendChild(cv);cx=cv.getContext('2d');size();window.addEventListener('resize',size);}
function unstage(){if(!cv)return;window.removeEventListener('resize',size);cv.remove();cv=null;}
/* 着地する所：画面の 右上（題の 右の あき） */
var PW=88,PH=86;
function perch(){return {x:W0-PW*.52,y:PH*.38,s:37};}
/* 火の粉 */
function spark(x,y,n,sp,big){for(var i=0;i<n;i++){if(parts.length>260)parts.shift();parts.push({x:x+(Math.random()-.5)*14,y:y+(Math.random()-.5)*14,vx:(Math.random()-.5)*sp,vy:(Math.random()-.35)*sp+18,l:1,d:.7+Math.random()*.9,r:(big||1)*(5+Math.random()*13)});}}
function sparks(dt){cx.save();cx.globalCompositeOperation='lighter';for(var i=parts.length-1;i>=0;i--){var p=parts[i];p.l-=dt/p.d;if(p.l<=0){parts.splice(i,1);continue;}p.x+=p.vx*dt;p.y+=p.vy*dt;var r=p.r*(.35+p.l*.9);cx.globalAlpha=Math.min(.5,p.l*.7);cx.drawImage(SP.glow,p.x-r,p.y-r,r*2,r*2);}cx.restore();}
function halo(x,y,r,a){cx.save();cx.globalCompositeOperation='lighter';cx.globalAlpha=a;cx.drawImage(SP.glow,x-r,y-r,r*2,r*2);cx.restore();}
/* 飛ぶ道：画面の すみから すみまで。さいごは 右上へ */
function mkPath(first){var m=Math.min(W0,H0),q=perch(),a=[],r=function(){return (Math.random()-.5)*.1;};
  if(!first)a.push([q.x,q.y,q.s]);else a.push([W0*.5,H0*.44,m*.34]);
  [[.86,.70,.17],[.45,.90,.21],[.08,.62,.16],[.30,.26,.12],[.92,.40,.15],[.62,.72,.25],[.06,.84,.18],[.12,.36,.15],[.55,.13,.12],[.95,.52,.17],[.50,.56,.27],[.16,.18,.15],[.42,.30,.16]].forEach(function(p){a.push([(p[0]+r()*.6)*W0,(p[1]+r()*.6)*H0,p[2]*m*1.05]);});
  a.push([W0*.72,H0*.24,m*.14]);a.push([q.x-6,q.y-8,q.s*1.06]);a.push([q.x,q.y,q.s]);return a;}
function at(u){var n=path.length-1,f=cl(u,0,1)*n,i=Math.min(n-1,Math.floor(f)),t=f-i,g=function(k){return path[cl(k,0,n)];},o=[];for(var k=0;k<3;k++){var a=g(i-1)[k],b=g(i)[k],c=g(i+1)[k],d=g(i+2)[k];o.push(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t));}return o;}
var IN=3.6,FLY=11,ph=0;
function frame(now){raf=requestAnimationFrame(frame);var rd=(now-last)/1000||.016,dt=Math.min(.05,rd);/* 描くのが 間に合わない端末では 絵の 細かさを 1回だけ 下げる */if(fn<26){fn++;if(fn>5)fs+=rd;if(fn===26&&fs/20>.03&&DPR>1){DPR=1;low=1;if(cv){cv.width=W0;cv.height=H0;}}}last=now;var t=(now-T0)/1000;if(!cv)return;cx.setTransform(DPR,0,0,DPR,0,0);cx.clearRect(0,0,W0,H0);var m=Math.min(W0,H0),r;
  if(mode==='in'){ /* まん中を 正面から 近づいてくる */
    var u=cl(t/IN,0,1),z=Math.pow(u,2.6),s=m*(.018+.40*z),x=W0*.5+Math.sin(t*1.9)*W0*.05*(1-u),y=H0*(.36+.08*u)+Math.sin(ph)*s*.05;ph+=dt*(8.6-2.6*u);
    halo(x,y,s*(2.2+Math.sin(t*6)*.12)+30,.55);sparks(dt);r=pose(cx,{x:x,y:y,s:s,F:[Math.sin(t*1.4)*.10*(1-u),.10,1],ph:ph,amp:.92,wp:.8,t:t});if(Math.random()<.85)r.tip.forEach(function(p){spark(p[0],p[1],1,40,.4+z);});
    if(u>=1){mode='fly';T0=now;path=mkPath(true);dir=[0,.1,1];if(cb&&cb.near)cb.near();for(var i=0;i<40;i++)spark(x+(Math.random()-.5)*s*2,y+(Math.random()-.5)*s*1.4,1,320,1.3);}
  }else if(mode==='fly'){
    var u=cl(t/FLY,0,1),e=u<.88?u/.88*.9:.9+.1*sm((u-.88)/.12),p=at(e),n=at(Math.min(1,e+.008)),b=at(Math.max(0,e-.004)),vx=n[0]-b[0],vy=n[1]-b[1],vz=(n[2]-b[2])*1.6,vl=Math.sqrt(vx*vx+vy*vy)+1e-6,land=sm((u-.9)/.1);
    var want=nrm([vx/vl,-vy/vl*.8,cl(vz/vl*2.2+.28,-.45,.9)]);want=nrm(mix(want,[-.8,.12,.6],land));var k=1-Math.pow(.0009,dt);var ox=dir[0];dir=nrm(mix(dir,want,k));var turn=cl((dir[0]-ox)/dt*.25,-.8,.8);up=nrm(mix(up,[turn*.55*(1-land),1,.38*(1-land)],k));
    var climb=-vy/vl,rate=climb>.1?11:climb<-.45?3.4:7.4;ph+=dt*(rate*(1-land)+12*land*(1-sm((u-.97)/.03)));
    halo(p[0],p[1],p[2]*1.7,.4);sparks(dt);r=pose(cx,{x:p[0],y:p[1],s:p[2],F:dir,U:up,ph:ph,amp:climb<-.45?.45:1,wp:.12+.5*land*(1-sm((u-.96)/.04)),fold:sm((u-.955)/.045),t:t+20});
    spark(r.tail[0],r.tail[1],Math.random()<.9?2:1,46,p[2]/70*(1-land*.7));if(Math.random()<.5)r.tip.forEach(function(q){spark(q[0],q[1],1,30,p[2]/110);});
    if(u>=1){mode='end';T0=now;showPet();spark(p[0],p[1]+30,16,120,.7);if(cb&&cb.land)cb.land();}
  }else if(mode==='end'){sparks(dt);if(!parts.length||t>2.4){parts=[];mode='rest';cancelAnimationFrame(raf);unstage();if(cb&&cb.done)cb.done();cb=null;}}}
function start(md,c){if(mode==='in'||mode==='fly')return false;init();cancelAnimationFrame(raf);stage();size();hidePet();parts=[];cb=c||null;mode=md;ph=0;fn=0;fs=0;T0=last=performance.now();if(md==='fly'){path=mkPath(false);dir=[-.8,.12,.6];}raf=requestAnimationFrame(frame);return true;}
/* 着地した すがた（さわると もう一度 飛ぶ） */
function drawPet(){if(!pet||document.hidden)return;var t=performance.now()/1000,q=perch(),bl=Math.sin(t*1.9);pctx.setTransform(DPR,0,0,DPR,0,0);pctx.clearRect(0,0,PW,PH);pctx.save();pctx.globalCompositeOperation='lighter';pctx.globalAlpha=.32+.08*bl;pctx.drawImage(SP.glow,-4,-12,PW+8,PW+8);pctx.restore();
  pose(pctx,{x:PW*.48,y:PH*.38+bl*.5,s:q.s,F:[-.8+Math.sin(t*.45)*.12,.12,.6],fold:1,t:t*.6,look:Math.sin(t*.7)*.7});}
function showPet(){init();if(!pet){DPR=Math.min(2,window.devicePixelRatio||1);pet=document.createElement('canvas');pet.id='phxPet';pet.setAttribute('role','button');pet.setAttribute('aria-label','フェニックス（さわると 飛ぶよ）');pet.width=PW*DPR;pet.height=PH*DPR;pet.style.cssText='position:fixed;right:0;top:0;width:'+PW+'px;height:'+PH+'px;z-index:46;cursor:pointer;touch-action:manipulation;transform-origin:100% 0;transition:transform .3s';pctx=pet.getContext('2d');pet.onclick=function(){if(window.phxTap)window.phxTap();else start('fly');};document.body.appendChild(pet);}
  W0=window.innerWidth;H0=window.innerHeight;drawPet();small();window.removeEventListener('scroll',small);window.addEventListener('scroll',small,{passive:true});clearInterval(ptm);ptm=setInterval(drawPet,90);}
/* 下へ スクロールしたら 小さくして、下の ボタンや 文字の じゃまを しない */
function small(){if(pet)pet.style.transform=(window.pageYOffset||0)>50?'scale(.56)':'none';}
function hidePet(){clearInterval(ptm);if(pet){pet.remove();pet=null;}}
window.Phx={pose:pose,show:function(c){return start('in',c);},fly:function(c){return start('fly',c);},rest:function(){if(mode==='in'||mode==='fly')return;if(!pet)showPet();},off:function(){if(mode==='in'||mode==='fly')return;hidePet();},busy:function(){return mode==='in'||mode==='fly';},hasPet:function(){return !!pet;}};
})();
