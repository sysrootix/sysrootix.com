/** Живая картинка: поверх обычного снимка рисуется он же, но вода идёт рябью, пар поднимается, енот дышит и моргает.
 *  Координаты в долях полного кадра 16:9. Движение считает видеокарта, дополнительных файлов нет. */
import type { Film } from "./living"
import type { Sky } from "./sky"

/** Участок, который двигается: центр и радиусы, затем точка поворота. */
type Bone = { at: [number, number, number, number]; pivot?: [number, number]; move: (t: number) => [dx: number, dy: number, angle: number, scale: number] }
type Scene = {
  /** Вода: верх, низ, правый край, наклон нижнего края, сила. */
  water: [number, number, number, number, number]
  /** Пар: середина чашки по x, её край по y, высота, сила. */
  steam: [number, number, number, number]
  eyes?: [number, number, number, number]
  /** Откуда брать тёмную шерсть для века: сдвиг от левого и правого глаза. */
  lid?: [number, number, number, number]
  stars?: number
  bones: Bone[]
}

const burst = (t: number, period: number, length: number, shift = 0) => {
  const k = ((t + shift) % period) / length
  return k < 1 ? Math.sin(k * Math.PI) : 0
}
const breathe = (speed: number, size: number) => (t: number): [number, number, number, number] => [0, 0, 0, Math.sin(t * speed) * size]
const flick = (period: number, shift: number, angle: number) => (t: number): [number, number, number, number] => [0, 0, burst(t, period, 0.34, shift) * Math.cos(t * 30) * angle, 0]
const typing = (shift: number) => (t: number): [number, number, number, number] => [0, -Math.max(0, Math.sin(t * 15 + shift)) * 0.0065 * (Math.sin(t * 0.9) + Math.sin(t * 2.3) > -0.5 ? 1 : 0), 0, 0]
const head = (t: number): [number, number, number, number] => [0, Math.sin(t * 1.25) * 0.0012, Math.sin(t * 0.55) * 0.012 + Math.sin(t * 0.23) * 0.01, 0]

const desk: Bone[] = [
  { at: [0.69, 0.5, 0.075, 0.15], pivot: [0.73, 0.62], move: head },
  { at: [0.755, 0.67, 0.07, 0.11], move: breathe(1.25, 0.014) },
  { at: [0.655, 0.413, 0.02, 0.045], pivot: [0.664, 0.45], move: flick(7.3, 2, 0.16) },
  { at: [0.732, 0.41, 0.024, 0.05], pivot: [0.726, 0.455], move: flick(9.1, 5, 0.14) },
]
const hands: Bone[] = [
  { at: [0.637, 0.738, 0.018, 0.034], move: typing(0) },
  { at: [0.681, 0.752, 0.024, 0.034], move: typing(2.2) },
]

const scenes: Record<Sky | "end" | "faq", Scene> = {
  morning: { water: [0.56, 0.763, 0.503, 0, 0.7], steam: [0.707, 0.638, 0.16, 0.5], bones: [desk[0], desk[1], desk[2], desk[3]] },
  day: { water: [0.566, 0.763, 0.503, 0, 1.25], steam: [0.828, 0.704, 0.2, 0.55], eyes: [0.6627, 0.5196, 0.6943, 0.5184], lid: [-0.007, 0.01, 0.0125, 0.007], bones: [...desk, ...hands] },
  evening: { water: [0.566, 0.763, 0.503, 0, 1], steam: [0.828, 0.704, 0.2, 0.5], eyes: [0.6643, 0.5238, 0.6967, 0.5208], lid: [-0.007, 0.01, 0.0125, 0.007], bones: [...desk, ...hands] },
  night: {
    water: [0.566, 0.763, 0.565, 0, 1.1], steam: [0.828, 0.704, 0.2, 0.4], stars: 1,
    bones: [{ at: [0.735, 0.655, 0.1, 0.13], move: breathe(0.95, 0.022) }, { at: [0.645, 0.58, 0.02, 0.045], pivot: [0.65, 0.625], move: flick(8.2, 3, 0.15) }],
  },
  faq: {
    water: [2, 2, 0, 0, 0], steam: [0.889, 0.6, 0.17, 0.55], eyes: [0.4655, 0.2825, 0.5405, 0.2435], lid: [-0.012, 0.032, 0.008, 0.034],
    bones: [
      { at: [0.49, 0.26, 0.2, 0.3], pivot: [0.5, 0.52], move: (t) => [0, 0, Math.sin(t * 0.6) * 0.014 + Math.sin(t * 0.27) * 0.01, 0] },
      { at: [0.5, 0.58, 0.2, 0.2], move: breathe(1.2, 0.01) },
      { at: [0.535, 0.1, 0.045, 0.09], pivot: [0.54, 0.16], move: flick(6.7, 2, 0.13) },
      { at: [0.605, 0.66, 0.07, 0.11], pivot: [0.62, 0.72], move: (t) => [Math.sin(t * 3.1) * 0.003 * Math.max(0, Math.sin(t * 0.7)), 0, Math.sin(t * 6.2) * 0.02 * Math.max(0, Math.sin(t * 0.7)), 0] },
    ],
  },
  end: {
    water: [0.634, 0.95, 0.668, 0.244, 1], steam: [0.705, 0.757, 0.18, 0.5], eyes: [0.7613, 0.4719, 0.794, 0.4553], lid: [-0.013, 0.012, 0.0145, 0.004],
    bones: [
      { at: [0.707, 0.5, 0.042, 0.13], pivot: [0.738, 0.638], move: (t) => [0, 0, -Math.max(0, Math.sin(Math.min(1, ((t + 5) % 7) / 2.6) * Math.PI * 3)) * 0.13, 0] },
      { at: [0.82, 0.66, 0.08, 0.14], move: breathe(1.2, 0.012) },
      { at: [0.731, 0.398, 0.018, 0.045], pivot: [0.745, 0.43], move: flick(8.7, 1, 0.14) },
      { at: [0.801, 0.362, 0.018, 0.045], pivot: [0.8, 0.4], move: flick(10.3, 4, 0.14) },
    ],
  },
}

