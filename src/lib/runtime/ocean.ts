import type { TimeOfDay } from "@/content/site";

type V3 = [number, number, number];

export type Palette = {
  sun: V3;
  sunC: V3;
  sunI: number;
  haze: V3;
  zen: V3;
  cl: V3;
  clS: V3;
  lag: V3;
  mid: V3;
  deep: V3;
  gl: V3;
  lit: number;
  stars: number;
  env: number;
  /** Color of the soft light panels in the chrome's reflections. */
  pan: V3;
};

/** Sky, sea and light for each time of day. Uniform names in OCEAN are u_ + these keys. */
export const PALETTES: Record<TimeOfDay, Palette> = {
  day: { sun: [0.316, 0.19, 0.93], sunC: [1, 0.96, 0.88], sunI: 1, haze: [0.55, 0.76, 0.86], zen: [0.01, 0.21, 0.42], cl: [1.05, 1.05, 1.05], clS: [0.62, 0.72, 0.82], lag: [0, 0.42, 0.42], mid: [0, 0.2, 0.3], deep: [0, 0.05, 0.15], gl: [1, 0.95, 0.82], lit: 1, stars: 0, env: 1, pan: [5, 5.4, 5.6] },
  dawn: { sun: [0.5, 0.075, 0.86], sunC: [1, 0.74, 0.52], sunI: 0.8, haze: [0.94, 0.74, 0.66], zen: [0.18, 0.27, 0.5], cl: [1.05, 0.84, 0.8], clS: [0.56, 0.5, 0.64], lag: [0.04, 0.38, 0.43], mid: [0.03, 0.18, 0.31], deep: [0.02, 0.06, 0.16], gl: [1, 0.72, 0.48], lit: 0.85, stars: 0, env: 1, pan: [5.6, 5, 4.6] },
  dusk: { sun: [-0.46, 0.06, 0.89], sunC: [1, 0.56, 0.26], sunI: 0.85, haze: [0.98, 0.62, 0.44], zen: [0.12, 0.12, 0.34], cl: [1.02, 0.68, 0.52], clS: [0.44, 0.3, 0.44], lag: [0.05, 0.3, 0.36], mid: [0.04, 0.13, 0.24], deep: [0.02, 0.04, 0.11], gl: [1, 0.58, 0.28], lit: 0.7, stars: 0, env: 1.05, pan: [5.8, 4.6, 3.8] },
  night: { sun: [0.28, 0.3, 0.91], sunC: [0.78, 0.86, 1], sunI: 0.35, haze: [0.07, 0.11, 0.2], zen: [0.006, 0.014, 0.05], cl: [0.16, 0.19, 0.27], clS: [0.05, 0.06, 0.1], lag: [0, 0.13, 0.17], mid: [0, 0.06, 0.1], deep: [0, 0.015, 0.045], gl: [0.75, 0.85, 1], lit: 0.18, stars: 1, env: 2.6, pan: [4.4, 4.9, 5.8] },
};

export const VEC_UNIFORMS = ["sun", "sunC", "haze", "zen", "cl", "clS", "lag", "mid", "deep", "gl"] as const;
export const NUM_UNIFORMS = ["sunI", "lit", "stars", "env", "glow", "disc"] as const;

/**
 * One ocean for everything: a tropical lagoon with islands, clouds and (at
 * night) stars. It lights the chrome, fills the photo cards and shows through
 * the lens at the end. `scene(rd)` returns the color seen along direction rd.
 */
