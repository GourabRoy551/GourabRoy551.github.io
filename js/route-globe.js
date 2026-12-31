// 3D study route: a WebGL globe with NASA Blue Marble imagery, and a camera
// that flies from stop to stop. Arcs and city markers sit on a 2D layer above.
(function () {
  "use strict";
  const RAD = Math.PI / 180;
  const TILT = 27 * RAD;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * t * (t * (6 * t - 15) + 10);

  // Camera target per stop; ax/ay are the half-angles that must stay in view.
  const views = [
    { lon: 88, lat: 25, ax: 24, ay: 17 },
    { lon: 17.5, lat: 47, ax: 13, ay: 11 },
    { lon: 0.5, lat: 43, ax: 11, ay: 10 },
    { lon: 0, lat: 44.6, ax: 8, ay: 7.5 },
    { lon: 2.2, lat: 44.8, ax: 7, ay: 6.5 },
  ];
  const overview = { lon: 8.2, lat: 45, ax: 13.5, ay: 10 };
  const legTimes = [3600, 2300, 1700, 1500];
  const right = "translate(13px, -50%)";
  const below = "translate(-50%, 13px)";
  const above = "translate(-50%, calc(-100% - 13px))";
  const labelShifts = [right, right, below, "translate(calc(-100% - 13px), -50%)", right];

  const vertex = `#version 300 es
in vec2 a; void main(){ gl_Position=vec4(a,0.,1.); }`;
  const fragment = `#version 300 es
precision highp float;
uniform sampler2D world, europe;
uniform vec2 size, centre;
uniform float radius, lift, time, dark;
out vec4 color;
const float PI=3.14159265;
float hash(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float noise(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*noise(p); p=p*2.07+3.1; a*=.5; } return s; }
float clouds(vec3 g){ vec3 q=g*4.2+vec3(time*.012,0.,time*.007);
  float w=fbm(q+vec3(0.,4.,1.)); return smoothstep(.52,.78,fbm(q*vec3(1.,1.7,1.)+w*1.5)); }
void main(){
  vec2 p=(gl_FragCoord.xy-size*.5)/radius; p.y+=lift;
  float d=length(p), px=1.5/radius;
  vec3 air=mix(vec3(.36,.66,.74),vec3(.40,.78,.80),dark);
  if(d>1.){
    float glow=exp(-(d-1.)*26.)*mix(.55,.65,dark);
    color=vec4(air*glow,glow); return;
  }
  vec3 n=vec3(p,sqrt(max(0.,1.-d*d)));
  float s0=sin(centre.y),c0=cos(centre.y);
  float lat=asin(clamp(n.y*c0+n.z*s0,-1.,1.));
  float lon=centre.x+atan(n.x,n.z*c0-n.y*s0);
  vec2 uv=vec2(fract(lon/(2.*PI)+.5),.5-lat/PI);
  // One texture level for the whole view avoids a seam at the date line.
  float lod=max(0.,log2(2048./(2.*PI*radius)));
  vec3 base=textureLod(world,uv,lod).rgb;
  vec2 e=vec2((degrees(lon)+30.)/72.,(60.-degrees(lat))/32.);
  vec2 edge=smoothstep(vec2(0.),vec2(.07,.1),e)*smoothstep(vec2(0.),vec2(.07,.1),1.-e);
  float inside=edge.x*edge.y;
  if(inside>0.) base=mix(base,texture(europe,clamp(e,0.,1.)).rgb,inside);
  float sea=smoothstep(.02,.14,base.b-max(base.r,base.g*.96));
  base=pow(base,vec3(.74))*1.16;
  float deep=dot(base,vec3(.25,.45,.3));
  base=mix(base,mix(base,vec3(.10,.50,.55)*deep*2.3,.62),sea);
  vec3 sun=normalize(vec3(-.55,.62,.72));
  float light=dot(n,sun);
  vec3 c=base*(.34+.86*smoothstep(-.25,.85,light));
  c+=sea*vec3(.75,.9,.88)*pow(max(0.,dot(reflect(-sun,n),vec3(0.,0.,1.))),14.)*.32;
  float show=1.-smoothstep(420.,900.,radius*1000./max(size.x,1000.));
  if(show>.01){
    vec3 g=vec3(cos(lat)*cos(lon),sin(lat),cos(lat)*sin(lon));
    float shade=clouds(normalize(g+vec3(.012,.012,0.)));
    float cover=clouds(g);
    c*=1.-shade*.3*show;
    c=mix(c,vec3(1.)*(.42+.62*smoothstep(-.2,.8,light)),cover*.72*show);
  }
  float rim=pow(1.-n.z,2.6);
  c=mix(c,air*(.55+.6*max(0.,light)),clamp(rim*.85,0.,.9));
  float a=smoothstep(1.,1.-px,d);
  float glow=mix(.55,.65,dark);
  color=vec4(mix(air*glow,c,a),mix(glow,1.,a));
}`;

  function createGlobe(canvas) {
    const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true });
    if (!gl) return null;
    const program = gl.createProgram();
    [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]].forEach(([type, source]) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
    });
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const slot = gl.getAttribLocation(program, "a");
    gl.enableVertexAttribArray(slot);
    gl.vertexAttribPointer(slot, 2, gl.FLOAT, false, 0, 0);
    const uniform = {};
    ["world", "europe", "size", "centre", "radius", "lift", "time", "dark"].forEach((name) => (uniform[name] = gl.getUniformLocation(program, name)));

    async function texture(unit, name) {
      const image = new Image();
      await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = reject;
        image.src = `assets/earth/${name}.webp`;
      });
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, name === "world" ? gl.REPEAT : gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform1i(uniform[name], unit);
    }

    return {
      load: () => Promise.all([texture(0, "world"), texture(1, "europe")]),
      draw(camera, scale, seconds, dark) {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(uniform.size, canvas.width, canvas.height);
        gl.uniform2f(uniform.centre, camera.lon * RAD, camera.lat * RAD - TILT);
        gl.uniform1f(uniform.radius, camera.radius * scale);
        gl.uniform1f(uniform.lift, Math.sin(TILT));
        gl.uniform1f(uniform.time, seconds);
        gl.uniform1f(uniform.dark, dark ? 1 : 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
    };
  }

  // Points along the great circle between two stops: [lon, lat, height] in radians.
  function arcBetween(a, b, steps = 72) {
    const vector = ({ lon, lat }) => [Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD)];
    const [p, q] = [vector(a), vector(b)];
    const angle = Math.acos(clamp(p[0] * q[0] + p[1] * q[1] + p[2] * q[2], -1, 1));
    return Array.from({ length: steps + 1 }, (_, i) => {
      const t = i / steps;
      const [u, v] = [Math.sin((1 - t) * angle) / Math.sin(angle), Math.sin(t * angle) / Math.sin(angle)];
      const [x, y, z] = p.map((value, k) => u * value + v * q[k]);
      return [Math.atan2(y, x), Math.asin(z), Math.sin(Math.PI * t) * angle * 0.24];
    });
  }

  function setupRouteGlobe() {
    const route = document.querySelector("[data-route]");
    const stage = route?.querySelector("[data-route-stage]");
    if (!stage) return;
    const [earth, layer] = stage.querySelectorAll("canvas");
    const pen = layer.getContext("2d");
    const items = Array.from(route.querySelectorAll("[data-lon]"));
    const stops = items.map((item) => ({ lon: +item.dataset.lon, lat: +item.dataset.lat }));
    const pauseButton = stage.querySelector("[data-route-pause]");
    const replayButton = stage.querySelector("[data-route-replay]");
    const globe = createGlobe(earth);
    if (!globe) {
      stage.hidden = true;
      return;
    }

    const arcs = stops.slice(1).map((stop, i) => arcBetween(stops[i], stop));
    const last = arcs.length;
    const labels = items.map((item, i) => {
      const label = document.createElement("span");
      label.className = "route-label";
      label.textContent = item.dataset.name;
      stage.append(label);
      return label;
    });

    let width = 0;
    let height = 0;
    let scale = 1;
    let position = prefersReducedMotion ? last : 0;
    let camera = null;
    let queue = [];
    let flight = null;
    let started = false;
    let ready = false;
    let visible = false;
    let paused = false;
    let frame = 0;
    let previous = 0;
    let clock = 0;
    const pointer = { x: 0, y: 0, dx: 0, dy: 0 };

    const aim = (view) => ({
      lon: view.lon,
      lat: view.lat,
      radius: Math.min(width / 2 / Math.sin(view.ax * RAD), height / 2 / Math.sin(view.ay * RAD)),
    });
    let resting = prefersReducedMotion ? overview : views[0];

    function project([lon, lat, high], view) {
      const turn = lon - view.lon * RAD;
      const centre = view.lat * RAD - TILT;
      const reach = 1 + high;
      const x = Math.cos(lat) * Math.sin(turn) * reach;
      const y = (Math.cos(centre) * Math.sin(lat) - Math.sin(centre) * Math.cos(lat) * Math.cos(turn)) * reach;
      const z = Math.sin(centre) * Math.sin(lat) + Math.cos(centre) * Math.cos(lat) * Math.cos(turn);
      return { x: width / 2 + view.radius * x, y: height / 2 - view.radius * (y - Math.sin(TILT)), seen: z > 0 || x * x + y * y > 1 };
    }

    // The part of an arc up to `amount`, with an exact end point.
    function portion(points, amount) {
      const end = amount * (points.length - 1);
      const whole = Math.floor(end);
      const part = points.slice(0, whole + 1);
      if (whole < points.length - 1) part.push(points[whole].map((value, k) => mix(value, points[whole + 1][k], end - whole)));
      return part;
    }

    function trace(points) {
      pen.beginPath();
      let down = false;
      points.forEach((point) => {
        if (point.seen) pen[down ? "lineTo" : "moveTo"](point.x, point.y);
        down = point.seen;
      });
    }

    function drawRoute(view) {
      pen.setTransform(scale, 0, 0, scale, 0, 0);
      pen.clearRect(0, 0, width, height);
      pen.lineCap = pen.lineJoin = "round";

      arcs.forEach((points, i) => {
        const amount = clamp(position - i);
        if (amount <= 0) return;
        const part = portion(points, amount);
        const high = part.map((point) => project(point, view));
        const ground = part.map(([lon, lat]) => project([lon, lat, 0], view));
        const planned = i === last - 1;

        // A faint curtain and a ground shadow give the arc its height.
        if (high.every((point) => point.seen) && ground.every((point) => point.seen)) {
          pen.beginPath();
          high.forEach((point) => pen.lineTo(point.x, point.y));
          [...ground].reverse().forEach((point) => pen.lineTo(point.x, point.y));
          pen.closePath();
          pen.fillStyle = planned ? "rgba(255,190,125,.13)" : "rgba(150,240,214,.13)";
          pen.fill();
        }
        trace(ground);
        pen.strokeStyle = "rgba(0,14,16,.42)";
        pen.lineWidth = 3;
        pen.stroke();

        trace(high);
        pen.setLineDash(planned ? [2, 8] : []);
        pen.shadowColor = planned ? "rgba(255,160,80,.9)" : "rgba(110,240,205,.85)";
        pen.shadowBlur = 12 * scale;
        pen.strokeStyle = planned ? "#ffc58d" : "#b9f7e4";
        pen.lineWidth = planned ? 3.2 : 2.8;
        pen.stroke();
        pen.shadowBlur = 0;
        pen.setLineDash([]);
      });

      // During the flight the light leads; afterwards it retraces the route.
      const travelling = position < last;
      const along = travelling ? position : ((clock / 9000) % 1) * last;
      if (!prefersReducedMotion && (travelling || !flight)) {
        for (let k = 14; k >= 0; k--) {
          const spot = along - k * 0.011;
          if (spot < 0) continue;
          const leg = Math.min(last - 1, Math.floor(spot));
          const point = project(portion(arcs[leg], spot - leg).at(-1), view);
          if (!point.seen) continue;
          pen.beginPath();
          pen.arc(point.x, point.y, mix(5, 1, k / 14), 0, 7);
          pen.fillStyle = `rgba(255,${Math.round(mix(226, 150, k / 14))},${Math.round(mix(190, 80, k / 14))},${mix(1, 0.05, k / 14)})`;
          pen.fill();
        }
      }

      stops.forEach((stop, i) => {
        const point = project([stop.lon * RAD, stop.lat * RAD, 0], view);
        const reached = position >= i - 0.02;
        const inside = point.seen && point.x > 6 && point.x < width - 6 && point.y > 6 && point.y < height - 6;
        labels[i].classList.toggle("is-shown", reached && inside);
        labels[i].style.transform = `translate(${point.x.toFixed(1)}px, ${point.y.toFixed(1)}px) ${labelShifts[i] === right && point.x > width - 120 ? above : labelShifts[i]}`;
        items[i].classList.toggle("is-reached", reached);
        if (!reached || !inside) return;
        const warm = i === last;
        const wave = prefersReducedMotion ? 0.4 : (clock / 2400 + i * 0.21) % 1;
        pen.beginPath();
        pen.ellipse(point.x, point.y, 6 + wave * 17, (6 + wave * 17) * 0.82, 0, 0, 7);
        pen.strokeStyle = `rgba(${warm ? "255,190,125" : "185,247,228"},${0.75 * (1 - wave)})`;
        pen.lineWidth = 2;
        pen.stroke();
        pen.beginPath();
        pen.arc(point.x, point.y, 5.5, 0, 7);
        pen.fillStyle = warm ? "#ffb36b" : "#eafff8";
        pen.fill();
        pen.strokeStyle = "rgba(0,24,24,.75)";
        pen.lineWidth = 2;
        pen.stroke();
      });
    }

    function render() {
      if (!ready || !width) return;
      const view = camera || aim(resting);
      const swing = 700 / view.radius;
      const shown = { ...view, lon: view.lon + pointer.x * 1.6 * swing, lat: view.lat - pointer.y * 1.1 * swing };
      globe.draw(shown, scale, clock / 1000, document.documentElement.dataset.theme === "dark");
      drawRoute(shown);
    }

    function nextFlight() {
      flight = queue.shift() || null;
      if (!flight) {
        camera = null;
        return;
      }
      flight.start = camera || aim(resting);
      flight.elapsed = 0;
    }

    function advance(step) {
      if (!flight) return;
      flight.elapsed += step;
      const t = clamp(flight.elapsed / flight.time);
      const k = ease(t);
      const end = aim(flight.view);
      const from = flight.start;
      const span = Math.hypot((end.lon - from.lon) * 0.75, end.lat - from.lat);
      // Long hops climb first and then descend, like a real flight.
      const climb = Math.sin(Math.PI * k) * Math.min(1.05, span / 52);
      camera = {
        lon: mix(from.lon, end.lon, k),
        lat: mix(from.lat, end.lat, k),
        radius: Math.exp(mix(Math.log(from.radius), Math.log(end.radius), k) - climb),
      };
      if (flight.leg !== undefined) position = flight.leg + k;
      if (t === 1) {
        resting = flight.view;
        nextFlight();
      }
    }

    function tick(now) {
      frame = 0;
      const step = Math.min(50, now - previous || 16);
      previous = now;
      clock += step;
      pointer.x += (pointer.dx - pointer.x) * 0.06;
      pointer.y += (pointer.dy - pointer.y) * 0.06;
      advance(step);
      render();
      schedule();
    }

    function schedule() {
      const run = ready && visible && !paused && !prefersReducedMotion && !document.hidden && !document.body.classList.contains("modal-open");
      if (run && !frame) {
        previous = performance.now();
        frame = requestAnimationFrame(tick);
      } else if (!run && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    }

    function mark(index) {
      items.forEach((item, i) => item.classList.toggle("is-chosen", i === index));
    }

    function tour() {
      position = 0;
      resting = views[0];
      camera = null;
      mark(-1);
      queue = [
        { view: views[0], time: 700 },
        ...legTimes.flatMap((time, leg) => [
          { view: views[leg + 1], time, leg },
          { view: views[leg + 1], time: 420 },
        ]),
        { view: overview, time: 1800 },
      ];
      nextFlight();
      setPaused(false);
    }

    function visit(index) {
      position = last;
      mark(index);
      if (prefersReducedMotion) {
        resting = views[index];
        render();
        return;
      }
      queue = [{ view: views[index], time: 1700 }];
      nextFlight();
      setPaused(false);
    }

    function setPaused(value) {
      paused = value;
      pauseButton.classList.toggle("is-paused", paused);
      pauseButton.title = `${paused ? "Play" : "Pause"} map animation`;
      pauseButton.setAttribute("aria-label", pauseButton.title);
      schedule();
    }

    function resize() {
      width = stage.clientWidth;
      height = stage.clientHeight;
      scale = Math.min(window.devicePixelRatio || 1, 1.6);
      [earth, layer].forEach((canvas) => {
        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);
      });
      if (flight) flight.start = camera || flight.start;
      render();
    }

    pauseButton.addEventListener("click", () => setPaused(!paused));
    replayButton.addEventListener("click", tour);
    pauseButton.hidden = replayButton.hidden = prefersReducedMotion;
    items.forEach((item, i) => item.querySelector("button")?.addEventListener("click", () => visit(i)));
    stage.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch") return;
      const box = stage.getBoundingClientRect();
      pointer.dx = ((event.clientX - box.x) / box.width) * 2 - 1;
      pointer.dy = ((event.clientY - box.y) / box.height) * 2 - 1;
    });
    stage.addEventListener("pointerleave", () => (pointer.dx = pointer.dy = 0));
    earth.addEventListener("webglcontextlost", () => {
      ready = false;
      stage.hidden = true;
    });
    document.addEventListener("visibilitychange", schedule);
    new MutationObserver(schedule).observe(document.body, { attributes: true, attributeFilter: ["class"] });
    new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    new ResizeObserver(resize).observe(stage);

    // Fetch the images shortly before the map scrolls into view.
    const near = new IntersectionObserver(
      (entries) => {
        // A quick jump can report "outside" and "inside" in the same batch.
        if (!entries.some((entry) => entry.isIntersecting)) return;
        near.disconnect();
        globe
          .load()
          .then(() => {
            ready = true;
            render();
            stage.classList.add("is-ready");
            schedule();
          })
          .catch(() => (stage.hidden = true));
      },
      { rootMargin: "700px 0px" }
    );
    near.observe(stage);

    new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        visible = entry.isIntersecting;
        if (entry.intersectionRatio >= 0.45 && !started && !prefersReducedMotion) {
          started = true;
          tour();
        }
        schedule();
      },
      { threshold: [0, 0.45] }
    ).observe(stage);
  }

  document.addEventListener("DOMContentLoaded", setupRouteGlobe);
})();
