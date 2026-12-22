// Repeated radial cells keep the bevels attached as the fleet banks and locks.
fn key(pos: vec3f, n: f32) -> vec2f {
  let k = shot.resolve;
  let sector = tau/32.;
  let spin = n*sector;
  let xy = turn(-spin)*pos.xy;
  let phase = 3.*spin-1.37*shot.time;
  let x = xy.x-1.04-0.088*sin(phase)*(1.-k);
  let yz = turn((0.5+0.5*sin(phase))*(1.-k)*0.48) * vec2f(xy.y,pos.z-0.17*cos(phase)*(1.-k));
  let q = abs(vec3f(x,yz))-vec3f(0.346,0.033,0.111);
  let box = length(max(q,vec3f(0)))+min(max(q.x,max(q.y,q.z)),0.)-0.019;
  let notch = max(abs(x-0.18)-0.016,0.113-abs(yz.y));
  return vec2f(max(box,-notch), n);
}
// Account for a tilted key extending past its own sector.
fn keyMap(pos: vec3f) -> vec2f {
  let n = round(atan2(pos.y,pos.x)*32./tau);
  let left = key(pos,n-1.);
  let right = key(pos,n+1.);
  let center = key(pos,n);
  let side = select(left,right,left.x>right.x);
  return select(center,side,side.x<center.x);
}
fn picture(p: vec2f) -> vec3f {
  let w = shot.wide;
  let k = shot.resolve;
  let t = shot.time;
  let spin = turn(0.19*t+0.23*shot.open);
  let blue = vec3f(0.024,0.156,0.84);
  let light = normalize(vec3f(-0.54,0.65,0.7));
  let q = p * mix(0.195+0.27*shot.open,2.07,w) + vec2f(0.62,-0.28)*(1.-w);
  let tilt = turn(0.98-0.53*w+0.3*sin(t*1.4)*(1.-k)-0.45*k);
  var ro = vec3f(0.,0.,2.7);
  ro = vec3f(ro.x,tilt*ro.yz);
  ro = vec3f(spin*ro.xy,ro.z);
  var ray = normalize(vec3f(q,-1.65));
  ray = vec3f(ray.x,tilt*ray.yz);
  ray = vec3f(spin*ray.xy,ray.z);
  var depth = 0.3;
  var surface = vec2f(0.);
  var hit = ro;
  var color = mix(vec3f(0.10,0.23,0.61),vec3f(0.81,0.91,1.),0.63+p.y-0.34*p.x);
  for (var i=0; i<100; i++) {
    hit = ro+ray*depth;
    surface = keyMap(hit);
    if(surface.x<0.0006 || depth>5.) {break;}
    depth += surface.x*0.90;
  }
  if (surface.x < 0.0006) {
    let e = vec2f(0.0004,0.);
    let n = normalize(vec3f(keyMap(hit+e.xyy).x,keyMap(hit+e.yxy).x,keyMap(hit+e.yyx).x)-surface.x);
    let gloss = pow(max(dot(reflect(ray,n),light),0.),30.);
    let lit = max(dot(n,light),0.);
    let occlusion = clamp(0.32+4.*keyMap(hit+n*0.12).x,0.2,1.);
    let painted = smoothstep(0.64,0.88,cos(surface.y*tau/8.-t*1.9));
    let base = mix(vec3f(0.95,0.98,1.),blue,painted);
    color = (0.55+0.68*lit)*base*occlusion + gloss*0.87+vec3f(0.025,0.052,0.19);
  }
  return color;
}
