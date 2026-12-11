"use client";

import { useEffect, useRef } from "react";

/**
 * React Bits–style Aurora, as a lightweight WebGL fragment shader (no deps).
 * Flowing simplex-noise ribbons in brand orange + cool blue, additive over black.
 */
const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const FRAG = `precision highp float;
uniform vec2 uR;uniform float uT;uniform vec2 uM;
vec3 permute(vec3 x){return mod(((x*34.)+1.)*x,289.);}
float snoise(vec2 v){
  const vec4 C=vec4(.211324865405187,.366025403784439,-.577350269189626,.024390243902439);
  vec2 i=floor(v+dot(v,C.yy));vec2 x0=v-i+dot(i,C.xx);
  vec2 i1=(x0.x>x0.y)?vec2(1.,0.):vec2(0.,1.);
  vec4 x12=x0.xyxy+C.xxzz;x12.xy-=i1;i=mod(i,289.);
  vec3 p=permute(permute(i.y+vec3(0.,i1.y,1.))+i.x+vec3(0.,i1.x,1.));
  vec3 m=max(.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.);
  m=m*m;m=m*m;
  vec3 x=2.*fract(p*C.www)-1.;vec3 h=abs(x)-.5;vec3 ox=floor(x+.5);vec3 a0=x-ox;
  m*=1.79284291400159-.85373472095314*(a0*a0+h*h);
  vec3 g;g.x=a0.x*x0.x+h.x*x0.y;g.yz=a0.yz*x12.xz+h.yz*x12.yw;
  return 130.*dot(m,g);
}
void main(){
  vec2 uv=gl_FragCoord.xy/uR;
  float t=uT*.12;
  vec3 c1=vec3(.957,.482,.125);
  vec3 c2=vec3(.35,.45,1.);
  vec3 c3=vec3(.98,.64,.25);
  float n=snoise(vec2(uv.x*1.6+t+uM.x*.4,t*.7));
  float ramp=mix(0.,1.,uv.x);
  vec3 col=mix(mix(c2,c3,ramp),c1,smoothstep(.2,.8,uv.x+n*.25));
  float h=.62+n*.34;
  float a=smoothstep(h+.28,h-.18,uv.y);
  a*=smoothstep(0.,.35,uv.y)*.9+.1;
  a*=.5+.5*smoothstep(-.4,.9,snoise(vec2(uv.x*3.+t*2.,uv.y*1.5)));
  gl_FragColor=vec4(col*a*.32,a*.32);
}`;

export default function Aurora({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const gl = cv.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
    if (!gl) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mk = (t: number, src: string) => {
      const s = gl.createShader(t)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const pr = gl.createProgram()!;
    gl.attachShader(pr, mk(gl.VERTEX_SHADER, VERT));
    gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(pr);
    gl.useProgram(pr);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(pr, "uR");
    const uT = gl.getUniformLocation(pr, "uT");
    const uM = gl.getUniformLocation(pr, "uM");
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const resize = () => {
      const d = Math.min(window.devicePixelRatio, 1.5);
      cv.width = Math.max(1, Math.floor(cv.clientWidth * d * 0.6));
      cv.height = Math.max(1, Math.floor(cv.clientHeight * d * 0.6));
      gl.viewport(0, 0, cv.width, cv.height);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(cv);

    let mx = 0;
    const onMove = (e: PointerEvent) => (mx = e.clientX / window.innerWidth - 0.5);
    window.addEventListener("pointermove", onMove, { passive: true });
    let vis = true;
    const io = new IntersectionObserver(([e]) => (vis = e.isIntersecting));
    io.observe(cv);

    let raf = 0;
    const t0 = performance.now();
    const draw = () => {
      raf = requestAnimationFrame(draw);
      if (!vis || document.hidden) return;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(uR, cv.width, cv.height);
      gl.uniform1f(uT, reduce ? 0 : (performance.now() - t0) / 1000);
      gl.uniform2f(uM, mx, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    draw();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden />;
}
