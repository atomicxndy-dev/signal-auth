/** Fractal-glass gradient fragment shader, ported from the Blender node setup. */
export const FRACTAL_GLASS_FRAG = /* glsl */ `
precision highp float;
uniform vec2  uRes;       // canvas size in device px
uniform float uPhase;     // loop phase 0..2PI
uniform float uRibPx;     // rib width in device px
uniform float uRefract;   // rib refraction strength (Blender: 0.10 over 20 ribs ~ 2 rib widths)
uniform float uWarm;      // warm glow intensity
uniform float uGrain;     // film grain amount
uniform float uSeed;      // grain animation

// --- simplex noise 3D (Ashima / Stefan Gustavson, MIT) ---
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
float fbm(vec3 p){return snoise(p)*0.67+snoise(p*2.0+11.3)*0.33;}

float gauss(float x,float w){float t=x/w;return exp(-t*t);}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}

// colour ramp with Blender "Ease" interpolation
vec3 warmRamp(float t){
  const int N=6;
  float pos[6]; vec3 col[6];
  pos[0]=0.0;  col[0]=vec3(0.0);
  pos[1]=0.22; col[1]=vec3(0.12,0.008,0.02);
  pos[2]=0.45; col[2]=vec3(0.70,0.08,0.012);
  pos[3]=0.70; col[3]=vec3(1.0,0.30,0.01);
  pos[4]=0.92; col[4]=vec3(1.0,0.62,0.03);
  pos[5]=1.0;  col[5]=vec3(1.0,0.80,0.15);
  t=clamp(t,0.0,1.0);
  vec3 c=col[0];
  for(int i=0;i<N-1;i++){
    if(t>=pos[i]) c=mix(col[i],col[i+1],smoothstep(pos[i],pos[i+1],t));
  }
  return c;
}
float blob(vec2 p,vec2 c,vec2 s,float r){return gauss(length((p-c)/s),r);}

vec3 toSRGB(vec3 c){
  c=clamp(c,0.0,1.0);
  return mix(c*12.92,1.055*pow(c,vec3(1.0/2.4))-0.055,step(0.0031308,c));
}

void main(){
  vec2 frag=gl_FragCoord.xy;
  float T=uPhase, s=sin(T), c=cos(T), s2=sin(2.0*T), c2=cos(2.0*T);

  // design space: the 2:3 portrait composition stretched to fill any viewport,
  // so the arc + glow layout holds on wide screens too
  vec2 size=uRes, off=vec2(0.0);
  vec2 uv=(frag-off)/size;                       // unrefracted 0..1

  // fluted glass ribs (screen-space so rib width stays constant)
  float ux=frag.x/uRibPx, local=fract(ux), id=floor(ux), lc=local-0.5;
  float rnd=fract(sin(id*12.9898)*43758.5453);
  vec2 sp=vec2(frag.x-lc*uRefract*uRibPx, frag.y+(rnd-0.5)*0.03*size.y);
  vec2 ruv=(sp-off)/size;                        // refracted 0..1
  vec2 P=vec2(ruv.x*0.6667, ruv.y);

  // looping flow warp
  vec3 q=vec3(P*1.3+vec2(0.39*c,0.0), 0.39*s+0.4*s);
  vec2 w=vec2(fbm(q), fbm(q+vec3(17.1,-3.7,5.2)));
  vec2 Pw=P+w*0.13;

  // crescent arc
  vec2 rc=vec2(0.27+0.035*c, 0.55+0.035*s);
  float dd=length(Pw-rc)-(0.29+0.02*s2);
  float side=mix(0.15,1.0,smoothstep(-0.22,0.18,Pw.x-rc.x));
  float topb=smoothstep(-0.25,0.05,Pw.y-rc.y);
  float mask=max(side,topb*0.8);
  float ring=gauss(dd,0.06)*mask, ringWide=gauss(dd,0.16)*mask;
  vec3 ringCol=mix(vec3(0.42,0.02,0.20),vec3(0.10,0.03,0.30),smoothstep(0.40,0.95,Pw.y));
  ringCol=mix(ringCol,vec3(0.03,0.09,0.32),smoothstep(1.05,1.35,Pw.x+Pw.y));
  vec3 ringHot=mix(ringCol,vec3(0.55,0.10,0.35),gauss(dd,0.022)*mask*0.6);

  // warm glow
  float warm=blob(Pw,vec2(0.22+0.03*s,0.33+0.04*c),vec2(1.0,1.8),0.17)
            +0.85*blob(Pw,vec2(0.40+0.03*c2,0.12+0.03*s),vec2(1.4,1.0),0.17)
            +0.55*blob(Pw,vec2(0.62+0.03*s2,0.30+0.03*c),vec2(0.8,1.6),0.12);
  warm*=uWarm;

  // compose (linear light)
  vec3 col=mix(vec3(0.004,0.004,0.010),vec3(0.006,0.022,0.055),clamp(uv.x*uv.y,0.0,1.0));
  col+=ringWide*0.22*ringCol;
  col+=ring*ringHot;
  col+=warmRamp(warm);
  col*=gauss(uv.x-0.5,0.8)*gauss(uv.y-0.45,0.85);
  col=pow(max(col,0.0),vec3(1.2));

  // rib shading: soft lens highlight + thin bright seam
  float shade=0.70+0.30*sin(local*3.14159265)+0.45*pow(abs(lc*2.0),24.0);
  col*=shade;

  // film grain (overlay)
  float n=hash(frag+uSeed);
  vec3 g=vec3(n);
  vec3 ov=mix(2.0*col*g,1.0-2.0*(1.0-col)*(1.0-g),step(0.5,col));
  col=mix(col,ov,uGrain);

  gl_FragColor=vec4(toSRGB(col),1.0);
}
`;
