// Камера по картам глубины: картинка + карта → пролёт вглубь кадра и проявление следующего.
// Без WebGL2 или при reduced motion страница остаётся обычными кадрами друг под другом.
(() => {
  const VERT = `#version 300 es
in vec2 p; out vec2 s; void main(){ s = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }`;
  const FRAG = `#version 300 es
precision highp float; in vec2 s; out vec4 o;
uniform sampler2D A, Ad, B, Bd; uniform vec4 Ac, Bc; uniform vec4 Af, Bf; uniform float mixv; uniform vec2 look;
// c: размер видимой части и её центр; f: фокус камеры, приближение, проход вглубь
vec2 find(sampler2D D, vec4 c, vec4 f){
  vec2 q = (s-.5)*c.xy*.965*(1.-f.z) + mix(c.zw, f.xy, f.z), r = f.xy, p = q, last = q;
  float d = 1., ld = 1.;
  for (int i=0;i<44;i++){
    p = r + (q-r)*(1.-f.w*d) - look*(d-.4);
    if (texture(D,p).r >= d-.004) break;
    last = p; ld = d; d -= 1./43.;
  }
  for (int i=0;i<5;i++){
    float m = (d+ld)*.5; vec2 pm = r + (q-r)*(1.-f.w*m) - look*(m-.4);
    if (texture(D,pm).r >= m) { d = m; p = pm; } else ld = m;
  }
  return p;
}
void main(){
  vec2 a = find(Ad, Ac, Af); vec3 col = texture(A,a).rgb;
  if (mixv > .001){
    vec2 b = find(Bd, Bc, Bf); float k = smoothstep(0., 1., mixv*1.7 - texture(Ad,a).r*.7);
    col = mix(col, texture(B,b).rgb, k);
  }
  o = vec4(col,1.);
}`;
  // Программный рендер без видеокарты слишком медленный: там остаются обычные кадры.
  let soft = false;
  const context = (canvas) => {
    const gl = soft ? null : canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance", failIfMajorPerformanceCaveat: true });
    const info = gl?.getExtension("WEBGL_debug_renderer_info");
    soft = !gl || /swiftshader|llvmpipe|software|basic render/i.test(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : "");
    return soft ? null : gl;
  };
  window.Film = function (canvas) {
    const gl = context(canvas);
    if (!gl) return null;
    const sh = (t, src) => { const x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); return x; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = Object.fromEntries(["A", "Ad", "B", "Bd", "Ac", "Bc", "Af", "Bf", "mixv", "look"].map((n) => [n, gl.getUniformLocation(pr, n)]));
    ["A", "Ad", "B", "Bd"].forEach((n, i) => gl.uniform1i(U[n], i));
    const shots = new Map();
    async function tex(url, mip) {
      const res = await fetch(url); if (!res.ok) throw Error(url);
      const bmp = await createImageBitmap(await res.blob(), { premultiplyAlpha: "none", colorSpaceConversion: "none" });
      const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, ...(mip ? [gl.RGBA, gl.RGBA] : [gl.R8, gl.RED]), gl.UNSIGNED_BYTE, bmp); // глубине хватает одного канала
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      if (mip) gl.generateMipmap(gl.TEXTURE_2D);
      const r = { t, w: bmp.width, h: bmp.height }; bmp.close(); return r;
    }
    let scale = 1, slow = 0, frames = 0, last = 0;
    const api = {
      ok: true,
      // at: какая точка кадра остаётся в центре, если картинка шире или выше экрана
      load(name, img, depth, at = [0.5, 0.5]) {
        if (!shots.has(name)) shots.set(name, Promise.all([tex(img, true), tex(depth)]).then(([i, d]) => { const s = { i, d, at }; shots.set(name, s); return s; }).catch((e) => { shots.delete(name); throw e; }));
        return Promise.resolve(shots.get(name));
      },
      has: (n) => Boolean(shots.get(n)?.i),
      size() {
        const k = Math.min(devicePixelRatio || 1, 1.6) * scale, w = Math.round(canvas.clientWidth * k), h = Math.round(canvas.clientHeight * k);
        if (w && h && (canvas.width !== w || canvas.height !== h)) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
      },
      // a, b: { name, f: [x, y, zoom, dolly] }
      draw(a, b, m, look) {
        const sa = shots.get(a.name), sb = m > 0.001 && shots.get(b?.name);
        if (!sa?.i) return false;
        // Кадры идут медленно: уменьшаем разрешение, плавность важнее.
        const t = performance.now(), dt = t - last; last = t;
        if (dt < 150) { slow += dt; if (++frames === 24) { if (slow / 24 > 27 && scale > 0.5) scale *= 0.78; slow = frames = 0; } } else slow = frames = 0;
        const bind = (u, t) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); };
        const cover = (s) => {
          const r = canvas.width / canvas.height / (s.i.w / s.i.h), x = Math.min(1, r), y = Math.min(1, 1 / r);
          const c = (v, half) => Math.min(1 - half, Math.max(half, v));
          return [x, y, c(s.at[0], x / 2), c(s.at[1], y / 2)];
        };
        bind(0, sa.i.t); bind(1, sa.d.t); gl.uniform4fv(U.Ac, cover(sa)); gl.uniform4fv(U.Af, a.f);
        const s2 = sb?.i ? sb : sa;
        bind(2, s2.i.t); bind(3, s2.d.t); gl.uniform4fv(U.Bc, cover(s2)); gl.uniform4fv(U.Bf, sb?.i ? b.f : a.f);
        gl.uniform1f(U.mixv, sb?.i ? m : 0); gl.uniform2fv(U.look, look);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        return true;
      },
    };
    canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); api.ok = false; canvas.dispatchEvent(new Event("film-lost")); });
    return api;
  };
})();
