@group(0) @binding(0) var<storage,read> poses: array<vec4f>;
@group(0) @binding(1) var<storage,read> atlas: array<u32>;
const white=vec3f(1);
fn local(p:vec2f,v:vec4f)->vec2f{
  let q=p-v.xy;
  let c=cos(v.z);let s=sin(v.z);
  return vec2f(c*q.x+s*q.y,c*q.y-s*q.x)/v.w;
}
fn box(p:vec2f,b:vec2f,r:f32)->f32{
  let d=abs(p)-b+r;
  return length(max(d,vec2f(0)))+min(0.,max(d.x,d.y))-r;
}
fn blend(bottom:vec4f,top:vec4f)->vec4f{
  let a=top.a+bottom.a*(1.-top.a);
  return vec4f((bottom.rgb*bottom.a*(1.-top.a)+top.rgb*top.a)/max(a,.0001),a);
}
fn sigil(id:f32,uv:vec2f)->vec4f{
 let at=clamp((uv+.5)*256.-.5,vec2f(0.),vec2f(254.999));
 let p=vec2u(at);
 let i=(u32(id)-1u)*65536u+p.y*256u+p.x;
 let xy=fract(at);
 let a=mix(unpack4x8unorm(atlas[i]),unpack4x8unorm(atlas[i+1u]),xy.x);
 let b=mix(unpack4x8unorm(atlas[i+256u]),unpack4x8unorm(atlas[i+257u]),xy.x);
 return mix(a,b,xy.y);
}
fn tile(p:vec2f,col:vec3f,px:f32)->vec4f{
 let r=5.8;
 let d=box(p,vec2f(17.3),r);
 if(d>px){return vec4f(0);}
 let alpha=1.-smoothstep(-px*.55,px*.55,d);
 let bevel=4.2;
 let k=pow(1.-clamp(-d/bevel,0.,1.),1.55);
 let dir=sign(p)*max(abs(p)-(17.25-r),vec2f(0.));
 let normal=normalize(vec3f(dir/max(length(dir),.001)*k+p*.0095,1.-.8*k));
 let diffuse=dot(normal,normalize(vec3f(-.48,-.7,.53)));
 let sheen=pow(max(0.,dot(normal,normalize(vec3f(-.27,-.54,1.)))),28.);
 var color=col*(.87+.22*diffuse-.11*(p.y/17.));
 color=mix(color,white,.23*sheen+.13*max(0.,diffuse-.55));
 color=mix(color,col*.51,smoothstep(-3.6,-2.5,d)*smoothstep(8.,16.,p.y)*.63);
 color=mix(color,col*.45,smoothstep(-1.1,-.14,d)*.73);
 return vec4f(clamp(color,vec3f(0),white),alpha);
}

