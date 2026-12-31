/* 🔥 フェニックス（2026-12-31〜）：コミットライン最上位の 演出。
   作り：絵3まい（front＝正面で つばさを 広げた／top＝背中がわから見て つばさを 広げた／rest＝とまっている 横向き）を、WebGL の あみ目に はって なめらかに 曲げて 動かす。
   絵が 読めないときは、下の pose() が 描いた オリジナルの 絵を かわりに 使う。絵を かえるときは IMG と META と 切りぬき方を そろえる。
   Phx.show＝正面から 近づく→題→頭の上を こえる→飛び回る→右上に 着地／Phx.fly＝もう一度 飛び回る／Phx.rest＝着地した すがただけ／Phx.off＝しまう */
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

/* ===== 絵 ===== */
var IMG={front:'./phx-front.webp',top:'./phx-top.webp',rest:'./phx-rest.webp'}; /* 2026-12-31 パパが Gemini で 作った絵 */
/* 絵の 決まり（0〜1、絵の 高さ・はば に対する 割合）：sh＝かたの 高さ、tl＝しっぽの はじまり、bw＝からだの 半分の はば、tw＝しっぽの 半分の はば（どちらも 絵の 高さを 1 とする） */
/* rest の fx・fy＝足の 右はし（はばに 対する）と 足の いちばん下：ここより 左上は しっぽと いっしょに ゆらさない */
var META={front:{sh:.25,tl:.52,bw:.085,tw:.17},top:{sh:.27,tl:.52,bw:.075,tw:.20},rest:{sh:.3,tl:.53,bw:.1,tw:.5,fx:.485,fy:.685}};
var ART={},ready=false,waitq=[];
function standIn(){var mkc=function(w,h,f){var c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));return c;};
  return {front:mkc(840,560,function(x){pose(x,{x:420,y:215,s:205,F:[0,.02,1],amp:0,wp:.85,t:1});}),top:mkc(840,620,function(x){pose(x,{x:420,y:190,s:205,F:[0,1,0],U:[0,.05,1],amp:0,wp:0,t:1});}),rest:mkc(420,440,function(x){pose(x,{x:215,y:165,s:175,F:[-.8,.12,.6],fold:1,t:1});})};}
function load(fn){if(ready)return fn();waitq.push(fn);if(waitq.length>1)return;init();var ks=['front','top','rest'],n=3,done=function(){if(--n)return;var S=null;ks.forEach(function(k){if(!ART[k]){S=S||standIn();ART[k]=S[k];}});ready=true;var q=waitq;waitq=[];q.forEach(function(f){f();});};
  ks.forEach(function(k){if(!IMG[k])return done();var im=new Image();im.onload=function(){ART[k]=im;done();};im.onerror=done;im.src=IMG[k];});}
var aw=function(a){return a.naturalWidth||a.width;},ah=function(a){return a.naturalHeight||a.height;};

