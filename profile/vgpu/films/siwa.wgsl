// Two curved line fields bifurcate around the whorl.
fn picture(p: vec2f) -> vec3f {
  let t = shot.time;
  let k = shot.resolve;
  let w = shot.wide;
  let q = turn(0.25+0.18*sin(t*0.79)) * (p*(0.36+0.16*shot.open+0.64*w)+vec2f(0.13,-0.03)*(1.-w));
  let o = vec2f(q.x*1.38,q.y);
  let edge = length(o);
  let a = atan2(q.y,q.x);
  let f = q.y-0.09*sin(q.x*10.-0.4*t);
  let axis = vec2f(q.x+0.035*cos(12.*q.y-0.6*t),max(q.y-0.035,0.));
  let ridge = length(axis)+0.15*q.y+0.012*sin(21.*f+0.67*t);
  let whorl = 1.25*length(vec2f(q.x+0.044,q.y*0.67-0.017))+0.008*sin(17.*q.y+t);
  let track = mix(ridge,whorl,1.-smoothstep(0.075,0.175,edge));
  let h = mix(f,track,w)*46.+sin(0.85*t)*(1.-k);
  let raw = abs(fract(h)-0.5);
  let gate = 0.5+0.5*sin(42.*q.y+21.*q.x+0.61*floor(h));
  let mask = (1.-smoothstep(0.155,0.243,raw)) * smoothstep(0.,0.05,gate);
  let limit = 1.-smoothstep(0.394,0.401,edge);
  let ink = vec3f(0.007,0.078,0.091);
  let jade = vec3f(0.25,0.99,0.72);
  let paper = vec3f(0.82,0.93,0.84);
  let scan = p.y-0.52*cos(1.46*t-0.26);
  let glow = glint(scan,16.)*(1.-k);
  let wax = smoothstep(-0.06,0.,0.375-edge) * (0.24+0.2*cos(a*2.+0.94*t));
  var color = mix(ink,paper,k);
  color += (1.-k)*jade*(0.29*wax+glint(edge-0.397,72.)*0.15);
  let grooves = mix(jade*(0.68+0.30*sin(8.*p.y-t))+ivory*glow,ink,k);
  color = mix(color,grooves,mask*limit);
  let stamp = line(edge-0.418,0.002)+line(edge-0.43,0.003);
  color = mix(color,ink,stamp*k);
  color += jade*glow*(0.14+0.79*glint(scan,360.));
  return color;
}
