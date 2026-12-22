// Grazing light catches successive folds of a pleated membrane around an occluding sphere.
fn picture(p: vec2f) -> vec3f {
  let t = shot.time;
  let k = shot.resolve;
  let w = shot.wide;
  let drift = vec2f(0.34,-0.13)*(1.-w);
  let q = turn(0.09*t)*(p*mix(0.39+0.12*shot.open,1.05,w)+drift);
  let r = length(q);
  let a = atan2(q.y,q.x);
  let iris = 0.249-0.195*k+0.019*cos(t*1.25);
  let d = r-iris;
  let curve = a + 1.52*log(1.0+2.9*abs(d)) + 0.12*sin(4.*a+2.*r-t) + 0.23*t;
  let light = 0.5+0.5*cos(a*2.0-t*0.93);
  let cool = vec3f(0.32,0.54,1.0);
  let hot = vec3f(0.99,0.52,0.78);
  let tint = mix(cool,hot,0.5+0.5*sin(a*3.+r*5.+t));
  var color = vec3f(0.012,0.011,0.039);
  for (var i=0.; i<7.; i+=1.) {
    let s = curve+i*0.093 + 0.06*cos(a*3.+i-t);
    let hem = 0.033*i + (0.028+0.026*i)*sin(s*7.+i*0.65)+0.017*cos(17.*s);
    let h = d-hem;
    let spec = 0.5+0.5*cos(7.*s+0.31*i+0.4);
    let fiber = 0.67+0.33*cos(1030.*h+6.*sin(s*21.));
    let satin = 0.105+0.46*pow(spec,3.)+0.78*pow(spec,13.);
    let lit = tint * (satin*fiber+0.45*glint(h,73.)) + ivory*(0.54*glint(h,440.)+0.19*pow(spec,39.));
    color = mix(color,lit*(0.33+1.12*light)*glint(h,3.4),smoothstep(-0.002,0.002,h)*0.94);
  }
  let rim = glint(d,37.)*0.65+glint(d,350.);
  let center = vec3f(0.009,0.006,0.022) + tint*0.19*glint(d,32.)*light;
  color = mix(center,color,smoothstep(-0.001,0.001,d));
  color += (tint+0.19)*rim*(0.13+pow(light,4.)) + ivory*glint(d,680.)*light;
  color += dust(q, t)*0.42*tint;
  return color + hot*spot(q,25.)*0.17*k;
}
