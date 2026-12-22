@fragment fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  let p = (uv - 0.5) * vec2f(16./9., -1.0);
  var color = picture(p);
  let k = shot.card;
  let q = (p - vec2f(0.,0.055*(k-1.))) * vec2f(0.8,-4.26667) * (1.+0.09*k);
  let ink = textureSampleLevel(letters, letterFilter, q+0.5, 0.).r;
  let finish = vec3f(0.026,0.024,0.035) + 0.12 * color;
  color = mix(color, mix(finish, ivory, ink), k);
  let grain = hash(floor(uv*vec2f(1600,900)))-0.5;
  color *= 1.0-0.19*dot(p,p);
  color += 0.019*grain;
  return vec4f(color*(1.-smoothstep(11.52,12.,shot.time)),1.);
}
