/* Animazione di apertura del sito (schermata introduttiva) */

(function(){
  var intro=document.getElementById('intro'),cv=document.getElementById('introCanvas'),ttl=document.getElementById('introTitle'),hint=document.getElementById('introHint'),skip=document.getElementById('introSkip');
  if(!intro||!cv){return;}
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  var ctx=cv.getContext('2d'),DPR=Math.min(window.devicePixelRatio||1,2),W=0,H=0,cx=0,cy=0;
  function resize(){if(typeof LU!=='undefined'){LU.r=0;}W=cv.clientWidth||window.innerWidth;H=cv.clientHeight||window.innerHeight;cv.width=W*DPR;cv.height=H*DPR;ctx.setTransform(DPR,0,0,DPR,0,0);cx=W/2;cy=H/2;}
  resize();window.addEventListener('resize',resize);
  document.body.style.overflow='hidden';
  var ROT=0.32;
  var T={exp:2.4,settle:3.4,orbit:12.0,fade:3.0};
  var tExpEnd=T.exp,tSetEnd=tExpEnd+T.settle,tOrbEnd=tSetEnd+T.orbit,tTitle=tSetEnd+0.6,tFade=tOrbEnd,tEnd=tFade+T.fade;
  var GLOBE=Math.min(W,H)*0.18;if(GLOBE<100){GLOBE=100;}if(GLOBE>170){GLOBE=170;}
  var maxR=Math.max(220,Math.min(W,H)*0.62);
  var VFLAT=0.55;
  var AETHER=[[126,200,227],[224,90,32],[240,208,32],[74,150,64],[212,168,255],[136,96,208]];
  var DEG=Math.PI/180;
  var CC=[[8,20,0.55],[48,95,0.55],[50,-100,0.5],[-18,-62,0.48],[-28,134,0.4],[-82,8,0.5]];
  function hsl2rgb(h,s,l){var c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2,r=0,g=0,b=0;if(h<60){r=c;g=x;}else if(h<120){r=x;g=c;}else if(h<180){g=c;b=x;}else if(h<240){g=x;b=c;}else if(h<300){r=x;b=c;}else{r=c;b=x;}return [Math.round((r+m)*255),Math.round((g+m)*255),Math.round((b+m)*255)];}
  function angDist(la1,lo1,la2,lo2){return Math.acos(Math.max(-1,Math.min(1,Math.sin(la1)*Math.sin(la2)+Math.cos(la1)*Math.cos(la2)*Math.cos(lo1-lo2))));}
  /* ---------- La Terra: colori, nuvole e luci delle città su una mappa 256×128 ---------- */
  var EW=512,EH=256,LAND=new Uint8Array(EW*EH),EARTH=new Uint8Array(EW*EH*3),CITY=new Uint8Array(EW*EH),OCEAN=new Uint8Array(EW*EH);
  var QW=128,QH=64,CLOUDQ=new Float32Array(QW*QH),CLOUD=new Float32Array(EW*EH);   /* nuvole e rumore a un quarto della risoluzione: bastano e costano poco */
  (function(){
    var s='';try{s=atob(typeof TERRA_MASCHERA==='string'?TERRA_MASCHERA:'');}catch(e){}
    for(var i=0;i<EW*EH;i++){LAND[i]=s.length?(s.charCodeAt(i>>3)>>(7-(i&7)))&1:0;}
    for(var y=(EH*168/180)|0;y<EH;y++){for(var x=0;x<EW;x++){LAND[y*EW+x]=1;}}
    function hsh(x,y){var h=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263))|0;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296;}
    function vnoise(x,y,per){var xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,ux=fx*fx*(3-2*fx),uy=fy*fy*(3-2*fy);
      var a=hsh(xi%per,yi),b=hsh((xi+1)%per,yi),c=hsh(xi%per,yi+1),d=hsh((xi+1)%per,yi+1);return a+(b-a)*ux+(c-a)*uy+(a-b-c+d)*ux*uy;}
    function fbm(x,y,per){return 0.55*vnoise(x,y,per)+0.3*vnoise(x*2,y*2,per*2)+0.15*vnoise(x*4,y*4,per*4);}
    /* campi di rumore in piccolo (QW×QH), poi letti con interpolazione */
    var N1=new Float32Array(QW*QH),N2=new Float32Array(QW*QH);
    for(var y=0;y<QH;y++){var la=90-(y+0.5)*180/QH,band=0.75+0.35*Math.cos(la*DEG*3);for(var x=0;x<QW;x++){var q=y*QW+x;
      N1[q]=fbm(x/5,y/5,26);N2[q]=fbm(x/2.25+17,y/2.25,57);var cl=fbm(x/3.5+40,y/3,37)*band;CLOUDQ[q]=cl<0.5?0:Math.min(1,(cl-0.5)*3.2);}}
    var tmp=new Float32Array(QW*QH);
    for(var pass=0;pass<2;pass++){for(var y=0;y<QH;y++){for(var x=0;x<QW;x++){var sm=0,c=0;for(var dy=-1;dy<=1;dy++){var yy=y+dy;if(yy<0||yy>=QH){continue;}for(var dx=-1;dx<=1;dx++){sm+=CLOUDQ[yy*QW+(x+dx+QW)%QW];c++;}}tmp[y*QW+x]=sm/c;}}CLOUDQ.set(tmp);}
    function samp(F,x,y){var fx=x/4-0.5,fy=y/4-0.5;if(fy<0){fy=0;}if(fy>QH-1.001){fy=QH-1.001;}var xi=Math.floor(fx),yi=fy|0,ax=fx-xi,ay=fy-yi;var x0=(xi+QW)%QW,x1=(xi+1+QW)%QW;
      return (F[yi*QW+x0]*(1-ax)+F[yi*QW+x1]*ax)*(1-ay)+(F[(yi+1)*QW+x0]*(1-ax)+F[(yi+1)*QW+x1]*ax)*ay;}
    /* vicinanza della costa: media della terra su un quadrato 7×7, fatta in due passate */
    var H1=new Float32Array(EW*EH),COAST=new Float32Array(EW*EH);
    for(var y=0;y<EH;y++){var acc=0;for(var dx=-3;dx<=3;dx++){acc+=LAND[y*EW+(dx+EW)%EW];}for(var x=0;x<EW;x++){H1[y*EW+x]=acc;acc+=LAND[y*EW+(x+4)%EW]-LAND[y*EW+(x-3+EW)%EW];}}
    for(var x=0;x<EW;x++){for(var y=0;y<EH;y++){var sm=0;for(var dy=-3;dy<=3;dy++){var yy=y+dy;if(yy<0){yy=0;}if(yy>=EH){yy=EH-1;}sm+=H1[yy*EW+x];}COAST[y*EW+x]=sm/49;}}
    function inDesert(la,lo){return (la>14&&la<33&&lo>-17&&lo<58)||(la>36&&la<48&&lo>55&&lo<118)||(la>-32&&la<-18&&lo>118&&lo<146)||(la>-30&&la<-17&&lo>14&&lo<26)||(la>25&&la<38&&lo>-118&&lo<-103)||(la>-27&&la<-17&&lo>-71&&lo<-68);}
    /* STILIZZATO: coste ammorbidite (si perdono i dettagli minuti), tinte piatte e un contorno scuro attorno alle terre */
    /* SPIGOLOSO: le terre si ricalcolano su una griglia larga (celle di 7,5°) e i bordi diventano tratti dritti, come un disegno a poligoni */
    var CW=48,CH=24,CF=new Float32Array((CW+1)*(CH+1));
    for(var gy=0;gy<=CH;gy++){for(var gx=0;gx<=CW;gx++){var sx=Math.round(gx/CW*EW)%EW,sy=Math.min(EH-1,Math.round(gy/CH*EH)),acc=0,cnt=0;
      for(var dy=-3;dy<=3;dy++){var yy=sy+dy;if(yy<0||yy>=EH){continue;}for(var dx=-3;dx<=3;dx++){acc+=LAND[yy*EW+(sx+dx+EW)%EW];cnt++;}}CF[gy*(CW+1)+gx]=acc/cnt;}}
    var SM=new Uint8Array(EW*EH);
    for(var y=0;y<EH;y++){var fy=y/EH*CH,y0=Math.min(CH-1,fy|0),ay=fy-y0;for(var x=0;x<EW;x++){var fx=x/EW*CW,x0=Math.min(CW-1,fx|0),ax=fx-x0;
      var v=(CF[y0*(CW+1)+x0]*(1-ax)+CF[y0*(CW+1)+x0+1]*ax)*(1-ay)+(CF[(y0+1)*(CW+1)+x0]*(1-ax)+CF[(y0+1)*(CW+1)+x0+1]*ax)*ay;
      SM[y*EW+x]=v>0.45?1:0;}}
    for(var y=0;y<EH;y++){if(y>=(EH*168/180|0)){for(var x=0;x<EW;x++){SM[y*EW+x]=1;}}}
    LAND.set(SM);
    var PAL={ocean:[38,96,168],shallow:[64,142,200],outline:[22,46,62],ice:[236,244,250],tundra:[158,176,126],desert:[228,194,124],jungle:[58,150,84],green:[104,182,92],green2:[86,160,80]};
    for(var y=0;y<EH;y++){var la=90-(y+0.5)*180/EH,ala=Math.abs(la);
      for(var x=0;x<EW;x++){var i=y*EW+x,lo=(x+0.5)*360/EW-180,n=samp(N1,x,y),c;
        if(LAND[i]){
          var edge=!LAND[y*EW+(x+1)%EW]||!LAND[y*EW+(x-1+EW)%EW]||(y>0&&!LAND[(y-1)*EW+x])||(y<EH-1&&!LAND[(y+1)*EW+x]);
          var n2=samp(N2,x,y),isDes=inDesert(la+(n2-0.5)*10,lo+(n-0.5)*14),ice=ala>67||la<-60||(la>59&&lo>-74&&lo<-12);
          if(edge){c=PAL.outline;}
          else if(ice){c=PAL.ice;}else if(ala>56){c=PAL.tundra;}else if(isDes){c=PAL.desert;}else if(ala<16){c=PAL.jungle;}else{c=n2>0.62?PAL.green2:PAL.green;}
          if(!ice&&!edge&&ala<62&&!isDes&&hsh(x*3+1,y*7+5)<0.035){CITY[i]=1;}
        }else{c=COAST[i]>0.12?PAL.shallow:PAL.ocean;OCEAN[i]=1;}
        EARTH[i*3]=c[0];EARTH[i*3+1]=c[1];EARTH[i*3+2]=c[2];
        var cq=samp(CLOUDQ,x,y);CLOUD[i]=cq>0.4?1:(cq>0.36?0.5:0);}   /* nuvole a "batuffolo": piene, con un bordo sottile */
    }
  })();
  function earthAt(la,lo){var y=Math.max(0,Math.min(EH-1,((90-la/DEG)/180*EH)|0)),x=(((lo/DEG+180)/360*EW)|0)%EW;if(x<0){x+=EW;}var i=(y*EW+x)*3;return [EARTH[i],EARTH[i+1],EARTH[i+2]];}
  /* Globo disegnato punto per punto in una tela piccola: la geometria si calcola una volta, a ogni fotogramma cambia solo la rotazione */
  var GC=null,GX=null,GI=null,GD=0,GG=0,PN=0,P_i,P_y,P_u,P_l,P_s,P_r;
  function buildGlobe(){
    GG=GLOBE;GD=Math.min(380,Math.round(GLOBE*2*Math.min(DPR,1.5)));GC=document.createElement('canvas');GC.width=GC.height=GD;GX=GC.getContext('2d');GI=GX.createImageData(GD,GD);
    var n=GD*GD;P_i=new Int32Array(n);P_y=new Int16Array(n);P_u=new Float32Array(n);P_l=new Float32Array(n);P_s=new Float32Array(n);P_r=new Float32Array(n);PN=0;
    var Lx=-0.55,Ly=-0.42,Lz=0.72,Ll=Math.sqrt(Lx*Lx+Ly*Ly+Lz*Lz);Lx/=Ll;Ly/=Ll;Lz/=Ll;var Hx=Lx,Hy=Ly,Hz=Lz+1,Hl=Math.sqrt(Hx*Hx+Hy*Hy+Hz*Hz);Hx/=Hl;Hy/=Hl;Hz/=Hl;
    for(var py=0;py<GD;py++){for(var px=0;px<GD;px++){var nx=(px+0.5)/GD*2-1,ny=(py+0.5)/GD*2-1,rr=nx*nx+ny*ny;if(rr>1){continue;}var nz=Math.sqrt(1-rr);
      var la=Math.asin(-ny);P_i[PN]=(py*GD+px)*4;P_y[PN]=Math.max(0,Math.min(EH-1,((90-la/DEG)/180*EH)|0));
      P_u[PN]=(Math.atan2(nz,nx)/6.2832)*EW;P_l[PN]=nx*Lx+ny*Ly+nz*Lz;P_s[PN]=Math.pow(Math.max(0,nx*Hx+ny*Hy+nz*Hz),46);P_r[PN]=Math.pow(1-nz,2.6);PN++;}}
  }
  function drawGlobe(ang,a,t){
    if(!GC||GG!==GLOBE){buildGlobe();}
    var d=GI.data,su=ang/6.2832*EW,cu=su*1.12+t*0.9;
    for(var k=0;k<PN;k++){
      var row=P_y[k]*EW,u=(P_u[k]+su)%EW;if(u<0){u+=EW;}var ti=row+(u|0),uc=(P_u[k]+cu)%EW;if(uc<0){uc+=EW;}var ci=row+(uc|0);
      var lt=P_l[k],sh=lt>0.38?1:lt>0.05?0.8:lt>-0.22?0.6:0.42,night=lt<-0.22;   /* luce a gradini, come un disegno */
      var r=EARTH[ti*3],g=EARTH[ti*3+1],b=EARTH[ti*3+2];
      var c=CLOUD[ci];if(c>=1){r=242;g=246;b=250;}else if(c>0){r=150;g=180;b=205;}
      if(night){r=r*0.55+18;g=g*0.55+22;b=b*0.62+48;}   /* il lato notte vira al blu, non al nero */
      r*=sh;g*=sh;b*=sh;
      if(night&&CITY[ti]&&c<1){var cl0=0.7+0.3*Math.sin(t*3+ti);r=255*cl0;g=205*cl0;b=110*cl0;}
      var o=P_i[k];d[o]=r>255?255:r;d[o+1]=g>255?255:g;d[o+2]=b>255?255:b;d[o+3]=255;
    }
    GX.putImageData(GI,0,0);
    ctx.globalAlpha=a;ctx.drawImage(GC,cx-GLOBE,cy-GLOBE,GLOBE*2,GLOBE*2);
    /* riflesso disegnato in alto a sinistra */
    ctx.save();ctx.beginPath();ctx.arc(cx,cy,GLOBE,0,6.2832);ctx.clip();
    ctx.fillStyle='rgba(255,255,255,0.16)';ctx.beginPath();ctx.ellipse(cx-GLOBE*0.38,cy-GLOBE*0.42,GLOBE*0.34,GLOBE*0.2,-0.6,0,6.2832);ctx.fill();
    ctx.fillStyle='rgba(255,255,255,0.45)';ctx.beginPath();ctx.ellipse(cx-GLOBE*0.48,cy-GLOBE*0.5,GLOBE*0.09,GLOBE*0.05,-0.6,0,6.2832);ctx.fill();
    ctx.restore();
    /* contorno: tratto scuro e anello d'oro sottile */
    ctx.lineWidth=Math.max(2,GLOBE*0.025);ctx.strokeStyle='rgba(10,22,40,0.9)';ctx.beginPath();ctx.arc(cx,cy,GLOBE,0,6.2832);ctx.stroke();
    ctx.lineWidth=1.4;ctx.strokeStyle='rgba(232,200,112,0.75)';ctx.beginPath();ctx.arc(cx,cy,GLOBE*1.035,0,6.2832);ctx.stroke();
    ctx.globalAlpha=1;
  }
  /* ---------- Il mondo di oggi: i continenti della Mappa, letti direttamente dalla sezione Mappa del sito ---------- */
  var MAP=null;
  function buildMap(){
    var ids=['ardente','radiante','folgorante','terrestre','oscuro','glaciale','ramsgate'],list=[],c={x:1050,y:740};
    try{var mb=document.getElementById('maelstrom').getBBox();c={x:mb.x+mb.width/2,y:mb.y+mb.height/2};}catch(e){}
    var tc=document.createElement('canvas').getContext('2d');
    ids.forEach(function(k){
      var p=document.querySelector('#isl-'+k+' path');if(!p||typeof Path2D==='undefined'){return;}
      var bb;try{bb=p.getBBox();}catch(e){return;}if(!bb||!bb.width){return;}
      var col=(getComputedStyle(p).stroke||'').match(/\d+/g)||[200,168,75];
      var path=new Path2D(p.getAttribute('d')),pts=[];
      for(var tries=0;tries<4000&&pts.length<160;tries++){var x=bb.x+Math.random()*bb.width,y=bb.y+Math.random()*bb.height;if(tc.isPointInPath(path,x,y,'evenodd')){pts.push([x,y]);}}
      if(pts.length){list.push({k:k,path:path,bb:bb,rgb:[+col[0],+col[1],+col[2]],pts:pts,area:pts.length/tries*bb.width*bb.height,img:null,ph:Math.random()*6.28});}
    });
    if(!list.length){return null;}
    return {c:c,list:list,sc:0,ox:0,oy:0};
  }
  function mapXform(){if(!MAP){return;}
    if(!MAP.R){var R=0;MAP.list.forEach(function(m){var d=Math.hypot(m.bb.x+m.bb.width/2-MAP.c.x,m.bb.y+m.bb.height/2-MAP.c.y)+Math.hypot(m.bb.width,m.bb.height)/2*SHR*0.85;if(d>R){R=d;}});MAP.R=R||1000;}
    var sc=Math.min(W*0.4/MAP.R,H*0.4/(MAP.R*TILT));   /* un po' più piccola: attorno girano le due lune */if(sc!==MAP.sc){MAP.sc=sc;MAP.list.forEach(function(m){m.img=null;});}}
  function islandImage(m){
    var sc=MAP.sc*SHR,pad=26,w=Math.ceil(m.bb.width*sc+pad*2),h=Math.ceil(m.bb.height*sc+pad*2),q=Math.min(DPR,1.5);
    var c=document.createElement('canvas');c.width=Math.ceil(w*q);c.height=Math.ceil(h*q);var x=c.getContext('2d');
    x.setTransform(sc*q,0,0,sc*q,(pad-m.bb.x*sc)*q,(pad-m.bb.y*sc)*q);
    var rgb=m.rgb.join(',');
    x.fillStyle='rgba('+rgb+',0.16)';x.fill(m.path,'evenodd');
    x.shadowColor='rgba('+rgb+',0.9)';x.shadowBlur=12*q;x.strokeStyle='rgb('+rgb+')';x.lineWidth=2.2/sc;x.lineJoin='round';x.stroke(m.path);
    x.shadowBlur=0;x.strokeStyle='rgba(255,255,255,0.35)';x.lineWidth=0.7/sc;x.stroke(m.path);
    m.img=c;m.pad=pad;m.w=w;m.h=h;
  }
  /* Orbita: tutto l'arcipelago gira attorno al Maelstrom come un disco visto di sbieco, così la mappa resta riconoscibile */
  var ORBT=0,TH=0,TILT=0.62,OMEGA=0.07,SHR=0.6;   /* SHR: grandezza dei continenti rispetto alla Mappa (0.6 = 40% più piccoli), restano al loro posto */
  function bob(m,t){return Math.sin(t*0.55+m.ph)*3;}
  function mapPt(x,y,m,t){var mx=m.bb.x+m.bb.width/2,my=m.bb.y+m.bb.height/2;x=mx+(x-mx)*SHR;y=my+(y-my)*SHR;var dx=(x-MAP.c.x)*MAP.sc,dy=(y-MAP.c.y)*MAP.sc,c=Math.cos(TH),s=Math.sin(TH);return [cx+dx*c-dy*s,cy+(dx*s+dy*c)*TILT+bob(m,t)];}
  function drawIslands(t,a){
    if(!MAP||a<=0.01){return;}
    for(var i=0;i<MAP.list.length;i++){var m=MAP.list[i];if(!m.img){islandImage(m);}
      ctx.save();ctx.globalAlpha=a;ctx.translate(cx,cy+bob(m,t));ctx.scale(1,TILT);ctx.rotate(TH);
      ctx.drawImage(m.img,(m.bb.x+m.bb.width/2-MAP.c.x)*MAP.sc-m.w/2,(m.bb.y+m.bb.height/2-MAP.c.y)*MAP.sc-m.h/2,m.w,m.h);ctx.restore();}
    ctx.globalAlpha=1;
  }
  function islandCenter(m,t){return mapPt(m.bb.x+m.bb.width/2,m.bb.y+m.bb.height/2,m,t);}
  function assignTargets(){
    MAP=buildMap();if(!MAP){return;}
    var tot=0;MAP.list.forEach(function(m){m.w8=m.k==='ramsgate'?0:Math.sqrt(m.area);tot+=m.w8;});
    var mapF=F.filter(function(f){return !f.debris;}),k=0;
    MAP.list.forEach(function(m){var cnt=m.k==='ramsgate'?6:Math.round(mapF.length*m.w8/tot);
      for(var j=0;j<cnt&&k<mapF.length;j++,k++){var f=mapF[k],p=m.pts[(Math.random()*m.pts.length)|0];f.mi=m;f.mx=p[0];f.my=p[1];f.tc=m.rgb;}});
    for(;k<mapF.length;k++){mapF[k].debris=true;}
  }
  var CONT=0;
  var N=reduce?0:480,F=[];
  for(var i=0;i<N;i++){
    var cont=i<CONT;
    var x0,y0,z0,lat,lon;
    if(cont){lat=CC[i][0]*DEG;lon=CC[i][1]*DEG;x0=Math.cos(lat)*Math.cos(lon);y0=Math.sin(lat);z0=Math.cos(lat)*Math.sin(lon);}
    else{var u=Math.random()*2-1,ph=Math.random()*Math.PI*2,si=Math.sqrt(1-u*u);x0=si*Math.cos(ph);y0=u;z0=si*Math.sin(ph);lat=Math.asin(y0);lon=Math.atan2(z0,x0);}
    var ec=earthAt(Math.asin(-y0),Math.atan2(z0,x0));ec=[Math.min(255,ec[0]*1.15)|0,Math.min(255,ec[1]*1.15)|0,Math.min(255,ec[2]*1.15)|0];
    var debris=(i%6===0);
    var tc;
    if(cont){tc=[AETHER[i][0],AETHER[i][1],AETHER[i][2]];}
    else{tc=hsl2rgb(Math.random()*360,0.55+Math.random()*0.25,0.5+Math.random()*0.12);}
    var er=maxR*(0.5+Math.random()*0.55);
    var br=debris?maxR*(0.1+Math.random()*0.2):maxR*(0.3+Math.pow(Math.random(),0.6)*0.64);
    var a0=cont?(i/CONT*Math.PI*2):Math.random()*Math.PI*2;
    var spd=0.34*(0.45+(maxR*0.16)/Math.sqrt(br));
    var sz=cont?(16.5+Math.random()*6):(2.8+Math.random()*1.4);
    var verts=cont?(6+(Math.random()*3|0)):(4+(Math.random()*3|0)),shape=[];
    for(var v=0;v<verts;v++){var an=v/verts*Math.PI*2+Math.random()*0.5,rr0=0.74+Math.random()*0.5;shape.push([Math.cos(an)*rr0,Math.sin(an)*rr0]);}
    var upx=0,upy=1,upz=0;if(Math.abs(y0)>0.92){upx=1;upy=0;upz=0;}
    var ux=upy*z0-upz*y0,uy=upz*x0-upx*z0,uz=upx*y0-upy*x0,ul=Math.sqrt(ux*ux+uy*uy+uz*uz)||1;ux/=ul;uy/=ul;uz/=ul;
    var vx=y0*uz-z0*uy,vy=z0*ux-x0*uz,vz=x0*uy-y0*ux;
    F.push({x0:x0,y0:y0,z0:z0,cont:cont,debris:debris,ec:ec,tc:tc,er:er,br:br,a0:a0,spd:spd,sz:sz,shape:shape,vy:(Math.random()*2-1)*18,
      u0x:ux,u0y:uy,u0z:uz,v0x:vx,v0y:vy,v0z:vz,tby:(Math.random()*2-1)*0.4,tbx:(Math.random()*2-1)*0.3});
  }
  var order=[];
  function clamp01(t){return t<0?0:t>1?1:t;}
  function ease(t){t=clamp01(t);return t*t*(3-2*t);}
  function easeOut(t){t=clamp01(t);return 1-Math.pow(1-t,3);}
  function lerp(a,b,t){return a+(b-a)*t;}
  var STARS=[];for(var k=0;k<170;k++){var tint=Math.random();STARS.push([Math.random(),Math.random(),Math.random()*0.5+0.2,tint<0.15?'190,215,255':tint<0.25?'255,226,170':'208,200,184',Math.random()<0.12?2:1.3,0.6+Math.random()*1.6]);}STARS.sort(function(a,b){return a[3]<b[3]?-1:a[3]>b[3]?1:0;});
  /* --- Effetti aggiunti: nebulose, stelle cadenti, onda d'urto, scintille, risucchio nel vortice, archi di energia --- */
  var NEB=[[126,200,227],[136,96,208],[224,90,32],[143,191,106]].map(function(c){return {c:c,x:0.15+Math.random()*0.7,y:0.15+Math.random()*0.7,r:0.32+Math.random()*0.22,ph:Math.random()*6.28};});
  var NEBC=null,NEBW=0,NEBH=0;
  function buildNebula(){  /* sfondo scuro con nebulose, disegnato una volta in piccolo e poi ingrandito */
    NEBW=W;NEBH=H;NEBC=document.createElement('canvas');var q=0.25,w=Math.max(2,(W*q)|0),h=Math.max(2,(H*q)|0);NEBC.width=w;NEBC.height=h;var c=NEBC.getContext('2d');
    c.fillStyle='rgb(8,10,15)';c.fillRect(0,0,w,h);c.globalCompositeOperation='lighter';
    for(var i=0;i<NEB.length;i++){var n=NEB[i],x=n.x*w,y=n.y*h,r=n.r*Math.max(w,h);var g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,'rgba('+n.c+',0.07)');g.addColorStop(1,'rgba('+n.c+',0)');c.fillStyle=g;c.fillRect(0,0,w,h);}
  }
  function fadeBg(t,a){
    if(!NEBC||NEBW!==W||NEBH!==H){buildNebula();}
    ctx.globalAlpha=a;ctx.drawImage(NEBC,Math.sin(t*0.05)*W*0.03-W*0.04,Math.cos(t*0.04)*H*0.03-H*0.04,W*1.08,H*1.08);ctx.globalAlpha=1;
  }
  var SHOOT=null,nextShoot=1.5+Math.random()*2.5;
  function drawShootingStar(t,dt){
    if(!SHOOT&&t>nextShoot){var fromL=Math.random()<0.5;SHOOT={x:fromL?Math.random()*W*0.5:W*(0.5+Math.random()*0.5),y:Math.random()*H*0.35,vx:(fromL?1:-1)*(420+Math.random()*260),vy:160+Math.random()*120,l:0,L:0.9};}
    if(!SHOOT){return;}
    SHOOT.l+=dt;SHOOT.x+=SHOOT.vx*dt;SHOOT.y+=SHOOT.vy*dt;
    var a=Math.sin(Math.PI*clamp01(SHOOT.l/SHOOT.L)),tx=SHOOT.x-SHOOT.vx*0.16,ty=SHOOT.y-SHOOT.vy*0.16;
    var g=ctx.createLinearGradient(SHOOT.x,SHOOT.y,tx,ty);g.addColorStop(0,'rgba(255,240,205,'+(0.85*a)+')');g.addColorStop(1,'rgba(255,240,205,0)');
    ctx.strokeStyle=g;ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(SHOOT.x,SHOOT.y);ctx.lineTo(tx,ty);ctx.stroke();
    if(SHOOT.l>=SHOOT.L){SHOOT=null;nextShoot=t+3+Math.random()*5;}
  }
  function drawInvite(t){
    var ph=(t%2.6)/2.6,r=GLOBE*(1.08+ph*0.55);
    ctx.strokeStyle='rgba(150,205,255,'+(0.22*(1-ph)*(1-ph))+')';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(cx,cy,r,0,6.2832);ctx.stroke();
  }
  var SP=[];
  function burst(){
    var S=GLOBE/120;
    for(var i=0;i<170;i++){var a=Math.random()*6.2832,v=(140+Math.random()*560)*S,c=Math.random()<0.25?[235,245,255]:AETHER[(Math.random()*6)|0];
      SP.push({x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v*0.8,l:0,L:0.8+Math.random()*1.1,c:c,w:0.8+Math.random()*1.6});}
  }
  function drawSparks(dt){
    if(!SP.length){return;}
    ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
    var drag=Math.pow(0.12,dt);
    for(var i=SP.length-1;i>=0;i--){var p=SP[i];p.l+=dt;if(p.l>=p.L){SP.splice(i,1);continue;}
      p.vx*=drag;p.vy*=drag;p.vy+=14*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
      var a=1-p.l/p.L;ctx.strokeStyle='rgba('+p.c[0]+','+p.c[1]+','+p.c[2]+','+(a*0.9)+')';ctx.lineWidth=p.w;
      ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-p.vx*0.035,p.y-p.vy*0.035);ctx.stroke();}
    ctx.globalCompositeOperation='source-over';
  }
  function drawBlast(te){
    ctx.globalCompositeOperation='lighter';
    if(te<0.4){var fa=Math.pow(1-te/0.4,2);var fg=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.max(W,H)*0.75);
      fg.addColorStop(0,'rgba(235,245,255,'+(0.5*fa)+')');fg.addColorStop(0.3,'rgba(160,205,255,'+(0.12*fa)+')');fg.addColorStop(1,'rgba(120,160,255,0)');
      ctx.fillStyle=fg;ctx.fillRect(0,0,W,H);}
    var rings=[[0,'232,200,112'],[0.16,'150,215,255'],[0.34,'212,168,255']];
    for(var k=0;k<rings.length;k++){var q=(te-rings[k][0])/1.5;if(q<=0||q>=1){continue;}var e=easeOut(q),r=e*maxR*1.55;
      ctx.strokeStyle='rgba('+rings[k][1]+','+(0.4*(1-q)*(1-q))+')';ctx.lineWidth=(1-q)*4+0.5;
      ctx.beginPath();ctx.ellipse(cx,cy,r,r*0.72,0,0,6.2832);ctx.stroke();}
    ctx.globalCompositeOperation='source-over';
  }
  var shaking=false;
  function shake(te){
    if(te<0.75){var k=(1-te/0.75)*8;cv.style.transform='translate('+((Math.random()-0.5)*k).toFixed(1)+'px,'+((Math.random()-0.5)*k).toFixed(1)+'px)';shaking=true;}
    else if(shaking){cv.style.transform='';shaking=false;}
  }
  var IN=[];
  function infall(te,dt){
    var want=te<tExpEnd*0.7?0:Math.min(90,((te-tExpEnd*0.7)*40)|0),S=GLOBE/120;
    while(IN.length<want){var cc=Math.random()<0.6?[185,225,255]:AETHER[(Math.random()*6)|0];IN.push({a:Math.random()*6.2832,r:maxR*(0.75+Math.random()*0.45),c:cc,s:0.6+Math.random()*1.2,v:0.6+Math.random()*0.8});}
    var B={};
    for(var i=0;i<IN.length;i++){var p=IN[i],x0=cx+Math.cos(p.a)*p.r,y0=cy+Math.sin(p.a)*p.r*VFLAT;
      p.r-=(26+maxR*14/(p.r+20))*p.v*dt;p.a+=(0.5+46/(p.r+14))*p.v*dt;
      if(p.r<8*S){p.r=maxR*(0.8+Math.random()*0.4);p.a=Math.random()*6.2832;continue;}
      var x1=cx+Math.cos(p.a)*p.r,y1=cy+Math.sin(p.a)*p.r*VFLAT;
      var a=Math.min(1,(maxR*1.2-p.r)/(maxR*0.35))*Math.min(1,p.r/(30*S));if(a<=0.05){continue;}
      var key=p.c.join(',')+'|'+Math.ceil(a*3)+'|'+(p.s>1.2?1:0);(B[key]||(B[key]=[])).push(x0,y0,x1,y1);}
    ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
    for(var k in B){var parts=k.split('|'),L=B[k];ctx.strokeStyle='rgba('+parts[0]+','+(0.55*parts[1]/3)+')';ctx.lineWidth=parts[2]==='1'?1.6:0.9;
      ctx.beginPath();for(var j=0;j<L.length;j+=4){ctx.moveTo(L[j],L[j+1]);ctx.lineTo(L[j+2],L[j+3]);}ctx.stroke();}
    ctx.globalCompositeOperation='source-over';
  }
  var ARCS=[],nextArc=0;
  function bolt(x1,y1,x2,y2,c,w,al){
    var n=9,dx=x2-x1,dy=y2-y1,len=Math.sqrt(dx*dx+dy*dy)||1,nx=-dy/len,ny=dx/len;
    ctx.beginPath();ctx.moveTo(x1,y1);
    for(var i=1;i<n;i++){var s=i/n,o=(Math.random()-0.5)*len*0.16*Math.sin(s*Math.PI);ctx.lineTo(x1+dx*s+nx*o,y1+dy*s+ny*o);}
    ctx.lineTo(x2,y2);ctx.strokeStyle='rgba('+c+','+al+')';ctx.lineWidth=w;ctx.stroke();
  }
  function drawArcs(t,te){
    if(te<tSetEnd-0.6||!MAP){return;}
    var L=MAP.list.filter(function(m){return m.k!=='ramsgate';});if(L.length<2){return;}
    if(t>nextArc){var i=(Math.random()*L.length)|0,toCore=Math.random()<0.45,j=toCore?-1:(i+1+((Math.random()*(L.length-1))|0))%L.length;
      ARCS.push({a:L[i],b:j<0?null:L[j],bt:t,pa:L[i].pts[(Math.random()*L[i].pts.length)|0]});nextArc=t+0.9+Math.random()*1.8;}
    ctx.globalCompositeOperation='lighter';ctx.lineCap='round';ctx.lineJoin='round';
    for(var k=ARCS.length-1;k>=0;k--){var A=ARCS[k],age=t-A.bt;if(age>0.32){ARCS.splice(k,1);continue;}
      var pa=mapPt(A.pa[0],A.pa[1],A.a,t),x1=pa[0],y1=pa[1],p2=A.b?islandCenter(A.b,t):[cx,cy];
      var c=A.a.rgb.join(','),al=(1-age/0.32);
      bolt(x1,y1,p2[0],p2[1],c,4,0.18*al);bolt(x1,y1,p2[0],p2[1],'235,245,255',1.2,0.75*al);}
    ctx.globalCompositeOperation='source-over';
  }
  var lastT=0;
  var start=null,raf=0,done=false,triggered=false,tTrig=null,aFreeze=0,hintBack=false;
  function bhAlpha(te){return ease(te/1.6);}
  /* ---------- Il Maelstrom: la stessa clessidra di correnti della mappa e della scena (js/maelstrom-mappa.js) ----------
     Nasce dal centro dell'esplosione: prima il cuore di luce, poi le due bocche che si aprono verso l'alto e verso il basso.
     vortexBack disegna ciò che sta dietro (foschia, interno delle bocche, correnti posteriori),
     vortexFront ciò che sta davanti (cuore, correnti anteriori, anelli, lampi). */
  var VX={T:0.25,P:[],D:[],K:[],bolt:-1,bt:0,next:2.2,ba:null,bb:null,init:false};
  function vxMis(){ /* misure in pixel: proporzionate alla mappa, se c'è */
    var k=MAP&&MAP.sc?MAP.sc*0.95:GLOBE/170;return {k:k,H:195*k,R:105*k,R0:Math.max(3,7*k)};}
  function vxR(m,u){u=Math.min(1,Math.abs(u));return m.R0+(m.R-m.R0)*Math.pow(u,1.75);}
  function vxNuova(ovunque){var s=Math.random()<0.5?-1:1;return {th:Math.random()*6.2832,u:s*(ovunque?0.1+Math.random()*0.9:0.92+Math.random()*0.12),v:0.6+Math.random()*0.8,lun:0.25+Math.random()*0.35,tipo:Math.random()<0.12?3:(Math.random()<0.3?2:1)};}
  function vxNuovaD(ovunque){return {s:Math.random()<0.5?-1:1,th:Math.random()*6.2832,rho:ovunque?1.02+Math.random()*0.93:1.6+Math.random()*0.35,v:0.6+Math.random()*0.7,lun:0.15+Math.random()*0.2};}
  function vxInit(){if(VX.init){return;}VX.init=true;for(var i=0;i<170;i++){VX.P.push(vxNuova(true));}for(var j=0;j<120;j++){VX.D.push(vxNuovaD(true));}
    for(var r=0;r<8;r++){var n=5+((Math.random()*3)|0),pts=[];for(var q=0;q<n;q++){var an=q/n*6.2832+(Math.random()-0.5)*0.6,rr=0.6+Math.random()*0.4;pts.push([Math.cos(an)*rr,Math.sin(an)*rr]);}
      VX.K.push({pts:pts,th:Math.random()*6.2832,u:(Math.random()<0.5?-1:1)*(0.3+Math.random()*0.7),g:5+Math.random()*4,rot:Math.random()*6.28,vr:(Math.random()-0.5)*3});}}
  function vxPt(m,g,th,u){var r=vxR(m,u);return [cx+r*Math.cos(th),cy+u*m.H*g+r*VX.T*Math.sin(th)];}
  function vxPtD(m,g,s,th,rho){return [cx+rho*m.R*Math.cos(th),cy+s*m.H*g+rho*m.R*VX.T*Math.sin(th)];}
  var VXB=null;
  function vxStep(te,dt,m,g){ /* muove correnti e detriti e prepara le scie, divise per gruppi di colore */
    var B={d0:[],d1:[],f0:[],f1:[],f2:[],f3:[],dk:[]};
    for(var i=0;i<VX.P.length;i++){var p=VX.P[i],s=p.u<0?-1:1,r=vxR(m,p.u);
      p.th+=0.55*Math.min(5,Math.pow(m.R/r,0.75))*dt*p.v;var vic=1-Math.abs(p.u);p.u-=s*(34/195)*dt*p.v*(0.6+2.2*vic*vic);
      if(Math.abs(p.u)<0.06){VX.P[i]=vxNuova(false);continue;}
      var a=vxPt(m,g,p.th,p.u),b=vxPt(m,g,p.th-p.lun*0.5,p.u+s*0.02),c=vxPt(m,g,p.th-p.lun,p.u+s*0.04);
      var au=Math.abs(p.u),L=[a[0],a[1],b[0],b[1],c[0],c[1],au<0.45?0:(au<0.75?1:2)];
      if(Math.sin(p.th-p.lun*0.3)<=0){(vic>0.55?B.d1:B.d0).push(L);}
      else if(p.tipo===3){B.f3.push(L);}else{B.f0.push(L);(p.tipo===2||vic>0.6?B.f2:B.f1).push(L);}}
    for(var e=0;e<VX.D.length;e++){var d=VX.D[e];d.th+=0.63*Math.pow(1/d.rho,1.5)*dt*d.v;d.rho-=(10/105)*dt*d.v;
      if(d.rho<1){var pn=vxNuova(false);pn.u=d.s;pn.th=d.th;VX.P.push(pn);if(VX.P.length>240){VX.P.shift();}VX.D[e]=vxNuovaD(false);continue;}
      var a2=vxPtD(m,g,d.s,d.th,d.rho),b2=vxPtD(m,g,d.s,d.th-d.lun*0.5,d.rho+0.02),c2=vxPtD(m,g,d.s,d.th-d.lun,d.rho+0.04);
      ((Math.sin(d.th)>0&&d.rho<1.4)?B.f1:B.dk).push([a2[0],a2[1],b2[0],b2[1],c2[0],c2[1],3]);}
    for(var q=0;q<VX.K.length;q++){var kk=VX.K[q],sk=kk.u<0?-1:1;kk.th+=0.25*dt;kk.u-=sk*0.06*dt;kk.rot+=kk.vr*dt;if(Math.abs(kk.u)<0.1){kk.u=(Math.random()<0.5?-1:1);kk.th=Math.random()*6.2832;}}
    VXB=B;
  }
  /* trasparenza verso le bocche: 0 = vicino al collo, 1 = a metà, 2 = vicino alle bocche, 3 = dischi attorno alle bocche */
  var VX_SFUMA=[1,0.5,0.14,0.08];
  function vxScie(L,col,al,lw){if(!L.length||al<=0.01){return;}ctx.lineWidth=lw;
    for(var bd=0;bd<4;bd++){var aa=al*VX_SFUMA[bd],n=0;ctx.strokeStyle='rgba('+col+','+aa.toFixed(3)+')';ctx.beginPath();
      for(var i=0;i<L.length;i++){var q=L[i];if(q[6]!==bd){continue;}ctx.moveTo(q[0],q[1]);ctx.quadraticCurveTo(q[2],q[3],q[4],q[5]);n++;}if(n){ctx.stroke();}}}
  function vxAnelli(m,g,a,t,front){ /* metà anteriore (front) o posteriore degli anelli delle bocche */
    var a0=front?0:Math.PI,a1=front?Math.PI:2*Math.PI,f=(front?1:0.42)*0.12;
    ctx.save();ctx.lineCap='round';
    [-1,1].forEach(function(s){var y=cy+s*m.H*g,R=m.R;
      [[1.04,6*m.k+2,'95,232,224',0.16],[1,1.4+0.8*m.k,'191,246,255',0.85],[1.16,1.2,'95,232,224',0.5,[14,18],26],[1.3,1,'42,143,176',0.45,[5,22],14]].forEach(function(o){
        ctx.setLineDash(o[4]?[o[4][0]*m.k*1.6,o[4][1]*m.k*1.6]:[]);ctx.lineDashOffset=o[5]?-t*o[5]*m.k*1.6:0;
        ctx.strokeStyle='rgba('+o[2]+','+(o[3]*f*a).toFixed(3)+')';ctx.lineWidth=o[1];ctx.beginPath();ctx.ellipse(cx,y,R*o[0],R*o[0]*VX.T,0,a0,a1);ctx.stroke();});});
    ctx.setLineDash([]);ctx.restore();
  }
  function vortexBack(te,dt,t){
    var a=bhAlpha(te);if(a<=0){return;}vxInit();
    var m=vxMis(),g=easeOut((te-0.15)/2.2);if(g<0.02){g=0.02;}
    vxStep(te,dt,m,g);
    /* foschia scura attorno */
    var fg=ctx.createRadialGradient(cx,cy,0,cx,cy,m.H*1.25*Math.max(0.4,g));fg.addColorStop(0,'rgba(14,58,72,'+(0.5*a)+')');fg.addColorStop(0.55,'rgba(10,36,48,'+(0.26*a)+')');fg.addColorStop(1,'rgba(6,12,18,0)');
    ctx.save();ctx.translate(cx,cy);ctx.scale(m.R*1.75/(m.H*1.25),1);ctx.translate(-cx,-cy);ctx.fillStyle=fg;ctx.beginPath();ctx.arc(cx,cy,m.H*1.25*Math.max(0.4,g),0,6.2832);ctx.fill();ctx.restore();
    /* interno scuro delle bocche */
    [-1,1].forEach(function(s){var y=cy+s*m.H*g;ctx.save();ctx.translate(cx,y);ctx.scale(1,VX.T);
      var gg=ctx.createRadialGradient(0,0,0,0,0,m.R);gg.addColorStop(0,'rgba(2,7,11,'+(0.28*a)+')');gg.addColorStop(0.6,'rgba(5,20,28,'+(0.22*a)+')');gg.addColorStop(0.9,'rgba(11,54,68,'+(0.1*a)+')');gg.addColorStop(1,'rgba(95,232,224,0)');
      ctx.fillStyle=gg;ctx.beginPath();ctx.arc(0,0,m.R,0,6.2832);ctx.fill();ctx.restore();});
    ctx.globalCompositeOperation='lighter';
    /* fianchi della clessidra */
    var sg=ctx.createLinearGradient(0,cy-m.H*g,0,cy+m.H*g);sg.addColorStop(0,'rgba(95,232,224,0.03)');sg.addColorStop(0.25,'rgba(95,232,224,0.3)');sg.addColorStop(0.5,'rgba(216,251,255,0.9)');sg.addColorStop(0.75,'rgba(95,232,224,0.3)');sg.addColorStop(1,'rgba(95,232,224,0.03)');
    ctx.strokeStyle=sg;ctx.lineCap='round';
    [[7*m.k+2,0.12],[1.2+0.4*m.k,0.5]].forEach(function(o){ctx.globalAlpha=o[1]*a;ctx.lineWidth=o[0];ctx.beginPath();
      [-1,1].forEach(function(l){for(var i=0;i<=40;i++){var u=-1+2*i/40,x=cx+l*vxR(m,u),y=cy+u*m.H*g;if(i===0){ctx.moveTo(x,y);}else{ctx.lineTo(x,y);}}});ctx.stroke();});
    ctx.globalAlpha=1;
    vxAnelli(m,g,a,t,false);
    var lw=Math.max(0.9,1.3*m.k+0.4);
    vxScie(VXB.dk,'63,168,196',0.5*a,lw*0.95);vxScie(VXB.d0,'47,143,176',0.45*a,lw);vxScie(VXB.d1,'95,208,224',0.55*a,lw*1.1);
    ctx.globalCompositeOperation='source-over';
  }
  function vortexFront(te,dt,t){
    var a=bhAlpha(te);if(a<=0||!VXB){return;}
    var m=vxMis(),g=easeOut((te-0.15)/2.2);if(g<0.02){g=0.02;}
    var pul=0.5+0.5*Math.pow(0.5+0.5*Math.sin(te*2.6),3),lw=Math.max(0.9,1.3*m.k+0.4);
    ctx.globalCompositeOperation='lighter';
    /* cuore di luce al collo */
    var hg=ctx.createRadialGradient(cx,cy,0,cx,cy,88*m.k+8);hg.addColorStop(0,'rgba(255,255,255,'+(0.55*a)+')');hg.addColorStop(0.18,'rgba(216,251,255,'+(0.42*a)+')');hg.addColorStop(0.45,'rgba(95,232,224,'+(0.16*a)+')');hg.addColorStop(1,'rgba(42,143,176,0)');
    ctx.save();ctx.translate(cx,cy);ctx.scale(0.66,1);ctx.translate(-cx,-cy);ctx.globalAlpha=0.4+0.35*pul;ctx.fillStyle=hg;ctx.beginPath();ctx.arc(cx,cy,88*m.k+8,0,6.2832);ctx.fill();ctx.restore();ctx.globalAlpha=1;
    var rc=(13+5*pul)*m.k+3,cg=ctx.createRadialGradient(cx,cy,0,cx,cy,rc);cg.addColorStop(0,'rgba(255,255,255,'+a+')');cg.addColorStop(0.18,'rgba(216,251,255,'+(0.9*a)+')');cg.addColorStop(0.45,'rgba(95,232,224,'+(0.35*a)+')');cg.addColorStop(1,'rgba(42,143,176,0)');
    ctx.fillStyle=cg;ctx.beginPath();ctx.arc(cx,cy,rc,0,6.2832);ctx.fill();
    /* correnti davanti */
    vxScie(VXB.f0,'95,232,224',0.1*a,lw*3.2);vxScie(VXB.f1,'127,230,240',0.75*a,lw*1.15);vxScie(VXB.f2,'230,252,255',0.95*a,lw*1.3);vxScie(VXB.f3,'168,240,200',0.6*a,lw);
    ctx.globalCompositeOperation='source-over';
    ctx.fillStyle='rgba(3,9,13,'+a+')';ctx.beginPath();ctx.arc(cx,cy,Math.max(2,4.2*m.k),0,6.2832);ctx.fill();
    ctx.strokeStyle='rgba(232,253,255,'+(0.8*a)+')';ctx.lineWidth=1.1;ctx.beginPath();ctx.ellipse(cx,cy,(10+4*pul)*m.k+1,((10+4*pul)*m.k+1)*VX.T*1.6,0,0,6.2832);ctx.stroke();
    /* detriti */
    for(var q=0;q<VX.K.length;q++){var kk=VX.K[q],p=vxPt(m,g,kk.th,kk.u),fr=Math.sin(kk.th)>0,sc=kk.g*m.k*(fr?1:0.75)*(0.45+0.55*Math.abs(kk.u))+1;
      ctx.save();ctx.translate(p[0],p[1]);ctx.rotate(kk.rot);ctx.globalAlpha=a*(fr?0.95:0.45)*(1-0.85*Math.pow(Math.abs(kk.u),1.6));ctx.fillStyle='#1c262c';ctx.strokeStyle='#6fb4c4';ctx.lineWidth=0.6;ctx.beginPath();
      for(var v=0;v<kk.pts.length;v++){var px=kk.pts[v][0]*sc,py=kk.pts[v][1]*sc;if(v===0){ctx.moveTo(px,py);}else{ctx.lineTo(px,py);}}ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}
    ctx.globalAlpha=1;
    vxAnelli(m,g,a,t,true);
    /* lampi sulle bocche */
    if(g>0.6&&te>VX.next){var s=Math.random()<0.5?-1:1,th=0.3+Math.random()*2.5;VX.ba=[th,s*(0.9+Math.random()*0.15)];VX.bb=[th+(Math.random()-0.5),s*(0.25+Math.random()*0.25)];VX.bolt=0;VX.next=te+3.5+Math.random()*4.5;}
    if(VX.bolt>=0){VX.bolt+=dt;var b=VX.bolt,al=b<0.08?1:(b<0.16?0.25:(b<0.26?0.85:Math.max(0,0.85-(b-0.26)*3)));
      if(al<=0){VX.bolt=-1;}else{var p1=vxPt(m,g,VX.ba[0],VX.ba[1]),p2=vxPt(m,g,VX.bb[0],VX.bb[1]);ctx.globalCompositeOperation='lighter';ctx.lineCap='round';ctx.lineJoin='round';
        bolt(p1[0],p1[1],p2[0],p2[1],'127,230,240',7,0.3*al*a);bolt(p1[0],p1[1],p2[0],p2[1],'230,248,255',1.8,al*a);ctx.globalCompositeOperation='source-over';}}
  }
  /* ---------- La Luna (prima) e le due lune (dopo l'esplosione) ---------- */
  var LU={a0:2.2,w:0.05,d:0,r:0,txt:null,fr:[],mf:null,fl:0};
  function luMisure(){LU.r=Math.max(16,GLOBE*0.26);LU.d=Math.min(GLOBE*2.35,Math.min(W,H)*0.46);}
  function luTex(){ /* la superficie con i crateri, disegnata una volta */
    var n=128,c=document.createElement('canvas');c.width=c.height=n;var x=c.getContext('2d');
    var g=x.createRadialGradient(n*0.36,n*0.34,n*0.05,n/2,n/2,n/2);g.addColorStop(0,'#e9e6df');g.addColorStop(0.6,'#a9a7a2');g.addColorStop(1,'#4d4c4c');
    x.fillStyle=g;x.beginPath();x.arc(n/2,n/2,n/2,0,6.2832);x.fill();
    x.save();x.beginPath();x.arc(n/2,n/2,n/2,0,6.2832);x.clip();
    for(var i=0;i<26;i++){var a=Math.random()*6.2832,rr=Math.sqrt(Math.random())*n*0.44,cr=n*(0.025+Math.random()*0.07),px=n/2+Math.cos(a)*rr,py=n/2+Math.sin(a)*rr;
      x.fillStyle='rgba(60,58,58,'+(0.18+Math.random()*0.22)+')';x.beginPath();x.arc(px,py,cr,0,6.2832);x.fill();
      x.strokeStyle='rgba(255,255,255,0.12)';x.lineWidth=1;x.beginPath();x.arc(px-cr*0.15,py-cr*0.15,cr,3.4,5.6);x.stroke();}
    var o=x.createRadialGradient(n*0.3,n*0.28,n*0.2,n*0.45,n*0.45,n*0.62);o.addColorStop(0,'rgba(0,0,0,0)');o.addColorStop(1,'rgba(0,0,10,0.7)');
    x.fillStyle=o;x.fillRect(0,0,n,n);x.restore();LU.txt=c;
  }
  /* la luna già pronta (colore e alone) in un'immagine sola: a ogni fotogramma si copia e basta */
  var LU_SPR={};
  function luSprite(tinta,scuro){
    var k=(tinta||'')+'|'+(scuro||0);if(LU_SPR[k]){return LU_SPR[k];}if(!LU.txt){luTex();}
    var n=128,m=Math.round(n*1.4),c=document.createElement('canvas');c.width=c.height=m;var x=c.getContext('2d'),o=(m-n)/2;
    var al=x.createRadialGradient(m/2,m/2,n*0.47,m/2,m/2,m/2);al.addColorStop(0,'rgba(200,210,235,0.22)');al.addColorStop(1,'rgba(200,210,235,0)');
    x.fillStyle=al;x.fillRect(0,0,m,m);
    var t=document.createElement('canvas');t.width=t.height=n;var y=t.getContext('2d');y.drawImage(LU.txt,0,0);
    if(tinta){y.globalCompositeOperation='color';y.fillStyle=tinta;y.beginPath();y.arc(n/2,n/2,n/2,0,6.2832);y.fill();}
    if(scuro){y.globalCompositeOperation='multiply';y.fillStyle='rgba(70,40,110,'+scuro+')';y.beginPath();y.arc(n/2,n/2,n/2,0,6.2832);y.fill();}
    y.globalCompositeOperation='destination-in';y.beginPath();y.arc(n/2,n/2,n/2,0,6.2832);y.fill();
    x.drawImage(t,o,o);LU_SPR[k]=c;return c;
  }
  function luSfera(x,y,r,a,tinta,scuro){if(a<=0.01||r<1){return;}
    var c=luSprite(tinta,scuro),R=r*1.4;ctx.globalAlpha=a;ctx.drawImage(c,x-R,y-R,R*2,R*2);ctx.globalAlpha=1;}
  /* la Luna gira attorno alla Terra molto più piano di quanto la Terra gira su se stessa */
  function luPos(a){var s=Math.sin(a);return {x:cx+Math.cos(a)*LU.d,y:cy+s*LU.d*0.26-Math.cos(a)*LU.d*0.06,front:s>0,k:0.88+0.12*s};}
  function luLuna(t,front){if(!LU.r){luMisure();}var p=luPos(LU.a0+t*LU.w);if(p.front!==front){return;}luSfera(p.x,p.y,LU.r*p.k,1,null);}
  /* le due lune dopo: girano attorno alle isole, più lente, né troppo lontane né attaccate */
  var DUE=[{a0:0.7,w:0.045,f:1.32,tl:0.95,rr:0.05,tinta:'rgba(170,200,255,0.35)'},{a0:3.9,w:-0.032,f:1.48,tl:1.1,rr:0.036,tinta:'rgba(120,60,200,0.8)',scuro:0.4}];
  function dueR(){return MAP&&MAP.R&&MAP.sc?MAP.R*MAP.sc:Math.min(W,H)*0.4;}
  function duePos(k,te){var L=DUE[k],R=dueR()*L.f,rx=Math.min(R,W*0.46),ry=Math.min(R*TILT*L.tl,H*0.44),a=L.a0+L.w*te,s=Math.sin(a);return {x:cx+Math.cos(a)*rx,y:cy+s*ry,front:s>0,r:Math.max(6,dueR()*L.rr)*(0.88+0.12*s)};}
  function luScoppio(t){ /* la Luna esplode insieme alla Terra: i frammenti si raccolgono nelle due lune */
    if(!LU.r){luMisure();}var p=luPos(LU.a0+t*LU.w);LU.mf=p;LU.fl=1;LU.fr=[];
    for(var i=0;i<46;i++){var a=Math.random()*6.2832,v=LU.r*(1.6+Math.random()*2.6),vs=[];for(var j=0;j<5;j++){var an=j/5*6.2832+Math.random()*0.6;vs.push([Math.cos(an)*(0.7+Math.random()*0.5),Math.sin(an)*(0.7+Math.random()*0.5)]);}
      LU.fr.push({x0:p.x,y0:p.y,ex:p.x+Math.cos(a)*v,ey:p.y+Math.sin(a)*v*0.8,k:i%2,ox:(Math.random()-0.5)*1.6,oy:(Math.random()-0.5)*1.6,sz:2+Math.random()*3.5,rot:Math.random()*6.28,vr:(Math.random()-0.5)*3,sh:vs,g:150+(Math.random()*70|0)});}
  }
  function luDopo(te,front){
    if(!LU.mf){return;}
    var nasc=ease((te-tExpEnd-T.settle*0.45)/(T.settle*0.7));
    for(var k=0;k<2;k++){var q=duePos(k,te);if(q.front===front){luSfera(q.x,q.y,q.r,nasc,DUE[k].tinta,DUE[k].scuro);}}
    if(!front){return;}
    /* la Luna che si spacca, il lampo e i frammenti */
    var ma=1-easeOut(te/0.45);if(ma>0.01){luSfera(LU.mf.x,LU.mf.y,LU.r*LU.mf.k*(1+0.15*(1-ma)),ma,null);}
    if(te<0.9){ctx.save();ctx.globalCompositeOperation='lighter';var fa=Math.max(0,1-te/0.9),g=ctx.createRadialGradient(LU.mf.x,LU.mf.y,0,LU.mf.x,LU.mf.y,LU.r*2.3);
      g.addColorStop(0,'rgba(235,240,255,'+(0.6*fa*fa)+')');g.addColorStop(1,'rgba(235,240,255,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(LU.mf.x,LU.mf.y,LU.r*2.3,0,6.2832);ctx.fill();ctx.restore();}
    var fa2=1-ease((te-tExpEnd-T.settle*0.6)/(T.settle*0.6));if(fa2<=0.01){return;}
    for(var i=0;i<LU.fr.length;i++){var f=LU.fr[i],X,Y,sc=1;
      if(te<tExpEnd){var pp=easeOut(te/T.exp);X=lerp(f.x0,f.ex,pp);Y=lerp(f.y0,f.ey,pp);}
      else{var qq=ease((te-tExpEnd)/T.settle),d=duePos(f.k,te);X=lerp(f.ex,d.x+f.ox*d.r,qq);Y=lerp(f.ey,d.y+f.oy*d.r,qq);sc=1-0.5*qq;}
      var ro=f.rot+f.vr*te,c=Math.cos(ro),s2=Math.sin(ro),z=f.sz*sc;
      ctx.fillStyle='rgba('+f.g+','+f.g+','+(f.g+8)+','+(0.95*fa2)+')';ctx.beginPath();
      for(var v=0;v<f.sh.length;v++){var px=X+z*(f.sh[v][0]*c-f.sh[v][1]*s2),py=Y+z*(f.sh[v][0]*s2+f.sh[v][1]*c);if(v===0){ctx.moveTo(px,py);}else{ctx.lineTo(px,py);}}
      ctx.closePath();ctx.fill();}
  }
  function drawPlanet(planetA){
    var pg=ctx.createRadialGradient(cx-GLOBE*0.34,cy-GLOBE*0.36,GLOBE*0.08,cx,cy,GLOBE*1.04);
    pg.addColorStop(0,'rgba(70,130,200,'+(0.96*planetA)+')');
    pg.addColorStop(0.5,'rgba(34,80,150,'+(0.95*planetA)+')');
    pg.addColorStop(0.85,'rgba(14,40,90,'+(0.9*planetA)+')');
    pg.addColorStop(1,'rgba(8,20,50,0)');
    ctx.fillStyle=pg;ctx.beginPath();ctx.arc(cx,cy,GLOBE*1.04,0,6.2832);ctx.fill();
  }
  function drawAtmosphere(planetA){   /* alone sottile e netto, adatto al globo disegnato */
    ctx.globalCompositeOperation='lighter';
    var ag=ctx.createRadialGradient(cx,cy,GLOBE*0.99,cx,cy,GLOBE*1.16);
    ag.addColorStop(0,'rgba(120,185,255,0)');
    ag.addColorStop(0.08,'rgba(120,185,255,'+(0.28*planetA)+')');
    ag.addColorStop(0.4,'rgba(120,185,255,'+(0.1*planetA)+')');
    ag.addColorStop(1,'rgba(120,185,255,0)');
    ctx.fillStyle=ag;ctx.beginPath();ctx.arc(cx,cy,GLOBE*1.16,0,6.2832);ctx.fill();
    ctx.globalCompositeOperation='source-over';
  }
  /* ---------- Il pianeta si crepa (prima dell'esplosione) ----------
     Al primo clic il pianeta si ferma e si incrina in più punti: le crepe si aprono una dopo l'altra,
     lasciano filtrare la luce del Maelstrom, il pianeta trema sempre di più e infine esplode.
     Da lì l'animazione prosegue esattamente come prima. Un secondo clic durante le crepe fa esplodere subito. */
  var T_CRACK=3.6,cracking=false,cStart=null,CR=[];
  function crGrow(x,y,dir,len,steps){var pts=[[x,y]],seg=len/steps,d0=dir;for(var s=0;s<steps;s++){dir=d0+(Math.random()-0.5)*1.5;var sl=seg*(0.6+Math.random()*0.8);x+=Math.cos(dir)*sl;y+=Math.sin(dir)*sl;pts.push([x,y]);d0+=(Math.random()-0.5)*0.35;}return pts;}
  function makeCracks(){
    CR=[];var n=8;
    for(var i=0;i<n;i++){
      var a=Math.random()*6.2832,r=Math.sqrt(Math.random())*0.68,ox=Math.cos(a)*r,oy=Math.sin(a)*r;
      var main=crGrow(ox,oy,Math.random()*6.2832,0.45+Math.random()*0.45,12),br=[];
      for(var b=0;b<2;b++){var idx=2+((Math.random()*(main.length-3))|0),pp=main[idx],dir=Math.atan2(pp[1]-main[idx-1][1],pp[0]-main[idx-1][0])+(Math.random()<0.5?-1:1)*(0.6+Math.random()*0.6);
        br.push({at:idx/(main.length-1),pts:crGrow(pp[0],pp[1],dir,0.14+Math.random()*0.2,6)});}
      CR.push({t0:0.2+i*(T_CRACK*0.6/n)+Math.random()*0.15,dur:0.5+Math.random()*0.35,main:main,br:br,o:[ox,oy],on:false});
    }
  }
  function crPart(pts,f){var n=pts.length-1,end=f*n;ctx.moveTo(cx+pts[0][0]*GLOBE,cy+pts[0][1]*GLOBE);
    for(var i=1;i<=n;i++){if(i<=end){ctx.lineTo(cx+pts[i][0]*GLOBE,cy+pts[i][1]*GLOBE);}else{var u=end-(i-1);if(u>0){var a=pts[i-1],b=pts[i];ctx.lineTo(cx+(a[0]+(b[0]-a[0])*u)*GLOBE,cy+(a[1]+(b[1]-a[1])*u)*GLOBE);}break;}}}
  function crChips(x,y,n){var S=GLOBE/120;for(var i=0;i<n;i++){var a=Math.random()*6.2832,v=(30+Math.random()*90)*S;
    SP.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-20*S,l:0,L:0.5+Math.random()*0.6,c:Math.random()<0.5?[190,250,255]:[150,135,110],w:0.7+Math.random()*1.1});}}
  function drawCracks(tc,fade){
    var q=clamp01(tc/T_CRACK),S=GLOBE/120,pulse=0.75+0.25*Math.sin(tc*(8+q*16));
    ctx.save();ctx.beginPath();ctx.arc(cx,cy,GLOBE*0.995,0,6.2832);ctx.clip();
    ctx.fillStyle='rgba(4,8,16,'+(0.3*q*fade)+')';ctx.fillRect(cx-GLOBE,cy-GLOBE,GLOBE*2,GLOBE*2);   /* il pianeta si incupisce */
    ctx.globalCompositeOperation='lighter';ctx.lineCap='round';ctx.lineJoin='round';
    for(var i=0;i<CR.length;i++){var c=CR[i],g=clamp01((tc-c.t0)/c.dur);if(g<=0){continue;}
      var ox=cx+c.o[0]*GLOBE,oy=cy+c.o[1]*GLOBE;
      if(!c.on&&fade>=1){c.on=true;try{sfxPlay('crack');}catch(e){}crChips(ox,oy,10);}
      var hot=fade*pulse*(0.55+0.45*q),gr=GLOBE*(0.1+0.24*q),gg=ctx.createRadialGradient(ox,oy,0,ox,oy,gr);
      gg.addColorStop(0,'rgba(200,250,255,'+(0.5*hot)+')');gg.addColorStop(1,'rgba(95,232,224,0)');ctx.fillStyle=gg;ctx.beginPath();ctx.arc(ox,oy,gr,0,6.2832);ctx.fill();
      var eg=easeOut(g);
      ctx.globalCompositeOperation='source-over';ctx.strokeStyle='rgba(10,8,14,'+(0.85*fade)+')';ctx.lineWidth=(3.2+3.4*q)*S;ctx.beginPath();crPart(c.main,eg);   /* bordo scuro della spaccatura */
      c.br.forEach(function(b){var gb=clamp01((eg-b.at)/(1-b.at));if(gb>0){crPart(b.pts,gb);}});ctx.stroke();ctx.globalCompositeOperation='lighter';
      [[(4+6*q)*S,'95,232,224',0.16],[(1.6+1.8*q)*S,'160,240,255',0.6],[(0.7+0.6*q)*S,'255,255,255',0.95]].forEach(function(L){
        ctx.strokeStyle='rgba('+L[1]+','+(L[2]*hot)+')';ctx.lineWidth=L[0];ctx.beginPath();crPart(c.main,eg);
        c.br.forEach(function(b){var gb=clamp01((eg-b.at)/(1-b.at));if(gb>0){crPart(b.pts,gb);}});ctx.stroke();});
    }
    ctx.restore();
    if(q>0.7){var a=(q-0.7)/0.3*fade,rg=ctx.createRadialGradient(cx,cy,GLOBE*0.92,cx,cy,GLOBE*1.7);   /* la luce trabocca dal bordo */
      rg.addColorStop(0,'rgba(170,240,255,'+(0.35*a)+')');rg.addColorStop(1,'rgba(95,232,224,0)');ctx.globalCompositeOperation='lighter';ctx.fillStyle=rg;ctx.beginPath();ctx.arc(cx,cy,GLOBE*1.7,0,6.2832);ctx.fill();}
    ctx.globalCompositeOperation='source-over';
  }
  function crShake(tc){var q=clamp01(tc/T_CRACK),k=0.5+5*q*q;cv.style.transform='translate('+((Math.random()-0.5)*k).toFixed(1)+'px,'+((Math.random()-0.5)*k).toFixed(1)+'px)';shaking=true;}
  function startCrack(){cracking=true;cStart=null;makeCracks();if(hint){hint.style.animation='none';hint.style.opacity='0';}try{sfxPlay('crack');}catch(e){}}
  function endCrack(){cracking=false;cv.style.transform='';shaking=false;trigger();}
  function frame(ts){
    if(start===null){start=ts;}
    var t=(ts-start)/1000;
    if(cracking&&cStart===null){cStart=t;aFreeze=t*ROT;}
    if(triggered&&tTrig===null){tTrig=t;if(!CR.length){aFreeze=t*ROT;}try{luScoppio(t);}catch(e){}}
    var te=triggered?(t-tTrig):-1;
    var dt=Math.min(0.05,Math.max(0,t-lastT));lastT=t;
    ctx.globalCompositeOperation='source-over';
    fadeBg(t,!triggered?0.5:0.3);
    var lastC='';for(var s=0;s<STARS.length;s++){var stx=STARS[s],tw=0.35+0.65*Math.abs(Math.sin(t*stx[5]+s));if(stx[3]!==lastC){lastC=stx[3];ctx.fillStyle='rgb('+lastC+')';}ctx.globalAlpha=stx[2]*tw*0.7;ctx.fillRect(stx[0]*W+Math.sin(t*0.04+s)*3,stx[1]*H,stx[4],stx[4]);}
    ctx.globalAlpha=1;
    drawShootingStar(t,dt);
    if(triggered){shake(te);}
    if(triggered){vortexBack(te,dt,t);}
    var ang=(triggered||cracking)?aFreeze:t*ROT,ca=Math.cos(ang),sa=Math.sin(ang);
    var planetA=!triggered?1:(te<tExpEnd?1-easeOut(te/T.exp):0);
    if(!triggered&&!cracking){drawInvite(t);}
    if(!triggered){luLuna(t,false);}
    if(planetA>0.02){drawGlobe(ang,planetA,t);}
    ORBT=triggered?Math.max(0,te-tExpEnd):0;TH=OMEGA*ORBT;
    if(triggered){mapXform();luDopo(te,false);infall(te,dt);drawIslands(t,ease((te-tExpEnd-0.6)/(T.settle*0.75)));}
    var morph=triggered?ease((te-T.exp*0.25)/(T.exp*0.75+T.settle*0.7)):0;
    var pY0=triggered?aFreeze:ang;
    var on=0;
    for(var i=0;i<F.length;i++){
      var f=F[i];
      var rx=f.x0*ca+f.z0*sa,rz=-f.x0*sa+f.z0*ca,ry=f.y0;
      var gx=cx+rx*GLOBE,gy=cy+ry*GLOBE,dGlobe=(rz+1)/2;
      var X,Y,depth,al,scale;
      if(!triggered){X=gx;Y=gy;depth=dGlobe;al=0.74+0.26*dGlobe;scale=0.55+0.62*dGlobe;}
      else if(te<tExpEnd){var p=easeOut(te/T.exp);var ex=cx+rx*f.er,ey=cy+ry*f.er*0.7;X=lerp(gx,ex,p);Y=lerp(gy,ey,p);depth=dGlobe;al=0.92;scale=0.6+0.62*dGlobe+0.35*p;}
      else{
        var to=te-tExpEnd;
        var rr=f.br;
        var ang2=f.a0+f.spd*to;
        var ox=cx+Math.cos(ang2)*rr,oy=cy+Math.sin(ang2)*rr*VFLAT+f.vy*0.3,od=(Math.sin(ang2)+1)/2;
        if(f.mi&&MAP){var mp=mapPt(f.mx,f.my,f.mi,t);ox=mp[0];oy=mp[1];od=0.5;}
        var fade=f.mi?(1-0.62*ease((te-tSetEnd+1.2)/2.2)):1,tw2=f.mi?(0.75+0.25*Math.sin(t*2.6+i)):1;
        if(te<tSetEnd){var q=ease((te-tExpEnd)/T.settle);var ex2=cx+rx*f.er,ey2=cy+ry*f.er*0.7;X=lerp(ex2,ox,q);Y=lerp(ey2,oy,q);depth=od;al=0.9*fade;scale=(0.7+0.5*od)*(f.mi?1-0.3*q:1);}
        else{X=ox;Y=oy;depth=od;al=(f.mi?0.9*fade*tw2:0.6+0.4*od);scale=f.mi?0.7:0.55+0.6*od;}
      }
      if(!triggered){continue;}
      var pY=triggered?(pY0+te*f.tby):pY0,pX=triggered?(te*f.tbx):0;
      var cY=Math.cos(pY),sY=Math.sin(pY),cX=Math.cos(pX),sX=Math.sin(pX);
      var ux1=f.u0x*cY+f.u0z*sY,uz1=-f.u0x*sY+f.u0z*cY,uy2=f.u0y*cX-uz1*sX;
      var vx1=f.v0x*cY+f.v0z*sY,vz1=-f.v0x*sY+f.v0z*cY,vy2=f.v0y*cX-vz1*sX;
      var face=Math.abs(ux1*vy2-uy2*vx1);if(face>1){face=1;}
      f._X=X;f._Y=Y;f._d=depth;f._a=al;f._s=scale;f._ux=ux1;f._uy=uy2;f._vx=vx1;f._vy=vy2;f._f=face;
      f._r=f.ec[0]+(f.tc[0]-f.ec[0])*morph;f._g=f.ec[1]+(f.tc[1]-f.ec[1])*morph;f._b=f.ec[2]+(f.tc[2]-f.ec[2])*morph;
      order[on++]=i;
    }
    order.length=on;
    order.sort(function(a,b){return F[a]._d-F[b]._d;});
    for(var oi=0;oi<on;oi++){
      var ff=F[order[oi]],dep=ff._d;
      var dsh=(ff.cont?(0.66+0.34*dep):(0.45+0.55*dep))*(0.74+0.26*ff._f);
      ctx.fillStyle='rgba('+((ff._r*dsh)|0)+','+((ff._g*dsh)|0)+','+((ff._b*dsh)|0)+','+ff._a+')';
      var ssz=ff.sz*ff._s*1.7;
      if(ff.cont&&morph>0.05){var gl=ctx.createRadialGradient(ff._X,ff._Y,0,ff._X,ff._Y,ssz*2.1),ga=0.16*morph*(0.7+0.3*Math.sin(t*2.2+order[oi]));
        gl.addColorStop(0,'rgba('+ff.tc[0]+','+ff.tc[1]+','+ff.tc[2]+','+ga+')');gl.addColorStop(1,'rgba('+ff.tc[0]+','+ff.tc[1]+','+ff.tc[2]+',0)');
        ctx.globalCompositeOperation='lighter';ctx.fillStyle=gl;ctx.beginPath();ctx.arc(ff._X,ff._Y,ssz*2.1,0,6.2832);ctx.fill();ctx.globalCompositeOperation='source-over';
        ctx.fillStyle='rgba('+((ff._r*dsh)|0)+','+((ff._g*dsh)|0)+','+((ff._b*dsh)|0)+','+ff._a+')';}
      ctx.beginPath();
      for(var v=0;v<ff.shape.length;v++){var sx=ff.shape[v][0],sy=ff.shape[v][1];var px=ff._X+ssz*(sx*ff._ux+sy*ff._vx),py=ff._Y+ssz*(sx*ff._uy+sy*ff._vy);if(v===0){ctx.moveTo(px,py);}else{ctx.lineTo(px,py);}}
      ctx.closePath();ctx.fill();
    }
    if(planetA>0.02){drawAtmosphere(planetA*(triggered?1:0.85+0.3*Math.sin(t*1.7)));}
    if(!triggered){luLuna(t,true);}else{luDopo(te,true);}
    if(cracking){var tc=t-cStart;drawCracks(tc,1);drawSparks(dt);crShake(tc);if(tc>=T_CRACK){endCrack();}}
    else if(triggered&&CR.length&&te<0.45){drawCracks(T_CRACK,1-te/0.45);}
    if(triggered){drawArcs(t,te);vortexFront(te,dt,t);drawSparks(dt);drawBlast(te);}
    if(triggered&&te>=tTitle&&ttl&&!ttl.classList.contains('show')){ttl.classList.add('show');}
    if(triggered&&!hintBack&&te>=tTitle+0.8){hintBack=true;if(hint){hint.style.animation='';hint.style.opacity='';}}
    raf=requestAnimationFrame(frame);
  }
  function finish(){if(done){return;}done=true;cancelAnimationFrame(raf);document.body.style.overflow='';if(intro&&intro.parentNode){intro.parentNode.removeChild(intro);}window.removeEventListener('resize',resize);}
  function exitIntro(){if(done){return;}if(intro){intro.classList.add('hide');}setTimeout(finish,1150);}
  function trigger(){if(triggered||done){return;}triggered=true;burst();try{assignTargets();}catch(e){MAP=null;}if(hint){hint.style.animation='none';hint.style.opacity='0';}if(window.__sfxBoom){try{window.__sfxBoom(0.6);}catch(e){}}setTimeout(function(){if(!done&&window.__sfxVortex){try{window.__sfxVortex();}catch(e){}}},T.exp*1000);}
  intro.addEventListener('click',function(){if(done){return;}if(!triggered&&!cracking){startCrack();}else if(cracking){endCrack();}else{exitIntro();}});
  if(skip){skip.addEventListener('click',function(e){e.stopPropagation();exitIntro();});}
  if(reduce){if(ttl){ttl.classList.add('show');}intro.classList.add('hide');setTimeout(finish,900);}
  else{var via=function(){raf=requestAnimationFrame(frame);};if(window.tcjPrimaIntro)tcjPrimaIntro(via);else via();}   /* parte dopo le schermate delle novità (js/novita.js) */
})();
