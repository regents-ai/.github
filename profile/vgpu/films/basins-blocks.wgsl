struct Camera {
  eye: vec4f, forward: vec4f, side: vec4f, up: vec4f,
  center: vec4f, rotation: vec4f, finish: vec4f,
}
struct Cell { place: vec4f, slope: vec4f }
@group(0) @binding(0) var<uniform> view: Camera;
@group(0) @binding(1) var<storage, read> cells: array<Cell>;
@group(0) @binding(2) var<storage, read> route: array<vec4f>;

const cyan = vec3f(0.08, 0.89, 1.0);
const gold = vec3f(1.0, 0.56, 0.095);
const tau = 6.2831853;
fn rot(a: f32) -> mat2x2f { return mat2x2f(cos(a),sin(a),-sin(a),cos(a)); }
fn hash(p: vec2f) -> f32 {
  var v = fract(p.xyx * vec3f(0.1031,0.1030,0.0973));
  v += dot(v, v.yzx+33.33);
  return fract((v.x+v.y)*v.z);
}
fn spectrum(u: f32) -> vec3f {
  let a = mix(vec3f(0.14,1.,0.95),vec3f(0.26,0.38,1.),smoothstep(0.,0.34,u));
  let b = mix(a,vec3f(1.,0.09,0.54),smoothstep(0.28,0.67,u));
  return mix(b,vec3f(1.,0.79,0.16),smoothstep(0.58,0.98,u));
}

struct Fragment {
  @builtin(position) clip: vec4f,
  @location(0) @interpolate(perspective, centroid) face: vec2f,
  @location(1) base: vec3f,
  @location(2) light: vec3f,
  @location(3) data: vec4f,
}

