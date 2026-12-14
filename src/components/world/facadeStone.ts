// Both meshes share the threshold's local coordinates. Sampling in stone
// space keeps the seams fixed when the visitor moves or tilts the view.
export const facadeStone = `
  float mineralNoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f*f*(3.-2.*f);
    vec4 seed = dot(i,vec2(1.,37.)) + vec4(0.,1.,37.,38.);
    vec4 v = fract(sin(seed)*4375.39);
    return mix(mix(v.x,v.y,f.x),mix(v.z,v.w,f.x),f.y);
  }

  vec3 obsidian(vec3 p, vec3 stone) {
    vec2 uv = vec2(p.x + .45*p.z, p.y - .29*p.z);
    vec2 q = uv * vec2(1.2, .85);
    float fleck = mineralNoise(q*29.);
    float fault = mineralNoise(q*.65) + .24*mineralNoise(q*3.7)
                + .09*mineralNoise(q*11.) + .045*fleck;
    float span = max(fwidth(fault),.002);
    float crack = 1.-smoothstep(.003, .011+span,abs(fault-.65));
    float broken = smoothstep(.49,.83,mineralNoise(uv*1.8));
    float closeUp = 1.-smoothstep(19.,53.,distance(cameraPosition,p));
    float seam = crack * broken * closeUp * (.009 / (.009+span));
    vec3 n = normalize(cross(dFdx(p),dFdy(p)));
    vec3 eye = normalize(cameraPosition-p);
    float glint = pow(max(0.,dot(n,normalize(eye+vec3(-.8,.34,.58)))),22.);
    float rim = pow(1.-clamp(dot(n,eye),0.,1.),3.);
    float pool = exp(-p.y*.52 - abs(abs(p.x)-3.1)*.84);
    vec3 gold = vec3(1.,.46,.135);
    vec3 cut = stone*(.52+.46*fault+.28*fleck);
    cut += vec3(.10,.073,.053)*(glint+.42*rim)*(.45+.55*fleck);
    return cut + gold*(seam*(.42+fleck) + pool*(.10+.15*fault));
  }
`;
