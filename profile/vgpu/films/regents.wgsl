// The last shot is face-on. The spacing of the raised tiles follows the
// 34:36 ratio of the thirteen squares in the site's crown.
fn tile(q: vec3f) -> vec3f {
  let id = round(q.xy);
  let c = q.xy-id;
  let crown = abs(id.x)<=2. && abs(id.y)<=1. && (id.y<1. || abs(id.x)!=1.);
  let t = shot.time;
  let arc = length(id)*1.2-2.7*t;
  let wave = sin(arc)+0.55*cos(id.x*1.28+id.y-2.1*t);
  let depth = mix(wave*0.77,select(-4.,0.,crown),shot.resolve);
  let box = abs(vec3f(c,q.z-depth))-vec3f(0.428,0.428,0.48);
  let sd = length(max(box,vec3f(0)))+min(max(box.x,max(box.y,box.z)),0.)-0.044;
  // Avoid marching past a taller neighbour.
  return vec3f(min(sd,0.54-max(abs(c.x),abs(c.y))),select(0.,1.,crown),wave);
}
fn picture(p: vec2f) -> vec3f {
  let w = shot.wide;
  let t = shot.time;
  let k = shot.resolve;
  let pitch = (0.91+0.16*cos(t))*(1.-k);
  let tilt = turn(pitch);
  let roll = turn((0.28-0.12*t)*(1.-k));
  let zoom = 0.91+1.66*shot.open+7.6*w-3.6*k;
  let q = p*zoom;
  let ray = vec3f(roll*vec2f(0.,sin(pitch)),-cos(pitch));
  let center = vec3f(roll*vec2f(q.x,(tilt*vec2f(q.y,0.)).x),(tilt*vec2f(q.y,0.)).y);
  var d = -13.;
  var pos = center;
  var cell = vec3f(0.);
  for (var i=0; i<190; i++) {
    pos = center+ray*d;
    cell = tile(pos);
    if (cell.x<0.00055 || d>12.) {break;}
    d += cell.x;
  }
  let e = vec2f(0.0004,0.);
  let n = normalize(vec3f(tile(pos+e.xyy).x,tile(pos+e.yxy).x,tile(pos+e.yyx).x)-cell.x);
  let light = normalize(vec3f(-0.47,0.32,0.75));
  let bounce = reflect(ray,n);
  let band = 0.5+0.5*cos(0.47*pos.x+0.68*pos.y+1.7*t+2.*bounce.x);
  let alive = mix(smoothstep(-1.,1.,cell.z),cell.y,k);
  let gold = vec3f(1.,0.60,0.19);
  let base = mix(vec3f(0.075,0.036,0.039),mix(gold,ivory,band*0.81),alive);
  let shine = line(dot(light,bounce)-0.86,0.12)*0.51+0.44*line(bounce.y-0.37,0.15);
  let rim = 1.-abs(n.z);
  let refined = base*(0.19+max(0.,dot(n,light))*0.79+0.30*band)+ivory*(shine+rim*0.26);
  return mix(refined,mix(vec3f(0.05,0.036,0.04),gold*(0.91+band*0.58)+ivory*band*0.35,cell.y),0.92*k);
}
