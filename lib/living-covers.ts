/** Живые обложки кейсов. Координаты в долях полного кадра 16:9, экран телефона или ноутбука никогда не двигается. */
import type { Film } from "./living"

const common = `precision highp float;
varying vec2 v;uniform sampler2D img;uniform vec4 crop;uniform float t;
const float R=1.7765;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return noise(p)*.55+noise(p*2.1+3.)*.3+noise(p*4.3+7.)*.15;}
vec3 pic(vec2 p){return texture2D(img,(p-crop.xy)/crop.zw).rgb;}
/* 1 внутри прямоугольника, мягкий край наружу */
float box(vec2 p,vec4 b,float e){vec2 a=smoothstep(b.xy-e,b.xy,p)*(1.-smoothstep(b.zw,b.zw+e,p));return a.x*a.y;}
float disc(vec2 p,vec2 c,float r,float e){return 1.-smoothstep(r-e,r,length((p-c)*vec2(R,1.)));}
/* Непрерывное течение: две копии сдвигаются по очереди и перетекают одна в другую */
vec3 flow(vec2 p,vec2 d,float speed){float a=fract(t*speed),b=fract(t*speed+.5);return mix(pic(p-d*(a-.5)),pic(p-d*(b-.5)),abs(a*2.-1.));}
/* Частицы: сетка, в каждой клетке не больше одной точки */
float dots(vec2 p,float cells,vec2 drift,float size,float seed){
  vec2 g=p*vec2(R,1.)*cells-drift*t,i=floor(g),f=fract(g)-.5;float h=hash(i+seed);
  vec2 o=vec2(hash(i+seed+1.7),hash(i+seed+5.1))-.5;o=o*.6+.12*vec2(sin(t*.9+h*40.),cos(t*.7+h*30.));
  return step(.62,h)*(1.-smoothstep(size*.15,size,length(f-o)))*(.45+.55*sin(t*(1.+h*2.)+h*60.));
}
`

