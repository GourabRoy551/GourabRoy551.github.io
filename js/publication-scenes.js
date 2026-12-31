"use strict";
// Original, illustrative models of the papers' subjects. They do not
// reproduce dataset examples, patient images or model predictions.
function publicationScenes({ paint, gradient, randomSequence, steel, brass, enamel, silver }) {
  const { cos, sin, PI, abs, min, max, sqrt, floor } = Math;
  const tau = PI * 2;
  const mix = (a,b,f) => a + (b-a)*f;
  const ivory = ["#fffaf0","#e7d8b8","#bbab91"];
  const graphite = ["#365c59","#193e3e","#132f32"];
  const paper = "#fff7e2";

  // Nine isolated letters in Noto Sans Syloti Nagri followed by Bengali অ
  // in Hind Siliguri, Tiro Bangla and Galada. See assets/letterform-credits.txt.
  // Outlines keep the samples legible on systems without the scripts installed.
  const letters = [
    [399.5,-339.5,833,679,"M668 0L668 -505L665 -506Q574 -394 507 -310.5Q440 -227 390 -168.5Q340 -110 301 -73.5Q262 -37 227.5 -20.5Q193 -4 157 -4Q119 -4 88.5 -25.5Q58 -47 37 -106L108 -139Q120 -108 132 -94.5Q144 -81 164 -81Q183 -81 206 -95.5Q229 -110 263.5 -145Q298 -180 350 -240.5Q402 -301 478.5 -392.5Q555 -484 662 -611L-17 -611L-17 -679L816 -679L816 -611L743 -611L743 0L668 0Z"],
    [254.5,-332.5,543,693,"M395 14Q355 -45 310 -84Q265 -123 220.5 -146.5Q176 -170 136.5 -183Q97 -196 67 -205L78 -279Q101 -276 116 -275Q131 -274 148 -274Q206 -274 256 -289Q306 -304 336.5 -333.5Q367 -363 367 -404Q367 -440 348 -453.5Q329 -467 305 -467Q294 -467 272.5 -460Q251 -453 225.5 -433Q200 -413 178 -374L122 -397L122 -611L-17 -611L-17 -679L526 -679L526 -611L200 -611L200 -483Q241 -517 270.5 -525Q300 -533 326 -533Q376 -533 409.5 -499.5Q443 -466 443 -410Q443 -350 408 -308Q373 -266 315 -243.5Q257 -221 189 -221L188 -217Q228 -203 274 -183Q320 -163 367 -127Q414 -91 456 -28L395 14Z"],
    [365,-339.5,744,679,"M380 0Q324 0 266.5 -18Q209 -36 160.5 -74.5Q112 -113 82.5 -172.5Q53 -232 53 -314Q53 -382 74.5 -438Q96 -494 128 -537Q160 -580 192 -611L-7 -611L-7 -679L737 -679L737 -611L296 -611Q276 -595 248 -568.5Q220 -542 193 -505Q166 -468 148.5 -420Q131 -372 131 -314Q131 -233 165 -180Q199 -127 255.5 -100.5Q312 -74 379 -74Q413 -74 449.5 -80Q486 -86 517.5 -100.5Q549 -115 569 -139.5Q589 -164 589 -200Q589 -249 562.5 -272Q536 -295 500 -295Q481 -295 458 -290Q435 -285 417 -278L395 -349Q454 -365 478 -383.5Q502 -402 502 -433Q502 -465 483.5 -479Q465 -493 441 -493Q421 -493 399 -479.5Q377 -466 377 -435Q377 -424 380 -412L304 -395Q298 -416 298 -435Q298 -477 321.5 -504.5Q345 -532 379 -546Q413 -560 446 -560Q473 -560 503.5 -548.5Q534 -537 555.5 -510Q577 -483 577 -435Q577 -410 564.5 -386.5Q552 -363 527 -347Q591 -347 628.5 -308Q666 -269 666 -199Q666 -143 639 -104.5Q612 -66 569 -43Q526 -20 476 -10Q426 0 380 0Z"],
    [442.5,-339.5,919,679,"M405 0L405 -307Q347 -258 285.5 -197.5Q224 -137 159 -62L87 -95L87 -611L-17 -611L-17 -679L902 -679L902 -611L827 -611L827 0L751 0L751 -522L748 -523Q690 -498 622.5 -460Q555 -422 480 -366L480 0L405 0ZM168 -189Q226 -252 286 -305Q346 -358 405 -403L405 -611L164 -611L164 -190L168 -189ZM753 -611L480 -611L480 -456Q552 -505 620.5 -543Q689 -581 753 -611Z"],
    [477,-339.5,988,679,"M810 0L810 -558L807 -560Q720 -484 645.5 -393Q571 -302 510 -204L430 -236L430 -544L427 -545Q345 -471 275 -383.5Q205 -296 147 -204L68 -236L68 -611L-17 -611L-17 -679L971 -679L971 -611L886 -611L886 0L810 0ZM148 -340Q206 -420 265 -483.5Q324 -547 400 -611L144 -611L144 -341L148 -340ZM511 -340Q569 -420 627.5 -483.5Q686 -547 762 -611L507 -611L507 -341L511 -340Z"],
    [328,-339.5,690,679,"M503 0L503 -611L252 -611Q282 -574 311.5 -527.5Q341 -481 361 -427.5Q381 -374 381 -316Q381 -254 358 -212Q335 -170 297 -149Q259 -128 214 -128Q172 -128 136 -147Q100 -166 78 -202Q56 -238 56 -288Q56 -323 76 -355.5Q96 -388 143 -416Q190 -444 269 -464Q245 -508 216.5 -547Q188 -586 162 -611L-17 -611L-17 -679L673 -679L673 -611L579 -611L579 0L503 0ZM207 -196Q228 -196 250.5 -208.5Q273 -221 288.5 -247Q304 -273 304 -314Q304 -335 301 -356Q298 -377 293 -398Q229 -384 194.5 -363.5Q160 -343 147 -320.5Q134 -298 134 -276Q134 -238 155.5 -217Q177 -196 207 -196Z"],
    [310,-339.5,654,679,"M466 0L466 -592Q462 -593 456 -593Q412 -593 362.5 -570Q313 -547 268 -509Q223 -471 190 -426Q282 -388 315.5 -337.5Q349 -287 349 -230Q349 -192 331.5 -158.5Q314 -125 280.5 -104Q247 -83 199 -83Q160 -83 124.5 -102.5Q89 -122 66.5 -159Q44 -196 44 -249Q44 -306 66 -360Q88 -414 125.5 -461.5Q163 -509 210 -547.5Q257 -586 306 -611L-17 -611L-17 -679L637 -679L637 -611L541 -611L541 0L466 0ZM200 -153Q234 -153 252.5 -175Q271 -197 271 -225Q271 -263 246 -300Q221 -337 156 -364Q140 -334 131 -305Q122 -276 122 -245Q122 -206 145 -179.5Q168 -153 200 -153Z"],
    [376,-339.5,786,679,"M608 0L608 -517L605 -518Q534 -473 453.5 -405.5Q373 -338 294 -251Q215 -164 147 -59L68 -91L68 -611L-17 -611L-17 -679L769 -679L769 -611L684 -611L684 0L608 0ZM148 -196Q208 -280 285 -355.5Q362 -431 446 -495.5Q530 -560 610 -611L144 -611L144 -197L148 -196Z"],
    [326.5,-339.5,687,679,"M509 0L509 -541Q442 -502 388.5 -469.5Q335 -437 294 -409Q324 -358 335 -317Q346 -276 346 -236Q346 -200 328 -170Q310 -140 278.5 -121.5Q247 -103 204 -103Q156 -103 126.5 -123Q97 -143 83.5 -174Q70 -205 70 -238Q70 -286 100 -329.5Q130 -373 197 -424Q169 -464 128.5 -510.5Q88 -557 32 -611L-17 -611L-17 -679L670 -679L670 -611L585 -611L585 0L509 0ZM256 -467Q302 -498 360 -533.5Q418 -569 490 -611L135 -611Q173 -569 203.5 -533.5Q234 -498 256 -467ZM207 -172Q235 -172 254.5 -190.5Q274 -209 274 -243Q274 -267 264.5 -297.5Q255 -328 234 -367Q187 -330 165.5 -299.5Q144 -269 144 -238Q144 -213 159.5 -192.5Q175 -172 207 -172Z"],
    [455,-335.5,950,671,"M845 0L705 0Q705 -127 583 -127L541 -127Q462 -56 344 -56Q208 -56 122.5 -136Q37 -216 37 -376Q37 -418 43 -464L178 -464Q171 -418 171 -374Q171 -275 217.5 -225.5Q264 -176 340 -176Q411 -176 447.5 -217.5Q484 -259 484 -321Q484 -359 470 -383Q456 -407 428 -407Q404 -407 390.5 -389.5Q377 -372 377 -344Q377 -317 388 -286L268 -286Q252 -320 252 -363Q252 -435 298.5 -477Q345 -519 422 -519Q513 -519 568.5 -462Q624 -405 624 -318Q624 -275 612 -239Q675 -235 705 -191L705 -559L-20 -559L-20 -671L930 -671L930 -559L845 -559L845 0Z"],
    [366.5,-293.5,833,653,"M354 -95Q289 -95 224 -136.5Q159 -178 101 -269.5Q43 -361 -1 -509L9 -509L39 -500Q84 -382 133.5 -314.5Q183 -247 235 -218.5Q287 -190 337 -190Q387 -190 419 -211Q451 -232 466 -263.5Q481 -295 481 -326Q481 -351 470 -377Q459 -403 434.5 -421Q410 -439 369 -439Q374 -429 376.5 -417.5Q379 -406 379 -396Q379 -354 354 -334.5Q329 -315 297 -315Q254 -315 227.5 -344.5Q201 -374 201 -408Q201 -446 224.5 -470Q248 -494 286 -502Q274 -517 254 -530.5Q234 -544 208 -552L10 -552L-50 -612L-50 -620L723 -620L783 -560L783 -552L698 -552L698 -208Q698 -151 699 -97Q700 -43 704 33L693 33L666 16Q657 -18 636.5 -55.5Q616 -93 586.5 -129Q557 -165 520 -192Q497 -148 453.5 -121.5Q410 -95 354 -95ZM620 -552L311 -552Q318 -542 324.5 -531Q331 -520 339 -506Q389 -502 427 -481Q465 -460 491 -427.5Q517 -395 530 -357Q543 -319 543 -283Q543 -266 540 -250Q567 -226 587.5 -202.5Q608 -179 627 -150L630 -152Q623 -189 621.5 -249.5Q620 -310 620 -419L620 -552Z"],
    [365,-335.5,776,671,"M447 0L449 -8Q450 -14 450.5 -20Q451 -26 451 -31Q451 -65 439.5 -96.5Q428 -128 405 -157Q379 -124 340 -104.5Q301 -85 255 -85Q200 -85 149 -116.5Q98 -148 58 -206Q24 -256 4.5 -315.5Q-15 -375 -15 -431Q-15 -469 -1.5 -489.5Q12 -510 38 -510Q49 -510 60 -504.5Q71 -499 79 -490Q64 -471 57.5 -450.5Q51 -430 51 -403Q51 -318 104 -258Q157 -198 233 -198Q294 -198 334 -239Q374 -280 374 -339Q374 -356 369 -370Q364 -384 355 -395Q351 -356 320 -329.5Q289 -303 247 -303Q194 -303 160.5 -336.5Q127 -370 127 -421Q127 -467 158 -498.5Q189 -530 236 -530Q320 -530 383.5 -457Q447 -384 447 -287Q447 -280 446.5 -272.5Q446 -265 445 -258Q458 -227 465.5 -198.5Q473 -170 476 -138L555 -509Q532 -546 502.5 -556.5Q473 -567 418 -567L-7 -567L-23 -671L351 -671Q427 -671 481.5 -642.5Q536 -614 566 -557Q582 -613 617.5 -642Q653 -671 707 -671L737 -671L753 -567L727 -567Q703 -567 687.5 -549Q672 -531 664 -494L562 0L447 0Z"],
  ].map(([x,y,w,h,d])=>({x,y,w,h,path:new Path2D(d)}));

  function glyph(ctx, index, x, y, size, color) {
    const form = letters[index];
    const scale = size / max(form.w,form.h);
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(scale,scale);
    ctx.translate(-form.x,-form.y);
    ctx.fillStyle = color;
    ctx.fill(form.path);
    ctx.restore();
  }

  function bracket(s,x,y,w,h,stroke,l=7) {
    for (const i of [-1,1]) for (const j of [-1,1]) {
      const u=x+i*w/2, v=y+j*h/2;
      s.stroke([[u-i*l,v],[u,v],[u,v-j*l]],stroke,1.8);
    }
  }

  // Moving signal between two points in model space.
  function connect(s,a,b,f,color,weight=1) {
    s.line([a,b],s.wire,weight);
    s.dot(a.map((x,j)=>mix(x,b[j],f%1)),2.3,color);
  }

  function documentOCR(s,t) {
    const { c, box, plane, shade, stroke, green, p }=s;
    const index = [0,1,2,3,4,5,6,7,8];
    const mark = (1+sin(.95*t))/2;
    shade([-37,0,-12],150,56);
    // An angled bookstand, with individual glyphs registered to the page.
    for(let i=3;i>=0;i--) {
      const x=-130+i*4, y=57+i*6, z=99-i*5;
      plane([x,y,z],[1,0,0],[0,-.8,-.6],ctx=>{
        ctx.fillStyle=i ? "#c8b996" : "#f6e5bb";
        ctx.fillRect(0,0,148,174);
        ctx.strokeStyle="#ac986e";ctx.lineWidth=1;ctx.strokeRect(0,0,148,174);
        if(i) return;
        for (const a of [9,13,159,163]) stroke([[10,a],[138,a]],"#bc8752",.8);
        for(let j=0;j<5;j++) {
          const y=32+j*27;
          for(let k=0;k<5;k++) {
            const x=22+26*k;
            const key=index[(j*5+k+4)%9];
            glyph(ctx,key,x,y,18,"#594731");
            if(j===2 && k>=1 && k<=3) {
              ctx.fillStyle="#1d7b6f1f";ctx.fillRect(x-11,y-11,22,22);
              ctx.strokeStyle="#267a66";ctx.lineWidth=1;ctx.strokeRect(x-11,y-11,22,22);
            }
          }
        }
        const u=12+123*mark;
        ctx.fillStyle=gradient(ctx.createLinearGradient(u-18,0,u,0),["#e9b84700","#f0bf5377"]);
        ctx.fillRect(u-18,16,18,140);
        stroke([[u,16],[u,155]],"#b86b1c",1.4);
      });
    }
    for(let k=0;k<3;k++) {
      const z=111-54*k;
      const x=65+7*cos(t+k);
      const pt=[x,0,z-21];
      connect(s,[-82+26*k,-12,47],pt,t*.45+k*.33,green);
      box(x,-7,z-42,48,7,42,enamel);
      plane([x,-7,z],[1,0,0],[0,0,-1],ctx=>glyph(ctx,6+k,24,21,29,paper));
    }
  }

  function banglaFonts(s,t) {
    const {box,plane,shade,vessel,line,p,stroke,green,rust}=s;
    shade([0,0,-18],173,41,.25);
    for(let i=0;i<3;i++) {
      const x=(i-1)*100, z=8+8*sin(t*1.1-i*1.65)+6*(1-i);
      const col=[enamel,brass,graphite][i];
      shade([x,0,-10],69,14);
      box(x-41,-18,z,82,36,101,col);
      box(x-39,-20,z+2,78,2,97,ivory);
      plane([x-39,-20,z+99],[1,0,0],[0,0,-1],ctx=>{
        ctx.fillStyle="#f6edd6";ctx.fillRect(0,0,78,97);
        for (const y of [24,68]) stroke([[4,y],[74,y]],"#a7b9ac",.9);
        glyph(ctx,9+i,39,46,61,["#165a50","#a75c26","#213f40"][i]);
        const yy=43+32*sin(1.05*t-i*.4);
        stroke([[4,yy],[74,yy]],"#d58631",1.1);
        for(let k=0;k<3;k++) {
          ctx.fillStyle=col[1];
          ctx.fillRect(27+k*9,85,k<=i?7:2,3);
        }
      });
      // Thin baseline markings attached to each physical type block.
      line([[x-41,-18,z+101],[x+41,-18,z+101]],"#ffffff90",1);
    }
  }

  // Seeded grain specimens on one slide, with the same texture magnified
  // inside the moving inspection lens.
  let grainPlate;
  function grainTexture() {
    return paint(900,480,ctx=>{
      ctx.scale(3,3);
      const rand=randomSequence(842);
      ctx.fillStyle="#183a38";ctx.fillRect(0,0,300,160);
      for(let j=0;j<5;j++) {
        const x=60*j;
        ctx.fillStyle=j%2 ? "#294c45" : "#244941";
        ctx.beginPath();ctx.roundRect(x+3,4,54,152,5);ctx.fill();
        for(let row=0;row<8;row++) for(let col=0;col<3;col++) {
          const a=x+13+col*17+rand()*3-1.5,b=16+row*18+rand()*4-2;
          const w=2.9+rand()*1.25+[.6,0,-.3,1,.1][j],h=6+rand()+[1.9,1,2.4,.15,1.4][j];
          ctx.save();ctx.translate(a,b);ctx.rotate((rand()-.5)*2.65);
          ctx.fillStyle="#101e1d88";ctx.beginPath();ctx.ellipse(1.1,1.6,w,h,0,0,tau);ctx.fill();
          ctx.fillStyle=gradient(ctx.createLinearGradient(-w,0,w,0),["#bb9b6c","#fff7d9",["#f0d39e","#ffe3ae","#f6efdb","#dbc08c","#efe5cb"][j],"#ba9864"]);
          ctx.beginPath();ctx.ellipse(0,0,w,h,0,0,tau);ctx.fill();
          ctx.strokeStyle="#e0b37688";ctx.lineWidth=.5;
          ctx.beginPath();ctx.moveTo(-.5,-h*.8);ctx.quadraticCurveTo(-w*.8,0,0,h*.86);ctx.stroke();
          ctx.restore();
        }
      }
    });
  }

  function rice(s,t) {
    grainPlate ||= grainTexture();
    const {plane,box,line,shade,p,c,oval,stroke}=s;
    shade([0,0,-13],185,59);
    box(-150,-80,-9,300,160,9,graphite);
    plane([-150,80,0],[1,0,0],[0,-1,0],ctx=>ctx.drawImage(grainPlate,0,0,300,160));
    const a=28*sin(t*.9)+25,b=17*cos(.85*t);
    const [u,v]=p([a,b,17]);
    c.save();c.translate(u,v);
    stroke([[30,27],[80,69]],"#2e4542",13);
    stroke([[30,27],[80,69]],"#c59a53",7);
    stroke([[48,43],[85,74]],"#193e3d",15);
    stroke([[51,43],[84,71]],"#4c7871",4);
    oval(0,0,54,54,"#163532","#112d2b",1);
    c.beginPath();c.arc(0,0,48,0,tau);c.clip();
    c.drawImage(grainPlate,3*(150+a-25),3*(80-b-25),150,150,-50,-50,100,100);
    c.fillStyle=gradient(c.createLinearGradient(-40,-40,34,40),["#c7fffc55","#e2fff900","#09172c22"]);
    c.fillRect(-50,-50,100,100);
    c.restore();
    oval(u,v,49,49,null,"#c0d0bf",3);
    oval(u,v,52,52,null,"#284f4d",3);
    c.strokeStyle="#fffff8bb";c.lineWidth=2.6;c.beginPath();c.arc(u,v,43,3.54,4.52);c.stroke();
  }

  function axialSlice(seed,patch) {
    return paint(270,270,ctx=>{
      ctx.scale(2,2);
      const rng=randomSequence(seed);
      function disc(x,y,w,h,fill,angle=0) {
        ctx.fillStyle=fill;
        ctx.beginPath();ctx.ellipse(x,y,w,h,angle,0,tau);ctx.fill();
      }
      ctx.fillStyle="#132d36";ctx.fillRect(0,0,135,135);
      disc(67,66,61,51,"#93a9af");disc(67,66,59,48,"#657e89");
      disc(67,66,55,43,"#9db0b3");
      for(const side of [-1,1]) {
        ctx.save();ctx.translate(67,64);ctx.scale(side,1);
        const lung=new Path2D("M7 -28 C25 -52 47 -22 47 5 C47 48 10 43 7 28 Q2 16 11 8 Q15 2 7 -10Z");
        ctx.fillStyle="#122b36";ctx.fill(lung);
        for(let i=0;i<8;i++){
          const a=-1.38+i*.385;
          disc(53*cos(a),44*sin(a)+1,5,2,"#f4fcf6",a+1.57);
        }
        ctx.clip(lung);
        for (let i=0;i<68;i++) {
          const a=rng()*tau,x=10+rng()*38,y=39*sin(a);
          disc(x,y,rng()+.3,rng()+.3,"#bac8c9a8");
          if(i%6===0) {
            ctx.beginPath();ctx.moveTo(12,1);ctx.quadraticCurveTo(23,y*.45,x,y);
            ctx.strokeStyle="#acc7cf8a";ctx.lineWidth=rng()+.45;ctx.stroke();
          }
        }
        if(patch && side===1)for(let i=0;i<95;i++)disc(29+14*rng(),10+18*rng(),rng()*5,2*rng(),"#cedbda30",rng()*PI);
        ctx.restore();
      }
      disc(67,90,8,7,"#dbe9eb");disc(67,90,5,5,"#728789");
      disc(67,65,4,4,"#182e36");disc(67,101,2,6,"#d4dbd9");
      for(let j=0;j<3200;j++)disc(6+rng()*123,10+rng()*114,.66,.6,"#ffffff12");
    });
  }

  let scans;
  function covid(s,t) {
    scans ||= [axialSlice(1,true),axialSlice(8,true),axialSlice(4,false)];
    const {c,box,plane,shade,p,line,green,rust}=s;
    shade([0,5,-12],165,45);
    const locations=[[-77,0,48],[64,39,89],[92,-28,3]];
    for (let i=1;i<3;i++) {
      const col=i===1 ? green:rust;
      const [x,y,z]=locations[i];
      const a=[-21,0,48],b=[x-49,y,z];
      line([a,b],col,1.4);
      connect(s,a,b,t*.8+i*.35,col);
    }
    for (let i=0;i<3;i++) {
      const [x,y,z]=locations[i],size=i===0?112:91;
      box(x-size/2,y,z-size/2,size,6,size,steel);
      plane([x-size/2,y,z+size/2],[1,0,0],[0,0,-1],ctx=>{
        ctx.drawImage(scans[i],0,0,size,size);
        ctx.strokeStyle=i===2?"#df985b":"#71b498";ctx.lineWidth=2;ctx.strokeRect(0,0,size,size);
        if (i<2) bracket(s,.75*size,.62*size,.2*size,.21*size,"#f3c983",4);
        const scan=.5+.4*sin(1.3*t-.68*i);
        ctx.fillStyle="#9fedd936";ctx.fillRect(1,scan*size-6,size-2,7);
        ctx.fillStyle="#abf4dc";ctx.fillRect(1,scan*size,size-2,1.1);
      });
    }
  }

  // Leaf texture and the explanation live on separate planes. Regions
  // correspond to the same drawn spots as the planes separate and rejoin.
  function leafTexture() {
    return paint(600,420,ctx=>{
      ctx.scale(3,3);
      const blade=new Path2D("M15 119 Q26 16 189 16 Q163 137 15 119Z");
      ctx.fillStyle=gradient(ctx.createLinearGradient(51,21,148,138),["#184f42","#4c823e","#9bb149","#497748"]);
      ctx.fill(blade);
      ctx.save();ctx.clip(blade);
      const rnd=randomSequence(591);
      for(let i=0;i<3600;i++) {
        ctx.fillStyle=i%2?"#1a48292e":"#d4ee6f28";
        ctx.fillRect(rnd()*200,rnd()*140,1.3,1.7);
      }
      for(let i=1;i<14;i++) {
        const a=i/14,x=15+a*174,y=119-103*a;
        for(const d of [-1,1]){
          ctx.beginPath();ctx.moveTo(x,y);
          ctx.quadraticCurveTo(x+(d===1?23:0),y-(d===1?4:20),x+(d===1?56:15),y-(d===1?13:60));
          ctx.strokeStyle="#c6d77880";ctx.lineWidth=.9;ctx.stroke();
        }
      }
      for(const [x,y,r] of [[73,65,12],[113,84,7],[135,37,8],[66,93,4],[153,55,5]]) {
        const g=gradient(ctx.createRadialGradient(x,y,0,x,y,r),["#603823","#a16129","#c1a643","#897b3000"]);
        ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
        for(let j=0;j<10;j++) {
          ctx.fillStyle="#703e22b0";ctx.fillRect(x+r*(rnd()-.5),y+r*(rnd()-.5),1,1.7);
        }
      }
      ctx.restore();
      ctx.strokeStyle="#d2df92";ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(2,130);ctx.lineTo(184,20);ctx.stroke();
    });
  }

  let leaf;
  function plant(s,t) {
    leaf ||= leafTexture();
    const {plane,box,line,path,stroke,shade}=s;
    const spread=27+21*sin(.87*t);
    shade([0,0,-20],152,35);
    box(-123,-12,-12,223,8,160,enamel);
    plane([-123,-12,148],[1,0,0],[0,0,-1],ctx=>{
      ctx.fillStyle="#dce8ca";ctx.fillRect(0,0,223,160);
      ctx.drawImage(leaf,4,5,215,150);
    });
    for(const [x,z] of [[-123,148],[100,148],[-123,-12],[100,-12]]){
      line([[x,-12,z],[x+spread,-12-spread,z+spread*.65]],"#6c9b8cb0",.9);
    }
    plane([-123+spread,-12-spread,148+spread*.65],[1,0,0],[0,0,-1],ctx=>{
      ctx.fillStyle="#c0f1cd1f";ctx.fillRect(0,0,223,160);
      ctx.strokeStyle="#478c7a99";ctx.lineWidth=1.1;ctx.strokeRect(0,0,223,160);
      ctx.translate(4,5);ctx.scale(1.075,150/140);
      for(const [x,y,r] of [[73,65,16],[113,84,12],[135,37,11],[66,93,8],[153,55,8]]){
        const patch=Array.from({length:7},(_,i)=>[x+cos(i*tau/7)*r,y+sin(i*tau/7)*r*(i%2?.91:1.04)]);
        path(patch,"#ffbc4294","#fff5bc",1.3);
      }
    });
  }

  function maize(s,t) {
    const {c,shade,plane,line,poly,glow,p,oval,path,box,stroke}=s;
    shade([-38,0,-16],151,30,.19);
    // Kernels sit on a tapered cylinder, rotating around its vertical axis.
    for(let i=0;i<16;i++) {
      const z=4+i*10,r=34-29*(i/15)**5;
      const pos=[];
      for(let j=0;j<17;j++){
        const a=(j+i*.12)*tau/17+t*.32;
        pos.push([cos(a)*r-76,sin(a)*r,z]);
      }
      pos.sort((a,b)=>(b[1]-a[1])*s.ca-(b[0]-a[0])*s.sa);
      for (const q of pos) {
        const [u,v]=p(q);
        const color=gradient(c.createLinearGradient(u-3,v-5,u+2,v+6),["#ffea94","#f3ad2d","#bd631c"]);
        oval(u,v,6.3,5.9,color,"#b97425",.6);
      }
    }
    for (const d of [-1,1]){
      const stem=[-74,-16,-7],tip=[-72+d*65,-14,98+(d===1?9:0)];
      const mid=[-70+d*38,-44,50];
      poly([stem,[-70+d*30,-28,5],tip,mid],"#587f41");
      poly([stem,mid,tip,[-70+d*20,-42,57]],"#95ad56");
      line([stem,mid,tip],"#cbcf78",1.1);
    }
    // A separate maize leaf shows a stylised spatial explanation.
    box(11,-9,12,120,7,118,graphite);
    plane([11,-9,130],[1,0,0],[0,0,-1],ctx=>{
      ctx.save();ctx.beginPath();ctx.rect(0,0,120,118);ctx.clip();
      ctx.fillStyle="#153a36";ctx.fillRect(0,0,120,118);
      ctx.translate(60,59);ctx.rotate(.55);
      ctx.fillStyle=gradient(ctx.createLinearGradient(-34,0,34,0),["#25604a","#699843","#90ae48","#316e39"]);ctx.fillRect(-34,-100,68,200);
      for(let k=-8;k<9;k++)stroke([[k*4,-100],[k*4,100]],k?"#bfd77360":"#bbd370",k?.65:2.5);
      for(const [x,y,r] of [[15,-26,24],[-17,-16,10],[-16,22,18],[12,47,10]]) {
        oval(x,y,r*.2,r*.46,"#7f482b");
        ctx.globalAlpha=.68+.22*sin(t*1.6+y);
        glow(x,y,r,["#ee5529","#ffad16d9","#ffe26299","#7afadaa0","#76c9ea00"]);
      }
      ctx.restore();
    });
    const [a,b]=p([-28,0,77]),[d,e]=p([11,-9,71]);
    stroke([[a,b],[d,e]],s.green,1.1);
    oval(mix(a,d,(t*.63)%1),mix(b,e,(t*.63)%1),2.6,2.6,s.rust);
  }

  function featureMap(s,x,y,z,n,base,seed) {
    const {box,plane}=s;
    box(x,y,z,n,4,n,base);
    plane([x,y,z+n],[1,0,0],[0,0,-1],ctx=>{
      const rnd=randomSequence(seed),cell=(n-4)/6;
      ctx.fillStyle=base[2];ctx.fillRect(0,0,n,n);
      for(let j=0;j<6;j++)for(let k=0;k<6;k++){
        ctx.fillStyle=rnd()>.56?base[0]:base[1];
        ctx.fillRect(2+j*cell,2+k*cell,cell-.75,cell-.75);
      }
    });
  }

  function poultry(s,t) {
    const { shade,box,plane,oval,glow,p,line }=s;
    shade([0,5,-12],178,42,.22);
    // Imaging sample, parallel convolutional features and a fused heatmap.
    for(const i of [0,1]) {
      const x=i ? 81:-151,z=23;
      box(x,-8,z,79,6,90,steel);
      plane([x,-8,z+90],[1,0,0],[0,0,-1],ctx=>{
        ctx.fillStyle=i?"#254144":"#e6decb";ctx.fillRect(0,0,79,90);
        const rnd=randomSequence(600);
        oval(39,44,32,32,i?"#2d5a5a":"#d4cbb9","#ffffffb0",1);
        for(let j=0;j<115;j++) {
          const a=rnd()*tau,r=rnd()*21;
          const u=39+cos(a)*r,v=44+sin(a)*r;
          const color=i?"#73957270":["#97753d","#695033","#b99d65","#d8cb9f"][j%4];
          oval(u,v,1+rnd()*5,2+rnd()*3,color);
        }
        if(i) {
          ctx.globalAlpha=.82+.17*sin(t*1.7);
          for (const [a,b,r] of [[47,48,21],[33,31,15]]) glow(a,b,r,["#fd6434","#fcab37","#e7d945bb","#4cddd300"]);
          bracket(s,40,41,46,46,"#ffe4a5",7);
        }
      });
    }
    for (let i=0;i<2;i++) {
      const z=4+i*78, gap=9+4*sin(t*1.2);
      connect(s,[-72,0,68],[-29,0,z+25],t*.62,s.green,1.3);
      connect(s,[30,0,z+25],[81,0,68],t*.62+.5,s.rust,1.3);
      for(let j=2;j>=0;j--)featureMap(s,-29+gap*j*.55,j*gap,z+j*2,50,i?enamel:brass,72+j+i*8);
    }
  }

  function dateTexture(seed,colors) {
    return paint(156,252,ctx=>{
      const rnd=randomSequence(seed);
      ctx.scale(2,2);
      const fruit=new Path2D("M34 4 C60 -3 77 19 74 53 C72 94 66 122 39 122 C11 124 1 98 4 57 Q6 7 34 4Z");
      ctx.fillStyle=gradient(ctx.createRadialGradient(24,30,1,39,62,70),colors);
      ctx.fill(fruit);ctx.clip(fruit);
      for(let i=0;i<100;i++){
        const x=1+rnd()*76,y=rnd()*120;
        ctx.beginPath();ctx.moveTo(x,y);
        ctx.bezierCurveTo(x-3,y+10,x+6*rnd(),y+14,x-6+rnd()*8,y+18+rnd()*14);
        ctx.strokeStyle=i%2?"#ffdb9252":"#391a1473";ctx.lineWidth=rnd()*2.2+.65;ctx.stroke();
      }
      ctx.fillStyle="#c7a364";ctx.beginPath();ctx.ellipse(37,6,13,5,0,0,tau);ctx.fill();
      ctx.strokeStyle="#ffeac8a1";ctx.lineCap="round";ctx.lineWidth=3.4;
      ctx.beginPath();ctx.moveTo(20,29);ctx.quadraticCurveTo(14,42,16,50);ctx.stroke();
    });
  }

  let dates;
  function dateNet(s,t) {
    dates ||= [
      dateTexture(82,["#f2b34b","#b9621c","#64300f"]),
      dateTexture(13,["#9c6246","#582826","#2b1519"]),
      dateTexture(29,["#db8346","#9e421e","#53201a"])
    ];
    const {c,shade,ring,vessel,p,box}=s;
    shade([-58,0,-11],113,49);
    vessel(-60,0,0,84,12,["#9baba2","#ffffea","#cadad0","#788e83"],"#fbf4df",95);
    ring([-60,0,12],87,"#e3dcca","#829a86",2);
    ring([-60,0,12],82,"#faf0db","#ffffed",1.3);
    const pts=[[-95,20,36],[-41,35,34],[-50,-37,38]];
    for(let i=0;i<3;i++) {
      const [x,y]=p(pts[i]);
      shade(pts[i].map((v,j)=>j===2?18:v),47,27,.42);
      c.save();c.translate(x,y);c.rotate([-.56,.61,1.27][i]+.06*sin(t+i));
      c.drawImage(dates[i],-23,-36,46,72);c.restore();
    }
    for(let i=0;i<3;i++) {
      const z=115-i*54;
      const start=[26,0,27], end=[52,0,z+18];
      connect(s,start,end,t*.72+i*.1,s.green,1.55);
      connect(s,[94,0,z+18],[128,0,79],t*.72+.5+i*.1,s.rust,1.55);
      for(let k=1;k>=0;k--) featureMap(s,52+4*k,k*10,z+3*k,39,i===1?brass:enamel,27+i*3+k);
    }
    const a=4*sin(t*1.36);
    box(128,-9,58+a,25,18,44,graphite);
    for(let j=0;j<3;j++) box(133,-11,66+10*j+a,14,2,4,j===1?brass:steel);
  }

  // Tapered hull along the x axis. Draw the far facets before the near
  // facets so that the nose, engine inlets and belly retain their volume.
  function hull(s,x,y,z,profile,color) {
    const faces=[];
    const vertex=([a,r],theta)=>[x+a,y+cos(theta)*r,z+sin(theta)*r];
    for(let i=0;i<18;i++) {
      const t=tau*i/18,b=tau*(i+1)/18,m=(t+b)*.5;
      for(let j=1;j<profile.length;j++){
        const a=profile[j-1],d=profile[j];
        const pts=[vertex(a,t),vertex(a,b),vertex(d,b),vertex(d,t)];
        const depth=pts.reduce((a,[x,y,z])=>a+(s.sa*x-s.ca*y)*s.cp+z*s.sp,0);
        const hue=color?171:184;
        const light=(color?29:75)+18*sin(m)-7*cos(m);
        faces.push({depth,pts,fill:`hsl(${hue} ${color?39:15}% ${light}%)`});
      }
    }
    faces.sort((a,b)=>a.depth-b.depth);
    for(const f of faces)s.poly(f.pts,f.fill,f.fill,.65);
  }

  function aircraft(s,t) {
    const {c,poly,p,shade,line,oval,dot,stroke,green,rust}=s;
    const h=32+3*sin(.82*t);
    shade([-10,0,-13],150,31);
    function wing(d) {
      poly([[-50,0,h],[29,0,h],[-38,d*126,h+5],[-57,d*126,h+5]],"#bac9c8","#758c8d",1);
      poly([[20,0,h],[29,0,h],[-38,d*126,h+5],[-44,d*126,h+5]],"#f9fcf7");
      poly([[-57,d*126,h+5],[-38,d*126,h+5],[-52,d*132,h+18],[-60,d*132,h+18]],"#217765");
      for(let j=0;j<4;j++) {
        const a=.39+j*.15;
        line([[-48-7*a,126*d*a,h+a*5],[-10-35*a,126*d*a,h+a*5]],"#70868b",.75);
      }
      poly([[-117,0,h+6],[-83,0,h+6],[-116,d*48,h+10],[-131,d*48,h+10]],"#9db2b1","#74888b",.65);
      const y=d*58;
      hull(s,0,y,h-8,[[-26,4],[-17,8],[6,11],[16,10]],true);
      s.plane([16,y-9,h+1],[0,1,0],[0,0,-1],ctx=>{
        oval(9,9,10,10,"#708283","#edf5f1",1);oval(9,9,8,8,"#173038");
        for(let i=0;i<8;i++){
          const a=i*PI/4+t*3;
          stroke([[9,9],[9+7*cos(a),9+7*sin(a)]],"#95aba9",.8);
        }
        oval(9,9,2,2,"#e0e8e3");
      });
    }
    wing(1);
    hull(s,0,0,h+4,[[-135,2],[-107,9],[-73,16],[78,16],[99,14],[115,9],[125,3],[126,0]],false);
    poly([[-121,0,h+12],[-82,0,h+18],[-112,0,h+61],[-126,0,h+62]],"#246957","#164539",1);
    line([[-118,0,h+27],[-96,0,h+29]],"#f3bc61",3);
    for(let x=-78;x<91;x+=9)dot([x,-15,h+10],1.9,"#34505a");
    poly([[92,-12,h+12],[101,-12,h+12],[112,-10,h+9],[105,-11,h+7],[92,-14,h+8]],"#244149");
    wing(-1);
    const target=p([-27,-82,h+4]);
    const cx=99,cy=-79;
    stroke([target,[48,cy+21],[cx-35,cy+21]],green,1);
    bracket(s,...target,30,20,rust,5);
    oval(cx,cy,45,45,"#e0e8e5",green,1.7);
    c.save();c.beginPath();c.arc(cx,cy,41,0,tau);c.clip();c.translate(cx,cy);
    c.fillStyle=gradient(c.createLinearGradient(-38,-42,38,38),["#829698","#d5dfdb","#96acb1"]);c.fillRect(-42,-42,84,84);
    stroke([[-40,-20],[45,-20]],"#576e75",.95);
    for(let i=0;i<6;i++)oval(-32+i*13,-26,2,2,"#638087","#d5e0dc",.7);
    const dent=gradient(c.createRadialGradient(15,9,1,16,12,16),["#65787b","#8da4a6","#e3e9e5","#dee3d900"]);
    oval(16,12,17,17,dent);
    stroke([[-27,-20],[-17,-7],[-19,1],[-9,9],[-9,16],[-2,27]],"#3a4b4d",2.4);
    stroke([[-19,1],[-23,9],[-32,12]],"#3a4b4d",1);
    const sweep=30*sin(t*1.1);
    stroke([[-40,sweep],[40,sweep]],"#f6b23c",2.2);c.restore();
  }

  // Aggregate texture shared by the structural inspection papers.
  function aggregate(seed) {
    return paint(260,260,ctx=>{
      const rnd=randomSequence(seed);
      ctx.fillStyle="#b7b6a9";ctx.fillRect(0,0,260,260);
      for(let i=0;i<1750;i++){
        const a=rnd()*260,b=rnd()*260,r=1+3*rnd()**3;
        ctx.fillStyle=["#65696351","#46514b37","#fcf6e463","#857e6c6d"][i%4];
        ctx.beginPath();ctx.ellipse(a,b,r,r*.75,rnd()*PI,0,tau);ctx.fill();
      }
    });
  }
  let stone;
  function concrete(s,t) {
    stone ||= aggregate(298);
    const {c,box,p,plane,shade,vessel,poly,stroke,oval,line}=s;
    const load=.5+.5*sin(1.13*t);
    shade([0,0,-11],145,39);
    box(-100,-45,-8,200,90,13,graphite);
    box(-90,-36,5,180,72,8,steel);
    for(const x of [-76,76]){
      vessel(x,0,13,11,11,silver,"#dbe1dc");
      vessel(x,0,24,7,130,silver,"#f4fcfa");
      vessel(x,0,145,13,12,silver,"#c6cdca");
    }
    box(-92,-28,152,184,56,16,enamel);
    vessel(0,0,168,24,14,silver,"#d7e1d8");
    // Aligned grips pull a concrete specimen apart.
    const delta=load*5;
    for(const d of [1,-1]) {
      const low=d===1 ? 80+delta : 37-delta;
      vessel(0,0,low,31,43,["#7b827f","#c4c6be","#838b88"],"#a8ada3");
      const [x,y]=p([0,0,low+43]);
      c.save();
      const depth=31*s.sp;
      c.beginPath();c.ellipse(x,y,31,depth,0,PI,0,true);
      c.lineTo(x+31,y+43*s.cp);c.ellipse(x,y+43*s.cp,31,depth,0,0,PI);c.closePath();c.clip();
      c.drawImage(stone,x-32,y,64,43*s.cp+depth+1);
      c.fillStyle=gradient(c.createLinearGradient(x-31,y,x+31,y),["#172b3244","#fffde824","#182a34a3"]);c.fillRect(x-32,y,64,81);
      c.restore();
    }
    const [u,v]=p([0,0,80]);
    stroke([[u-30,v-1],[u-16,v+6],[u-9,v+4],[u+2,v+11],[u+12,v+6],[u+18,v+8],[u+30,v]],"#61473b",1+load*2);
    vessel(0,0,13,21,19-delta,silver,"#879692");
    vessel(0,0,27-delta,39,12,silver,"#506669");
    vessel(0,0,123+delta,39,12,silver,"#c6d3d0");
    vessel(0,0,135+delta,19,17-delta,silver,"#b6beba");
    for(const d of [-1,1]){
      const x=d*115,y=80+d*(38+load*8);
      line([[x,0,80],[x,0,y]],s.rust,3.8);
      poly([[x,0,y+12*d],[x-8,0,y-3*d],[x+8,0,y-3*d]],s.rust);
    }
  }

  function cracks(s,t) {
    stone ||= aggregate(298);
    const {c,box,plane,shade,stroke}=s;
    shade([0,0,-17],174,52);
    for(let i=0;i<4;i++) {
      const x=(i%2)*130-126,y=i<2?5:-98;
      const z=4+6*cos(t+i*1.57);
      box(x,y,z-15,122,92,15,["#c4c8bd","#8d948d","#5a6e6c"]);
      plane([x,y+92,z],[1,0,0],[0,-1,0],ctx=>{
        ctx.drawImage(stone,0,0,122,92);
        const rand=randomSequence(51+i);
        const split=(a,b,n,w)=>{
          const pts=[a];
          for(let j=1;j<n;j++){
            const f=j/n;
            pts.push([mix(a[0],b[0],f)+rand()*8-4,mix(a[1],b[1],f)+rand()*9-4]);
          }
          pts.push(b);
          stroke(pts,"#e5e0c3",w+1.6);stroke(pts,"#313c37",w);
          return pts;
        };
        if(i===0)split([42,0],[73,92],17,3.8);
        if(i===1)split([0,57],[122,40],22,3.4);
        if(i===2){const a=split([0,14],[122,81],18,3.5);split(a[10],[49,85],10,1.6);}
        if(i===3){
          const a=split([7,0],[115,92],19,3.5);
          split(a[8],[75,0],9,2.1);split(a[14],[118,24],11,2.2);split(a[11],[25,92],11,2);
        }
        const u=(t*.22+.75-i*.25)%1;
        const active=.5+.5*cos(u*tau);
        ctx.strokeStyle=active>.67 ? "#086756":"#f5f2d783";
        ctx.lineWidth=active>.67?4:1;ctx.strokeRect(2,2,118,88);
        const v=5+81*(.5+.5*sin(1.05*t-i*.7));
        stroke([[5,v],[117,v]],"#f7bf5e",1.9);
      });
    }
  }

  function corpus(s,t) {
    const {c,shade,box,plane,poly,stroke,line}=s;
    shade([0,0,-12],179,36);
    function page(x,y,z,w,h,short) {
      box(x,y,z,w,3,h,ivory);
      plane([x,y,z+h],[1,0,0],[0,0,-1],ctx=>{
        ctx.fillStyle=paper;ctx.fillRect(0,0,w,h);
        ctx.strokeStyle="#b9bca5";ctx.strokeRect(0,0,w,h);
        ctx.fillStyle=short?"#287763":"#5e8176";ctx.fillRect(8,9,w*.52,6);
        for(let i=0;i<(short?3:6);i++){
          const yy=24+i*9;
          ctx.fillStyle=!short && (i===1 || i===4)?"#e1a34a":"#99aca3";
          ctx.fillRect(8,yy,(w-17)*(i%3===2?.62:1),3);
        }
      });
    }
    for(let i=2;i>=0;i--)page(-151+i*9,13*i,8+i*12,68,85,false);
    // A tilted screen separates the retained passages from discarded ones.
    plane([-19,27,118],[.7,.7,0],[0,0,-1],ctx=>{
      ctx.fillStyle="#72998c77";ctx.fillRect(0,0,41,134);
      ctx.strokeStyle="#578279";ctx.lineWidth=1.6;ctx.strokeRect(0,0,41,134);
      for(let j=1;j<=9;j++)stroke([[0,13*j],[41,13*j]],"#397464",.9);
      for(let j=1;j<=3;j++)stroke([[10*j,0],[10*j,134]],"#397464",.9);
    });
    for(let j=0;j<4;j++) {
      const k=(t*.21+j*.25)%1, pass=j%3!==0;
      const x=mix(-76,96,k);
      const z=42+j*17-(!pass?max(0,k-.41)*180:0);
      if(!pass && k>.64)continue;
      box(pass?x:min(4,x),0,z,18,4,6,pass?enamel:brass);
    }
    for(let i=2;i>=0;i--)page(78+i*5,10*i,18+i*5,66,54,true);
  }

  // Draw function, accessible name and description, camera angles, framing.
  // Stable keys allow a paper to move between filtered lists without
  // changing either its scene or its playback preference.
  return {
    "paper-rice": [rice, "Rice varieties", "A lens moves across five groups of illustrated rice grains.", .33,.84,379,250,0],
    "paper-ocr": [documentOCR, "Syloti Nagri OCR", "A scan locates individual Syloti Nagri letters and separates them from a page.", .42,.36,342,245,39],
    "paper-fonts": [banglaFonts, "Bangla font recognition", "Three type blocks compare the shapes of the Bengali letter অ.", .35,.34,348,216,57],
    "paper-covid": [covid, "Triplet comparison", "A reference chest CT slice is compared with two other synthetic slices.", .35,.25,347,252,45],
    "paper-plant": [plant, "Leaf explanations", "A translucent explanation layer highlights the regions of a diseased leaf.", .57,.31,306,251,68],
    "paper-maize": [maize, "Maize inspection", "An ear of maize rotates beside a leaf with a schematic heatmap.", .36,.29,322,245,71],
    "paper-poultry": [poultry, "Feature fusion", "Two sets of image features combine in a single explanation map.", .4,.36,351,231,66],
    "paper-dates": [dateNet, "Date fruit classification", "Three streams of image features converge on a single classification.", .29,.45,362,235,65],
    "paper-aircraft": [aircraft, "Aircraft inspection", "A magnified section of an aircraft wing shows a surface crack and a dent.", .47,.54,355,255,42],
    "paper-concrete": [concrete, "Tensile strength", "A schematic tensile testing frame pulls a concrete sample apart.", .46,.29,333,246,77],
    "paper-cracks": [cracks, "Crack patterns", "A moving scan passes across four different crack patterns on concrete tiles.", .39,.83,352,262,0],
    "paper-corpus": [corpus, "Corpus filtering", "A filter selects passages for a multilingual summarization corpus.", .39,.35,362,239,54],
  };
}
