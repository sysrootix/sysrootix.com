/** Запуск «живой картинки»: рисует фильм на canvas поверх обычного снимка. Сами фильмы лежат в living-room.ts и living-covers.ts. */
type Uniform = (key: string) => WebGLUniformLocation | null
export type Film = {
  /** Программа для видеокарты. Получает v, img, crop и t. */
  fragment: string
  setup?: (gl: WebGLRenderingContext, u: Uniform) => void
  frame?: (gl: WebGLRenderingContext, u: Uniform, t: number) => void
}

const vertex = "attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}"

/** Возвращает управление или null, если видеокарты нет или она не успевает: тогда остаётся обычная картинка. */
export function living(canvas: HTMLCanvasElement, img: HTMLImageElement, film: Film, crop: [number, number, number, number], onFail: () => void) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: true })
  if (!gl) return null
  // Без видеокарты каждый кадр считает процессор и страница начинает тормозить.
  const card = gl.getExtension("WEBGL_debug_renderer_info")
  if (card && /swiftshader|llvmpipe|software/i.test(String(gl.getParameter(card.UNMASKED_RENDERER_WEBGL)))) return null
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, film.fragment]] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const corner = gl.getAttribLocation(program, "a")
  gl.enableVertexAttribArray(corner)
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0)

  // Размер холста как у картинки, но не больше, чем видно на экране: object-fit у обоих одинаковый.
  const box = canvas.getBoundingClientRect()
  const cover = Math.max(box.width / img.naturalWidth, box.height / img.naturalHeight) * Math.min(devicePixelRatio, 2)
  const scale = Math.min(1, cover, 2000 / img.naturalWidth)
  canvas.width = Math.round(img.naturalWidth * scale)
  canvas.height = Math.round(img.naturalHeight * scale)
  gl.viewport(0, 0, canvas.width, canvas.height)

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img)
  for (const [key, value] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]] as const) gl.texParameteri(gl.TEXTURE_2D, key, value)

  const places = new Map<string, WebGLUniformLocation | null>()
  const u: Uniform = (key) => { if (!places.has(key)) places.set(key, gl.getUniformLocation(program, key)); return places.get(key)! }
  gl.uniform4f(u("crop"), ...crop)
  film.setup?.(gl, u)

  let frame = 0, last = 0, clock = 0, slow = 0, dead = false
  const paint = () => {
    gl.uniform1f(u("t"), clock)
    film.frame?.(gl, u, clock)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  const draw = (now: number) => {
    frame = requestAnimationFrame(draw)
    const gap = now - last
    if (gap < 30) return
    // Устройство не успевает: возвращаем обычную картинку.
    if (last && gap > 90 && gap < 1000) { if (++slow > 12) return fail() } else slow = Math.max(0, slow - 0.25)
    clock += last && gap < 1000 ? gap / 1000 : 0
    last = now
    paint()
  }
  const stop = () => { cancelAnimationFrame(frame); frame = 0; last = 0 }
  const fail = () => { if (dead) return; stop(); dead = true; onFail() }
  // Система забрала видеокарту, например телефон ушёл в сон: иначе вместо картинки останется чёрный холст.
  canvas.addEventListener("webglcontextlost", fail)
  return {
    play: () => { if (!frame && !dead) frame = requestAnimationFrame(draw) },
    stop,
    end: () => { stop(); dead = true; gl.getExtension("WEBGL_lose_context")?.loseContext() },
    /** Один кадр: для первого показа и для снимков при проверке. */
    at: (t: number) => { stop(); clock = t; paint() },
  }
}
