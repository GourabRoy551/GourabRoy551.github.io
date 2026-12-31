// Orthographic project illustrations. The canvases are an optional enhancement;
// the original research figures remain available without a graphics context.
const projectScenes = (() => {
  "use strict";
  const { cos, sin, PI, exp, hypot, min, max, abs } = Math;
  const tau = 2 * PI;
  const clamp = x => max(0, min(1, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = x => clamp(x) ** 2 * (3 - 2 * clamp(x));
  function randomSequence(seed) {
    return () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
  }

  function paint(width, height, draw) {
    const layer = document.createElement("canvas");
    layer.width = width;
    layer.height = height;
    draw(layer.getContext("2d"));
    return layer;
  }

  function gradient(g, colors) {
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }

  // x runs right, y recedes from the viewer, z is height. A common camera
  // lets geometry, textures, leader lines and their shadows move together.
  function studio(c, dark, yaw, pitch) {
    const ca = cos(yaw), sa = sin(yaw), cp = cos(pitch), sp = sin(pitch);
    const ink = dark ? "#e5eee7" : "#274540";
    const green = dark ? "#8de1c7" : "#126956";
    const rust = dark ? "#ffb36b" : "#b65520";
    const wire = dark ? "#b9e8d64a" : "#396b5d42";
    const quiet = dark ? "#9db4ad" : "#526e65";
    const p = ([x,y,z]) => [x * ca + y * sa, (x * sa - y * ca) * sp - z * cp];
    function path(points, fill, stroke, weight = 1, closed = true) {
      c.beginPath();
      for (const [x,y] of points) c.lineTo(x,y);
      if (closed) c.closePath();
      if (fill) { c.fillStyle = fill; c.fill(); }
      if (stroke) { c.strokeStyle = stroke; c.lineWidth = weight; c.stroke(); }
    }
    const poly = (a, ...args) => path(a.map(p), ...args);
    const line = (a, color, w = 1) => path(a.map(p), null, color, w, false);
    const stroke = (a, color, w = 1) => path(a, null, color, w, false);
    function oval(x,y,rx,ry,fill,edge,w=1) {
      c.beginPath();
      c.ellipse(x,y,rx,ry,0,0,tau);
      if (fill) { c.fillStyle = fill; c.fill(); }
      if (edge) { c.strokeStyle = edge; c.lineWidth = w; c.stroke(); }
    }
    const dot = (pt,r,fill) => oval(...p(pt),r,r,fill);
    const ring = (pt,r,fill,edge,w) => oval(...p(pt),r,r*sp,fill,edge,w);
    function shade(pt,rx,ry,alpha = .24) {
      c.save();
      c.translate(...p(pt));
      c.scale(rx,ry);
      oval(0,0,1,1,gradient(c.createRadialGradient(0,0,0,0,0,1),
        [`rgba(16,35,31,${alpha})`,"rgba(16,35,31,0)"]));
      c.restore();
    }
    function glow(x,y,r,colors) {
      oval(x,y,r,r,gradient(c.createRadialGradient(x,y,0,x,y,r),colors));
    }
    function box(x,y,z,w,d,h,colors,edge) {
      const corners = [[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]];
      const top = corners.map(([u,v]) => [u,v,z+h]);
      const side = sa >= 0 ? 1 : 3, end = (side+1)%4;
      for (const [i,j,face] of [[side,end,2],[0,1,1]]) {
        poly([corners[i],corners[j],top[j],top[i]], colors[face], edge || colors[face], .45);
      }
      poly(top, colors[0], edge || colors[0], .45);
    }
    // Turned objects with a gradient down the visible wall and a planar rim.
    function vessel(x,y,z,r,h,wall,top,r2=r) {
      const [u,v] = p([x,y,z]), v2 = v - h*cp;
      c.beginPath();
      c.ellipse(u,v,r,r*sp,0,0,PI);
      c.lineTo(u-r2,v2);
      c.ellipse(u,v2,r2,r2*sp,0,PI,tau,true);
      c.closePath();
      c.fillStyle = Array.isArray(wall) ? gradient(c.createLinearGradient(u-r,v,u+r,v),wall) : wall;
      c.fill();
      oval(u,v2,r2,r2*sp,top);
    }
    // Draw in local plane coordinates, in world units. The vectors describe
    // one unit across and one unit down, including the perspective of a tilt.
    function plane(origin, across, down, draw) {
      const [a,b] = p(across), [d,e] = p(down);
      c.save();
      c.transform(a,b,d,e,...p(origin));
      draw(c);
      c.restore();
    }
    function text(s,x,y,color,size=10,align="center") {
      c.fillStyle=color;
      c.font=`500 ${size}px "IBM Plex Mono", Consolas, monospace`;
      c.textAlign=align;
      c.textBaseline="middle";
      c.fillText(s,x,y);
    }
    return { c, p, cp, sp, ca, sa, dark, green, rust, ink, quiet, wire, path, line, stroke,
      poly, box, plane, oval, dot, shade, vessel, ring, glow, text };
  }

  const steel = ["#d2dcd7","#819696","#486265"];
  const brass = ["#ffda82","#df9638","#96602d"];
  const enamel = ["#407c73","#245854","#153d3f"];
  const silver = ["#69807d","#e5e9e2","#bac5c1","#7c9293","#405a5c","#7c908f"];
  const copper = ["#dc7a3a","#f6ae57","#ffcd7a","#b95327"];

  function siteGuard(s,t) {
    const { c, p, line, box, poly, ring, vessel, shade, dot, stroke, oval, text, green } = s;
    // Concrete slab, a marked walkway, and the bolted steel frame.
    shade([0,0,-13],173,45,.28);
    box(-123,-64,-11,246,128,11,["#d2d3c8","#abb5ac","#87988f"]);
    for (let x=-104;x<122;x+=33) line([[x,-64,0],[x,64,0]],"#92a19e80",.7);
    for (let y=-46;y<63;y+=29) line([[-123,y,0],[123,y,0]],"#92a19e80",.7);
    poly([[-122,-48,0],[122,-48,0],[122,-2,0],[-122,-2,0]],"#52928530");
    for (const y of [-48,-2]) {
      line([[-122,y,0],[122,y,0]],"#fffde8",1.3);
      for (let x=-121;x<115;x+=16) line([[x,y,0],[x+8,y,0]],"#d89731",2.4);
    }
    const columns = [-108,-17,87];
    for (const x of columns) {
      poly([[x-5,47,0],[x+6,47,0],[x+35,5,0],[x+24,5,0]],"#354f522e");
      box(x-8,43,0,16,15,4,steel);
      box(x-1.6,46,3,3.2,9,106,steel);
      for (const y of [45,54]) box(x-5,y,3,10,1.8,107,steel);
    }
    for (const x of columns.slice(0,2)) {
      line([[x+4,48,8],[x+92,48,101]],"#718581",2.1);
      line([[x+4,49,101],[x+92,49,8]],"#849792",1.9);
      line([[x+4,48,8],[x+92,48,101]],"#e1e4d9",.6);
    }
    for (let z of [57,101]) {
      box(-118,46,z,224,6,8,brass);
      box(-119,44,z+7,226,11,2,brass);
      box(-119,44,z,226,11,1.4,brass);
      for (let x of columns) { box(x-4,44,z,8,1,8,steel); dot([x,43,z+4],1,"#e7eadd"); }
    }
    for (let i=0;i<4;i++) box(47,11+i*6,0,55,5,5,steel);
    for (let i=0;i<3;i++) box(47,14+i*6,5,55,5,5,steel);
    for (const [x,y] of [[-94,-50],[87,-52],[108,-51]]) {
      box(x-5,y-5,0,10,10,1.7,enamel);
      vessel(x,y,1.6,4.7,14,copper,"#f79d46",1);
      vessel(x,y,7,3.4,3,"#fff9e4","#fffae6",2.6);
    }
    function worker(x,y,step,helmet) {
      const stride = 11 * sin(step), lift = abs(cos(step)) * 1.65;
      const foot = dir => [x+stride*dir,y-5*dir,3+max(0,dir*cos(step))*5];
      const hip = dir => [x,y-4*dir,34+lift];
      shade([x,y,0],26,8,.50);
      for (const dir of [-1,1]) {
        const f=foot(dir), h=hip(dir);
        const knee=[x+dir*stride*.48+3,y-5*dir,19+lift];
        line([h,knee,f],dir===1 ? "#374f5c" : "#263c43",8);
        line([[f[0]-1,f[1],f[2]],[f[0]+5,f[1],f[2]]],"#293839",6);
        line([[f[0]+.7,f[1],f[2]+4],[f[0]+1,f[1],f[2]+6]],"#cad5c4",6.4);
      }
      const top=lift+57;
      function arm(dir) {
        const wrist=[x-dir*stride*.84+2,y-dir*10,31+lift+abs(stride)*.35];
        line([[x,y-dir*8,top-3],[x-dir*stride*.4-3,y-dir*11,top-16],wrist],"#425c65",5.5);
        dot(wrist,3.2,"#e9ad72");
      }
      arm(-1);
      vessel(x,y,32+lift,8,24,copper,"#ed9846",10);
      for (const j of [37,45]) vessel(x,y,j+lift,9.3,2.4,"#fff7c0","#fffcdb",9.4);
      line([[x+4,y-8,top],[x+4,y-8,top-10]],"#fff5ba",2);
      arm(1);
      dot([x+1,y,top+7],7.6,"#a56542");
      dot([x+7,y-1,top+6],2,"#c68153");
      dot([x-1,y,top+10],7.6,"#323a36");
      if (helmet) {
        ring([x+1.6,y,top+10],10,"#b97316");
        ring([x+1.6,y,top+11],10,"#ffca4f");
        const [u,v]=p([x,y,top+12]);
        oval(u,v,8.2,6.6,gradient(c.createLinearGradient(u-7,v-4,u+7,v+1),["#fff2aa","#ffbd30","#d88b21"]));
        stroke([[u-4,v-3],[u,v-5],[u+4,v-4]],"#fff5c3",1);
      }
      const [a,b]=p([x,y,top+23]), bottom=p([x,y,0])[1]+5;
      const color=helmet ? "#086954" : "#a44724";
      const r=21;
      c.strokeStyle=color; c.lineWidth=.85; c.strokeRect(a-r,b,2*r,bottom-b);
      for (const i of [-1,1]) for (const k of [1,-1]) {
        const v=k===1 ? b : bottom;
        stroke([[a+i*(r-7),v],[a+i*r,v],[a+i*r,v+k*7]],color,2);
      }
      const label=helmet ? "HELMET" : "NO HELMET";
      const w=helmet?45:61;
      c.fillStyle=color;
      c.fillRect(a-r,b-13,w,13);
      text(label,a-r+w/2,b-6.2,"#fffdf1",9);
    }
    worker(-75+13*sin(t*.71),12,2.6*sin(t*.71),false);
    const phase=t*.65;
    const x=30+40*sin(phase);
    c.setLineDash([2,3]);
    line([[x-52*cos(phase),-28,1],[x,-28,1]],green,1.7);
    c.setLineDash([]);
    worker(x,-28,5.9*sin(phase),true);
  }

  // A drawn radiograph, entirely synthetic. No patient scan or prediction data.
  function chestFilm() {
    return paint(160*3,188*3, c => {
      c.scale(3,3);
      c.fillStyle=gradient(c.createRadialGradient(80,100,10,80,100,110),["#668b95","#36525d","#0c2731"]);
      c.fillRect(0,0,160,188);
      function shape(d,fill,edge,w) {
        const path=new Path2D(d);
        if (fill) {c.fillStyle=fill;c.fill(path);}
        if (edge) {c.strokeStyle=edge;c.lineWidth=w;c.stroke(path);}
      }
      const lung="M70 46 C63 19 41 36 30 55 Q17 82 18 153 Q32 142 47 143 C79 141 72 97 71 81 Z";
      c.lineCap="round";
      for (let side=0;side<2;side++) {
        c.save();
        if (side) {c.translate(160,0);c.scale(-1,1);}
        shape("M60 0 Q60 17 20 24 L0 33 0 59 12 95 8 188 H80 V0Z","#b1dae052");
        shape(lung,gradient(c.createRadialGradient(43,94,5,43,94,65),["#0c2937","#1d414d","#50717c"]),"#9bbdc480",1.3);
        c.save(); c.clip(new Path2D(lung));
        const rnd=randomSequence(95+side);
        function vessel(x,y,a,l,depth) {
          const u=x+l*cos(a),v=y+l*sin(a);
          shape(`M${x} ${y} Q${x+cos(a)*l*.66} ${y+sin(a)*l*.35} ${u} ${v}`,null,"#c0dfe555",depth*.42);
          if (depth>1) for(const d of [-1,1]) vessel(u,v,a+d*(.18+rnd()*.6),l*.69,depth-1);
        }
        for(let i=0;i<10;i++) vessel(72,89,1.66+i*.34,13+7*rnd(),4);
        c.restore();
        for(let i=0;i<10;i++) {
          const y=28+i*11.3, x=36-min(i,5)*4;
          const d=`M76 ${y} C45 ${y-6} ${x} ${y+7} ${x} ${y+18} Q${x} ${y+31} ${62-i*.7} ${y+48-i*1.6}`;
          shape(d,null,"#d4eff331",5.2);
          shape(d,null,"#dff6f668",1.1);
        }
        const clavicle="M72 44 C55 46 37 25 12 30";
        shape(clavicle,null,"#d7f0f27a",6);
        shape(clavicle,null,"#e7ffffcc",1.25);
        shape("M8 40 Q11 47 17 80 L24 110 Q30 61 46 36",null,"#b6d6de46",2);
        shape("M7 155 Q40 126 78 151 L80 188 H7Z","#b0ced337","#e1fbfc88",1);
        c.restore();
      }
      c.fillStyle=gradient(c.createLinearGradient(65,0,94,0),["#c1dfe000","#e3f7fa55","#c2e2e000"]);
      c.fillRect(65,0,29,188);
      for (let i=0;i<20;i++) {
        c.fillStyle="#e1feff38"; c.fillRect(74,5+i*9,12,7.3);
      }
      shape("M79 0 V67 L65 81 M79 67 L97 79",null,"#0e293a78",5);
      shape("M76 97 Q92 65 96 87 C109 101 125 110 120 137 Q102 154 65 139Z","#a7c7cf96");
      const rng=randomSequence(716);
      for(let i=0;i<32000;i++) {
        c.fillStyle=rng()>.5?"#def8ff12":"#102a3712";
        c.fillRect(160*rng(),188*rng(),.62,.62);
      }
      c.fillStyle="#d6ece8";c.font="bold 9px monospace";c.fillText("R",7,15);
    });
  }

  let film;
  function openRad(s,t) {
    const { p, plane, shade, oval, glow, green, text, quiet, stroke }=s;
    film ||= chestFilm();
    const gap=34+6*sin(.83*t), level=94+67*sin(.95*t);
    shade([0,0,-94],148,17,.34);
    for(const i of [1,0,-1]) {
      const y=i*gap;
      plane([-80,y,94],[1,0,0],[0,0,-1],ctx => {
        if(i===1) {
          ctx.fillStyle="#436b72b0";ctx.fillRect(0,0,160,188);
          for(let j=8;j<188;j+=9) stroke([[3,j],[157,j]],"#bedfd444",.75);
        } else if (i===0) {
          ctx.drawImage(film,0,0,160,188);
        } else {
          ctx.fillStyle="#87e0dc12";ctx.fillRect(0,0,160,188);
          for(let j=8;j<=180;j+=4) stroke([[153,j],[j%20 ? 156:159,j]],"#69acae",.72);
          const cx=57,cy=114;
          ctx.globalAlpha=.66+.17*cos(t*1.9);
          glow(cx,cy,32,["#fd652ded","#ffaa32cc","#ffd14b99","#1ab89f4d","#28bbac00"]);
          glow(cx-4,cy-5,13,["#e33d1def","#f9802c00"]);
          ctx.globalAlpha=1;
          for(const j of [-1,1]) for(const k of [-1,1]) {
            stroke([[cx+j*13,cy+k*21],[cx+j*21,cy+k*21],[cx+j*21,cy+k*13]],"#f9df9e",1.4);
          }
          ctx.fillStyle=gradient(ctx.createLinearGradient(0,level-22,0,level+2),["#64fdd600","#65f4d74d"]);
          ctx.fillRect(0,level-22,160,23);
          stroke([[0,level],[160,level]],"#8cffe1",1.5);
        }
        ctx.lineWidth=i===0 ? 2 : 1;
        ctx.strokeStyle=i===0 ? "#577d83" : "#6eaba6";
        ctx.strokeRect(0,0,160,188);
      });
    }
    const a=p([-23,-gap,-20]);
    const b=[-113,39];
    stroke([[a[0]-19,a[1]+13],[-88,39],b],s.dark?"#bdd8ca":"#396155",.8);
    oval(...b,2.4,green);
    text("HEATMAP",-114,51,green,9);
    const v=p([80,gap,88]);
    stroke([v,[v[0]+13,v[1]-11],[v[0]+42,v[1]-11]],quiet,.85);
    text("X-RAY",v[0]+27,v[1]-19,quiet,9);
  }

  // A radial terrain mesh, with a steep summit and an irregular coast.
  function islandTerrain() {
    const rnd=randomSequence(5057);
    function height(x,y) {
      return 11 + 70*exp(-((x-29)**2/1590+(y-18)**2/1110))
        + 32*exp(-((x+44)**2/1260+(y-19)**2/1250)) + 3*sin(x*.13)*cos(y*.15);
    }
    const rings=[], triangles=[];
    for (let j=0;j<=11;j++) {
      const row=[];
      for(let k=0;k<36;k++) {
        const a=tau*k/36, r=j/11*(1+.06*sin(5*a)+.045*cos(9*a)+.06*sin(3*a));
        const x=126*r*cos(a)+(j?rnd()*4:0), y=86*r*sin(a)+(j?rnd()*4:0);
        const z=j===11?0:j===10?3:height(x,y)+rnd()*4;
        row.push([x,y,z]);
      }
      rings.push(row);
      if(!j) continue;
      const prev=rings[j-1];
      for(let k=0;k<36;k++) {
        const n=(k+1)%36;
        for(const v of [[row[k],row[n],prev[k]],[prev[k],row[n],prev[n]]]) {
          const slope=max(...v.map(q=>q[2]))-min(...v.map(q=>q[2]));
          const palette = j===11 ? ["#ebd7a4","#dcc592","#f1dfb6"] :
            slope>14 ? ["#677e73","#526965","#859388","#627770"] :
            j===10 ? ["#899c78","#7b8b74","#96a586"] :
            ["#859d67","#698853","#9aa968","#728e56","#91a761"];
          triangles.push({v,x:(v[0][0]+v[1][0]+v[2][0])/3,y:(v[0][1]+v[1][1]+v[2][1])/3,
            color:palette[Math.floor(rnd()*palette.length)]});
        }
      }
    }
    const trees=[];
    for(let i=0;i<93;i++) {
      const x=rnd()*200-100, y=rnd()*116-56;
      if(x*x/10800+y*y/4500>.89 || (x>-62 && x<38 && y<-9) || hypot(x-29,y-18)<29) continue;
      trees.push([x,y,height(x,y),8+rnd()*14,rnd()>.45]);
    }
    return {triangles,trees,height,coast:rings[11]};
  }

  let island;
  function fifthFlame(s,t) {
    island ||= islandTerrain();
    const {triangles,trees,height,coast}=island;
    const {sa,ca,p,stroke,line,path,poly,box,vessel,glow,dot,oval}=s;
    const rnd=randomSequence(337);
    for(let j=5;j>=1;j--) {
      const scale=1+j*.061;
      poly(coast.map(([x,y])=>[x*scale,y*scale,0]),["","#419d9aa1","#4aa4a192","#60b6af75","#6fc5bc48","#7bc9bd27"][j]);
    }
    for (let i=0;i<96;i++) {
      const a=i/96*tau, r=1.04+rnd()*.31;
      const [x,y]=p([130*r*cos(a),87*r*sin(a),0]);
      const phase=t*1.6+i;
      stroke([[x-4+sin(phase)*4,y],[x+5+sin(phase)*4,y]],"rgba(255,255,247,"+(.4+.32*sin(phase))+")",.45+rnd());
    }
    const depth=({x,y})=>y*ca-x*sa;
    triangles.sort((a,b)=>depth(b)-depth(a));
    for (const f of triangles) poly(f.v,f.color,f.color,.75);
    for(const [x,y,z,h,lit] of trees) {
      line([[x,y,z-2],[x,y,z+h*.66]],"#4e4830",1.3);
      for(const q of [0,.28]) {
        poly([[x-h*.23,y,z+q*h+3],[x,y,z+h*(.8+q)],[x+2,y-2,z+q*h+2]],lit?"#34715a":"#2c5948");
        poly([[x+2,y-2,z+q*h+2],[x,y,z+h*(.8+q)],[x+h*.24,y,z+q*h+2]],"#174c43");
      }
    }
    const track=[];
    for(let i=0;i<=36;i++){
      const u=i/36, x=mix(-34,29,u)+10*sin(u*PI*4), y=mix(-55,18,u);
      track.push([x,y,height(x,y)+3.5]);
    }
    line(track,"#edd19c",2.5);
    for(let i=0;i<11;i++) box(-45,-109+i*4.5,2,15,4,2,["#bd9062","#79593a","#745035"]);
    for(const x of [-44,-31]) for(const y of [-108,-86,-67]) vessel(x,y,0,1.3,7,"#754832","#e4bd8c");
    for (const [x,y] of [[-58,-41],[-39,-54],[-16,-52]]) {
      const z=height(x,y);
      box(x-8,y-6,z-1,16,12,10,["#fae1ac","#f1dab0","#b89969"]);
      poly([[x-10,y-7,z+9],[x,y-7,z+16],[x+10,y-7,z+9]],"#e8c590");
      for(const q of [-1,1]) poly([[x,y-7,z+16],[x+q*10,y-7,z+9],[x+q*10,y+7,z+9],[x,y+7,z+16]],q>0?"#a45534":"#cc7843");
      box(x-2,y-6.3,z,4,.3,6,enamel);
    }
    // Hilltop signal fire and the glider it unlocks.
    const z=height(29,18);
    vessel(29,18,z-4,9,24,["#a59574","#e7d9bb","#928370","#655d50"],"#d1bd94",6);
    vessel(29,18,z+20,10,4,"#604534","#704431",12);
    const [u,v]=p([29,18,z+25]);
    glow(u,v-8,34+sin(t*5)*3,["#ffbd4ddd","#ff9c2a55","#ff931500"]);
    for(let i=0;i<5;i++) {
      const a=t*3.1+i*3;
      path([[u-8+i*2,v],[u+2*sin(a)+i-4,v-8],[u-5+i*2+4*sin(a*.8),v-17-6*cos(a)],[u+6,v]],i%2?"#ffbb37":"#e96817");
    }
    path([[u-4,v],[u+1,v-13+sin(5*t)*3],[u+5,v]],"#fff2ac");
    for(let i=0;i<9;i++){
      const a=(t*.73+i*.113)%1;
      oval(u+5*sin(i+6*a)+10*a,v-a*32,1-a*.5,1-a*.5,"#f89d35");
    }
    const a=t*.56-.92, x=101*cos(a), y=67*sin(a), h=104+8*cos(2*a);
    const wing=(f,b,e)=>[x-f*sin(a)+b*cos(a),y+f*cos(a)+b*sin(a),h+e+.23*b];
    for(const dir of [-1,1]) {
      const tip=wing(-9,33*dir,-3);
      poly([tip,wing(15,0,4),wing(-3,0,0)],dir===1?"#ffdf95":"#fff2c9","#68573e",.6);
      poly([tip,wing(15,0,4),wing(6,0,3)],"#c96832");
      line([wing(-1,dir*8,0),wing(-1,0,-8)],"#534f40",.85);
    }
    line([wing(-6,0,-8),wing(3,0,-6)],"#273b35",3);
    dot(wing(4,0,-5),2,"#283d36");
  }

  function proxyPile(s,t) {
    const { c,p,box,shade,ring,vessel,line,oval,stroke,green,dark }=s;
    const rnd=randomSequence(292);
    const wood=["#dfbe8e","#c28d58","#96643f"];
    const cycle=(t/6.4+.48)%1;
    const reach=ease((cycle-.04)/.28)-ease((cycle-.69)/.26);
    const tilt=ease((cycle-.3)/.13)-ease((cycle-.59)/.12);
    shade([0,0,-12],207,45,.28);
    box(-155,-65,-9,310,130,9,wood);
    for(let i=0;i<9;i++) line([[-154,i*14-60,0],[155,i*14-60,0]],"#90633733",1);
    // Ingredient rack. The orange source stays in place while the proxy moves.
    box(-145,3,0,124,43,9,steel);
    box(-145,37,8,124,7,23,enamel);
    const grains=["#719276","#e69841","#b95032"];
    function jar(u,v,index,closed,fill) {
      c.save(); c.translate(u,v);
      const color=grains[index];
      c.fillStyle=gradient(c.createLinearGradient(-14,0,14,0),["#739795aa","#fffff9ba","#ebf6f5a1","#718f9299"]);
      c.beginPath();c.roundRect(-14,-42,28,44,5);c.fill();
      oval(0,-1,13.8,4.7,"#58847e6e","#5c827c",.7);
      const top=-3-fill*25;
      c.fillStyle=color;c.fillRect(-12,top,24,-top-2);
      oval(0,-2,12,3,color);
      oval(0,top,12,3.8,color,"#fff9d470",.7);
      for(let j=0;j<68;j++) {
        const a=rnd()*21-10.5, b=mix(-1,top,rnd());
        oval(a,b,1.1,.64,j%2?"#fff1c382":"#88402049");
      }
      stroke([[-10,-35],[-10,-6]],"#ffffffaa",1.9);
      c.fillStyle=closed?"#2d5654":"#97aca9";c.fillRect(-13,-43,26,5);
      oval(0,-38,13,4,closed?"#2d5654":"#b9d1c5");
      oval(0,-43,13,4,closed?"#426b66":"#516c67","#edf2df",.8);
      c.restore();
    }
    for(let i=0;i<3;i++) {
      const pt=[-126+40*i,17,10];
      shade(pt,22,6);
      jar(...p(pt),i,true,.85);
    }
    box(31,-46,0,102,92,8,steel);
    box(32,-46,8,100,92,2,enamel);
    ring([82,0,10],42,"#253634","#819c90",.9);
    ring([82,0,10],36,"#34403a","#e68838",2.5);
    for(const x of [49,62]) vessel(x,-39,8,3,5,silver,"#c7d0cd");
    const pot=[82,0,58];
    for(const j of [-1,1]) {
      const pts=[[82+j*34,10,49],[82+j*50,10,53],[82+j*50,-8,53],[82+j*34,-8,49]];
      line(pts,"#34494b",5);line(pts,"#b2c2bf",1.5);
    }
    shade([82,0,10],58,19,.34);
    vessel(82,0,12,34,46,silver,"#b3c2c0",37);
    ring(pot,37,"#56686a","#e0ebe5",2.7);
    ring(pot,32,"#b57b3e","#6c523b",.8);
    ring(pot,29,"#d99643");
    for(let i=0;i<36;i++) {
      const a=i*2.40+t*.4,r=rnd()*27;
      ring([82+r*cos(a),r*sin(a),58],1+1.6*rnd(),i%3?"#ffcd72":"#648361");
    }
    const [px,py]=p(pot);
    for (let i=0;i<3;i++) {
      const u=px+11*i+5, rise=py-12;
      c.beginPath(); c.moveTo(u,rise);
      c.bezierCurveTo(u+14*sin(t+i),rise-16,u-15,rise-22,u+4*sin(2*t+i),rise-38-6*sin(t+i));
      c.strokeStyle=dark?"#deefe282":"#698a815c"; c.lineWidth=1.6;c.stroke();
    }
    // Virtual controller and its ray follow the copy. A particle starts at
    // the tilted mouth and accelerates as it falls towards the pot.
    const [u,v]=p([mix(-86,20,reach),mix(17,-4,reach),10+117*reach+25*sin(reach*PI)]);
    const [a,b]=p([-75,-66,40]);
    const angle=tilt*2.08;
    c.setLineDash([3,3]);stroke([[a+4,b-11],[u+18*sin(angle),v-18*cos(angle)]],green,1.25);c.setLineDash([]);
    c.save();c.translate(a,b);c.rotate(.56);
    stroke([[0,-8],[0,30]],"#314843",16);
    stroke([[-1,-7],[-2,29]],"#dfe5df",13);
    oval(0,-7,14,20,"#c9d6d2","#486462",1);
    oval(0,-6,12,15,"#263e3a");
    oval(3,-9,5,5,"#7b9390","#0e2829",1.4);
    oval(-3,1,2.4,2.4,"#e1e9e3");
    oval(0,-17,21,14,null,"#6b837d",5);
    oval(0,-19,21,14,null,"#f8f6e8",4);
    c.restore();
    if (reach>.002) {
      c.save(); c.translate(u,v); c.rotate(angle);
      c.shadowColor="#4ff5d4";c.shadowBlur=6;
      jar(0,0,1,false,.95-.68*ease((cycle-.39)/.22));
      c.restore();
      const xx=u+43*sin(angle), yy=v-43*cos(angle);
      for(let j=0;j<46;j++){
        const f=(t*2.1+j/46)%1;
        const start=cycle-f*.074;
        if(start<.414 || start>.581) continue;
        oval(mix(xx,px-13,f)+(rnd()-.5)*(3+f*10),mix(yy,py,f*f),1.6,1.7,j%2?"#dc7926":"#edb040");
      }
    }
  }

  // Both map planes use the identical seeded landscape. Only the flood
  // extent differs. These are illustrative tiles, not Kaggle observations.
  function mapTexture(flooded) {
    return paint(512,512,c=>{
      const rnd=randomSequence(658);
      c.fillStyle="#748059";c.fillRect(0,0,512,512);
      c.save();c.translate(256,256);c.rotate(-.29);
      const fields=["#92a367","#999857","#8b9b66","#879261","#617f56","#829655","#b7a56c","#929c63","#c4b171"];
      for(let x=-340;x<360;x+=56) {
        for(let y=-360;y<360;) {
          const h=12+Math.floor(rnd()*53);
          c.fillStyle=fields[Math.floor(rnd()*fields.length)];
          c.fillRect(x,y,54,h-2);
          c.fillStyle="#1d341426";
          for(let j=0;j<h-2;j+=4)c.fillRect(x,j+y,54,1);
          y+=h;
        }
      }
      c.restore();
      for(let i=0;i<5900;i++) {
        const x=rnd()*512, y=rnd()*512;
        if(sin(x*.024+y*.016)+cos(y*.034-x*.013)<.9 && x+y*.9>195)continue;
        c.fillStyle=["#355b41","#426044","#3e6e4a","#527243"][i%4];
        c.beginPath();c.arc(x,y,rnd()*12,0,tau);c.fill();
      }
      c.strokeStyle="#dfcfac";c.lineWidth=4;
      for(let j=0;j<3;j++){
        c.beginPath();c.moveTo(0,86+j*168);
        c.bezierCurveTo(180,135+j*80,222,248+j*120,512,142+j*170);c.stroke();
      }
      for(let j=0;j<300;j++) {
        const x=rnd()*126+325,y=rnd()*128+118;
        c.fillStyle=j%5?"#cfccb5":"#a36845";c.fillRect(x,y,8,4);
      }
      const river=y=>242+49*sin(y*.021)+38*cos(y*.014);
      const width=y=>14+5*sin(y*.012)+(flooded?19+49*(1+sin(y*.036))+12*cos(y*.057):0);
      c.beginPath();
      for(let side of [-1,1]) for(let i=-5;i<520;i++){
        const y=side===-1?i:514-i;
        c.lineTo(river(y)+side*(width(y)+rnd()*(flooded?12:5)),y);
      }
      c.closePath();
      c.fillStyle=flooded?"#27777d":"#235563";c.fill();
      c.lineWidth=flooded?4:2;c.strokeStyle=flooded?"#ffbd68":"#c5c996";c.stroke();
      const im=c.getImageData(0,0,512,512);
      for(let i=0;i<im.data.length;i+=4) {
        const d=(rnd()-.5)*43;
        for(let k=0;k<3;k++) im.data[i+k]+=d;
      }
      c.putImageData(im,0,0);
    });
  }

  let maps;
  function sentinel(s,t) {
    maps ||= [mapTexture(false),mapTexture(true)];
    const {c, p, box, plane, line, shade, vessel, text, stroke, green, quiet, ink}=s;
    const pass=(1+sin(.73*t))*.5;
    const deck=156;
    const offset=113;
    for(let i=0;i<2;i++){
      c.save();
      c.translate(i?offset:-offset,22);
      shade([0,0,-13],123,37);
      box(-78,-78,-10,deck,deck,10,["#88aaa0","#4f766c","#294f4c"]);
      for(const z of [-3,-7])line([[-78,-78,z],[78,-78,z],[78,78,z]],"#b5caba88",.68);
      plane([-78,78,0],[1,0,0],[0,-1,0],ctx=>{
        ctx.drawImage(maps[0],0,0,deck,deck);
        if(i) {
          ctx.globalAlpha=.6+.4*pass;
          ctx.drawImage(maps[1],0,0,deck,deck);
          ctx.globalAlpha=1;
          ctx.strokeStyle="#ffe9ad66";ctx.lineWidth=.55;
          for(let j=1;j<4;j++) {
            ctx.beginPath();ctx.moveTo(j*39,0);ctx.lineTo(j*39,156);
            ctx.moveTo(0,j*39);ctx.lineTo(156,j*39);ctx.stroke();
          }
        }
      });
      text(i?"AFTER":"BEFORE",0,90,i?green:quiet,11);
      c.restore();
    }
    const a=pass*108-54;
    const [x,y]=[a*.66,-85+sin(t*.72)*5];
    const l=p([a,-65,0]), r=p([a,65,0]);
    const v1=[offset+l[0],22+l[1]],v2=[offset+r[0],22+r[1]];
    s.path([[x,y],v1,v2],gradient(c.createLinearGradient(x,y,x,32),["#68efd600","#8fe8c96e"]),"#66baac96",.75);
    stroke([v1,v2],"#e4ffbb",1.65);
    c.save(); c.translate(x,y);
    for(let i of [-1,1]){
      const xx=i===1 ? 24 : -76;
      box(i===1 ? 12 : -25,-2,0,14,4,3,steel);
      plane([xx,10,9],[1,0,0],[0,-.8,-.52],ctx=>{
        ctx.fillStyle="#18394f";ctx.fillRect(0,0,52,30);
        for(let j=0;j<6;j++) for(let k=0;k<4;k++) {
          ctx.fillStyle=(j+k)%3?"#315880":"#496d92";
          ctx.fillRect(1+j*8.46,1+k*7.2,7.55,6.6);
        }
        ctx.strokeStyle="#96b9d1";ctx.lineWidth=.65;ctx.strokeRect(0,0,52,30);
      });
    }
    box(-14,-11,-13,28,22,25,brass);
    box(-12,-12,7,24,24,6,steel);
    box(-8,-15,-10,16,6,14,enamel);
    vessel(0,0,13,9,6,silver,"#d4d7cf");
    for(let j of [-7,7])line([[j,5,14],[j,5,26]],ink,.9);
    c.restore();
  }


  // The text benchmark uses the actual 500-sentence macro-F1 results.
  // The animated light moves along the axes, never changing the scores.
  function benchmark(s,t) {
    const {c,p,box,line,text,ink,green,rust,quiet,wire,shade,dot}=s;
    shade([0,0,-8],144,30);
    box(-116,-49,-7,232,98,7,steel);
    for(let i=0;i<5;i++) {
      const z=32*i;
      line([[-116,-49,z],[-116,48,z],[116,48,z]],wire,.85);
      const [x,y]=p([-116,-49,z]);
      text((i/4).toFixed(2),x-8,y,quiet,9,"right");
    }
    for(const [x,score,model,col,highlight] of [[-54,.936,"BERT",enamel,green],[54,.702,"CLIP",brass,rust]]) {
      const h=score*128;
      shade([x,0,0],60,18);
      box(x-31,-24,0,62,48,h,col);
      for(let j=1;j<10;j++) {
        const z=h*j/10;
        line([[x-31,-24,z],[x+31,-24,z],[x+31,24,z]],"#fff8e44a",.8);
      }
      const [u,v]=p([x,0,h+25]);
      c.fillStyle=s.dark ? "#1c2826" : "#f1ebdf";
      c.fillRect(u-22,v-8,44,16);
      text(score.toFixed(3),u,v,highlight,13);
      const [a,b]=p([x,-57,-16]);
      text(model,a,b,ink,12);
      const q=h*((t*.17+.5)%1);
      line([[x-31,-24,q],[x+31,-24,q],[x+31,24,q]],"#ffeeb2",1.3);
      dot([x+31,-24,q],2.2,"#fff4c2");
    }
  }

  let targets;
  function resolutionTarget() {
    const direct=paint(360,360,c=>{
      c.fillStyle="#ece7d9";c.fillRect(0,0,360,360);
      c.fillStyle="#213d3b";
      for(let i=0;i<36;i++) {
        c.beginPath();c.moveTo(180,180);c.arc(180,180,146,i*tau/36,(i+.5)*tau/36);c.fill();
      }
      for(const x of [15,284]) for(const y of [15,284]) {
        for(let i=0;i<8;i++) c.fillRect(x+8*i,y,4,60);
      }
      c.beginPath();c.arc(180,180,14,0,tau);c.fill();
      c.strokeStyle="#be6026";c.lineWidth=4;c.beginPath();c.arc(180,180,153,0,tau);c.stroke();
    });
    const degraded=paint(360,360,c=>{
      c.filter="blur(7px)";c.drawImage(direct,0,0);
      const rnd=randomSequence(91);
      const noise=c.getImageData(0,0,360,360);
      for(let i=0;i<noise.data.length;i+=4) {
        const shift=(rnd()-.5)*68;
        for(let j=0;j<3;j++) noise.data[i+j]+=shift;
      }
      c.putImageData(noise,0,0);
    });
    return [degraded,direct];
  }

  function restoration(s,t) {
    targets ||= resolutionTarget();
    const {p,plane,line,shade,green,quiet,text}=s;
    shade([0,0,-72],175,18);
    const sweep=125*(.55+.43*sin(t*.89));
    for(let j=0;j<2;j++) {
      const x=j?18:-145,y=j?-4:4;
      plane([x,y,70],[1,0,0],[0,0,-1],c=>{
        c.drawImage(targets[0],0,0,125,125);
        if(j) {
          c.drawImage(targets[1],0,0,sweep*360/125,360,0,0,sweep,125);
          c.fillStyle="#e28c42";c.fillRect(sweep,0,2,125);
        }
        c.strokeStyle="#65827e";c.lineWidth=2;c.strokeRect(0,0,125,125);
      });
      const [u,v]=p([x+62.5,y,-75]);
      text(j?"RESTORATION":"BLUR + NOISE",u,v,j?green:quiet,10);
    }
    for(const z of [-55,70])line([[-20,4,z],[18,-4,z]],s.wire,1.3);
  }

  // Original scene and caption for illustration, independent of the corpus.
  function captionMatch(s,t) {
    const {plane,shade,green,line,dot,wire,stroke,path,oval}=s;
    shade([-52,0,-72],130,15);
    const offset=12+sin(.95*t)*4;
    for(let i=2;i>=0;i--) {
      plane([-136,i*offset,72],[1,0,0],[0,0,-1],ctx=>{
        ctx.fillStyle=["#f7f3e8","#8eaa9b","#427266"][i];
        ctx.fillRect(0,0,150,129);
        ctx.strokeStyle="#526957";ctx.strokeRect(0,0,150,129);
        if(i) return;
        ctx.fillStyle=gradient(ctx.createLinearGradient(0,5,0,78),["#8fbec4","#ffe0af"]);
        ctx.fillRect(5,5,140,75);
        oval(97,46,16,16,"#f8b652");
        path([[5,48],[18,56],[50,32],[77,65],[116,49],[145,59],[145,81],[5,81]],"#619287");
        path([[5,63],[38,54],[66,67],[106,62],[145,69],[145,79],[5,79]],"#315f57");
        ctx.fillStyle=gradient(ctx.createLinearGradient(0,76,0,124),["#8fc5ba","#488c8d"]);
        ctx.fillRect(5,76,140,48);
        const rnd=randomSequence(484);
        for(let j=0;j<46;j++){
          const x=10+rnd()*116,y=77+rnd()*44;
          stroke([[x,y],[x+3+rnd()*12,y]],"#fff3c482",.7);
        }
        ctx.translate(4*sin(.61*t),sin(1.7*t));
        path([[40,99],[98,99],[88,105],[49,105]],"#492f21");
        stroke([[70,99],[70,48]],"#283e3e",1.6);
        path([[67,55],[67,95],[42,95]],"#fff6dc");
        path([[73,60],[73,95],[93,95]],"#e0914c");
      });
    }
    for(let i=-1;i<2;i++) {
      const h=41*i;
      const x=49+(i?9:-6);
      const a=[17,0,5],b=[x,0,h];
      line([a,b],i?wire:green,i?1:1.75);
      dot(b,2,green);
      if(!i)dot([mix(17,x,(t*.5)%1),0,mix(5,h,(t*.5)%1)],3,s.rust);
      plane([x,0,h+14],[1,0,0],[0,0,-1],ctx=>{
        ctx.fillStyle=i?"#ccd5ca":"#205f55";ctx.fillRect(0,0,116,29);
        if(i){
          for(let j=0;j<2;j++)stroke([[10,10+j*8],[j?83:104,10+j*8]],"#849c92",3);
        } else {
          ctx.fillStyle="#fff9dc";ctx.font='14px "Nirmala UI", "Noto Sans Bengali", sans-serif';
          ctx.textAlign="center";ctx.textBaseline="middle";
          ctx.fillText("নদীতে একটি নৌকা",58,14,106);
        }
      });
    }
  }

  // Stereo camera rays and a sparse architectural point cloud.
  function reconstruction(s,t) {
    const {p,dot,line,ink,green,rust,wire,shade,box,oval}=s;
    const random=randomSequence(33);
    const turn=.3*sin(t*.4);
    const model=(x,y,z)=>[x*cos(turn)-y*sin(turn),y*cos(turn)+x*sin(turn)+45,z];
    const corners=[model(-65,-25,0),model(65,-25,0),model(65,-25,80),model(-65,-25,80)];
    shade(model(0,0,-8),112,23);
    for(let i=0;i<5;i++){
      line([[-90,5+i*20,0],[90,5+i*20,0]],wire,.7);
      line([[-90+i*45,5,0],[-90+i*45,85,0]],wire,.7);
    }
    function edge(a,b,color) {
      const n=Math.ceil(hypot(...a.map((v,i)=>v-b[i]))/2.5);
      for(let j=0;j<=n;j++) {
        const pt=a.map((x,k)=>mix(x,b[k],j/n)+(random()-.5)*1.5);
        dot(model(...pt),.5+random()*.83,color);
      }
    }
    for (const y of [26,-26]) {
      for (let z of [1,5,10,64,68,72]) edge([-67,y,z],[67,y,z],green);
      for(let i=-54;i<=54;i+=18) {
        for(let q of [-3,0,3])edge([i+q,y,11],[i+q,y,63],q===3?rust:green);
        for(let z of [12,61])edge([i-6,y,z],[i+6,y,z],ink);
      }
      for(let z of [72,76])for(const x of [-66,66])edge([x,y,z],[0,y,z+32],rust);
    }
    for(const x of [-66,66])for(const z of [1,6,68,72])edge([x,26,z],[x,-26,z],green);
    for (const side of [-1,1]) {
      const a=[side*94,-83,18];
      for(const b of corners) {
        line([a,b],wire,1);
        const f=(t*.35+.3*side+1)%1;
        dot(a.map((x,j)=>mix(x,b[j],f)),1.6,rust);
      }
      box(a[0]-17,a[1]-11,5,34,22,22,enamel);
      box(a[0]-11,a[1]-4,27,13,9,5,steel);
      box(a[0]-14,a[1]-12,9,25,1,13,steel);
      box(a[0]-12,a[1]-13,10,21,1,11,enamel);
      const [x,y]=p([a[0]+14,a[1]-11,22]);
      oval(x,y,1.3,1.3,"#f7b467");
    }
  }

  function pulse(s,t) {
    const {p,poly,line,dot,wire,quiet,green,rust,text,shade}=s;
    const start=(t*29)%288;
    shade([0,0,-12],163,24);
    const pulseWave=u=>51*exp(-(((u-13)/6)**2))+14*exp(-(((u-26)/7)**2))+4*sin(u*tau/48);
    for(let lane=2;lane>=0;lane--) {
      const y=58*(lane-1);
      const samples=[];
      for(let i=0;i<=288;i++) {
        const phase=(i+start)%48;
        let h=pulseWave(phase);
        if(lane===2) h+=5*sin(i*.36+t)+2.5*sin(3*i+2*t)+7*cos(i*.059+t);
        samples.push([i-144,y,h+lane*19]);
      }
      const col=[green,rust,quiet][lane];
      for(let i=0;i<6;i++) {
        const x=i*48-144;
        line([[x,y,lane*19],[x,y,lane*19+60]],wire,.65);
      }
      poly([...samples,[144,y,lane*19],[-144,y,lane*19]],col+"18");
      line([[-144,y,lane*19],[144,y,lane*19]],wire,.85);
      line(samples,col,lane===2 ? 1:1.75);
      if(!lane) {
        for (let n=0;n<12;n++) {
          const x=n*48+13-start-144;
          if(x< -144 || x>144)continue;
          dot([x,y,pulseWave(13)],3.1,rust);
          line([[x,y,0],[x,y,pulseWave(13)]],rust+"82",.9);
        }
      }
    }
    const a=p([-126,58,112]);
    text("PPG",a[0],a[1]-8,quiet,11);
    const b=p([109,-58,-17]);
    text("PEAKS",...b,green,10);
  }

  function analysis(s,t) {
    const {box,shade,line,dot,wire,green,poly}=s;
    shade([0,0,-7],153,35,.29);
    box(-114,-70,-7,228,140,7,steel);
    for (let j=0;j<=5;j++) {
      const z=24*j;
      line([[-114,-70,z],[-114,70,z],[114,70,z]],wire,.86);
      line([[-114+45.6*j,70,0],[-114+45.6*j,70,120]],wire,.86);
    }
    const curve=[];
    for (let i=0;i<7;i++) {
      const h=46+i*9+22*sin(i*1.6+t*.85);
      curve.push([i*31-93,49,h]);
    }
    poly([[ -93,49,0],...curve,[93,49,0]],green+"33");
    line(curve,green,2);
    for(const pt of curve)dot(pt,3.8,green);
    for (let j=1;j>=0;j--)for(let i=0;i<7;i++){
      const h=(j?40:20)+i*6+14*cos(i+t*.8+j);
      box(i*31-105,j*36-57,0,22,24,h,j?enamel:brass);
    }
  }

  // Camera defaults are chosen separately for the scale of each model.
  // The final three values are framed width, height and vertical offset.
  const scenes = {
    siteguard:   [siteGuard, "Worker tracking", "Two workers cross a construction site with helmet checks following them.", .4,.37,329,229,46],
    openrad:     [openRad, "X-ray heatmap", "A synthetic chest radiograph and a separate heatmap layer.", .59,.21,335,252,0],
    "island-game":[fifthFlame, "Beacon and glider", "A glider passes the hilltop beacon above the harbour.", .46,.48,362,247,44],
    proxypile:   [proxyPile, "Grab, copy and pour", "A VR controller takes a copy of an ingredient and pours it into a pot.", .39,.40,395,252,42],
    sentinel2:   [sentinel, "Flood extent", "A satellite scans two illustrated views of a river before and after a flood.", .48,.62,465,259,5],
    "bert-clip": [benchmark, "Macro-F1 on SST-2", "BERT reached 0.936 macro-F1 and CLIP reached 0.702.", .41,.32,352,239,57],
    "wiener-hunt":[restoration, "Blur and restoration", "An illustrative resolution target changes from blurred to sharp.", .51,.31,328,228,0],
    banglacaption:[captionMatch, "Image to caption", "An illustration of a boat on a river is paired with its Bengali caption.", .48,.31,363,240,3],
    reconstruction:[reconstruction, "Multi-view geometry", "Two cameras trace matching points on a building to reconstruct its shape.", .46,.46,363,247,26],
    "ppg-hrv":   [pulse, "Pulse peak detection", "A schematic signal passes from raw PPG to filtered pulses with peaks highlighted.", .36,.47,380,269,48],
    "data-analysis":[analysis, "Exploring trends", "An illustrative bar and line chart shows changing patterns across categories.", .54,.42,348,251,48],
  };
  if (!("ResizeObserver" in window && "IntersectionObserver" in window &&
      "roundRect" in CanvasRenderingContext2D.prototype)) return null;

  if (typeof publicationScenes === "function") {
    Object.assign(scenes, publicationScenes({ paint, gradient, randomSequence, steel, brass, enamel, silver }));
  }
  const views = new Map();
  const paused = new Map();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const canPlay = id => !(paused.get(id) ?? reduced.matches);
  const darkMode = () => document.documentElement.dataset.theme === "dark";
  let frame = 0;
  let last = 0;
  function refreshView(v, dt) {
    const { c, canvas, id } = v;
    const [draw, , , yaw, pitch, w, h, offset] = scenes[id];
    if (!v.width || !v.height) return;
    const a=1-exp(-8*dt);
    v.x=mix(v.x,v.dx,a);
    v.y=mix(v.y,v.dy,a);
    v.time += dt;
    const scale=min(canvas.width/w,canvas.height/h);
    c.setTransform(1,0,0,1,0,0);
    c.clearRect(0,0,canvas.width,canvas.height);
    c.setTransform(scale,0,0,scale,canvas.width/2,canvas.height/2+offset*scale);
    c.lineJoin="round";
    c.lineCap="round";
    const turn=.083*sin(.48*v.time)+.115*v.x;
    const tilt=.019*sin(.67*v.time)+.046*v.y;
    c.save();
    draw(studio(c,darkMode(),yaw+turn,pitch+tilt),v.time);
    c.restore();
    if (!v.art.classList.contains("has-scene")) v.art.classList.add("has-scene");
    v.dirty=false;
  }
  function schedule() {
    if(!frame && !document.hidden) frame=requestAnimationFrame(tick);
  }
  function tick(now) {
    frame=0;
    const elapsed=now-last;
    if(elapsed<1000/30-1) {schedule();return;}
    last=now;
    let keepGoing=false;
    const covered=document.body.classList.contains("modal-open");
    for(const v of views.values()) {
      if(!v.visible || (covered && !v.inDialog)) continue;
      const play=canPlay(v.id);
      if(v.dirty || play) refreshView(v,play ? min(elapsed/1000,.065) : 0);
      if(play) keepGoing=true;
    }
    if(keepGoing) schedule();
  }
  const visible = new IntersectionObserver(records=>{
    for(const entry of records) {
      const v=views.get(entry.target);
      if (!v) continue;
      v.visible=entry.isIntersecting;
      if (v.visible && v.dirty) refreshView(v,0);
    }
    schedule();
  });
  function resize(v, width, height) {
    if (!width || !height || (v.width === width && v.height === height)) return;
    const density = min(window.devicePixelRatio || 1, 2);
    v.width = width;
    v.height = height;
    v.canvas.width = Math.round(width * density);
    v.canvas.height = Math.round(height * density);
    v.dirty = true;
    // A size change clears the bitmap. Draw a still immediately so that
    // jumping directly to #projects never flashes a different figure.
    refreshView(v, 0);
  }
  const sizes = new ResizeObserver(records => {
    for (const {target, contentRect} of records) {
      const v = views.get(target);
      if (v) resize(v, contentRect.width, contentRect.height);
    }
    schedule();
  });
  function updateButton({id, button}) {
    const action = canPlay(id) ? "Pause" : "Play";
    button.title = action + " animation";
    button.setAttribute("aria-label", button.title + " — " + scenes[id][1]);
    button.classList.toggle("is-paused", !canPlay(id));
  }
  function syncMotion() {
    views.forEach(updateButton);
    schedule();
  }
  function repaint() {
    for(const v of views.values()) v.dirty=true;
    schedule();
  }
  new MutationObserver(repaint).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
  new MutationObserver(schedule).observe(document.body,{attributes:true,attributeFilter:["class"]});
  document.addEventListener("visibilitychange",schedule);
  reduced.addEventListener("change",()=>{paused.clear();syncMotion();});
  function mount(art,id) {
    if(!scenes[id]) return false;
    const canvas=document.createElement("canvas");
    const c=canvas.getContext("2d");
    if(!c) return false;
    const [,label,description]=scenes[id];
    canvas.setAttribute("role","img");
    canvas.setAttribute("aria-label",description);
    canvas.className="scene-canvas";
    const button=document.createElement("button");
    button.className="scene-play";
    button.type="button";
    const v={c,canvas,button,art,id,visible:false,dirty:true,inDialog:Boolean(art.closest(".modal")),
      time:0,x:0,y:0,dx:0,dy:0};
    views.set(canvas,v);
    art.append(canvas,button);
    const caption=art.querySelector(".figure-subject");
    if(caption) caption.textContent=label;
    button.addEventListener("click",event=>{
      event.stopPropagation();
      paused.set(id,canPlay(id));
      syncMotion();
    });
    canvas.addEventListener("pointermove",e=>{
      if(e.pointerType==="touch" || !canPlay(id)) return;
      v.dx=2*e.offsetX/v.width-1;
      v.dy=2*e.offsetY/v.height-1;
    });
    canvas.addEventListener("pointerleave",()=>{v.dx=0;v.dy=0;});
    if (v.inDialog) resize(v,canvas.clientWidth,canvas.clientHeight);
    visible.observe(canvas);
    sizes.observe(canvas);
    updateButton(v);
    schedule();
    return true;
  }
  function unmount(container) {
    for (const canvas of container.querySelectorAll(".scene-canvas")) {
      visible.unobserve(canvas);
      sizes.unobserve(canvas);
      views.delete(canvas);
    }
  }
  return {mount,unmount,has:id=>!!scenes[id]};
})();
