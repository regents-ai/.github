struct Camera {
  eye: vec4f, forward: vec4f, side: vec4f, up: vec4f,
  center: vec4f, rotation: vec4f, finish: vec4f,
}
@group(0) @binding(0) var<uniform> view: Camera;
@group(0) @binding(1) var scene: texture_2d<f32>;
@group(0) @binding(2) var atlas: texture_2d<f32>;
@group(0) @binding(3) var linearSampler: sampler;
@group(0) @binding(4) var<storage, read> route: array<vec4f>;

const white = vec3f(1.0,0.985,0.937);
const mint = vec3f(0.40,1.,0.86);
const orange = vec3f(1.,0.69,0.30);
fn glyph(pos: vec2f, row: f32) -> f32 {
  if (any(pos<vec2f(0.)) || pos.x>=2048. || pos.y>=192.) {return 0.;}
  let xy = pos+vec2f(0.,row*192.);
  let delta = vec2f(0.88,0.88);
  let size = vec2f(textureDimensions(atlas));
  return 0.25*(textureSampleLevel(atlas,linearSampler,(xy+delta)/size,0.).r+
               textureSampleLevel(atlas,linearSampler,(xy-delta)/size,0.).r+
               textureSampleLevel(atlas,linearSampler,(xy+vec2f(delta.x,-delta.y))/size,0.).r+
               textureSampleLevel(atlas,linearSampler,(xy+vec2f(-delta.x,delta.y))/size,0.).r);
}
fn text(p: vec2f, origin: vec2f, row: f32, k: f32) -> f32 {
  return glyph((p-origin)/k,row);
}
fn number(p: vec2f, value: f32) -> f32 {
  let i = i32(floor(p.x/100.));
  if (i<0 || i>4) {return 0.;}
  let place = array<f32,5>(1000.,1.,100.,10.,1.);
  let n = select(floor(round(value*1000.)/place[i])%10.,10.,i==1);
  return glyph(vec2f(p.x+100.*(n-f32(i)),p.y),16.);
}
fn window(t: f32, a: f32, b: f32) -> f32 {
  return smoothstep(a,a+0.42,t)*(1.-smoothstep(b-0.42,b,t));
}
fn overprint(col: vec3f, p: vec2f) -> vec3f {
  let t = view.eye.w;
  let intro = window(t,0.5,3.37);
  let well = window(t,5.96,9.);
  let jump = window(t,9.,11.68);
  let fall = window(t,14.75,18.);
  let code = window(t,3.42,5.99);
  let both = window(t,18.12,20.57);
  let end = window(t,20.61,23.94)*(1.-view.finish.y);
  let overview = window(t,11.72,14.68);
  let k = intro+well+jump+end;
  let row = select(select(select(0.,1.,well>0.),2.,jump>0.),4.,end>0.);
  var c = col;
  let left = 1.-smoothstep(220.,640.,p.x);
  let bottom = smoothstep(465.,706.,p.y);
  let upper = 1.-smoothstep(52.,205.,p.y);
  c *= 1.-0.92*max((k+code)*left,max(upper*(overview+both),bottom*fall));
  let q = p-vec2f(54.,282.+24.*(1.-k));
  c = mix(c,mint,k*text(q,vec2f(0.,-44.),6.,0.275));
  c = mix(c,white,k*text(q,vec2f(0.,-3.),row,0.402));
  let equation = select(select(7.,21.,well>0.),8.,jump>0.);
  let formula = select(equation,22.,end>0.);
  c = mix(c,mix(mint,orange,jump),text(q,vec2f(2.,81.),formula,0.247)*k);
  c = mix(c,white,overview*text(p,vec2f(54.,26.),15.,0.421));
  c = mix(c,mint,well*text(q,vec2f(2.,128.),10.,0.247));
  c = mix(c,mint,end*text(q,vec2f(2.,128.),23.,0.247));
  if (code>0.) {
    for (var i=0.; i<4.; i+=1.) {
      let stripe = p-vec2f(53.,247.+i*51.);
      let fill = smoothstep(3.43+0.16*i,3.92+0.16*i,t);
      let typed = 1.-smoothstep(468.*fill-3.,468.*fill,stripe.x);
      c = mix(c,select(white,mint,i==3.),text(stripe,vec2f(0.),17.+i,0.226)*typed*code);
    }
  }
  if (both>0.) {
    c = mix(c,orange,both*text(p,vec2f(165.,42.),1.,0.298));
    c = mix(c,mint,both*text(p,vec2f(784.,42.),4.,0.298));
    c = mix(c,white,both*number((p-vec2f(165.,109.))/0.23,route[255].w));
    c = mix(c,white,both*number((p-vec2f(784.,109.))/0.23,route[600].w));
  }
  c = mix(c,white,fall*text(p,vec2f(52.,527.),3.,0.343));
  c = mix(c,mint,fall*text(p,vec2f(54.,602.),9.,0.245));

  // Draw the loss history from the exact samples that position the crown.
  let show = window(t,2.05,21.88);
  let accent = mix(orange,mint,smoothstep(14.,14.6,t));
  let g = p-vec2f(942.,534.);
  c *= 1.-0.96*show*smoothstep(800.,960.,p.x)*smoothstep(420.,543.,p.y);
  let x = g.x/276.;
  let at = clamp(x,0.,1.)*720.;
  let a = u32(min(719.,floor(at)));
  let curve = mix(route[a].w,route[a+1u].w,fract(at));
  let trace = g.y-121.+curve*31.;
  let d = length(vec2f(g.x-276.*t/24.,g.y-121.+view.center.w*31.));
  if (x>=0. && x<=1.) {
    c += vec3f(0.32)*(1.-smoothstep(0.1,1.2,abs(g.y-121.)))*show;
    let pen = 1.-smoothstep(0.55,2.55,abs(trace));
    c = mix(c,accent,pen*show*step(x,t/24.));
  }
  c += accent*show*0.4*exp(-0.12*d);
  c = mix(c,white,(1.-smoothstep(3.5,5.,d))*show);
  c = mix(c,accent,show*text(g,vec2f(0.,-13.),12.,0.245));
  c = mix(c,white,show*number((g-vec2f(137.,-19.))/0.282,view.center.w));
  let mark = view.finish.y;
  c *= 1.-0.86*left*mark;
  c = mix(c,white,mark*text(p,vec2f(54.,271.),5.,0.60));
  return c;
}

@fragment fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  let t = view.eye.w;
  let p = uv*vec2f(1280.,720.);
  let center = textureSampleLevel(scene,linearSampler,uv,0.);
  var c = center.rgb;
  let sky = mix(vec3f(0.008,0.009,0.034),vec3f(0.075,0.17,0.33),smoothstep(0.,0.5,uv.y));
  c += (1.-center.w)*sky;
  var glow = vec3f(0.);
  for(var i=0.; i<24.; i+=1.) {
    let a = i*2.399963;
    let r = 0.9+i*i*0.048;
    let offset = r*vec2f(cos(a),sin(a))/vec2f(1280.,720.);
    let sample = textureSampleLevel(scene,linearSampler,uv+offset,0.).rgb;
    glow += max(vec3f(0.),sample-0.61);
  }
  c += 0.048*glow;
  c = c/(vec3f(0.91)+0.21*c);
  let d = uv-0.5;
  c *= 1.-0.82*dot(d,d);
  c = overprint(c,p);
  return vec4f(c*(1.-smoothstep(23.55,24.,t)),1.);
}