// Shoot an orthographic ray into a rounded box in the block's own frame.
fn cube(q:vec2f,paint:vec4f,angles:vec4f,px:f32,stroke:vec3f)->vec4f {
 let flat=1.-smoothstep(-.55*px,.55*px,box(q,vec2f(17),2.66667));
 let depth=angles.x;
 if(depth<=0.){return vec4f(stroke,flat);}
 let ca=cos(angles.z);let sa=sin(angles.z);
 let cb=cos(angles.w);let sb=sin(angles.w);
 let rot=mat3x3f(vec3f(ca,sa*sb,-sa*cb),vec3f(0,cb,sb),vec3f(sa,-ca*sb,ca*cb));
 let origin=transpose(rot)*vec3f(q,0);
 let v=transpose(rot)*vec3f(0,0,1);
 let inv=1./select(v,vec3f(.00001),abs(v)<vec3f(.00001));
 let radius=mix(2.667,4.5,depth);
 let halfSize=vec3f(17.,17.,2.7+10.8*depth);
 let a=(halfSize-origin)*inv;
 let b=(-halfSize-origin)*inv;
 let entry=max(a,b);
 let far=min(a,b);
 let z=min(entry.x,min(entry.y,entry.z));
 let back=max(far.x,max(far.y,far.z));
 var lit=vec4f(0);
 if(z>=back-.01){
   var pos=origin+v*z;
   let inner=halfSize-radius;
   var delta=pos-clamp(pos,-inner,inner);
   var distance=length(delta)-radius;
   for(var n=0;n<5;n++){
     if(distance<.006){break;}
     let slope=max(dot(v,normalize(delta)),.035);
     pos-=v*distance/slope;
     delta=pos-clamp(pos,-inner,inner);
     distance=length(delta)-radius;
   }
   let normal=rot*normalize(delta);
   let edge=1.-smoothstep(.001,px*.47,distance);
   let material=tile(pos.xy,paint.rgb,px);
   let front=smoothstep(.08,.97,delta.z/radius);
   let key=normalize(vec3f(-.43,-.72,.56));
   let light=max(0.,dot(normal,key));
   let rim=pow(max(0.,1.-abs(normal.z)),2.);
   let gloss=pow(max(0.,dot(normal,normalize(key+vec3f(0,0,1)))),46.);
   let side=paint.rgb*(.51+light*.53)+vec3f(.12,.14,.19)*light;
   var color=mix(side,material.rgb,front);
   color+=gloss*.39+rim*vec3f(.14,.19,.26);
   color+=vec3f(.07,.094,.12)*pow(max(0.,dot(normal,normalize(vec3f(.8,.6,.18)))),6.);
   // A cool edge and a restrained highlight keep pale ceramic legible on white.
   if(stroke.r<.5){
     let bright=smoothstep(.65,.95,dot(paint.xyz,vec3f(.26,.62,.12)));
     let edgeFalloff=1.-smoothstep(-1.2,-.05,box(pos.xy,vec2f(17.),radius));
     color=mix(color,min(color,vec3f(.955,.962,.985))*(.98-.16*(1.-edgeFalloff)),bright);
   }
   // Use the hit point in the rotating cube's own space, not screen coordinates.
   if(paint.w>0. && angles.y>0. && front>.0){
     let print=sigil(paint.w,pos.xy/34.);
     let weight=front*angles.y;
     let lighting=clamp(.92+.14*light-.003*pos.y,.83,1.05);
     color=color*(1.-print.a*weight)+print.rgb*lighting*weight;
   }
   lit=vec4f(color,edge);
 }
 let alpha=mix(flat,lit.a,depth);
 let rgb=(stroke*flat*(1.-depth)+lit.rgb*lit.a*depth)/max(.00001,alpha);
 return vec4f(rgb,alpha);
}

@fragment fn fs_main(@location(0) canvasUV:vec2f)->@location(0) vec4f{
 let solo=arrayLength(&poses)==40u;
 let dim=select(3.,1.,solo);
 let cell=canvasUV*dim;
 let uv=fract(cell);
 let base=(u32(cell.x)+u32(dim)*u32(cell.y))*40u;
 let params=poses[base+0];

 let p=(uv-.5)*params.x;
 let px=params.y;
 let power=params.z;
 let ground=vec3f(params.w);
 let inkColor=white-ground;
 let ray=p.x-.30*p.y-(-133.+560.*power);
 let glint=exp(-abs(ray)*.255);
 let beam=exp(-abs(ray)*.075);
 let ambient=exp(-abs(ray)*.029)*.12;
 let cut=(1.-smoothstep(50.,82.,abs(p.y)))*(1.-smoothstep(90.,119.,abs(p.x)));
 let gate=smoothstep(.01,.068,power)*(1.-smoothstep(.394,.48,power))*cut;
 let lightColor=mix(vec3f(.62,.87,1.),vec3f(.28,.58,1.),params.w);
 let line=1.-smoothstep(.24,1.12,abs(ray));
 var result=vec4f(ground,select(1.,0.,solo));
 var mask=0.;
 for(var j=0u;j<13u;j++){
   let idx=1u+3u*j;
   let tr=poses[base+idx];
   if(any(abs(p-tr.xy)>vec2f(28.*tr.w+px))){continue;}
   let point=local(p,tr);
   let paint=poses[base+idx+1u];
   let angles=poses[base+idx+2u];
   let layer=cube(point,paint,angles,px/tr.w,inkColor);
   result=blend(result,layer);
   mask=max(mask,layer.a);
 }
 var color=result.rgb;
 if(gate>0.){
    let reflection=exp(-abs(ray+7.)*.118);
    color=mix(color,vec3f(.063,.21,.42),reflection*mask*gate*.86);
    let aura=(.22*beam+.43*glint+ambient)*gate;
    if(solo){
       result=blend(vec4f(color,result.a),vec4f(lightColor,.73*aura));
       color=result.rgb;
    }else{color=mix(color,lightColor,aura*.73);}
    color+=gate*mask*(.08*beam+.8*glint)*vec3f(.81,.91,1.);
    let stripe=mix(lightColor,white,mask);
    if(solo){
       result=blend(vec4f(color,result.a),vec4f(stripe,line*gate*.94));
       color=result.rgb;
    }else{color=mix(color,stripe,line*gate*.94);}
 }
 if(solo){return vec4f(color,result.a);}
 return vec4f(color,1);
}