/* ===== 描く しくみ（WebGL） ===== */
var cv,gl,prog,buf,ibuf,loc,TEX={},NX=36,NY=34,VB=new Float32Array((NX+1)*(NY+1)*5),PB=new Float32Array(300*4*5),DPR=1,W0=0,H0=0,low=0,c2=null;
function size(){DPR=low?1:Math.min(2,window.devicePixelRatio||1);W0=window.innerWidth;H0=window.innerHeight;cv.width=Math.round(W0*DPR);cv.height=Math.round(H0*DPR);if(gl)gl.viewport(0,0,cv.width,cv.height);}
function tex(img){var t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);var g2=typeof WebGL2RenderingContext!=='undefined'&&gl instanceof WebGL2RenderingContext;if(g2)gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,g2?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t;}
function stage(){if(cv)return;cv=document.createElement('canvas');cv.id='phxSky';cv.style.cssText='position:fixed;left:0;top:0;width:100%;height:100%;z-index:97;pointer-events:none';document.body.appendChild(cv);var o={alpha:true,premultipliedAlpha:true,antialias:true,depth:false};gl=c2=null;
  try{gl=cv.getContext('webgl2',o)||cv.getContext('webgl',o);}catch(e){}
  if(!gl)c2=cv.getContext('2d');else{var sh=function(t,s){var x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x;};prog=gl.createProgram();
    gl.attachShader(prog,sh(gl.VERTEX_SHADER,'attribute vec2 p;attribute vec2 u;attribute float c;uniform vec2 r;varying vec2 v;varying float k;void main(){v=u;k=c;gl_Position=vec4(p.x/r.x*2.-1.,1.-p.y/r.y*2.,0.,1.);}'));
    gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,'precision mediump float;uniform sampler2D t;uniform float a;uniform float m;varying vec2 v;varying float k;void main(){vec4 q=texture2D(t,v);gl_FragColor=m>.5?vec4(q.rgb*vec3(1.,.86,.7)*k*a,q.a*k*a*.72):vec4(min(q.rgb*k,vec3(q.a)),q.a)*a;}'));
    gl.linkProgram(prog);gl.useProgram(prog);loc={p:gl.getAttribLocation(prog,'p'),u:gl.getAttribLocation(prog,'u'),c:gl.getAttribLocation(prog,'c'),r:gl.getUniformLocation(prog,'r'),a:gl.getUniformLocation(prog,'a'),m:gl.getUniformLocation(prog,'m')};
    buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);[['p',2,0],['u',2,8],['c',1,16]].forEach(function(q){gl.enableVertexAttribArray(loc[q[0]]);gl.vertexAttribPointer(loc[q[0]],q[1],gl.FLOAT,false,20,q[2]);});
    var I=[],a;for(var y=0;y<NY;y++)for(var x=0;x<NX;x++){a=y*(NX+1)+x;I.push(a,a+1,a+NX+1,a+1,a+NX+2,a+NX+1);}ibuf={b:gl.createBuffer(),n:I.length,q:gl.createBuffer()};gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibuf.b);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);
    I=[];for(x=0;x<300;x++){a=x*4;I.push(a,a+1,a+2,a+1,a+3,a+2);}gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibuf.q);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);['front','top','rest'].forEach(function(k){TEX[k]=tex(ART[k]);});TEX.glow=tex(SP.glow);}
  size();window.addEventListener('resize',size);}
function unstage(){if(!cv)return;window.removeEventListener('resize',size);if(gl){var e=gl.getExtension('WEBGL_lose_context');if(e)e.loseContext();}cv.remove();cv=gl=c2=null;TEX={};}
function clear(){if(gl){gl.uniform2f(loc.r,W0,H0);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);}else{c2.setTransform(DPR,0,0,DPR,0,0);c2.clearRect(0,0,W0,H0);}}
/* 光の つぶを まとめて 描く。q＝[[x,y,半径,明るさ],…] */
function glows(q){if(!q.length)return;if(!gl){c2.save();c2.globalCompositeOperation='lighter';q.forEach(function(g){c2.globalAlpha=cl(g[3],0,1);c2.drawImage(SP.glow,g[0]-g[2],g[1]-g[2],g[2]*2,g[2]*2);});c2.restore();return;}
  var n=Math.min(300,q.length),i=0;for(var k=0;k<n;k++){var g=q[k];for(var v=0;v<4;v++){var a=v&1,b=v>>1;PB[i++]=g[0]+(a*2-1)*g[2];PB[i++]=g[1]+(b*2-1)*g[2];PB[i++]=a;PB[i++]=b;PB[i++]=g[3];}}
  gl.bindTexture(gl.TEXTURE_2D,TEX.glow);gl.uniform1f(loc.a,1);gl.uniform1f(loc.m,1);gl.bufferData(gl.ARRAY_BUFFER,PB.subarray(0,i),gl.DYNAMIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibuf.q);gl.drawElements(gl.TRIANGLES,n*6,gl.UNSIGNED_SHORT,0);}
