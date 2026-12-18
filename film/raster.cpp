// CPU exhibition renderer. Reads the Three.js animated triangle stream and
// camera poses directly. 2 coverage samples per pixel, selective focus,
// ambient occlusion, contact-hardening shadows and washi pigment.
#include <cstdio>
#include <cmath>
#include <algorithm>
#include <cstdint>
#include <vector>
#include <omp.h>
#include <chrono>
using namespace std;
constexpr int W=1920,H=1080,N=1440,A=W*2,B=H;
float F;
struct Vec{
 float x,y,z;
 Vec operator+(Vec a)const{return {x+a.x,y+a.y,z+a.z};}
 Vec operator-(Vec a)const{return {x-a.x,y-a.y,z-a.z};}
 Vec operator*(float a)const{return {x*a,y*a,z*a};}
 Vec operator*(Vec a)const{return {x*a.x,y*a.y,z*a.z};}
 float dot(Vec a)const{return x*a.x+y*a.y+z*a.z;}
 Vec cross(Vec a)const{return {y*a.z-z*a.y,z*a.x-x*a.z,x*a.y-y*a.x};}
 Vec norm()const{return *this*(1/sqrtf(1e-20f+dot(*this)));}
};
struct Vertex{Vec p;uint32_t col;};
struct Head{float nv,t,p,focus,aperture;Vec right;float w;Vec up;float a;Vec eye;float b;Vec origin;float c;Vec lamp;float night;} h;
Vertex points[780000]; Vec norm[260000];
unsigned char grain[1536*1536],title[1680*2040*3],ending[1680*2040*3],plate[1122*1402*3],leaves[1024*1024],out[H*W*3];
float shadow[N*N],depth[B*A],zmap[W*H];
int face[A*B];
Vec tmp[W*H],colors[W*H];
inline float sat(float x){return min(1.f,max(0.f,x));}
inline float smooth(float a,float b,float x){x=sat((x-a)/(b-a));return x*x*(3-2*x);}
inline Vec rgb(uint32_t c){return {float(c&255),float((c>>8)&255),float((c>>16)&255)};}
constexpr float P=N/20.f;
inline Vec light(Vec a){return {(a.x+.64f*a.y)*P+N*.5f,(a.z+.38f*a.y)*P+N*.5f,a.y};}
inline Vec proj(Vec p){
 p=p-h.origin;
 float z=1/h.eye.dot(p*-1);
 return {A*.5f+2*F*h.right.dot(p)*z,B*.5f-F*h.up.dot(p)*z,z};
}
template<bool sh>void scan(Vec a,Vec b,Vec c,int id){
 const int nx=sh?N:A,ny=sh?N:B;
 float* buf=sh?shadow:depth;
 if(!sh&&min({a.z,b.z,c.z})<=0)return;
 if(a.y>b.y)swap(a,b);
 if(b.y>c.y)swap(b,c);
 if(a.y>b.y)swap(a,b);
 int start=max(0,int(ceilf(a.y-.5f))),end=min(ny,int(ceilf(c.y-.5f)));
 if(end<=start)return;
 Vec ab=b-a,ac=c-a,bc=c-b;
 float ar=ab.x*ac.y-ac.x*ab.y;
 if(fabsf(ar)<.00001f)return;
 float dz=(ab.z*ac.y-ac.z*ab.y)/ar;
 float dx=ac.x/ac.y,da=ab.x/max(1e-8f,ab.y),db=bc.x/max(1e-8f,bc.y),dy=ac.z/ac.y;
 for(int y=start;y<end;y++){
  float yy=y+.5f;
  float l=a.x+(yy-a.y)*dx,r=yy<b.y?a.x+(yy-a.y)*da:b.x+(yy-b.y)*db;
  int x0=max(0,int(ceilf(min(l,r)-.5f))),x1=min(nx,int(ceilf(max(l,r)-.5f)));
  float d=a.z+dy*(yy-a.y)-dz*l;
  for(int x=x0;x<x1;x++){
   int j=y*nx+x;
   float z=d+dz*(x+.5f);
   if(z>buf[j]){buf[j]=z;if(!sh)face[j]=id;}
  }
 }
}
float noise(int i){uint32_t x=i;x^=x>>16;x*=0x7feb352d;x^=x>>15;x*=0x846ca68b;x^=x>>16;return (x&65535)*(1.f/65536)-.5f;}

