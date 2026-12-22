fn picture(p: vec2f) -> vec3f {
  let t = shot.time;
  let w = shot.wide;
  let k = shot.resolve;
  let q = turn(-0.29+0.07*sin(t))*p;
  let r = length(q)+0.00001;
  let a = atan2(q.y,q.x);
  let fire = vec3f(1.,0.36,0.067);
  let gold = vec3f(1.,0.77,0.32);
  let cold = vec3f(0.22,0.62,1.0);
  let hole = 0.023+0.122*w+1.2*smoothstep(0.2,0.84,k);
  let h = r-hole;
  var color = vec3f(0.007,0.009,0.037)+cold*0.15*noise(q*3.)+0.9*dust(q,t*0.3);
  let bend = q.y-0.17*atan(2.85*hole/r)*cos(a)*w;
  let orbit = length(vec2f(q.x,bend*5.1));
  let swirl = 2.*t - 9.*orbit + atan2(bend*4.,q.x);
  let disk = noise(vec2f(123.*orbit,swirl)) + 0.8*noise(vec2f(330.*orbit,2.*swirl));
  let edge = mix(fire,gold,glint(h,12.));
  color += edge*disk*glint(bend,13.)*glint(h,2.6)*(0.56+w);
  color += gold*glint(bend,105.)*glint(h,4.);
  color = mix(vec3f(0.015,0.004,0.004),color,smoothstep(-0.002,0.002,h));
  color += edge*(1.4*glint(h,28.)+1.7*glint(h,440.))*(1.1+0.8*sin(a-0.85*t));
  color += (gold+ivory)*glint(q.y,220.)*glint(q.x,2.5)*(1.-w);
  color += gold*spot(q,36.)*(1.-w)*(0.5+shot.open);

  // Project a cylinder of stars through the camera, stretching with velocity.
  var stars = vec3f(0.018,0.012,0.045);
  for(var j=1.; j<=5.; j+=1.) {
    let slices = 40.*j;
    let angle = (a/tau+0.5)*slices;
    let id = floor(angle);
    let seed = hash(vec2f(id,j));
    let start = 0.94*pow(fract(t*(0.35+0.19*seed)+seed*9.),2.);
    let distance = abs(fract(angle)-0.5)*r/slices*tau;
    let streak = glint(distance,420.+320.*seed)*glint(r-start,8.+18.*seed);
    stars += mix(cold*0.85,gold,seed)*streak*seed;
  }
  stars += gold*glint(r,9.)+ivory*glint(q.y,190.)*glint(q.x,3.);
  return mix(color,stars,smoothstep(0.25,0.53,k)) + 0.35*glint(k-0.38,13.)*ivory;
}
