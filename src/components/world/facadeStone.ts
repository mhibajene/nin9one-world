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
    // Narrow bevels pick up a sharper sky reflection than the broad faces.
    float polish = smoothstep(.05,.4,abs(n.x))*(1.-smoothstep(.86,1.,abs(n.x)));
    float halfLight = max(0.,dot(n,normalize(eye+vec3(-.8,.34,.58))));
    float glint = pow(halfLight,mix(10.,38.,polish));
    float rim = pow(1.-clamp(dot(n,eye),0.,1.),3.);
    float pool = exp(-p.y*.55 - abs(abs(p.x)-2.52)*.74);
    vec3 gold = vec3(1.,.46,.135);
    float strata = mineralNoise(uv*vec2(.9,3.2));
    float rough = .22+.5*fault+.26*fleck+.32*strata;
    vec3 cut = stone*mix(rough,.68,polish);
    cut += vec3(.19,.137,.085)*(glint+.29*rim)*mix(.17,.92,polish);
    float bounce = pool*(.16+.19*strata+.08*fleck);
    return cut + gold*(seam*(.44+fleck)+bounce);
  }
`;