/* 鳥を 1わ 描く。o：k＝絵、x,y＝かたの 位置、s＝絵の 高さ（画素）、al＝こさ、ph・amp＝羽ばたき、base＝つばさの 開き、t＝時間、
   top のとき h＝向き（画面の 右が 0、上が 90°）、pt＝手前への かたむき、ro＝左右の かたむき、bend(d)＝からだの後ろ d の所の 道の 曲がり／front・rest のとき ro＝回転。もどり値＝つばさの先と しっぽの先 */
var CX=new Float32Array(NX+1),CZ=new Float32Array(NX+1),CA=new Float32Array(NX+1),RX=new Float32Array(NY+1),RY=new Float32Array(NY+1),RA=new Float32Array(NY+1);
function bird(o){var A=ART[o.k],M=META[o.k],as=aw(A)/ah(A),half=as/2,R=half-M.bw,i,j,top=o.k==='top',rest=o.k==='rest',t=o.t||0,amp=o.amp==null?1:o.amp,out={tip:[],tail:null};
  if(!gl){var hh=o.s,ww=hh*as;c2.save();c2.globalAlpha=o.al==null?1:o.al;c2.translate(o.x,o.y);c2.rotate(top?Math.PI/2-o.h:(o.ro||0));if(!rest)c2.scale(.86+.14*Math.cos(o.ph),1);c2.drawImage(A,-ww/2,-hh*M.sh,ww,hh);c2.restore();return {tip:[[o.x,o.y]],tail:[o.x,o.y]};}
  /* つばさの 曲がり：つけ根から 先へ 少しずつ おくれて しなる */
  for(i=0;i<=NX;i++){var X=(i/NX-.5)*as,r=Math.max(0,Math.abs(X)-M.bw),q=r/R,n=10,px=0,pz=0,an=0;if(!rest){for(j=0;j<n;j++){var c=(j+.5)/n*q;an=(o.base||0)*Math.min(1,c*3)+amp*(Math.sin(o.ph-c*1.25)*(.30+.62*c)*Math.min(1,c*5));px+=Math.cos(an)*r/n;pz+=Math.sin(an)*r/n;}}else px=r;CX[i]=px;CZ[i]=pz;CA[i]=q?an:0;}
  /* しっぽ：後ろへ いくほど、通ってきた 道に そって 曲がる */
  var tl=1-M.tl,sx=0,sy=M.sh-M.tl,pv=0;for(j=0;j<=NY;j++){var v=j/NY,d=Math.max(0,v-M.tl),f=0,u=d/tl;if(d>0){f=(o.bend?o.bend(d*o.s):0)+Math.sin(t*(rest?1.7:3.4)-u*3.2)*(rest?.07:.13)*u;var st=d-pv;sx+=Math.sin(f)*st;sy-=Math.cos(f)*st;pv=d;}RX[j]=sx;RY[j]=sy;RA[j]=f;}
  var F,U,Rt;if(top){var h=o.h,p=o.pt||0,cp=Math.cos(p);F=[Math.cos(h)*cp,Math.sin(h)*cp,Math.sin(p)];Rt=[Math.sin(h),-Math.cos(h),0];U=cross(Rt,F);var cr=Math.cos(o.ro||0),sr=Math.sin(o.ro||0),r2=[Rt[0]*cr+U[0]*sr,Rt[1]*cr+U[1]*sr,Rt[2]*cr+U[2]*sr],u2=[U[0]*cr-Rt[0]*sr,U[1]*cr-Rt[1]*sr,U[2]*cr-Rt[2]*sr];Rt=r2;U=u2;}
  else{var ca=Math.cos(o.ro||0),sa=Math.sin(o.ro||0);F=[-sa,ca,0];Rt=[ca,sa,0];U=[0,0,1];}
  var w=0;for(j=0;j<=NY;j++){var v=j/NY,Y=M.sh-v;for(i=0;i<=NX;i++){var X=(i/NX-.5)*as,sg=X<0?-1:1,ax=Math.abs(X),x,y,z=0,k=0,sd=1;
      if(v>M.tl)k=1-sm((ax-M.tw)/.06);if(rest&&v<M.fy&&i/NX<M.fx)k=0;
      if(rest){x=X;y=Y;}else if(top){x=sg*(Math.min(ax,M.bw)+CX[i]);y=Y;z=CZ[i];sd=1+.20*Math.sin(-CA[i])*(1);}
      else{var a=CA[i];x=sg*(Math.min(ax,M.bw)+CX[i]-Math.sin(a)*Y);y=CZ[i]+Math.cos(a)*Y;sd=1-.10*Math.abs(Math.sin(a));}
      if(k>0){var tx=RX[j]+Math.cos(RA[j])*X,ty=RY[j]+Math.sin(RA[j])*X;x+=(tx-x)*k;y+=(ty-y)*k;z*=1-k;}
      var wx=Rt[0]*x+F[0]*y+U[0]*z,wy=Rt[1]*x+F[1]*y+U[1]*z,wz=Rt[2]*x+F[2]*y+U[2]*z,pk=1/(1-wz*.55),qx=o.x+wx*o.s*pk*(o.sx||1),qy=o.y-wy*o.s*pk*(o.sy||1);
      VB[w++]=qx;VB[w++]=qy;VB[w++]=i/NX;VB[w++]=v;VB[w++]=sd;if(j===Math.round(M.sh*NY)&&(i===1||i===NX-1))out.tip.push([qx,qy]);if(j===NY-1&&i===NX/2)out.tail=[qx,qy];}}
  gl.bindTexture(gl.TEXTURE_2D,TEX[o.k]);gl.uniform1f(loc.a,o.al==null?1:o.al);gl.uniform1f(loc.m,0);gl.bufferData(gl.ARRAY_BUFFER,VB,gl.DYNAMIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibuf.b);gl.drawElements(gl.TRIANGLES,ibuf.n,gl.UNSIGNED_SHORT,0);return out;}