// One unit cube. The first four faces are sides, the last two the caps.
@vertex fn vs_main(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Fragment {
  let corners = array<vec2f,6>(vec2f(-1,-1),vec2f(1,-1),vec2f(1,1),vec2f(-1,-1),vec2f(1,1),vec2f(-1,1));
  let uv = corners[v%6u];
  let side = v/6u;
  let sign = select(-1.,1.,side%2u == 0u);
  let cube = select(select(vec3f(uv,sign),vec3f(sign,uv),side<2u),vec3f(uv.x,sign,uv.y),side>=4u);
  let t = view.eye.w;
  let landing = view.finish.x;
  let count = arrayLength(&cells);
  var point: vec3f;
  var base: vec3f;
  var light = vec3f(0.);
  var kind = 0.;
  var edge = 0.0;
  if (i < count) {
    let cell = cells[i];
    let pos = cell.place.xyz;
    let seed = hash(pos.xz);
    let distance = length(pos.xz-view.center.xz);
    let ring = length(pos.xz-vec2f(-36.,0.))-max(0.,t-8.63)*19.;
    let halo = length(pos.xz-vec2f(36.,0.))-max(0.,t-18.8)*18.;
    let push = exp(-0.30*abs(ring))*smoothstep(8.6,9.4,t);
    let ripple = exp(-0.26*abs(halo))*landing;
    let surface = normalize(cell.slope.xyz);
    let swell = sin(0.21*pos.x+0.09*pos.z-1.4*t) + 0.58*cos(0.36*pos.z+0.54*pos.x-t);
    let restless = smoothstep(6.,30.,distance);
    let pulse = sin(view.rotation.w*3.14159);
    let surge = pulse*exp(-abs(distance-16.)*0.09)*smoothstep(0.65,1.,seed);
    let lift = (0.44*swell+0.45*seed)*restless+push*2.6+ripple*3.1+3.8*surge;
    let y = pos.y+lift;
    point = vec3f(pos.x,y-0.474,pos.z)+cube*0.474;
    let tints = 0.5+0.5*cos(pos.y*0.22+t*0.38+pos.x*0.031);
    let night = mix(vec3f(0.035,0.078,0.19),vec3f(0.055,0.40,0.54),tints);
    let sheen = pow(max(0.,dot(surface,normalize(vec3f(-0.48,0.65,-0.44)))),6.);
    let slope = dot(surface,normalize(vec3f(-0.7,0.44,-0.41)));
    let ceramic = (night+vec3f(0.12,0.12,0.18)*sheen)*(0.32+0.65*max(0.,slope))*(0.63+0.57*seed);
    let contours = pow(0.5+0.5*cos(pos.y*1.81-t*0.88),16.);
    let wick = exp(-cell.place.w*1.7)*smoothstep(cell.slope.w-0.06,cell.slope.w+0.1,t);
    let lamp = spectrum(0.5+0.43*sin(0.13*pos.x+0.49*t));
    let ray = normalize(view.eye.xyz-pos);
    let flash = pow(max(0.,dot(ray,reflect(normalize(vec3f(0.74,-1.,0.33)),surface))),14.);
    let sweep = 0.5+0.5*cos(atan2(pos.x-36.,pos.z)*6.+pos.y-1.32*t);
    let dawn = landing*(0.25+0.73*exp(-distance*0.037))*(0.28+0.72*sweep);
    let caustic = 0.055+0.21*contours+0.31*flash;
    base = ceramic + mix(cyan,vec3f(0.60,0.37,1.),tints)*caustic*(0.42+0.58*seed);
    base += mix(lamp,gold,0.6)*dawn;
    let arrival = smoothstep(13.8,14.15,cell.slope.w);
    let pool = exp(-distance*0.145);
    light = mix(gold,cyan,arrival)*wick*0.92+gold*push*0.90+cyan*ripple+lamp*0.42*pool;
    light += spectrum(seed)*surge*1.25;
    // Light the two sets of contours from their respective minima.
    let reveal = smoothstep(9.,12.,t)*(1.-smoothstep(20.5,21.,t));
    let valley = smoothstep(0.,14.,pos.x+3.);
    let elevation = pos.y - mix(6.25,0.,valley);
    let water = mix(gold,cyan,valley);
    let level = pow(0.5+0.5*cos(elevation*2.3-t*1.8),5.);
    light += water*(0.05+0.30*level)*reveal*exp(-0.042*abs(elevation));
    light += water*reveal*0.62*exp(-0.72*abs(elevation-1.3));
    light *= 1.-0.66*exp(-0.95*distance);
    light += (vec3f(0.42,0.79,1.)+0.18)*pow(seed,86.)*(0.52+0.47*sin(seed*1432.+t*2.));
    edge = 0.1+0.09*seed+contours*0.32+dawn;
    if (side < 4u) {
      base *= select(0.27,0.52,side < 2u);
      light *= 0.44;
    }
  } else if (i < count+13u) {
    let j = i-count;
    let x = select(f32(j%5u)-2.,2.*(f32(j)-11.),j>=10u);
    let y = f32(j/5u)-1.;
    let seed = hash(vec2f(x,y)+3.);
    let split = 1.-view.rotation.z;
    let escape = sin(3.14159*view.rotation.w);
    let open = split*3.9+0.31*escape;
    let angle = view.rotation.x+0.43*cos(1.55*t)+view.rotation.w*tau+split*0.82;
    let tilt = view.rotation.y*0.67+0.18*cos(1.6*t);
    var c = cube;
    c = vec3f(rot(open*seed)*c.xy,c.z);
    var b = (vec3f(x,y,0.)*(1.+open)+c*0.46)*2.04;
    b.z += open*4.*(seed-0.5);
    b = vec3f(rot(0.083*sin(t*1.81)+0.3*escape)*b.xy,b.z);
    b = vec3f(b.x,rot(-tilt)*b.yz);
    let xz = rot(-angle)*b.xz;
    point = view.center.xyz + vec3f(xz.x,b.y,xz.y);
    let u = 0.5+(x+0.44*c.x)*0.144+(y+c.y*0.44)*0.118+0.085*sin(1.6*t);
    let pigment = spectrum(u);
    let face = select(select(0.48,0.94,side>=2u),1.21,side==4u);
    base = pigment*(face+0.16*uv.y) + vec3f(0.05,0.024,0.055);
    light = pigment*0.24;
    kind = 1.;
  } else if (i < count+733u) {
    let j = i-count-13u;
    let time = f32(j)/30.;
    let a = route[j].xyz;
    let b = route[j+1u].xyz;
    let delta = b-a;
    let dir = normalize(delta+vec3f(0.000001,0.,0.));
    let right = normalize(cross(dir,vec3f(0.,1.,0.))+vec3f(0.,0.,0.000001));
    let up = cross(dir,right);
    let show = length(delta)>0.002 && time<t;
    point = (a+b)*0.5+vec3f(0.,1.1,0.)+select(vec3f(0.),delta*0.56*cube.x+0.098*(right*cube.y+up*cube.z),show);
    base = 1.32*mix(gold,cyan,smoothstep(13.9,14.2,time))+0.3;
    light = base*0.9;
    kind = 2.;
  } else {
    let j = f32(i-count-733u);
    let u = hash(vec2f(j,7.));
    let h = hash(vec2f(j,2.));
    let a = tau*hash(vec2f(j,4.));
    let close = j<670.;
    let age = fract(h+t*(0.15+0.11*u));
    let ring = a+age*tau+0.57*t;
    let jet = j>=670. && j<1630.;
    let delay = 0.82*u;
    let wake = clamp((t-9.58-delay)/4.4,0.,1.);
    let radius = 1.8+22.*wake+6.*h;
    let spray = view.center.xyz + vec3f(radius*cos(ring),14.*sin(wake*3.14159)-8.*h-2.,radius*sin(ring));
    let pos = vec3f(sin(ring),0.,cos(ring))*(3.9+age*13.);
    let world = vec3f(150.*(u-0.5),44.*age,114.*(h-0.5));
    let sparks = view.center.xyz+pos+vec3f(0.,age*19.-view.finish.z,0.);
    let fade = smoothstep(8.,21.,distance(view.eye.xyz,sparks));
    let size = (0.025+0.085*pow(u,4.))*sin(age*3.14159)*select(1.,fade,close);
    point = select(world,sparks,close)+cube*size*select(1.1,0.35+landing+sin(view.rotation.w*3.14),close);
    base = mix(cyan,gold,h)*(0.8+1.1*u)*sin(3.14159*age);
    if (jet) {
      let amplitude = sin(3.14159*wake);
      point = spray+cube*(0.05+0.209*u)*amplitude;
      base = spectrum(h)*(0.75+u)*amplitude;
    }
    kind = 2.;
  }

  let relative = point-view.eye.xyz;
  let depth = dot(relative,view.forward.xyz);
  let xy = rot(view.up.w)*vec2f(dot(relative,view.side.xyz),dot(relative,view.up.xyz));
  let ndc = xy*vec2f(1.29,2.293)+vec2f(2.*view.side.w*depth,0.);
  let clip = vec4f(ndc,1.001*depth-0.3,depth);
  return Fragment(clip,uv,base,light,vec4f(kind,edge,depth,f32(side)));
}

@fragment fn fs_main(f: Fragment) -> @location(0) vec4f {
  let inset = 1.-abs(f.face);
  let d = min(inset.x,inset.y);
  let w = max(fwidth(d),0.001);
  let rim = 1.-smoothstep(0.,0.043+0.84*w,d);
  let corner = exp(-12.*length(inset));
  var c = f.base + f.light;
  if (f.data.x<0.5) {
    let top = f.data.w>3.5;
    let height = clamp(0.5+0.5*f.face.y,0.,1.);
    let occlusion = select(0.21+0.79*height*height,1.,top);
    c = (c + rim*f.data.y*vec3f(0.51,0.83,1.))*occlusion;
    c *= 0.89+0.11*clamp(f.face.y,-1.,1.);
  } else if (f.data.x<1.5) {
    let shine = pow(max(0.,1.-abs((f.clip.x + 0.45*f.clip.y)*view.finish.w/245.-3.65+1.12*sin(view.eye.w*1.52))),11.);
    c = c*(1.-0.3*rim)+vec3f(1.,0.94,0.89)*(0.42*rim+corner*0.37+0.24*shine);
  }
  let haze = smoothstep(12.,114.,f.data.z-view.forward.w)*0.91;
  return vec4f(mix(c,vec3f(0.018,0.045,0.106),haze),1.);
}
