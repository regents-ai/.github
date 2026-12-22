// Project upright rounded rectangles at successive depths. Each bevel catches
// three bands of reflected light, then the vanishing point straightens.
fn picture(p: vec2f) -> vec3f {
  let k = shot.resolve;
  let t = shot.time;
  let w = shot.wide;
  let horizon = vec2f(0.16*sin(1.1*t),0.045*cos(t))*(1.-k);
  let q = p*(0.16+0.066*shot.open+0.82*w) + (1.-w)*vec2f(0.176,0.318);
  let pearl = vec3f(1.,0.878,0.70);
  let pink = vec3f(1.,0.34,0.27);
  let sky = vec3f(0.25,0.2,0.68);
  var col = mix(pink,pearl,0.64+q.y);
  for(var i=32; i>=0; i--) {
    let depth = f32(i)*0.176;
    let s = mix(1.08*exp(-depth),0.96,k);
    let center = horizon*(1.-s)+vec2f(0.08*cos(depth*1.8+t),0.084*sin(depth+t))*(1.-k)*w;
    let v = turn((depth*0.79+t*0.56-2.5)*(1.-k)*w+0.23*(1.-w))*(q-center)/s;
    let box = abs(v)-vec2f(0.122,0.296);
    let d = (min(max(box.x,box.y),0.)+length(max(box,vec2f(0)))-0.079)*s;
    let a = atan2(v.y,v.x);
    let l = 0.5+0.5*sin(2.9*a-depth*1.6-t*0.74);
    let tint = mix(sky,pink,(0.5+0.5*cos(a+depth+t)));
    let crystal = mix(tint,pearl,l*l)*0.85+vec3f(0.12);
    let thickness = 0.029*s;
    let edge = abs(d);
    let face = 0.75+0.18*sin(166.*d/s+a);
    let flare = 1.1*glint(edge-0.87*thickness,600.)+glint(d+0.21*thickness,750.)*l;
    let pane = crystal*face+ivory*flare+0.15*smoothstep(0.,thickness,d);
    col = mix(col,pane,1.-smoothstep(thickness,thickness+0.0015,edge));
  }
  return col;
}
