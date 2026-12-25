// Single-context offscreen WebGL2 -> 2D canvas multi-background blitter (<= 140 lines, zero deps)
const MODES = { aurora: 0, contour: 1, ripple: 2, 'grain-mesh': 3, halftone: 4 };
const DEFAULTS = ['#0f172a', '#334155', '#38bdf8'];
const hex3 = (c, fb = '#808080') => {
  if (Array.isArray(c) && c.length >= 3) return c.slice(0, 3);
  const s = String(c || fb).replace(/^#/, ''), f = s.length === 3 ? s.replace(/(.)/g, '$1$1') : s.slice(0, 6);
  const n = parseInt(f, 16);
  return Number.isFinite(n) && f.length === 6 ? [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255] : [0.5, 0.5, 0.5];
};
const VS = '#version 300 es\nin vec2 a_p;void main(){gl_Position=vec4(a_p,0.0,1.0);}';
const FS = `#version 300 es
precision highp float;
uniform vec2 u_res, u_ptr; uniform float u_t; uniform int u_mode; uniform vec3 u_c1, u_c2, u_c3;
out vec4 o;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){
  vec2 i=floor(p),f=fract(p),u=f*f*(3.0-2.0*f);
  return mix(mix(h2(i),h2(i+vec2(1,0)),u.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),u.x),u.y);
}
float fld(vec2 p,float t){
  return 0.55*n2(p+vec2(t*0.14,-t*0.09))+0.3*n2(mat2(0.8,-0.6,0.6,0.8)*p*1.9-t*0.11)+0.15*n2(p*3.7+t*0.18);
}
void main(){
  vec2 uv=gl_FragCoord.xy/u_res; float ar=u_res.x/max(u_res.y,1.0);
  vec2 p=vec2((uv.x-0.5)*ar,uv.y-0.5), m=vec2((u_ptr.x-0.5)*ar,u_ptr.y-0.5);
  vec3 col=u_c1;
  if(u_mode==0){
    float w=sin(p.x*3.4+u_t*0.5+n2(p*2.0+u_t*0.12)*2.1)*0.22;
    float b=exp(-pow((p.y-w-0.06*m.y)*3.2,2.0))*0.65+exp(-pow((p.y+w*0.8+0.12)*2.8,2.0))*0.45;
    col=mix(mix(u_c1,u_c2,smoothstep(-0.55,0.55,p.y+0.35*sin(p.x*1.8-u_t*0.25))),u_c3,clamp(b,0.0,1.0));
  }else if(u_mode==1){
    float f=fld((p-m*0.15)*2.6,u_t)*6.5;
    col=mix(mix(u_c1,u_c2,clamp(f/6.5,0.0,1.0)),u_c3,(1.0-smoothstep(0.0,0.09,abs(fract(f)-0.5)))*0.72);
  }else if(u_mode==2){
    float r=0.5+0.5*sin(length(p-m*0.35)*24.0-u_t*1.8)*cos(length(p+vec2(0.28,-0.12))*14.0+u_t*0.9);
    col=mix(mix(u_c1,u_c2,smoothstep(0.1,0.9,r)),u_c3,pow(smoothstep(0.55,1.0,r),2.0)*0.75);
  }else if(u_mode==3){
    vec2 a=vec2(-0.32+0.12*sin(u_t*0.32),0.22*cos(u_t*0.24));
    vec2 b=vec2(0.30*cos(u_t*0.27),-0.20+0.12*sin(u_t*0.35))+m*0.18;
    col=mix(mix(u_c1,u_c2,exp(-dot(p-a,p-a)*2.6)),u_c3,exp(-dot(p-b,p-b)*3.1)*0.82);
  }else{
    vec2 g=mat2(0.866,-0.5,0.5,0.866)*gl_FragCoord.xy/11.0;
    float f=clamp(fld(p*2.1+m*0.2,u_t*0.8),0.0,1.0);
    col=mix(mix(u_c1,u_c2,smoothstep(0.2,0.85,f)*0.55),u_c3,smoothstep(0.52*f,0.52*f-0.14,length(fract(g)-0.5))*0.78);
  }
  o=vec4(clamp(col+(h2(gl_FragCoord.xy+fract(u_t)*19.0)-0.5)*0.024,0.0,1.0),1.0);
}`;

export function mountGlslBlitter(target, options = {}) {
  const noop = { supported: false, count: 0, setMode() {}, setColors() {}, destroy() {} };
  const raw = typeof target === 'string' ? [...document.querySelectorAll(target)] : [...(target || [])];
  if (!raw.length) return noop;
  const off = document.createElement('canvas');
  const gl = off.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true });
  if (!gl) return noop;
  const comp = (type, src) => {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const vs = comp(gl.VERTEX_SHADER, VS), fs = comp(gl.FRAGMENT_SHADER, FS), prog = gl.createProgram();
  if (!vs || !fs || !prog) return noop;
  gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return noop;
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'a_p');
  gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (k) => gl.getUniformLocation(prog, k);
  const uRes = u('u_res'), uPtr = u('u_ptr'), uT = u('u_t'), uMode = u('u_mode');
  const uC1 = u('u_c1'), uC2 = u('u_c2'), uC3 = u('u_c3');
  const dprCap = Math.min(options.dprCap ?? 1.5, 1.5);
  const minFrameMs = Math.max(options.minFrameMs ?? 32, 31);
  const lerp = options.pointerLerp ?? 0.12;
  const frozenT = options.reducedMotionTime ?? 8.0;
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const finePtr = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches ?? false;
  const items = raw.map((entry) => {
    const canvas = entry?.canvas || entry, d = canvas.dataset || {};
    const cs = Array.isArray(entry?.colors) ? entry.colors : [d.c1 || DEFAULTS[0], d.c2 || DEFAULTS[1], d.c3 || DEFAULTS[2]];
    return {
      canvas, ctx: canvas.getContext('2d'), mode: MODES[entry?.mode || d.mode || 'aurora'] ?? 0,
      colors: [hex3(cs[0], DEFAULTS[0]), hex3(cs[1], DEFAULTS[1]), hex3(cs[2], DEFAULTS[2])],
      animated: entry?.animated ?? d.animated !== 'false', pointer: entry?.pointerReactive ?? d.pointer !== 'false',
      visible: true, ptr: [0.5, 0.5], tgt: [0.5, 0.5],
    };
  }).filter((it) => it.ctx);
  let raf = null, destroyed = false, lastPaint = 0, t = reduced ? frozenT : 0;
  const drawItem = (it, timeVal) => {
    const dpr = Math.min(window.devicePixelRatio || 1, dprCap), r = it.canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
    if (it.canvas.width !== w || it.canvas.height !== h) { it.canvas.width = w; it.canvas.height = h; }
    if (off.width !== w || off.height !== h) { off.width = w; off.height = h; }
    it.ptr[0] += (it.tgt[0] - it.ptr[0]) * lerp; it.ptr[1] += (it.tgt[1] - it.ptr[1]) * lerp;
    gl.viewport(0, 0, w, h); gl.uniform2f(uRes, w, h); gl.uniform2f(uPtr, it.ptr[0], it.ptr[1]);
    gl.uniform1f(uT, it.animated && !reduced ? timeVal : frozenT); gl.uniform1i(uMode, it.mode);
    gl.uniform3fv(uC1, it.colors[0]); gl.uniform3fv(uC2, it.colors[1]); gl.uniform3fv(uC3, it.colors[2]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    it.ctx.drawImage(off, 0, 0, w, h, 0, 0, w, h);
  };
  const renderAll = (timeVal, force = false) => items.forEach((it) => { if (force || it.visible) drawItem(it, timeVal); });
  const loop = (now) => {
    if (destroyed || document.hidden || reduced) { raf = null; return; }
    if (now - lastPaint >= minFrameMs) {
      t += lastPaint ? Math.min(0.08, (now - lastPaint) / 1000) : 0.032;
      lastPaint = now; renderAll(t);
    }
    raf = items.some((it) => it.visible && it.animated) ? requestAnimationFrame(loop) : null;
  };
  const wake = () => { if (reduced) renderAll(frozenT, true); else if (!raf && !destroyed && !document.hidden) raf = requestAnimationFrame(loop); };
  const onMove = (e) => {
    if (!finePtr || reduced) return;
    items.forEach((it) => { if (it.pointer && it.visible) { const r = it.canvas.getBoundingClientRect(); it.tgt = [(e.clientX - r.left) / (r.width || 1), 1 - (e.clientY - r.top) / (r.height || 1)]; } });
  };
  const io = new IntersectionObserver((es) => { es.forEach((e) => { const it = items.find((x) => x.canvas === e.target); if (it) it.visible = e.isIntersecting; }); wake(); });
  const ro = new ResizeObserver(() => { if (reduced || !raf) renderAll(t); });
  items.forEach((it) => { io.observe(it.canvas); ro.observe(it.canvas); });
  window.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('visibilitychange', wake);
  wake();
  return {
    supported: true, count: items.length,
    setMode(c, m) { const it = items.find((x) => x.canvas === c); if (it && m in MODES) { it.mode = MODES[m]; wake(); } },
    setColors(c, c1, c2, c3) { const it = items.find((x) => x.canvas === c); if (it) { it.colors = [hex3(c1), hex3(c2), hex3(c3)]; wake(); } },
    destroy() {
      destroyed = true; if (raf) cancelAnimationFrame(raf); io.disconnect(); ro.disconnect();
      window.removeEventListener('pointermove', onMove); document.removeEventListener('visibilitychange', wake);
      gl.deleteBuffer(buf); gl.deleteProgram(prog); gl.deleteShader(vs); gl.deleteShader(fs);
    },
  };
}
export const createGlslBlitter = mountGlslBlitter;