void cameraTriangle(Vec a,Vec b,Vec c,int i){
 Vec v[3]={a,b,c},f[5];int n=0;
 for(int k=0;k<3;k++){
  Vec u=v[k],w=v[(k+1)%3];float y=(h.origin-u).dot(h.eye)-.024f,z=(h.origin-w).dot(h.eye)-.024f;
  if(y>0)f[n++]=u;
  if((y>0)!=(z>0))f[n++]=u+(w-u)*(y/(y-z));
 }
 if(n>=3)scan<false>(proj(f[0]),proj(f[1]),proj(f[2]),i);
 if(n==4)scan<false>(proj(f[2]),proj(f[3]),proj(f[0]),i);
}
inline Vec mix(Vec a,Vec b,float x){return a+(b-a)*x;}
inline Vec tex(const unsigned char *img,int w,int ht,float x,float y){
 x=sat(x)*(w-1.01f);y=sat(y)*(ht-1.01f);
 int X=x,Y=y;
 auto pix=[&](int i,int j){auto a=img+3*(i+j*w);return Vec{float(a[0]),float(a[1]),float(a[2])};};
 return mix(mix(pix(X,Y),pix(X+1,Y),x-X),mix(pix(X,Y+1),pix(X+1,Y+1),x-X),y-Y);
}
inline Vec tint(Vec c,float b){return c+Vec{b,b,b};}
inline float sq(float x){return x*x;}
float shade[260000];
constexpr int GW=W/8,GH=H/8;
float aura[GH+2][GW+2],blur[GH+2][GW+2];
// Barycentric coordinates on the actual planes of the printed cutouts.
Vec plateSample(int id,Vec point){
 auto t=points+3*id;
 Vec a=t[1].p-t[0].p,b=t[2].p-t[0].p,v=point-t[0].p;
 Vec n=a.cross(b);
 float d=1.f/max(1e-19f,n.dot(n));
 float s=v.cross(b).dot(n)*d,r=a.cross(v).dot(n)*d;
 auto uv=[](uint32_t c){return Vec{float(c&4095),float((c>>12)&4095),0}*(1.f/4095);};
 Vec k=uv(t[0].col)*(1-s-r)+uv(t[1].col)*s+uv(t[2].col)*r;
 return tex(plate,1122,1402,k.x,k.y);
}
void raster(){
 F=h.aperture;
 fill(shadow,shadow+N*N,-20);fill(depth,depth+A*B,0);fill(face,face+A*B,0);
 for(int i=6;i<int(h.nv);i+=3){
  auto a=points[i].p,b=points[i+1].p,c=points[i+2].p;
  Vec n=(b-a).cross(c-a).norm();
  norm[i/3]=n=n.dot(h.origin-a)<0?n*-1:n;
  shade[i/3]=.747f+.316f*max(0.f,n.dot({-.45f,.837f,.311f}))+.064f*n.y;
  if((points[i].col>>24)!=10)scan<true>(light(a),light(b),light(c),i/3);
  cameraTriangle(a,b,c,i/3);
 }
 Vec moon{255,209,111};
 float winter=smooth(.082,.423,h.p),lit=smooth(48,51,h.t),inks=1-smooth(.018,.298,h.p);
 float bloom=smooth(45,49,h.t)*smooth(.77,.94,h.p);
 float sx=sinf(h.t*.44f)*.3f;
 float dust=smooth(.26,.83,h.p);
 float opening=smooth(0,.19,h.p);
 Vec skyDir=Vec{1.14f,4.7f,-4.69f}-h.origin;
 float skyD=max(.05f,skyDir.dot(h.eye)*-1);
 float MX=W*.5f+F*h.right.dot(skyDir)/skyD,MY=H*.5f-F*h.up.dot(skyDir)/skyD;
 float MS=sq(skyD/(F*2.75f));
 Vec rayL=h.lamp-h.origin;
 float len=rayL.dot(h.eye)*-1;
 float gx=W*.5f+F*h.right.dot(rayL)/max(.21f,len),gy=H*.5f-F*h.up.dot(rayL)/max(.21f,len);
 float G=sq(.293f*F/max(.31f,len));
 #pragma omp parallel for schedule(dynamic,16)
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){
  int j=y*W+x,a=y*A+x*2;
  int id=face[a];auto color=points[id*3].col;int kind=color>>24;
  float ux=x+.25f-W*.5f,vy=y+.5f-H*.5f;
  float edge=1.027f-.346f*(sq(ux/W)+sq(vy/H));
  float u=ux/F,v=vy/F;
  Vec ray=h.right*u-h.up*v-h.eye;
  float z=id==0?(h.origin.y+.685f)/max(.008f,-ray.y):1/depth[a];
  zmap[j]=z;
  Vec p=h.origin+ray*z;
  float rand=noise(j*3);
  Vec c=rgb(color);
  if(kind==1){
   int ix=clamp(int(512+32.f*(p.x+sx)),0,1023);
   int iy=clamp(int(512+42.f*p.z),0,1023);
   float falloff=max(0.f,abs(p.x)-8.59f)+max(0.f,abs(p.z)-5.25f);
   float table=(1-.33f*leaves[ix+1024*iy]/255.f)*sat(falloff*1.7f+.26f);
   Vec cloth=Vec{17,37,56}*table;
   float m=1.f/(1.f+(sq(x-MX)+sq(y-MY))*MS);
   float a=sat(.59f+ray.y*1.21f);
   int ux1=(x+237)%1536,uy1=(y+360)%1536;
   float speck=(grain[uy1*1536+ux1]-128)*.068f;
   Vec sky=mix({42,83,115},{7,20,48},a)+Vec{91,84,49}*(m*m);
   c=mix(cloth,tint(sky,speck),winter);
   c=tint(c,rand*8);
  }else{
   Vec n=norm[id];float lum=shade[id];
   float lx=abs(n.y)>.65f?p.x:abs(n.z)>abs(n.x)?p.x:p.z,ly=abs(n.y)>.65f?p.z:p.y;
   int xx=int(lx*120+15360)%1536,yy=int(15360-ly*120)%1536;
   float large=grain[((yy/5)*1536+xx/5)]-128;
   float pulp=grain[((yy*3)%1536)*1536+(xx*3)%1536]-128;
   float fiber=(grain[yy*1536+xx]-128)*.147f+large*.077f+pulp*.066f;
   if(face[a+1]!=id&&(points[face[a+1]*3].col>>24)!=14)c=(c+rgb(points[face[a+1]*3].col))*.5f;
   Vec q=light(p);
   float shadowing=0;
   int X=q.x,Y=q.y;
   if(X>3&&X<N-4&&Y>3&&Y<N-4){
    int f=Y*N+X;
    float test=p.y+.021f;
    float high=shadow[f]-test;
    int r=high>.07f?3:1;
    float count=0;
    if(high>-.02f||shadow[f-3]>test||shadow[f+3]>test||shadow[f+3*N]>test||shadow[f-3*N]>test){
     for(int v=-1;v<=1;v++)for(int w=-1;w<=1;w++){
      float v0=shadow[f+v*r*N+w*r]-test;
      count+=sat(v0*48.f);
     }
     shadowing=count*.1111111f;
    }
   }
   if(kind==2&&inks>.001f){
    float a=p.x/8.4f,b=p.z/10.2f+.5f;
    Vec paint=a<0?tex(h.t>50?ending:title,1680,2040,1+a,b):tex(plate,1122,1402,(a-.041f)/.922f,(b-.029f)/.942f);
    if(a>0){
     float frame=sat(min(min(a,1-a)-.041f,min(b,1-b)-.029f)*55);
     paint=mix({255,243,217},paint,frame);
    }
    c=mix(c,paint,inks);
    float ridge=abs(p.x);
    lum=(1.01f-.3f/(1+ridge*6.4f)-.046f*abs(a)+.116f*n.x);
   }
   if(kind==3||kind==4){
    const float w=kind==3?p.z:-p.y;
    lum+=.061f*sinf(23*w+sinf(42*p.x)-h.t*3);
   }
   float back=sat(n.x*.63f+n.y*.47f-n.z*.56f);
   float rim=sq(sat(1+n.dot(ray)*.93f));
   float speck=fiber*(kind==8?.87f:1.08f);
   c=tint(c,speck)*lum*(1-(kind==8?.19f:.34f)*shadowing);
   if(kind!=2)c=c+Vec{35,47,51}*((.31f*back+.58f*rim)*(1-.4f*shadowing));
   float light=sat((h.t-50.6f-(p.x+4.1f)*.823f)*1.56f);
   float l=h.t<25?1-smooth(9,12,h.t+.36f*p.x):light;
   float r2=(p-h.lamp).dot(p-h.lamp);
   float glow=dust*(.017f+.145f*bloom)/(.185f+r2);
   float power=1-h.night;
   Vec blue={.451f+.167f*power,.597f+.133f*power,.817f+.074f*power};
   if(kind==8)blue={1.079f,.981f,.965f};
   Vec cold=c*blue;
   if(kind!=8&&kind!=2)cold=cold*Vec{.978f,.967f,1.017f}+Vec{4,6,12};
   if(kind==3||kind==4)cold=cold*Vec{.66f,.955f,1.134f};
   float litSide=.26f+.71f*sat(n.dot(h.lamp-p)/sqrtf(.006f+r2));
   cold=cold+(Vec{121,51,3}+c*Vec{.65f,.254f,.061f})*(glow*litSide);
   if(kind==6)cold=mix(Vec{16,37,55},tint({255,191,71},fiber+large*.12f),l);
   if(kind==13)cold=mix(Vec{64,27,19},rgb(color)*1.21f,l);
   if(kind==5)cold=tint(moon,(1.26f*fiber+large*.39f))+Vec{27,24,33}*sat(.75f+n.y);
   if(kind==7){
    float side=.53f+.47f*abs(n.dot(ray));
    cold=tint(rgb(color)*Vec{1.06f,.9f,.727f},fiber*.67f)*(.55f+.53f*bloom)*side+Vec{119,74,24}*(bloom*side*side);
   }
   if(kind==9)cold=rgb(color)*1.09f;
   if(kind==10)cold=Vec{227,237,255}*(.786f+.18f*sat(-ray.y+.43f));
   if(kind==11)cold={21,38,61};
   if(kind==12)cold=tint(rgb(color),22+fiber);
   float haze=.67f*sat((z-h.focus-.36f)*.143f);
   if(kind==5||kind==12||kind==10||kind==6)haze*=.15f;
   if(kind==0)haze+=.17f*sat((-p.z-1.46f)*.55f)*sat(1.67f-p.y*.36f);
   c=mix(c,mix(cold,{44,80,123},haze),winter);
   if(kind==11&&winter==0)c=rgb(color);
   if(kind==14)c=tint(plateSample(id,p),fiber*.82f)*((.913f+.147f*max(n.y,n.z))*(1-.21f*shadowing));
   if(kind==5&&h.p<.43f)c=mix(tint(Vec{255,203,99},fiber+large*.257f),c,smooth(.08f,.42f,h.p));
   if(kind==12&&h.p<.57f)c=tint(rgb(color),14+fiber);
  }
  if(dust>0&&len>0){
   float glow=dust*(.111f+.63f*bloom)*G/(G+sq(x-gx)+sq(y-gy));
   c=c+Vec{77,36,5}*glow;
  }
  colors[j]=c*edge;
 }
 if(winter>.005f){
  for(int y=1;y<=GH;y++)for(int x=1;x<=GW;x++){
   float amt=0;
   for(int j=0;j<8;j+=2)for(int i=0;i<8;i+=2){
    Vec c=colors[((y-1)*8+j)*W+(x-1)*8+i];
    amt+=sat((c.x-183.f)/57.f)*sat((c.y-c.z)/65.f);
   }
   aura[y][x]=amt/16;
  }
  for(int pass=0;pass<3;pass++){
   for(int y=1;y<=GH;y++)for(int x=1;x<=GW;x++){
    float s=0;
    for(int k=-5;k<=5;k++)s+=aura[y][clamp(x+k,0,GW+1)];
    blur[y][x]=s/11;
   }
   for(int y=1;y<=GH;y++)for(int x=1;x<=GW;x++){
    float s=0;
    for(int k=-5;k<=5;k++)s+=blur[clamp(y+k,0,GH+1)][x];
    aura[y][x]=s/11;
   }
  }
 }
 #pragma omp parallel for schedule(static)
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){
   int j=y*W+x;
   Vec c=colors[j];float z=zmap[j];
   int x1=min(W-1,x+1),y1=min(H-1,y+1),x0=max(0,x-1),y0=max(0,y-1);
   float edge=abs(zmap[y1*W+x]-zmap[y0*W+x]);
   float rad=min(5.f,max(0.f,abs(z-h.focus)-.53f)*dust*min(3.25f,8.55f/h.focus));
   if(rad>.28f&&y>5&&y<H-6&&x>5&&x<W-6){
    int r=int(rad+.75f);
    c=mix(c,(colors[j+r]+colors[j-r]+colors[j+W*r]+colors[j-W*r]+colors[j+r*W+r/2]+colors[j-r*W-r/2]+colors[j+r/2*W-r]+colors[j-r/2*W+r])*.125f,min(.86f,.77f*rad));
   }else if(edge>.04f)c=c*.66f+(colors[y1*W+x]+colors[y0*W+x])*.17f;
   if(winter>.005f){
    if(y>=14&&x>=14&&x<W-14&&y<H-14){
     float occ=0,spread=.0075f*z+.021f;
     int r=clamp(int(44/z),3,14);
     int offsets[8]={r,-r,r*W,-r*W,r/2+W*(r/2),-r/2+W*(r/2),r/2-W*(r/2),-r/2-W*(r/2)};
     for(int o:offsets){
      float dz=z-zmap[j+o];
      occ+=sat((dz-.28f*spread)/spread)*sat(1-dz/(6*spread));
     }
     c=c*(1-occ*.060f*winter);
     if(rad<.35f&&edge>.018f*z)c=c+(zmap[y1*W+x]>z?Vec{29,24,16}:Vec{-18,-13,-9})*winter;
    }
    float a=(x+4)*.125f,b=(y+4)*.125f;
    int l=int(a),s=int(b);a-=l;b-=s;
    float val=(1-b)*((1-a)*aura[s][l]+a*aura[s][l+1])+b*((1-a)*aura[s+1][l]+a*aura[s+1][l+1]);
    c=c+Vec{122,67,17}*(val*2.82f/(1+val*3.8f)*winter);
   }
   float f=noise(j+327)*4.f+.5f;
   if(winter>.01f){
    Vec d=c*1.086f-Vec{9,10,9};
    d.x+=sat((d.x-122)*.012f)*7;
    if(d.x>237)d.x=237+21*(1-1/(1+(d.x-237)*.055f));
    if(d.y>232)d.y=232+25*(1-1/(1+(d.y-232)*.045f));
    if(d.z>233)d.z=233+23*(1-1/(1+(d.z-233)*.044f));
    c=mix(c,d,winter);
   }
   out[3*j]=clamp(c.x+f,0.f,255.f);out[3*j+1]=clamp(c.y+f,0.f,255.f);out[3*j+2]=clamp(c.z+f,0.f,255.f);
 }
}
template<size_t n>void load(const char* fn,unsigned char (&ar)[n]){
 FILE* f=fopen(fn,"rb");if(!f||fread(ar,1,n,f)!=n)exit(1);fclose(f);
}
int main(){
 load("scratch/frontispiece.raw",plate);load("scratch/title.raw",title);load("scratch/end.raw",ending);
 load("scratch/grain.raw",grain);load("scratch/shade.raw",leaves);
 auto start=chrono::steady_clock::now();int frames=0;
 while(fread(&h,sizeof(h),1,stdin)==1){
  if(fread(points,sizeof(Vertex),int(h.nv),stdin)!=int(h.nv))return 2;
  raster();
  fwrite(out,1,sizeof(out),stdout);
  if(++frames%30==0||frames==1)
   fprintf(stderr,"%d frames, t=%.3f, %.2f fps\n",frames,h.t,frames/chrono::duration<double>(chrono::steady_clock::now()-start).count());
 }
}
