// WebGL domain-warped optical light-field shader engine (parameterized, <= 140 lines)
export function mountLightField(canvas, options = {}) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false })
    || canvas.getContext('webgl', { alpha: true, antialias: false });
  if (!gl) return { supported: false, setScroll() {}, setPalette() {}, destroy() {} };

  const toVec3 = (c) => {
    if (Array.isArray(c)) return c;
    const h = String(c || '').replace(/^#/, ''), f = h.length === 3 ? h.replace(/(.)/g, '$1$1') : h.slice(0, 6), n = parseInt(f, 16);
    return Number.isFinite(n) && f.length === 6 ? [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255] : [0.5, 0.5, 0.5];
  };
  const cfg = { colors: (options.colors || [[0.05, 0.06, 0.09], [0.14, 0.18, 0.25], [0.72, 0.78, 0.90]]).map(toVec3),
    speed: options.speed ?? 0.22,
    warp: options.warp ?? 1.65,
    grain: options.grain ?? 0.032,
    pointerReactive: options.pointerReactive ?? true,
  };
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const vsSrc = `attribute vec2 p;void main(){gl_Position=vec4(p,0.0,1.0);}`;
  const fsSrc = `
    precision highp float;
    uniform vec2 u_res, u_mouse;
    uniform float u_time, u_scroll, u_warp, u_grain;
    uniform vec3 u_c0, u_c1, u_c2;
    float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}
    float noise(vec2 p){
      vec2 i=floor(p), f=fract(p), u=f*f*(3.0-2.0*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);
    }
    float fbm(vec2 p){
      float v=0.0, a=0.5;
      for(int i=0;i<4;i++){v+=a*noise(p);p=mat2(0.8,-0.6,0.6,0.8)*p*2.02;a*=0.5;}
      return v;
    }
    void main(){
      vec2 uv=(gl_FragCoord.xy-0.5*u_res)/min(u_res.x,u_res.y);
      vec2 m=(u_mouse-0.5)*0.45;
      vec2 q=vec2(fbm(uv*u_warp+u_time*0.25),fbm(uv*u_warp+vec2(5.2,1.3)-u_time*0.18));
      float f=fbm(uv*u_warp+1.6*q+m+vec2(0.0,u_scroll*0.8));
      float caustic=smoothstep(0.32,0.86,f+0.25*sin(uv.x*2.4-uv.y*1.8+u_time));
      vec3 col=mix(u_c0,u_c1,smoothstep(0.15,0.75,f));
      col=mix(col,u_c2,pow(caustic,2.2)*0.78);
      col+=(hash(gl_FragCoord.xy+fract(u_time)*37.0)-0.5)*u_grain;
      gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);
    }`;

  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram();
  const vs = compile(gl.VERTEX_SHADER, vsSrc);
  const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  const locP = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(locP);
  gl.vertexAttribPointer(locP, 2, gl.FLOAT, false, 0, 0);

  const u = (n) => gl.getUniformLocation(prog, n);
  let targetMouse = [0.5, 0.5], mouse = [0.5, 0.5], scroll = 0, time = 0;
  let visible = true, raf = null, destroyed = false;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width * dpr));
    const h = Math.max(1, Math.round(r.height * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
  };

  const renderFrame = () => {
    resize();
    mouse[0] += (targetMouse[0] - mouse[0]) * 0.08;
    mouse[1] += (targetMouse[1] - mouse[1]) * 0.08;
    gl.uniform2f(u('u_res'), canvas.width, canvas.height);
    gl.uniform2f(u('u_mouse'), mouse[0], mouse[1]);
    gl.uniform1f(u('u_time'), time);
    gl.uniform1f(u('u_scroll'), scroll);
    gl.uniform1f(u('u_warp'), cfg.warp);
    gl.uniform1f(u('u_grain'), cfg.grain);
    gl.uniform3fv(u('u_c0'), cfg.colors[0]);
    gl.uniform3fv(u('u_c1'), cfg.colors[1]);
    gl.uniform3fv(u('u_c2'), cfg.colors[2]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  let last = performance.now();
  const loop = (now) => {
    if (destroyed || !visible || document.hidden || reducedMotion) { raf = null; return; }
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    time += dt * cfg.speed * 4.0;
    renderFrame();
    raf = requestAnimationFrame(loop);
  };
  const start = () => {
    if (reducedMotion) { renderFrame(); return; }
    if (!raf && visible && !document.hidden && !destroyed) { last = performance.now(); raf = requestAnimationFrame(loop); }
  };

  const onMove = (e) => {
    if (!cfg.pointerReactive) return;
    const r = canvas.getBoundingClientRect();
    targetMouse = [(e.clientX - r.left) / (r.width || 1), 1 - (e.clientY - r.top) / (r.height || 1)];
  };
  const ro = new ResizeObserver(() => { if (reducedMotion) renderFrame(); });
  ro.observe(canvas);
  const io = new IntersectionObserver((ents) => { visible = ents[0]?.isIntersecting ?? true; if (visible) start(); });
  io.observe(canvas);
  const onVis = () => { if (!document.hidden) start(); };
  window.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('visibilitychange', onVis);
  start();

  return {
    supported: true,
    setScroll(p) { scroll = Math.max(0, Math.min(1, p)); if (reducedMotion) renderFrame(); },
    setPalette(c0, c1, c2) { cfg.colors = [toVec3(c0), toVec3(c1), toVec3(c2)]; if (reducedMotion) renderFrame(); },
    destroy() {
      destroyed = true;
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', onVis);
      gl.deleteBuffer(buf); gl.deleteProgram(prog); gl.deleteShader(vs); gl.deleteShader(fs);
    },
  };
}
