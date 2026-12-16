// Both surfaces sample the same fracture in world XZ. Only water offsets
// its sample. Keep derivatives outside the local branch for grazing views.
export const hallSeam = `
vec3 mineralSeam(vec2 point, float footprint) {
  vec2 p = vec2(-point.x - 2.5, point.y + 45.);
  if (p.x < -1.65 || p.x > 3.8 || abs(p.y) > 9.) return vec3(0.);

  float fade = smoothstep(-1.65,-.74,p.x)*(1.-smoothstep(1.55,3.8,p.x));
  float grain = noise2(p*5.);
  float fault = p.y - 2.05*p.x + (noise2(p*.86)-.5)*1.58
                + (grain-.5)*.36;
  float fork = fault + .93 - abs(p.x+.42)*.82;
  float width = (.1+.29*grain)*fade;
  float blur = min(1.6,footprint*.5);
  float vein = 1.-smoothstep(0.,width+blur,abs(fault));
  float branch = 1.-smoothstep(0.,width*.42+blur,abs(fork));
  float body = 1.-smoothstep(0.,1.24+blur,abs(fault));
  float core = (vein+.33*branch)*width/(width+blur+.001);
  return fade*(vec3(.76,.63,.39)*core + vec3(.13,.14,.12)*body*grain);
}`;
