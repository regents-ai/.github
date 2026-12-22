struct Shot {
  time: f32,
  open: f32,
  wide: f32,
  resolve: f32,
  card: f32,
}
@group(0) @binding(0) var<uniform> shot: Shot;
@group(0) @binding(1) var letters: texture_2d<f32>;
@group(0) @binding(2) var letterFilter: sampler;

const tau = 6.2831853;
const ivory = vec3f(1.0, 0.977, 0.914);

fn turn(a: f32) -> mat2x2f {
  return mat2x2f(cos(a),sin(a),-sin(a),cos(a));
}
fn hash(p: vec2f) -> f32 {
  var q = fract(p.xyx * vec3f(0.1031,0.1030,0.0973));
  q += dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
fn noise(p: vec2f) -> f32 {
  let id = floor(p);
  let f = smoothstep(vec2f(0),vec2f(1),fract(p));
  return mix(mix(hash(id),hash(id+vec2f(1,0)),f.x),
             mix(hash(id+vec2f(0,1)),hash(id+1.0),f.x), f.y);
}
fn line(d: f32, width: f32) -> f32 {
  return 1.0-smoothstep(0.0, width, abs(d));
}
fn glint(d: f32, width: f32) -> f32 {
  return exp(-abs(d)*width);
}
fn spot(p: vec2f, k: f32) -> f32 {
  return exp(-dot(p,p)*k);
}
fn dust(p: vec2f, speed: f32) -> f32 {
  var cloud = 0.0;
  for (var layer = 1.0; layer < 5.0; layer += 1.0) {
    let q = p * (6.0 + layer * 4.0) + speed * vec2f(0.11,0.18)*layer;
    let id = floor(q);
    let rnd = hash(id);
    let c = fract(q) - 0.15 - vec2f(hash(id+14.),hash(id+5.))*0.7;
    cloud += spot(c,190.0*layer) * pow(rnd,5.) * (0.55+0.45*sin(47.*rnd+speed));
  }
  return cloud;
}