const roomFragment = `precision highp float;
varying vec2 v;uniform sampler2D img;uniform vec4 crop,water,steam,eyes,lid,at[6],mv[6];uniform vec2 pv[6];uniform float slope,t,power,blink,stars;
const float R=1.7765;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return noise(p)*.55+noise(p*2.1+3.)*.3+noise(p*4.3+7.)*.15;}
vec3 pic(vec2 p){return texture2D(img,(p-crop.xy)/crop.zw).rgb;}
void main(){
  vec2 p=crop.xy+v*crop.zw,s=p;
  for(int i=0;i<6;i++){
    vec4 a=at[i],m=mv[i];if(a.z<=0.)continue;
    float w=1.-smoothstep(.35,1.,length((p-a.xy)/a.zw));
    vec2 d=(p-pv[i])*vec2(R,1.);float c=cos(m.z),n=sin(m.z);
    vec2 r=vec2(c*d.x-n*d.y,n*d.x+c*d.y)-d;r.x/=R;
    s-=w*(r+m.xy+(p-a.xy)*m.w);
  }
  float low=water.y-slope*p.x;
  float wet=smoothstep(water.x,water.x+.02,p.y)*(1.-smoothstep(low-.012,low-.002,p.y))*(1.-smoothstep(water.z-.02,water.z-.002,p.x));
  float glint=0.;
  if(wet>0.){
    float z=.06/(p.y-water.x+.035);
    vec2 q=vec2(p.x*R*9.*z,z*26.);
    float n=noise(q*vec2(1.,2.2)+vec2(t*.35,t*.9))+noise(q*vec2(2.3,4.1)-vec2(t*.28,t*-1.1))-1.;
    s.x+=n*.0042*wet*power/(.6+z);s.y+=n*.0035*wet*power/(.6+z);
    glint=n*wet*power;
  }
  vec2 k=vec2((p.x-steam.x)/.028,(steam.y-p.y)/steam.z);
  float hot=step(0.,k.y)*(1.-smoothstep(.55,1.,k.y))*(1.-smoothstep(.5,1.6,abs(k.x)));
  s.x+=sin(p.y*55.+t*2.1)*.0022*hot*k.y;
  vec3 c=pic(s);
  if(blink>0.&&eyes.x>0.){
    vec2 e1=(s-eyes.xy)/vec2(.0085,.0135),e2=(s-eyes.zw)/vec2(.0095,.0145);
    c=mix(c,pic(eyes.xy+lid.xy+(s-eyes.xy)*.3),(1.-smoothstep(.85,1.12,length(e1)))*blink);
    c=mix(c,pic(eyes.zw+lid.zw+(s-eyes.zw)*.3),(1.-smoothstep(.85,1.12,length(e2)))*blink);
  }
  c*=1.+glint*.3;c+=max(0.,glint-.35)*.35*c;
  if(stars>0.&&p.y<.5){float l=dot(c,vec3(.33));c+=smoothstep(.12,.3,l)*(noise(floor(p*vec2(160.,90.))+t*1.4)-.55)*.75*c*(1.-smoothstep(.0,.01,.07-length((p-vec2(.651,.196))*vec2(R,1.))));}
  float sway=k.x+sin(k.y*5.-t*1.1)*.35*k.y+(noise(vec2(k.y*3.-t*.9,2.))-.5)*1.3*k.y;
  float puff=smoothstep(.42,.8,fbm(vec2(sway*1.6,k.y*2.6-t*.55)))*(1.-smoothstep(.1,.55+k.y*.8,abs(sway)))*smoothstep(0.,.12,k.y)*(1.-smoothstep(.35,1.,k.y))*step(0.,k.y);
  c=mix(c,c*.35+vec3(.74,.75,.78),puff*steam.w*.55);
  gl_FragColor=vec4(c,1.);
}`

export function room(name: Sky | "end" | "faq"): Film {
  const scene = scenes[name]
  const at = new Float32Array(24), pv = new Float32Array(12), mv = new Float32Array(24)
  scene.bones.forEach((bone, i) => { at.set(bone.at, i * 4); pv.set(bone.pivot ?? [bone.at[0], bone.at[1]], i * 2) })
  return {
    fragment: roomFragment,
    setup: (gl, u) => {
      gl.uniform4fv(u("at"), at)
      gl.uniform2fv(u("pv"), pv)
      gl.uniform4f(u("water"), scene.water[0], scene.water[1], scene.water[2], 0)
      gl.uniform1f(u("slope"), scene.water[3])
      gl.uniform1f(u("power"), scene.water[4])
      gl.uniform4f(u("steam"), ...scene.steam)
      gl.uniform4f(u("eyes"), ...(scene.eyes ?? [0, 0, 0, 0] as [number, number, number, number]))
      gl.uniform4f(u("lid"), ...(scene.lid ?? [0, 0, 0, 0] as [number, number, number, number]))
      gl.uniform1f(u("stars"), scene.stars ?? 0)
    },
    frame: (gl, u, t) => {
      scene.bones.forEach((bone, i) => mv.set(bone.move(t), i * 4))
      gl.uniform4fv(u("mv"), mv)
      gl.uniform1f(u("blink"), Math.min(1, 1.6 * Math.max(burst(t, 4.7, 0.24, 1), burst(t, 11.3, 0.22, 4))))
    },
  }
}
