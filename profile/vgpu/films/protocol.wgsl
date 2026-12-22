// The bead and spun brass hoops share the same softbox reflections.
fn balance(q: vec3f) -> vec2f {
  let t = shot.time;
  let k = shot.resolve;
  let drop = 0.16+0.78*(1.-smoothstep(1.1,3.8,t))+0.23*abs(sin(3.2*(t-3.8)))*(1.-k);
  var field = vec2f(length(q-vec3f(0.,drop,0.))-0.21,0.);
  for(var i=1.; i<10.; i+=1.) {
    let wave = 1.92*t-i*0.80;
    let p = vec3f(turn(0.29*sin(wave)*(1.-k))*q.xy,q.z);
    let depth = turn(0.23*cos(wave)*(1.-k))*p.yz;
    let ring = vec2f(length(vec2f(p.x,depth.y))-(0.22+0.115*i), depth.x);
    let d = length(ring)-0.026;
    if (d<field.x) {field=vec2f(d,i);}
  }
  return field;
}
fn picture(p: vec2f) -> vec3f {
  let t = shot.time;
  let w = shot.wide;
  let k = shot.resolve;
  let lens = turn(-0.9+0.087*t-1.29*k);
  let origin = vec3f(0.,1.01*(1.-w),0.)+vec3f(0.,lens*vec2f(0.,3.75));
  let view = normalize(vec3f(p*mix(0.31,1.62,w),-1.9));
  let ray = vec3f(view.x,lens*view.yz);
  var depth = 1.55;
  var surface = vec2f(0.);
  var pos = origin;
  for(var i=0; i<100; i++) {
    pos = origin+depth*ray;
    surface = balance(pos);
    if (surface.x<0.0004 || depth>6.) { break; }
    depth += surface.x;
  }
  let brass = vec3f(1.,0.62,0.25);
  let jade = vec3f(0.18,0.78,0.65);
  var color = vec3f(0.075,0.023,0.051)+brass*spot(p+vec2f(0.4,0.48),2.3)*0.29;
  if (surface.x < 0.0004) {
    let e = vec2f(0.00025,0.);
    let normal = normalize(vec3f(balance(pos+e.xyy).x,balance(pos+e.yxy).x,balance(pos+e.yyx).x)-surface.x);
    let bounce = reflect(ray,normal);
    let fresnel = pow(1.-max(0.,dot(-ray,normal)),3.);
    let light = 0.09+0.57*pow(0.5+0.5*bounce.y,6.)+0.88*line(bounce.x+0.5,0.43);
    let tint = select(brass,jade,surface.y==0.);
    let softbox = line(bounce.y-0.52,0.14)+line(bounce.z-0.89,0.12)+line(bounce.x-0.75,0.09);
    color = tint*(light+fresnel*0.5)+ivory*softbox*0.91;
    color += tint*0.48*glint(surface.y-10.*fract(t*0.54),1.7);
  }
  return color;
}
