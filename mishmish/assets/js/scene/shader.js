// One full-screen fragment shader composites the painted layers and lights them for the sun's elevation.
// Layers back to front: sky, sun, clouds, Mount Lebanon, sea, coast, parapet, table, branch.
export const VERT = `#version 300 es
in vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }`;

export const FRAG = `#version 300 es
precision highp float;
out vec4 outColor;
uniform vec2 uRes; uniform float uDpr, uTime;
uniform vec2 uSun; uniform float uSunR, uElev, uHorizon;
uniform vec4 uCity, uRanges, uClouds, uTable, uBranch;
uniform vec2 uParapet; uniform float uTableScale;
uniform vec3 uZenith, uMid, uHorCol, uSunCol, uGlow, uAmbient, uSunLight, uHaze, uCloudLit, uCloudShade, uSeaDeep;
uniform float uGlowK, uSunK, uLights, uLamp;
uniform vec4 uCasters[3];
uniform vec2 uBeacon;
uniform sampler2D tCity, tCityX, tClouds, tRanges, tPar, tParX, tTable, tTableX, tBranch, tBranchX, tNoise;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec3 over(vec3 dst, vec4 src){ return mix(dst, src.rgb, src.a); }
bool inside(vec2 uv){ return uv.x >= 0.0 && uv.y >= 0.0 && uv.x <= 1.0 && uv.y <= 1.0; }

// sky radiance at a screen point (also used, mirrored, for the sea's reflections)
vec3 sky(vec2 p, float sharp){
  float H = uRes.y / uDpr, W = uRes.x / uDpr;
  float v = clamp((uHorizon - p.y) / uHorizon, 0.0, 1.0);
  vec3 c = mix(uHorCol, uMid, smoothstep(0.0, 0.42, v));
  c = mix(c, uZenith, smoothstep(0.3, 1.0, v));
  float dx = (p.x - uSun.x) / W;
  c += uGlow * uGlowK * 0.55 * exp(-dx * dx * 5.0) * exp(-v * 7.0);          // warm band along the horizon under the sun
  vec2 q = (p - uSun) / H;
  float d = length(q * vec2(1.0, 1.25));
  c += uGlow * uGlowK * (0.42 * exp(-d * 7.0) + 0.5 * exp(-d * 26.0));       // aureole
  // the disc itself, flattened by refraction near the horizon
  float squash = 1.0 + 0.22 * smoothstep(4.0, -0.5, uElev);
  float dd = length((p - uSun) * vec2(1.0, squash));
  float disc = smoothstep(uSunR, uSunR - 1.2 - (1.0 - sharp) * 6.0, dd);
  // a flat, painted disc: only the faintest warmth at the rim
  vec3 dc = mix(uSunCol * 1.04, uSunCol * vec3(1.0, 0.9, 0.82), smoothstep(0.75, 1.0, dd / uSunR));
  float up = smoothstep(-1.5, 0.3, uElev + uSunR / 40.0);
  c = mix(c, dc, disc * sharp * up);
  // corona: light bleeding past the rim
  c += uSunCol * exp(-max(dd - uSunR, 0.0) / (uSunR * 0.45)) * 0.32 * sharp * up * (1.0 - disc);
  return c;
}

vec4 clouds(vec2 p){
  vec2 uv = (p - uClouds.xy) / uClouds.zw;
  if (!inside(uv)) return vec4(0.0);
  vec3 t = texture(tClouds, uv).rgb;
  float H = uRes.y / uDpr;
  float near = exp(-length((p - uSun) / H) * 3.0);
  float lit = clamp(t.g * 1.4 + near * 0.6, 0.0, 1.0);
  vec3 c = mix(uCloudShade, uCloudLit, lit);
  c += uGlow * near * uGlowK * 0.35;
  float a = t.r * 0.82 * smoothstep(0.0, 0.08, uv.y) * smoothstep(1.0, 0.85, uv.y);
  return vec4(c, a);
}

vec3 seaColor(vec2 p){
  float H = uRes.y / uDpr, W = uRes.x / uDpr;
  float dz = max(p.y - uHorizon, 0.35);
  float nz = clamp(dz / (H - uHorizon), 0.0, 1.0);
  // perspective-correct wave field
  vec2 wuv = vec2((p.x - W * 0.5) / dz, H / dz);
  float t = uTime;
  float n1 = texture(tNoise, wuv * vec2(0.055, 0.03) + vec2(t * 0.004, t * 0.012)).r;
  float n2 = texture(tNoise, wuv * vec2(0.11, 0.075) + vec2(-t * 0.006, t * 0.02)).g;
  float n3 = texture(tNoise, wuv * vec2(0.3, 0.2) + vec2(t * 0.01, t * 0.035)).b;
  float slope = (n1 * 0.55 + n2 * 0.3 + n3 * 0.15) - 0.5;
  // reflected sky: mirror about the horizon, tilted by the waves
  float lift = dz * 1.35 + slope * (6.0 + dz * 0.9);
  vec2 rp = vec2(p.x + slope * dz * 0.25, uHorizon - max(lift, 0.0));
  vec3 refl = sky(rp, 0.0);
  float fres = mix(0.82, 0.22, pow(nz, 0.5));
  vec3 deep = uSeaDeep * (0.55 + 0.6 * uAmbient);
  vec3 c = mix(deep, refl * 0.9, fres);
  c *= 0.9 + slope * 0.35;
  // glitter path: narrows as the sun lowers, twinkles with the wave facets
  float vis = smoothstep(-1.2, 0.8, uElev + uSunR / 40.0);
  float width = uSunR * mix(0.55, 1.5, clamp(uElev / 12.0, 0.0, 1.0)) * (0.7 + nz * 3.2);
  float gx = (p.x - uSun.x) / width;
  float column = exp(-gx * gx);
  float spark = smoothstep(0.6, 0.8, n1 * 0.4 + n3 * 0.6 + slope * 0.5);
  c += uSunCol * vis * column * (0.2 + 2.2 * spark) * mix(0.8, 1.0, nz);
  c += uGlow * uGlowK * column * 0.12 * (1.0 - vis);
  // reflections of the coast (mirrored about its waterline)
  vec2 cuv = (vec2(p.x + slope * 3.0, p.y) - uCity.xy) / uCity.zw;
  float wl = 418.0 / 704.0;
  if (cuv.x > 0.0 && cuv.x < 1.0 && cuv.y > wl) {
    vec2 m = vec2(cuv.x, wl - (cuv.y - wl) * 1.1 + slope * 0.004);
    vec4 a = texture(tCity, m); vec4 x = texture(tCityX, m);
    vec3 lc = a.rgb * (uAmbient * 0.9) ;
    float on = x.g > 0.01 ? smoothstep(x.g - 0.1, x.g, uLights) : 0.0;
    lc += vec3(1.0, 0.75, 0.42) * on * 1.4;
    float fade = exp(-(cuv.y - wl) * 22.0);
    c = mix(c, lc, a.a * 0.45 * fade);
  }
  return c;
}

void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;
  float W = uRes.x / uDpr, H = uRes.y / uDpr;
  vec3 col = sky(p, 1.0);
  // a single evening star once the sky has darkened
  vec2 star = vec2(W * 0.36, H * 0.16);
  col += vec3(1.0, 0.95, 0.85) * smoothstep(1.6, 0.0, length(p - star)) * smoothstep(0.5, 0.95, uLights) * 0.9;
  vec4 cl = clouds(p); col = over(col, cl);
  // Mount Lebanon, fading into the haze
  vec2 ruv = (p - uRanges.xy) / uRanges.zw;
  if (inside(ruv)) {
    vec3 r = texture(tRanges, ruv).rgb;
    vec3 far = mix(uHorCol, uAmbient * 0.95, 0.38), nearc = mix(uHorCol, uAmbient * 0.82, 0.58);
    col = over(col, vec4(far, r.r * 0.7));
    col = over(col, vec4(mix(far, uGlow * 1.1 + 0.12, 0.45), r.b * 0.55));
    col = over(col, vec4(nearc, r.g * 0.85));
  }
  if (p.y > uHorizon) col = seaColor(p);
  // the coast
  vec2 cuv = (p - uCity.xy) / uCity.zw;
  if (inside(cuv)) {
    vec4 a = texture(tCity, cuv); vec4 x = texture(tCityX, cuv);
    if (a.a > 0.0) {
      float sunSide = uSunK * x.r;
      vec3 lit = a.rgb * (uAmbient * 0.86 + uSunLight * sunSide * 1.05);
      vec3 hz = mix(uHaze, uHorCol, 0.35);
      lit = mix(lit, hz, clamp(x.b * 0.78, 0.0, 1.0) * 0.82);
      if (x.g > 0.01) {
        if (x.g > 0.99) {
          float flash = pow(0.5 + 0.5 * sin(uTime * 1.7), 10.0);
          lit += vec3(1.0, 0.9, 0.7) * smoothstep(0.3, 0.5, uLights) * (0.5 + 1.5 * flash);
        } else {
          float on = smoothstep(x.g - 0.08, x.g, uLights * 1.04);
          float h = hash(floor(cuv * vec2(700.0, 240.0)));
          vec3 warm = h > 0.88 ? vec3(0.7, 0.8, 0.95) : mix(vec3(1.0, 0.62, 0.3), vec3(1.0, 0.8, 0.52), h);
          lit = mix(lit, lit * 0.5 + warm * (0.35 + 0.4 * fract(h * 7.3)), on * mix(0.55, 0.85, x.b));
        }
      }
      col = over(col, vec4(lit, a.a));
    }
  }
  // tiled parapet
  if (p.y >= uParapet.x) {
    float v = (p.y - uParapet.x) / uParapet.y;
    vec2 puv = vec2(fract(p.x / uParapet.y / 1024.0), min(v, 419.0) / 420.0);
    vec4 a = texture(tPar, puv); vec4 x = texture(tParX, puv);
    vec3 c = a.rgb * (uAmbient * 0.9 + uSunLight * x.r * uSunK * 0.55);
    c += mix(uZenith, uMid, 0.5) * x.b * 0.16;                              // glaze reflects the sky behind us
    c += a.rgb * vec3(1.0, 0.62, 0.32) * x.g * uLamp * 1.4;
    col = c;
  }
  // the guest's table
  vec2 tuv = (p - uTable.xy) / uTable.zw;
  if (inside(tuv)) {
    vec4 a = texture(tTable, tuv); vec4 x = texture(tTableX, tuv);
    if (a.a > 0.0) {
      vec2 sp = tuv * vec2(1600.0, 1500.0);
      vec2 S = (uSun - uTable.xy) / uTableScale;
      float vy = (uHorizon - uTable.y) / uTableScale;
      vec2 flame = vec2(560.0, 386.0), lampBase = vec2(560.0, 528.0);
      float shadowSun = 0.0, shadowLamp = 0.0, caustic = 0.0;
      if (x.b < 0.3) {
        for (int i = 0; i < 3; i++) {
          vec4 c = uCasters[i];
          if (sp.y > c.w + 1.0) {
            // projective shadow test: the ray towards the light meets the caster's plane at this point
            float lam = (sp.y - c.w) / (sp.y - vy);
            vec2 Q = sp + (S - sp) * lam;
            if (Q.x > c.x && Q.x < c.y && Q.y > c.z && Q.y < c.w) {
              float o = 0.0;
              for (int k = -1; k <= 1; k++) o += texture(tTableX, (Q + vec2(float(k) * 2.5 * (1.0 + lam * 6.0), 0.0)) / vec2(1600.0, 1500.0)).b;
              o /= 3.0;
              bool glass = o > 0.38 && o < 0.52;
              float s = smoothstep(0.25, 0.45, o) * (glass ? 0.5 : 0.92);
              shadowSun = max(shadowSun, s * mix(1.0, 0.55, lam));
              if (glass) caustic += smoothstep(0.35, 0.0, abs(Q.x - (c.x + c.y) * 0.5) / (c.y - c.x)) * smoothstep(c.w, c.w - 120.0, Q.y);
            }
            if (i > 0) { // the lantern casts the glass and bowl shadows after dark
              float lamL = (sp.y - c.w) / (sp.y - lampBase.y);
              vec2 QL = sp + (flame - sp) * lamL;
              if (lamL > 0.0 && QL.x > c.x && QL.x < c.y && QL.y > c.z && QL.y < c.w) {
                float o = texture(tTableX, QL / vec2(1600.0, 1500.0)).b;
                shadowLamp = max(shadowLamp, smoothstep(0.25, 0.45, o) * ((o > 0.38 && o < 0.52) ? 0.4 : 0.75));
              }
            }
          }
        }
      }
      vec2 dl = (sp - lampBase) * vec2(1.0, 2.2);
      float fall = 1.0 / (1.0 + dot(dl, dl) / (230.0 * 230.0));
      float flick = 0.94 + 0.06 * sin(uTime * 7.3) * sin(uTime * 3.1 + 1.3);
      vec3 lampC = vec3(1.0, 0.66, 0.34) * uLamp * flick;
      float direct = uSunK * x.r * (1.0 - shadowSun);
      vec3 c = a.rgb * (uAmbient * 0.76 + uSunLight * direct * 0.7) + a.rgb * lampC * fall * 1.35 * (1.0 - shadowLamp);
      c += uSunCol * caustic * uSunK * 0.55 * smoothstep(8.0, 1.0, uElev);
      // the cut glass catches the last of the light
      float glint = (x.r > 0.95 && x.b > 0.38) ? 1.0 : 0.0;
      c += glint * (uSunCol * uSunK * mix(0.25, 1.1, smoothstep(10.0, 1.0, uElev)) + lampC * 0.5);
      // candle flame and chimney glow
      c = mix(c, vec3(1.0, 0.86, 0.6) * (1.0 + uLamp * 0.4), x.g > 0.95 ? (0.55 + 0.45 * uLamp) : 0.0);
      c += lampC * x.g * 0.75 * step(x.g, 0.95);
      col = over(col, vec4(c, a.a));
    }
  }
  // apricot branch, backlit
  vec2 buv = (p - uBranch.xy) / uBranch.zw;
  if (inside(buv)) {
    vec4 a = texture(tBranch, buv); vec4 x = texture(tBranchX, buv);
    if (a.a > 0.0) {
      float near = exp(-length((p - uSun) / H) * 2.4);
      vec3 c = a.rgb * (uAmbient * 0.78) + a.rgb * uSunLight * x.b * uSunK * (0.25 + near * 0.9) + a.rgb * uGlow * x.b * uGlowK * 0.18;
      col = over(col, vec4(c, a.a));
    }
  }
  // lights in the air: lantern halo, beacon
  vec2 fl = uTable.xy + vec2(560.0, 386.0) * uTableScale;
  col += vec3(1.0, 0.62, 0.3) * uLamp * 0.32 * exp(-length(p - fl) / (uTableScale * 120.0));
  col += vec3(1.0, 0.85, 0.6) * smoothstep(0.3, 0.5, uLights) * pow(0.5 + 0.5 * sin(uTime * 1.7), 10.0) * 0.35 * exp(-length(p - uBeacon) / 18.0);
  // grade: soft vignette, fine static grain
  vec2 uv = p / vec2(W, H);
  col *= 1.0 - 0.16 * pow(length((uv - vec2(0.55, 0.5)) * vec2(1.0, 0.85)), 2.2);
  col += (hash(floor(p * uDpr)) - 0.5) * 0.028;
  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;