export const OCEAN = /* glsl */ `
uniform float uTime;
float hs(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float ns(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*ns(p); p=p*2.03+vec2(1.7,9.2); a*=.5; } return s; }
uniform vec3 u_sun, u_sunC, u_haze, u_zen, u_cl, u_clS, u_lag, u_mid, u_deep, u_gl; uniform float u_sunI, u_lit, u_stars, u_env, u_glow, u_disc;
#define SUN u_sun
#define HAZE u_haze
#define SUNC u_sunC
#define LIT u_lit
float island(vec3 rd){
  float az = atan(rd.x, rd.z);
  float m = smoothstep(.58,.74, ns(vec2(az*3.2+7.,2.)));
  float hgt = m * (.022 + .016*ns(vec2(az*22.,5.)) + .006*ns(vec2(az*90.,9.)));
  return hgt;
}
vec3 skyCol(vec3 rd){
  float y=max(rd.y,0.);
  vec3 c=mix(HAZE, u_zen, pow(y,.5));
  vec2 cp=rd.xz/(rd.y+.12)*.9 + vec2(uTime*.006,0.);
  float cl=smoothstep(.52,.78,fb(cp*1.2));
  float sh=smoothstep(.55,.9,fb(cp*1.2+vec2(.08,.05)));
  c=mix(c, mix(u_cl, u_clS, sh*.7), cl*smoothstep(-.02,.22,rd.y)*.95);
  if (u_stars > .5){ vec2 sp=floor(vec2(atan(rd.x,rd.z)*260., rd.y*260.)); float st=step(.9965,hs(sp)); c+=vec3(.85,.9,1.)*st*(.55+.45*sin(uTime*2.+hs(sp+7.)*40.))*smoothstep(.03,.25,rd.y)*(1.-cl); }
  float s=max(dot(rd,SUN),0.);
  c+=SUNC*(pow(s,u_disc)*24.*900./u_disc+pow(s,160.)*.22*u_sunI+pow(s,8.)*u_glow);
  float ih = island(rd);
  if (rd.y < ih){
    float k = (ih - rd.y)/max(ih,1e-4);
    vec3 green = mix(vec3(.05,.16,.10), vec3(.02,.07,.05), k);
    vec3 isl = mix(green*LIT, HAZE, .42);
    if (rd.y < .0025) isl = mix(vec3(.85,.80,.64)*LIT, HAZE, .3);
    c = isl;
  }
  return c;
}
float wav(vec2 p){ float t=uTime;
  float h=.3*sin(dot(p,vec2(.10,.995))*.85-t*.9)+.18*sin(dot(p,vec2(-.6,.8))*1.35-t*1.1)+.12*sin(dot(p,vec2(.88,.47))*2.2-t*1.45);
  return h+.26*fb(p*.55+vec2(t*.12,t*.09))+.07*fb(p*2.6-vec2(0.,t*.45)); }
vec3 seaCol(vec3 rd){
  vec3 ro=vec3(0.,3.,0.); float ry=min(rd.y,-.0008); float t=-ro.y/ry; vec2 p=ro.xz+rd.xz*t;
  float e=.025+t*.002;
  vec3 n=normalize(vec3(wav(p-vec2(e,0.))-wav(p+vec2(e,0.)), 2.*e, wav(p-vec2(0.,e))-wav(p+vec2(0.,e))));
  n=normalize(mix(n,vec3(0.,1.,0.),clamp(t*.009,0.,.8)));
  vec3 r=reflect(rd,n); r.y=abs(r.y);
  float fr=(.02+.98*pow(1.-max(dot(n,-rd),0.),5.))*.6;
  float hh=wav(p);
  float near=exp(-t*.05);
  vec3 lagoon=u_lag, mid=u_mid, deep=u_deep;
  vec3 water=mix(deep, mid, smoothstep(.0,.6,exp(-t*.02)));
  water=mix(water, lagoon, near);
  water*= .82+.3*clamp(hh*.6+.3,0.,1.);
  water+=vec3(.05,.16,.14)*LIT*pow(ns(p*2.2+vec2(uTime*.2,0.))*ns(p*1.7-vec2(0.,uTime*.15)),2.)*near*1.6;
  vec3 c=mix(water, skyCol(r), fr);
  c+=u_gl*pow(max(dot(r,SUN),0.),420.)*7.*max(u_sunI,.6);
  c+=vec3(.85,.97,1.)*smoothstep(.6,.9,hh)*.1*LIT;
  return mix(c, HAZE, 1.-exp(-t*.006));
}
vec3 scene(vec3 rd){ return rd.y>0. ? skyCol(rd) : seaCol(rd); }
`;
