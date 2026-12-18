export const vert=`
attribute vec4 pigment;
uniform mat4 lightVP;
uniform float time;
varying vec4 dye;
varying vec3 point, projected;
void main(){
 point=position;
 float kind=floor(pigment.a*255.+.5);
 if(kind>31.5){
  // Flex the laminated fan tips. The bases and the snow stay attached.
  float h=max(0.,position.y-.31);
  float a=position.x*1.24+position.z*.45;
  point.xz+=h*h*vec2(.009*sin(a+time*1.38),.006*cos(a*1.43+time*.7));
  kind-=32.;
 }
 projected=(lightVP*vec4(point,1.)).xyz*.5+.5;
 dye=vec4(pigment.rgb,kind);
 if(kind==14.){
  vec3 bits=floor(pigment.rgb*255.+.5);
  dye.xy=vec2(bits.x+256.*mod(bits.y,16.),16.*bits.z+floor(bits.y/16.))/4095.;
 }
 gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
}`
export const frag=`
varying vec4 dye;
varying vec3 point,projected;
uniform sampler2D grain,leaves,stamp,painting,ending,shadowTex;
uniform float time,progress,shadeScale,story,night,dist;
uniform vec3 lamp;
uniform vec3 glow;
uniform vec2 size;
const vec3 L=normalize(vec3(-11.,22.,-8.));
float rnd(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
float shade(vec3 n,float nl){
 if(any(greaterThan(abs(projected.xy-.5),vec2(.499))))return 0.;
 float bias=.00034+.00049*(1.-abs(nl));
 vec3 uv=projected;
 float z=uv.z-bias;
 #ifdef MOVING
 return smoothstep(.0,.001,z-texture2D(shadowTex,uv.xy).r);
 #else
 float avg=max(0.,z-texture2D(shadowTex,uv.xy).r);
 float radius=.00061+min(.0063,avg*.133);
 float f=0.;
 float a=rnd(gl_FragCoord.xy)*6.283;
 vec2 s=vec2(cos(a),sin(a))*radius;
 for(int i=0;i<SHADOW_STEPS;i++){
  vec2 d=s*sqrt(float(i+1)/float(SHADOW_STEPS));
  float v=texture2D(shadowTex,uv.xy+d).r;
  f+=smoothstep(.0,.00032,z-v);
  s=mat2(-.737,.676,-.676,-.737)*s;
 }
 return f/float(SHADOW_STEPS);
 #endif
}
void main(){
 vec3 p=point;
 vec3 normal=normalize(cross(dFdx(p),dFdy(p)));
 float nl=dot(normal,L);
 vec3 c=dye.rgb;
 int kind=int(dye.a+.5);
 vec2 uv=p.xz;
 if(abs(normal.y)<.65)uv=vec2(abs(normal.z)>abs(normal.x)?p.x:p.z,p.y);
 float raw=texture2D(grain,uv*.077).r-.502;
 #ifdef MOVING
 float pulp=0.;
 #else
 float pulp=texture2D(grain,uv*.168).r-.502;
 #endif
 float d=shade(normal,nl);
 float leaf=texture2D(leaves,vec2(.5)+(p.xz+vec2(.38,.23)*p.y+vec2(sin(time*.4),cos(time*.29))*.16)/(vec2(28.,-20.)*vec2(1.,shadeScale))).r;
 float winter=smoothstep(.082,.423,progress);
 float light=.747+.316*max(0.,dot(normal,normalize(vec3(-.45,.837,.311))))+.064*normal.y;
 float fiber=.146*raw+.064*pulp+.079*(texture2D(grain,uv*.017).r-.502);
 vec2 screen=gl_FragCoord.xy/size;
 vec3 ray=normalize(p-cameraPosition);
 float z=length(p-cameraPosition);
 vec3 col;
 if(kind==1){
   float t=max(0.,abs(p.x)-8.59)+max(0.,abs(p.z)-5.24);
   float drop=clamp(.21+t*.81,.0,1.);
   vec3 cloth=vec3(.059,.124,.197)*(.99-.52*leaf)*(.64+.36*drop);
   float edge=exp(-.084*dot(p.xz-vec2(5.,2.),p.xz-vec2(5.,2.)));
   cloth+=vec3(.06,.066,.062)*drop*edge+fiber*.41;
   vec3 sky=mix(vec3(.156,.311,.446),vec3(.025,.064,.145),smoothstep(-.49,.27,ray.y));
   vec3 m=vec3(1.14,4.7,-4.69)-cameraPosition;
   float diameter=2.75/max(length(m),.23);
   vec3 fall=(ray-normalize(m))/diameter;
   float moon=1./(1.+dot(fall,fall));
   sky+=vec3(.375,.339,.22)*moon*moon;
   vec2 key=ray.xy*vec2(82.,91.);
   float stars=step(.969,rnd(floor(key)))*(1.-smoothstep(.02,.11,length(fract(key)-.5)));
   sky+=vec3(.75,.66,.51)*stars+vec3(.079*(texture2D(grain,ray.xy*.81).r-.50));
   col=mix(cloth,sky,winter);
 }else{
   if(kind==2){
    float x=p.x/8.4,y=.5-p.z/10.2;
    float ridge=abs(p.x);
    if(progress<.34){
     vec2 ruv=(vec2(x,y)-vec2(.041,.029))/vec2(.922,.942);
     float frame=smoothstep(.0,.022,min(min(ruv.x,1.-ruv.x),min(ruv.y,1.-ruv.y)));
     vec3 plate=x<0.?(story>50.?texture2D(ending,vec2(1.+x,y)).rgb:texture2D(stamp,vec2(1.+x,y)).rgb):
       mix(c,texture2D(painting,ruv).rgb,frame);
     float wash=smoothstep(.018,.298,progress+.018*(.5-y)+.004*raw);
     c=mix(plate,c,wash);
     light=1.007-.3/(1.+ridge*6.4)-.044*abs(x)+.108*normal.x;
    }
    light-=.028*leaf;
    float bend=abs(y-.5);
    light-=.052*pow(bend*2.,12.);
   }
   if(kind==3||kind==4){
    float w=kind==3?p.z:-p.y;
    light+=.061*sin(23.*w+sin(42.*p.x)-time*3.);
   }
   float rim=pow(max(0.,1.+.93*dot(normal,ray)),2.);
   float key=max(0.,dot(normal,vec3(.63,.47,-.56)));
   vec3 paper=(c+fiber)*light*(1.-(kind==8?.19:.34)*d);
   if(kind!=2)paper+=vec3(.137,.184,.201)*(.31*key+.58*rim)*(1.-.4*d);
   float on=story<25.?1.-smoothstep(9.,12.,story+.36*p.x):smoothstep(0.,.9,story-50.6-(p.x+4.1)*.823);
   float bloom=smoothstep(45.,49.,story)*smoothstep(.77,.94,progress);
   vec3 delta=p-lamp;
   float r2=dot(delta,delta);
   float power=smoothstep(.26,.83,progress)*(.017+.145*bloom)/(.185+r2);
   vec3 blue=vec3(.451,.597,.817)+vec3(.167,.133,.074)*(1.-night);
   if(kind==8)blue=vec3(1.079,.981,.965);
   vec3 cold=paper*blue;
   if(kind!=8&&kind!=2)cold=cold*vec3(.978,.967,1.017)+vec3(.016,.0235,.047);
   if(kind==3||kind==4)cold*=vec3(.66,.955,1.134);
   float side=.26+.71*clamp(-dot(normal,delta)/sqrt(.006+r2),0.,1.);
   cold+=(vec3(.475,.2,.012)+c*vec3(.65,.254,.061))*(power*side);
   if(kind==6)cold=mix(vec3(.063,.145,.216),vec3(1.,.75,.278)+fiber,on);
   if(kind==13)cold=mix(vec3(.251,.106,.074),c*1.21,on);
   if(kind==5)cold=vec3(1.1,.91,.545)+1.48*fiber;
   if(kind==7){
    float face=.53+.47*abs(dot(normal,ray));
    cold=(c*vec3(1.06,.9,.727)+fiber*.67)*(.55+.53*bloom)*face+vec3(.467,.29,.094)*bloom*face*face;
   }
   if(kind==9)cold=c*1.09;
   if(kind==10)cold=vec3(.891,.93,1.)*(.786+.18*clamp(.43-ray.y,0.,1.));
   if(kind==11)cold=vec3(.082,.149,.239);
   if(kind==12)cold=c+.086+fiber;
   float haze=.67*clamp((z-dist-.36)*.143,0.,1.);
   if(kind==5||kind==12||kind==10||kind==6)haze*=.15;
   if(kind==0)haze+=.17*clamp((-p.z-1.46)*.55,0.,1.)*clamp(1.67-p.y*.36,0.,1.);
   col=mix(paper,mix(cold,vec3(.172,.314,.482),haze),winter);
   if(kind==5)col=mix(vec3(1.,.79,.388)+fiber,col,smoothstep(.08,.42,progress));
   if(kind==14)col=(texture2D(painting,vec2(c.x,1.-c.y)).rgb+fiber*.82)*(.913+.147*max(normal.y,normal.z))*(1.-.21*d);
   if(kind==12&&progress<.57)col=c+.055+fiber;
 }
 if(glow.z>0.){
  vec2 g=(screen-glow.xy)*vec2(size.x/size.y,1.)/glow.z;
  col+=vec3(.302,.141,.02)*(.111+.63*smoothstep(45.,49.,story))*smoothstep(.66,.94,progress)/(1.+dot(g,g));
 }
 col=mix(col,col*1.086-vec3(.035,.039,.035),winter);
 #ifdef MOVING
 col*=1.027-.345*dot(screen-.5,screen-.5);
 #endif
 gl_FragColor=vec4(col,1.);
}`
export const postVert=`
varying vec2 coord;
void main(){coord=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}
`
export const post=`
varying vec2 coord;
uniform sampler2D screenTex,depthTex;
uniform vec2 size;
uniform float near,far,focus,aperture,progress;
float linearZ(vec2 st){
 float x=texture2D(depthTex,st).r;
 return near*far/(far-x*(far-near));
}
float random(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){
 vec2 uv=coord;
 vec3 c=texture2D(screenTex,uv).rgb;
 float z=linearZ(uv);
 float ao=0.;vec3 aura=vec3(0.);
 float r=random(gl_FragCoord.xy);
 float a=r*6.28318;
 vec2 s=vec2(cos(a),sin(a));
 float w=1.;
 float defocus=min(6.5,max(0.,abs(z-focus)-.53)*aperture);
 vec2 range=vec2(1./size.x,1./size.y);
 for(int i=0;i<AO_STEPS;i++){
  float f=(float(i)+.65)/float(AO_STEPS);
  float R=.008+f*f*.39;
  vec2 p=s*range;
  vec2 off=p*R*size.y*2./z;
  float delta=z-linearZ(uv+off)+dot(vec2(dFdx(z),dFdy(z)),off*size);
  float val=delta/(R+.014);
  ao+=smoothstep(.18,1.1,val)*(1.-smoothstep(.3,1.25,delta));
  if(defocus>.25){
   c+=texture2D(screenTex,uv+p*sqrt(f)*defocus).rgb;
   w+=1.;
  }
  vec3 hot=texture2D(screenTex,uv+p*(1.+f*72.)*(size.y/1080.)).rgb;
  aura+=smoothstep(.68,1.,hot.r)*smoothstep(.14,.475,hot.g-hot.b)*hot;
  s=mat2(-.737,.676,-.676,-.737)*s;
 }
 c/=w;
 float winter=smoothstep(.082,.423,progress);
 vec3 halo=aura/float(AO_STEPS);
 c+=vec3(.94,.61,.175)*halo/(1.+2.7*halo)*winter;
 c*=1.-.46*max(ao/float(AO_STEPS)-.052,0.);
 c*=1.016+.011*winter-(.184+.162*winter)*dot(uv-.5,uv-.5);
 c+=(r-.5)*.014;
 gl_FragColor=vec4(c,1.);
}`
