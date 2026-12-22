// Two looms cross at different depths. A travelling highlight jumps from strand
// to strand and a close tracking shot resolves into a single horizontal link.
fn picture(p: vec2f) -> vec3f {
  let t = shot.time;
  let k = shot.resolve;
  let w = shot.wide;
  let scale = 0.26+0.22*shot.open+0.56*w;
  let q = turn(-0.52+0.23*w+0.29*k)*p*scale+vec2f(0.28*(1.-w),0.);
  let x = q.x;
  let copper = vec3f(1.,0.33,0.12);
  let ice = vec3f(0.23,0.86,0.89);
  let wave = 1.9*x-1.23*t;
  let pulse = x-1.42*sin(t*1.5);
  var color = vec3f(0.03,0.015,0.045)+ice*spot(q+vec2f(0.58,0.35),5.)*0.13;
  var z = -1.;
  for(var i=0; i<120; i++) {
    let phase = f32(i%60)/60.*tau;
    let strand = select(0.,0.5*tau,i>=60);
    let path = 5.15*x+strand+sin(wave)*0.91+t*0.68;
    let band = (0.195+0.032*cos(wave*3.))*(1.-0.94*k);
    let coil = phase+3.1*x-0.61*t;
    let radius = (0.042+0.048*sin(wave*1.7+strand)*sin(phase*3.+2.*x))*(1.-0.76*k);
    let y = band*sin(path)+radius*cos(coil)+0.055*sin(wave*2.)*(1.-k);
    let depth = band*cos(path)+radius*sin(coil);
    let d = abs(q.y-y);
    let tint = mix(copper,ice,step(1.,strand));
    let shine = pow(0.5+0.5*cos(path-0.8+0.74*cos(coil)),6.);
    let shine2 = pow(0.5+0.5*sin(26.*x-t*3.+phase*3.),12.);
    let material = tint*(0.12+0.62*shine+0.25*shine2)+ivory*(shine*shine2+glint(pulse+0.13*sin(phase),17.));
    let thickness = 0.0016+0.003*depth;
    if (depth>z && d<thickness) {
      color = material*(0.48+0.72*line(d,thickness));
      z = depth;
    }
    color += tint * glint(d,98.) * (0.008+0.02*glint(pulse,8.));
  }
  return color+0.95*dust(q,0.8*t)*mix(copper,ice,0.5+q.y);
}