const films: Record<string, string> = {
  // Дождь стекает по стеклу, лампа чуть дрожит, енот дышит и поводит ухом.
  bandito: `
  float glass=box(p,vec4(.37,-.1,.925,.56),.01);
  vec2 b=(p-vec2(.41,.66))/vec2(.1,.2);float w=1.-smoothstep(.3,1.,length(b));
  vec2 s=p-w*(p-vec2(.41,.74))*sin(t*1.3)*.012;
  vec2 h=(p-vec2(.43,.42))/vec2(.105,.2);float m=1.-smoothstep(.45,1.,length(h));
  float a=(sin(t*.5)*.6+sin(t*.23))*.014*m;vec2 d=(s-vec2(.42,.6))*vec2(R,1.);s-=vec2(-a*d.y/R,a*d.x);
  vec3 c=pic(s);
  float body=max(box(p,vec4(.575,.285,.965,.8),.07),max(1.-smoothstep(.8,1.05,length((p-vec2(.44,.43))/vec2(.125,.235))),1.-smoothstep(.95,1.05,length((p-vec2(.515,.06))/vec2(.11,.16)))));
  glass*=1.-clamp(body,0.,1.);
  if(glass>0.){
    c=mix(c,flow(p,vec2(0.,.11),.55),glass*.8);
    float col=floor(p.x*210.),k=hash(vec2(col,3.)),y=fract(p.y*1.3-t*(.55+k*.8)+k*9.);
    c+=glass*step(.72,k)*smoothstep(.86,1.,y)*(1.-smoothstep(.1,.5,abs(fract(p.x*210.)-.5)))*vec3(.15,.2,.24);
  }
  float lamp=exp(-length((p-vec2(.5,.2))*vec2(1.5,1.))*2.6);
  c*=1.+lamp*.13*(noise(vec2(t*3.,1.))-.5);`,
  // Ползунок ездит, переключатель щёлкает, деревянная ручка поворачивается.
  ui: `
  vec3 c=pic(p);
  float x0=.721,x=x0+(.1*sin(t*.55)-.04)*smoothstep(0.,2.,t);
  float y=.6;
  if(abs(p.y-y)<.1&&p.x>.42&&p.x<.9){
    c=mix(c,pic(vec2(.56+(p.x-x0)*.3,p.y)),box(p,vec4(.66,.525,.79,.68),.02));
    c=mix(c,pic(p+vec2(x0-x,0.)),disc(p,vec2(x,y+.004),.076,.014));
  }
  vec2 o=vec2(.829,.283);float r=length((p-o)*vec2(R,1.));
  if(r<.19){float a=-.9*(.5-.5*cos(t*.55));vec2 d=(p-o)*vec2(R,1.);d=vec2(cos(a)*d.x-sin(a)*d.y,sin(a)*d.x+cos(a)*d.y);c=mix(c,pic(o+d/vec2(R,1.)),1.-smoothstep(.174,.184,r));}
  float q=mod(t,6.4),on=1.-smoothstep(2.6,2.85,q)+smoothstep(5.8,6.05,q);
  float k1=.6005,k=mix(.4625,k1,on),ky=.2975,mid=.5315;
  if(p.x>.41&&p.x<.655&&abs(p.y-ky)<.1){
    vec3 under=mix(pic(vec2(2.*mid-p.x,p.y)),pic(p),step(p.x,.53));
    vec3 grey=vec3(dot(under,vec3(.3,.5,.2)))*.55+.33;
    float blue=smoothstep(.12,.4,under.b-under.r);
    vec3 track=mix(under,mix(grey,under,on),blue);
    c=mix(c,track,max(disc(p,vec2(k1,ky),.1,.012)*step(.53,p.x),blue));
    c=mix(c,pic(p+vec2(k1-k,0.)),disc(p,vec2(k,ky),.0805,.008));
  }`,
  // Порошок разлетается, в воздухе искры.
  "5lb": `
  float still=max(box(p,vec4(.588,.11,.793,.865),.006),box(p,vec4(.798,.25,1.1,.8),.006));
  float dumb=box(p,vec4(.31,.48,.6,.9),.02);
  vec3 c=pic(p);
  float dust=smoothstep(.1,.38,c.r-c.b)*(1.-max(box(p,vec4(.588,.11,.793,.865),.045),box(p,vec4(.798,.25,1.1,.8),.045)))*(1.-dumb)*(1.-smoothstep(.55,.68,p.y));
  vec2 away=(p-vec2(.69,.5))*vec2(.75,.8);
  vec2 turn=(vec2(noise(p*9.+t*.12),noise(p*9.+40.-t*.1))-.5)*.035;
  c=mix(c,flow(p,away*.16+turn,.2),dust);
  float air=(1.-still)*smoothstep(.3,.55,p.x)*(1.-smoothstep(.6,.85,p.y));
  float s=dots(p,13.,vec2(-.12,-.5),.1,1.)+dots(p,24.,vec2(-.25,-.9),.11,7.)*.8+dots(p,7.,vec2(-.1,-.3),.07,3.);
  c+=vec3(1.,.38,.06)*max(s,0.)*air*(1.-dumb*.8)*.9;`,
  // Медузы качаются, щупальца тянутся за ними, вверх идут пузырьки.
  medusa: `
  float still=box(p,vec4(.604,.1,.8,.885),.004),soft=1.-box(p,vec4(.604,.1,.8,.885),.035);
  float k=.35+.65*smoothstep(.1,.9,fract(p.y*1.9+.3));
  vec2 s=p;
  s.x+=(sin(p.y*11.-t*1.2+p.x*5.)*.0055+sin(p.y*23.-t*1.9)*.0022*k)*soft;
  s.y+=(sin(t*.8+p.x*7.)*.007+sin(p.x*17.+t*1.1)*.002)*soft;
  vec3 c=pic(s);
  float ray=smoothstep(.45,.8,noise(vec2(p.x*7.+p.y*3.-t*.12,t*.08)))*(1.-smoothstep(.0,.75,p.y));
  c+=vec3(.16,.07,.34)*ray*(1.-still)*.55;
  float b=dots(p,9.,vec2(.05,-.35),.06,2.)+dots(p,17.,vec2(-.08,-.6),.08,9.)*.7;
  c+=vec3(.62,.42,1.)*max(b,0.)*(1.-still)*.55;`,
  // Водоворот крутится, над водой идёт туман.
  omut: `
  float still=max(box(p,vec4(.628,.09,.838,.85),.004),smoothstep(-.012,.012,p.y-mix(.94,.735,smoothstep(.27,.62,p.x))));
  still=max(still,smoothstep(.84,.88,p.y)*(1.-smoothstep(.1,.16,p.x)));
  vec2 o=(p-vec2(.42,.625))*vec2(R,2.9);float r=length(o);
  float wet=smoothstep(.465,.52,p.y)*(1.-max(still,box(p,vec4(.628,.09,.838,.85),.04)));
  vec2 spin=vec2(-o.y,o.x)/vec2(R,2.9)*(-1.)/(.35+r*1.3)+(-o/vec2(R,2.9))*.18;
  vec3 c=pic(p);
  c=mix(c,flow(p,spin*.34,.16),wet*(1.-smoothstep(1.1,1.9,r)));
  float n=noise(vec2(p.x*26.,p.y*70.-t*.7))+noise(vec2(p.x*41.+t*.4,p.y*120.))-1.;
  c*=1.+n*.16*wet;
  float fog=fbm(vec2(p.x*3.2-t*.07,p.y*6.+t*.02))*smoothstep(.12,.36,p.y)*(1.-smoothstep(.42,.62,p.y));
  c=mix(c,vec3(.42,.56,.52),smoothstep(.35,.9,fog)*.5*(1.-box(p,vec4(.628,.09,.838,.85),.004)));`,
  // На пульте мигают лампочки, енот дышит и слушает.
  rootdesk: `
  vec2 b=(p-vec2(.33,.72))/vec2(.2,.32);float w=1.-smoothstep(.2,1.,length(b));
  vec2 s=p-w*(p-vec2(.33,.9))*sin(t*1.25)*.012;
  vec2 h=(p-vec2(.52,.43))/vec2(.17,.34);float m=1.-smoothstep(.4,1.,length(h));
  float a=(sin(t*.45)*.7+sin(t*.21))*.01*m;vec2 d=(s-vec2(.43,.66))*vec2(R,1.);s-=vec2(-a*d.y/R,a*d.x);
  vec3 c=pic(s);
  float glow=0.,lit=0.;
  for(int i=0;i<13;i++){
    vec3 q=i==0?vec3(.781,.209,.034):i==1?vec3(.823,.188,.034):i==2?vec3(.854,.164,.034):i==3?vec3(.883,.121,.036):i==4?vec3(.917,.085,.04):i==5?vec3(.774,.304,.03):i==6?vec3(.792,.294,.03):i==7?vec3(.815,.283,.034):i==8?vec3(.844,.273,.034):i==9?vec3(.874,.259,.036):i==10?vec3(.906,.231,.04):i==11?vec3(.861,.51,.028):vec3(.887,.508,.028);
    float k=float(i),r=length((p-q.xy)*vec2(R,1.));
    float on=smoothstep(.35,.6,noise(vec2(t*.85+k*7.3,k*3.1)));
    glow=mix(glow,on,1.-smoothstep(q.z*.9,q.z*1.25,r));lit=max(lit,1.-smoothstep(q.z*.9,q.z*1.25,r));
  }
  c*=mix(1.,.42+glow*1.05,lit);`,
}

export const cover = (slug: string): Film => ({ fragment: `${common}void main(){vec2 p=crop.xy+v*crop.zw;${films[slug]}gl_FragColor=vec4(c,1.);}` })