/* ===== 飛ぶ道：大きな カーブだけで つなぎ、いつも 同じくらいの 速さで 進む ===== */
var PW=104,PH=182,path=null;
function perch(){return {x:W0-PW*.5,y:PH*.5};}
function mkPath(first){var q=perch(),a,r=function(){return (Math.random()-.5)*.07;};
  a=first?[[.44,1.10],[.47,.80]]:[[q.x/W0,q.y/H0],[.60,.20]];
  a=a.concat((first?[[.62,.42]]:[]),[[.30,.14],[.06,.34],[.20,.62],[.62,.70],[.94,.50],[.80,.22],[.44,.26],[.14,.52],[.22,.84],[.60,.93],[.92,.74],[.74,.46],[.34,.42],[.08,.62],[.26,.86],[.58,.72]].map(function(p){return [p[0]+r(),p[1]+r()];}),[[.72,.42],[(q.x-10)/W0,(q.y+70)/H0],[q.x/W0,q.y/H0]]);
  a=a.map(function(p){return [p[0]*W0,p[1]*H0];});
  /* こまかい点に して、かどを ならす（3回）→ 長さで 目もりを つける */
  var P=[],n=a.length;for(var i=0;i<n-1;i++){var A=a[Math.max(0,i-1)],B=a[i],C=a[i+1],D=a[Math.min(n-1,i+2)];for(var k=0;k<40;k++){var t=k/40;P.push([0,1].map(function(c){return .5*(2*B[c]+(C[c]-A[c])*t+(2*A[c]-5*B[c]+4*C[c]-D[c])*t*t+(3*B[c]-A[c]-3*C[c]+D[c])*t*t*t);}));}}P.push(a[n-1]);
  for(var z=0;z<3;z++){var Q=P.slice(),m=9,S=[0,0];for(i=0;i<P.length;i++){var e=Math.min(m,i,P.length-1-i),x=0,y=0;for(k=-e;k<=e;k++){x+=P[i+k][0];y+=P[i+k][1];}Q[i]=[x/(2*e+1),y/(2*e+1)];}P=Q;}
  var L=[0];for(i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  /* 向きは つながるように（一周しても とばない） */
  var H=[],ph0=0;for(i=0;i<P.length;i++){var b=P[Math.max(0,i-3)],c=P[Math.min(P.length-1,i+3)],h=Math.atan2(-(c[1]-b[1]),c[0]-b[0]);if(i){while(h-ph0>Math.PI)h-=2*Math.PI;while(h-ph0<-Math.PI)h+=2*Math.PI;}H.push(h);ph0=h;}
  return {P:P,L:L,H:H,T:L[L.length-1],i:0};}
function at(d){var L=path.L,n=L.length-1;d=cl(d,0,path.T);var a=0,b=n;while(b-a>1){var m=(a+b)>>1;if(L[m]<=d)a=m;else b=m;}var f=(d-L[a])/((L[b]-L[a])||1),P=path.P,H=path.H;return {x:P[a][0]+(P[b][0]-P[a][0])*f,y:P[a][1]+(P[b][1]-P[a][1])*f,h:H[a]+(H[b]-H[a])*f};}
/* 進んだ わりあい：はじめと おわりだけ ゆっくり（r1・r2＝ならす 長さ） */
function run(u,r1,r2){var v=1/(1-r1/2-r2/2);if(u<r1)return v*u*u/(2*r1);if(u<1-r2)return v*(u-r1/2);var w=1-u;return 1-v*w*w/(2*r2);}

/* ===== 進行 ===== */
var mode='off',T=0,last=0,raf=0,pt=[],cb=null,ph=0,ampS=1,roS=0,tt=0,fn=0,fs=0,pet,pctx,ptm=0,first=false;
var IN=3.3,HOV=2.3,OVER=.95,FLY=13.5,LAND=.75;
function spark(x,y,n,sp,big){for(var i=0;i<n;i++){if(pt.length>200)pt.shift();pt.push({x:x+(Math.random()-.5)*12,y:y+(Math.random()-.5)*12,vx:(Math.random()-.5)*sp,vy:(Math.random()-.35)*sp+16,l:1,d:.7+Math.random()*1.0,r:(big||1)*(4+Math.random()*11)});}}
function sparks(dt){var q=[];for(var i=pt.length-1;i>=0;i--){var p=pt[i];p.l-=dt/p.d;if(p.l<=0){pt.splice(i,1);continue;}p.x+=p.vx*dt;p.y+=p.vy*dt;q.push([p.x,p.y,p.r*(.35+p.l*.9),Math.min(.6,p.l*.8)]);}glows(q);}
var acc=0;function every(dt,n){acc+=dt*n;var k=Math.floor(acc);acc-=k;return k;}
function restBox(){var A=ART.rest,as=aw(A)/ah(A),h=Math.min(PH-10,(PW-8)/as);return {h:h,w:h*as};}
function frame(now){raf=requestAnimationFrame(frame);if(!cv)return;var rd=(now-last)/1000;last=now;if(!(rd>0))return;
  if(fn<30&&++fn>6){fs+=rd;if(fn===30&&fs/24>.028&&DPR>1){low=1;size();}}
  var dt=Math.min(.034,rd);T+=dt;tt+=dt;clear();var m=Math.min(W0,H0),r,k;
  if(mode==='in'||mode==='hover'||mode==='over'){var A=ART.front,S=Math.min(W0*1.06,H0*.8)/(aw(A)/ah(A)),u=mode==='in'?cl(T/IN,0,1):1,z=1/(1+16*Math.pow(1-u,2.3)),x=W0*.5+Math.sin(tt*1.7)*W0*(.012+.10*(1-u)),y=H0*(.30+.10*u),s=S*z,al=1;
    if(mode==='over'){var e=cl(T/OVER,0,1);s=S*(1+2.1*e*e);y-=H0*1.02*e*e*(1.15-.15*e);al=1-sm((e-.72)/.28);ph+=dt*5;}else ph+=dt*(7.2-1.4*u);
    y-=Math.sin(ph-.5)*s*.022;glows([[x,y+s*.05,s*.62+26,.55+.05*Math.sin(tt*5)]]);sparks(dt);r=bird({k:'front',x:x,y:y,s:s,al:al,ph:ph,amp:mode==='over'?1.1:.82,base:.06,t:tt,ro:Math.sin(tt*1.3)*.05});
    k=every(dt,34);while(k-->0){var q=r.tip[Math.random()<.5?0:1]||r.tip[0];spark(q[0],q[1],1,38,.4+z*.8);}
    if(mode==='in'&&u>=1){mode='hover';T=0;if(cb&&cb.near)cb.near();for(k=0;k<36;k++)spark(x+(Math.random()-.5)*W0*.8,y+(Math.random()-.5)*s*.6,1,260,1.2);}
    else if(mode==='hover'&&T>=HOV){mode='over';T=0;}
    else if(mode==='over'&&T>=OVER){mode='fly';T=0;path=mkPath(true);roS=0;}
  }else if(mode==='fly'){var u=cl(T/FLY,0,1),d=path.T*run(u,first?.02:.10,.16),p=at(d),n=at(d+46),b=at(d-10),A=ART.top,pr=perch(),rb=restBox(),
      cu=cl((n.h-b.h)*1.05,-1,1),ld=sm((u-.86)/.14),big=m*(.58+.13*Math.sin(u*17+.6)+.07*Math.sin(u*31)),s=big+(rb.h*1.12-big)*ld,f1=first?1:sm(u/.07);s=rb.h*1.05+(s-rb.h*1.05)*f1;
    /* のぼるときは 力づよく、くだるときは つばさを ひろげて すべる */
    var cl1=Math.sin(p.h),wa=cl(.62+.5*cl1,.16,1)*(1-ld)+1.05*ld,k1=1-Math.exp(-dt*3.2);ampS+=(wa-ampS)*k1;roS+=(-cu*.72*(1-ld)-roS)*(1-Math.exp(-dt*5));ph+=dt*(4.6+4.2*ampS+3*ld);
    var bob=Math.sin(ph-.6)*s*.012*ampS;glows([[p.x,p.y,s*.5,.38]]);sparks(dt);
    r=bird({k:'top',x:p.x,y:p.y+bob,s:s,ph:ph,amp:ampS*.95,base:.10+.10*(1-ampS),t:tt,h:p.h,pt:.20*Math.sin(u*23)+.55*ld,ro:roS,bend:function(q){return cl(at(d-q).h-p.h,-1.25,1.25)*.9;}});
    k=every(dt,46*(1-ld*.6));while(k-->0){if(r.tail)spark(r.tail[0],r.tail[1],1,34,s/300);var q=r.tip[Math.random()<.5?0:1]||r.tip[0];if(Math.random()<.5)spark(q[0],q[1],1,22,s/480);}
    if(u>=1){mode='land';T=0;spark(p.x,p.y,26,170,.9);}
  }else if(mode==='land'){var u=cl(T/LAND,0,1),pr=perch(),rb=restBox(),M=META.rest,e=sm(u/.55),bo=1+.16*Math.exp(-u*4.2)*Math.cos(u*15);ph+=dt*11;
    glows([[pr.x,pr.y,PW*(.62+.5*Math.sin(Math.PI*u)),.5+.4*Math.sin(Math.PI*u)]]);if(e<1){var p=at(path.T);bird({k:'top',x:pr.x,y:pr.y,s:rb.h*(1.12-.3*e),al:1-e,ph:ph,amp:1,base:.2,t:tt,h:p.h,pt:.55+.3*e,ro:0});}
    var sy=bo,rh=rb.h;bird({k:'rest',x:pr.x,y:pr.y+rh*.5-rh*(1-M.sh)*sy,s:rh,sy:sy,al:e,t:tt});sparks(dt);
    if(u>=1){mode='end';T=0;showPet();if(cb&&cb.land)cb.land();}
  }else if(mode==='end'){sparks(dt);if(!pt.length||T>2.4){pt=[];mode='rest';cancelAnimationFrame(raf);unstage();if(cb&&cb.done)cb.done();cb=null;}}}
function busy(){return mode==='in'||mode==='hover'||mode==='over'||mode==='fly'||mode==='land'||mode==='wait';}
function start(md,c){if(busy())return false;mode='wait';cb=c||null;load(function(){cancelAnimationFrame(raf);unstage();stage();hidePet();document.body.classList.add('phx-pet');pt=[];first=md==='in';mode=md;ph=0;tt=0;T=0;fn=0;fs=0;acc=0;ampS=1;roS=0;if(md==='fly'){path=mkPath(false);var q=perch();spark(q.x,q.y,24,150,.8);}last=performance.now();raf=requestAnimationFrame(frame);});return true;}
/* ===== 着地した すがた（さわると もう一度 飛ぶ） ===== */
function drawPet(){if(!pet||document.hidden)return;var D=pet.width/PW,t=performance.now()/1000,A=ART.rest,M=META.rest,iw=aw(A),ih=ah(A),b=restBox(),x0=(PW-b.w)/2,y0=(PH-b.h)/2,br=1+Math.sin(t*1.9)*.012,N=44,yb=y0+b.h;pctx.setTransform(D,0,0,D,0,0);pctx.clearRect(0,0,PW,PH);
  pctx.globalAlpha=.34+.08*Math.sin(t*1.9);pctx.drawImage(SP.glow,0,PH*.06,PW,PH*.78);pctx.globalAlpha=1;var ty=M.tl,yt=yb-b.h*(1-ty)*br;pctx.drawImage(A,0,0,iw,ih*ty,x0,yb-b.h*br,b.w,b.h*ty*br+.5);
  for(var i=0;i<N;i++){var u=(i+.5)/N,h=(1-ty)/N,dx=Math.sin(t*1.7-u*3.2)*b.h*.022*u*u;var sy=ih*(ty+h*i),y=yt+b.h*h*i*br,dh=b.h*h*br+.6,c=ty+h*i<M.fy?M.fx:0;if(c)pctx.drawImage(A,0,sy,iw*c,ih*h,x0,y,b.w*c,dh);pctx.drawImage(A,iw*c,sy,iw*(1-c),ih*h,x0+b.w*c+dx,y,b.w*(1-c),dh);}}
function showPet(){if(!ready){load(showPet);return;}if(!pet){var D=Math.min(3,window.devicePixelRatio||1);pet=document.createElement('canvas');pet.id='phxPet';pet.setAttribute('role','button');pet.setAttribute('aria-label','フェニックス（さわると 飛ぶよ）');pet.width=Math.round(PW*D);pet.height=Math.round(PH*D);pet.style.cssText='position:fixed;right:0;top:0;width:'+PW+'px;height:'+PH+'px;z-index:46;cursor:pointer;touch-action:manipulation;transform-origin:100% 0;transition:transform .3s';pctx=pet.getContext('2d');pet.onclick=function(){if(window.phxTap)window.phxTap();else start('fly');};document.body.appendChild(pet);document.body.classList.add('phx-pet');}
  W0=window.innerWidth;H0=window.innerHeight;drawPet();small();window.removeEventListener('scroll',small);window.addEventListener('scroll',small,{passive:true});clearInterval(ptm);ptm=setInterval(drawPet,40);}
/* 下へ スクロールしたら 小さくして、下の ボタンや 文字の じゃまを しない */
function small(){if(pet)pet.style.transform=(window.pageYOffset||0)>50?'scale(.5)':'none';}
function hidePet(){clearInterval(ptm);if(pet){pet.remove();pet=null;document.body.classList.remove('phx-pet');}}
window.Phx={pose:pose,show:function(c){return start('in',c);},fly:function(c){return start('fly',c);},rest:function(){if(busy())return;if(!pet)showPet();},off:function(){if(busy())return;hidePet();},busy:busy,hasPet:function(){return !!pet;}};
})();
