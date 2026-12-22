// Plot sections of a score surface back to front. The climber samples the same
// surface as the engraved ridges, including when the camera tips overhead.
fn score(x: f32, z: f32) -> f32 {
  let a = x+0.045*cos(23.*z+4.*x);
  let b = z+0.021*sin(15.*x-3.*z);
  return 0.53*spot(vec2f(a-0.29,b-0.22),16.) +
    0.28*spot(vec2f(a+0.54,b-0.16),22.) +
    0.18*spot(vec2f(a+0.08,b+0.3),22.) +
    0.13*sin(6.*a+7.*b)*cos(8.*b) +
    0.017*sin(19.*a+32.*b+cos(45.*a));
}
fn picture(p: vec2f) -> vec3f {
  let t = shot.time;
  let tilt = shot.wide;
  let k = shot.resolve;
  let q = turn((1.-tilt)*0.82)*(p*(0.68+0.41*tilt-0.50*k)+
     vec2f(0.177*k+0.029*(t-5.),0.255*k));
  let sky = vec3f(1.,0.983,0.87);
  let pine = vec3f(0.016,0.105,0.099);
  let chartreuse = vec3f(0.81,1.,0.10);
  let orb = q-vec2f(0.13,0.26);
  var color = mix(sky,chartreuse,1.-smoothstep(0.258,0.260,length(orb)));
  color -= 0.07*line(length(orb)-0.238,0.0015);
  let map = score(q.x,q.y);
  let contour = line(fract(map*24.)-0.5,0.093);
  let index = line(fract(map*6.)-0.5,0.045);
  let topo = pine*(0.92+1.2*map) + 0.44*sky*contour+chartreuse*index;
  let progress = smoothstep(0.45,8.8,t);
  let cursor = mix(-0.65,0.22,progress);
  let x = q.x;
  let rise = mix(0.07,0.88,tilt);
  let depth = mix(1.0,0.47,tilt);
  let z0 = 0.215;
  let peak = z0*depth+score(cursor,z0)*rise-0.15;
  for (var i=0; i<142; i++) {
    let z = z0+f32(64-i)*0.013;
    let h = score(x,z);
    let delta = q.y-(z*depth+rise*h-0.15);
    let shade = smoothstep(-0.04,0.35,h);
    let paper = mix(pine,vec3f(0.19,0.54,0.34),shade*0.55+z*0.43+0.22);
    let sheet = mix(paper,sky,0.18+shade*0.15+z*0.37);
    let ink = mix(pine,sheet,line(delta,0.008)*0.94);
    let trace = select(ink,chartreuse,i==64 && x<cursor);
    color = mix(color,trace,1.-smoothstep(0.,0.0019,delta));
    if (i==64) {
      color = mix(color,chartreuse,step(x,cursor)*line(delta,0.006));
    }
  }
  let point = length(q-vec2f(cursor,peak));
  color = mix(color,pine,1.-smoothstep(0.017,0.019,point));
  color = mix(color,chartreuse,1.-smoothstep(0.011,0.013,point));
  return mix(topo,color+chartreuse*0.47*glint(point,34.),smoothstep(0.07,0.52,tilt));
}
