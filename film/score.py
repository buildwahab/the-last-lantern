"""The Last Lantern. Score for plucked strings, flute, bells and bowed glass."""
from scipy import signal
import numpy as np
import json
from pathlib import Path
from scipy.io import wavfile
from math import pi
R=48000
rand=np.random.default_rng(11)
def noise(t,lo,hi):
    f=signal.butter(2,[lo,hi],btype='bandpass',fs=R,output='sos')
    n=signal.sosfilt(f,rand.standard_normal(t.shape))
    return n/n.std()
def ramp(x):return np.clip(x,0,1)
def clock(length):return np.arange(int(length*R))/R
def f(n):return 440*2**((n-69)/12)
def layer(mix,when,what,pan=0):
    i=int(max(0,when)*R)
    if i>=len(mix):return
    j=min(len(mix),i+len(what))
    mix[i:j]+=what[:j-i,None]*np.sqrt([1-pan,1+pan])*.7071
def koto(n,volume):
    F=f(n)
    t=clock(4.35)
    # Dispersive, slightly detuned strings and a short plectrum transient
    phi=2*pi*F*(t+.0003*(1-np.exp(-t*52)))
    v=0
    for i,a in enumerate([1,.416,.226,.15,.054,.071,.033,.014],1):
        phase=phi*i*(1+.000108*i**2)
        v+=a*np.exp(-t*(1.32+i*.206+F*.0004))*(.79*np.sin(phase)+.24*np.sin(phase*1.0021))
    v+=.074*noise(t,1050,3800)*np.exp(-t*73)
    return volume*v*(1-np.exp(-t*512))*ramp(4.35-t)
def bell(n):
    t=clock(5)
    return sum(w*np.sin(2*pi*f(n)*p*t)*np.exp(-t*d) for p,w,d in [(1.,.7,1.19),(1.002,.31,1.34),(2.682,.202,2.2),(4.19,.092,2.66),(5.76,.051,4)])*ramp(t*260)*ramp(5-t)
def pad(n):
    t=clock(6.35)
    phi=2*pi*f(n)*t
    v=np.sin(phi)+.51*np.sin(phi*1.003)+.149*np.sin(2*phi)+.17*np.sin(3.001*phi)
    return v*ramp(t/1.53)*np.exp(-.443*t)*ramp(6.35-t)
def flute(n,length):
    t=clock(length)
    pitch=f(n)*(1-.023*np.exp(-t*23)+.0037*ramp(t*3)*np.sin(2*pi*4.89*t))
    phi=np.cumsum(pitch)/R*(2*pi)
    return (np.sin(phi)+.194*np.sin(2*phi)+.081*np.sin(phi*3)+.056*noise(t,820,4600))*ramp(t*8)*ramp((length-t)*5)*(.81+.087*np.sin(31*t))
def paper(length):
    t=clock(length)
    env=np.sin(t*pi/length)**1.37
    crackle=(rand.random(len(t))<.0017)*rand.standard_normal(len(t))
    crackle=signal.lfilter([1],[1,-1.42,.74],crackle)
    body=noise(t,258,1900)*.33+noise(t,1900,7700)*.08+crackle*1.6
    return body*env*(.72+.24*np.sin(81*t+.49*np.sin(38*t)))
def bird(n,slope,length):
    t=clock(length)
    p=np.cumsum(n+t*slope+280*np.sin(27*t))/R*2*pi
    return (.4*np.sin(p)+.127*np.sin(p*2))*np.sin(t/length*pi)**1.86
def save(name,data):
    print(name,abs(data).max(),20*np.log10(data.std()))
    wavfile.write('scratch/'+name+'.wav',R,(np.clip(data,-1,1)*32766).astype('int16'))
def room(t):
    impulse=noise(t,235,6550)*np.exp(-t*2.54)*ramp(t*40)
    impulse/=np.linalg.norm(impulse)
    return impulse
# The little five-note figure is heard on the zither, then in the whistle.
def whistle(d):
 t=clock(d)
 a=.018*np.sin(t*23)+1.-.24*np.exp(-37*t)-.074*ramp((t-d+.481)*2)
 p=np.cumsum(a)*(2*pi/R)
 return (np.sin(p*523)+np.sin(p*658)*.56+np.sin(p*782)*.496+.059*noise(t,884,2200))*ramp(t/.147)*ramp((d-t)/.462)
def score(duration,short=False):
 total=duration*R
 m=np.zeros((total,2))
 harmony=[(38,50,57),(43,55,62),(38,54,61),(35,50,57),(31,47,54),(33,52,59),(35,50,54),(38,52,57),(40,55,59),(33,52,62),(31,50,57),(35,50,54),(28,52,59),(31,54,59),(38,50,57),(35,54,64),(31,50,59),(33,52,59),(38,54,57),(43,59,62),(35,54,57),(31,55,62),(38,54,61),(40,55,62),(33,52,59),(38,54,62)]
 melody=[[69,74,76],[78,81],[76,74,69],[71,66],[64],[69,71],[74,78,76],[74,69],[71,74,79],[81,76],[74,71],[66,71,74],[76],[78,71],[69,74,76],[78,83,81],[79,74,71],[76,81,83],[86,81,78],[79,83,81],[78,74],[71,69],[69,74,76],[79,76],[69,71,76],[74]]
 bars=[0,1,3,4,8,12,16,18,22,25] if short else range(26)
 for i,b in enumerate(bars):
  ts=3*i
  for j,n in enumerate(harmony[b]):
   layer(m,ts+.057*j,pad(n)*[.076,.062,.049][j],[-.09,.376,-.39][j])
   if b not in (4,12,13,20):layer(m,ts+[.04,.774,1.128][j],koto(n+12,.078-j*.014),.48-j*.34)
  for j,n in enumerate(melody[b]):
   delay=[.211,1.539,2.246][j]
   layer(m,ts+delay,koto(n,.117 if b not in (12,13,20,21) else .059),-.32+.12*j)
   if b in [0,2,6,9,14,17,18,22,24] and j==0:layer(m,ts+delay,.039*bell(n+12),.54)
   if b in [1,5,8,10,14,15,17,18,19,22,23,25]:
    layer(m,ts+delay,flute(n-12,[1.39,.77,.705][j])*.039,.285)
 for i in range(2):
  dry=m[:,i].copy()
  m[:,i]+=.44*signal.fftconvolve(dry,room(clock(3.13)))[:len(m)]
  m[18000:,1-i]+=.17*dry[:-18000]
 return m
def ambiance():
 t=clock(18)
 creek=np.zeros((len(t),2));air=np.zeros_like(creek)
 for i in range(2):
  air[:,i]=(noise(t,92,415)*.006+noise(t,410,1710)*.0018)*(.86+.217*np.sin(t*.497+i))
  creek[:,i]=noise(t,468,1820)*.013+noise(t,2142,8940)*.0081
 for i in range(196):
  q=clock(.121)
  b=rand.uniform(351,1390)
  layer(creek,rand.uniform(0,18),np.sin(2*pi*b*q*(1+q*1.23))*np.exp(-q*56)*ramp(q*624)*.029,rand.uniform(-.655,.661))
 for a in [.81,5.57,12.54,17.19]:
  layer(air,a,bird(1940,2180,.228)*.028,-.62)
  layer(air,a+.28,bird(2631,-3200,.174)*.019,-.54)
 save('creek',creek*1.34)
 return air,creek
def field(duration,air,creek):
 t=clock(duration)
 fx=np.tile(air,(5,1))[:len(t)]
 fx+=np.tile(creek,(5,1))[:len(t)]*(ramp((t-16)/8)*ramp((57-t)/11)*(.37+.35*ramp((35-t)/3)))[:,None]
 for start,l in [(1.7,.85),(2.99,1.05),(3.61,.55),(4.61,.81),(5.8,.42),(6.67,.781),(7.33,.646),(8.11,.572),(22.88,.48),(45.19,.719),(46.12,.493),(67.24,.81),(68.21,.815),(69.12,1.1),(70.61,1.04),(71.79,.223),(72.344,.743),(73.37,.842)]:
  layer(fx,start,paper(l)*.067,rand.uniform(-.674,.58))
 w=clock(5.647)
 layer(fx,8.8,(noise(w,124,768)*.03+.011*noise(w,1674,4561))*np.sin(pi*w/5.647)**1.56,-.25)
 for a,d in [(7.87,6.441),(54.181,6.506)]:
  for i in range(40):
   q=clock(.14)
   l=a+i*.137+i*i*.00062
   layer(fx,l,(.057*noise(q,127,1410)+.074*np.sin(2*pi*216*q))*np.exp(-q*45)*ramp(650*q)*np.sin(i/40*pi),(.6-i*.032)*(1 if a<10 else -1))
 for a in [24.53,50.64,59.13]:
  for i in range(13 if a<59 else 4):
   v=clock(.16)
   hit=.051*noise(v,104,583)*np.exp(-v*42)*ramp(600*v)+.017*noise(v,1307,2718)*np.sin(v*pi/.16)
   layer(fx,a+i*.456,hit,(-1)**i*.175)
 for a,n in [(13.2,66),(17.64,76),(31.846,78),(34.16,90),(36.146,95),(43.81,86),(46.93,81),(47.31,86),(47.78,90),(48.26,95),(50.52,81),(52.13,83),(53.58,86),(54.27,90),(57.77,95),(65.68,86),(68.178,81),(75.41,86)]:
  layer(fx,a,bell(n)*.057,-.33)
 for a,l in [(57.94,.781),(58.81,1.271)]:
  w=whistle(l)*.053
  layer(fx,a,w,-.26);layer(fx,a+.219,.316*w,.44)
 return fx
guide=[1.0,5.04,8.33,13.54,16.45,21.15,24.1,29.9,33.59,37.03,38.65,40.38,41.60,43.2,45.66,48.33,51.43,55.67,60.15,61.51,63.4,65.12,69.33,73.5]
teaser={0:.341,2:4.214,3:8.319,6:10.402,9:14.57,11:16.29,13:18.126,17:20.828,22:24.191,23:28.108}
def narration(duration,cues):
 total=duration*R
 voice=np.zeros((total,2))
 duck=np.zeros(total)
 for i,t in cues.items():
  sr,x=wavfile.read('film/dialogue/line%02d.wav'%i)
  x=signal.resample_poly(x/32768.,2,1)
  x=signal.sosfilt(signal.butter(2,86,fs=R,btype='highpass',output='sos'),x)
  if i in [9,11,13,21]:x=signal.resample_poly(x,100,109 if i==9 else 104)
  x=.125*x/max(.001,np.std(x))
  x=np.tanh(1.34*x)*.828
  x[:250]*=ramp(clock(250/R)*192)
  x[-520:]*=np.linspace(1,0,520)
  layer(voice,t,x,-.11 if i==9 else .1 if i==18 else 0)
  start=round((t-.2)*R);stop=start+len(x)+round(.53*R)
  r=np.arange(stop-start)/R
  duck[start:stop]=np.maximum(duck[start:stop],(ramp(r/.216)*ramp((r[-1]-r)/.332))[:len(duck[start:stop])])
 for i in range(2):
  voice[:,i]+=.069*signal.fftconvolve(voice[:,i],room(clock(1.335)))[:total]
 return voice,duck
def combine(name,music,fx,cues,duration):
 voice,duck=narration(duration,cues)
 t=clock(duration)
 final=voice+music*(1.094-.486*duck[:,None])+fx
 final*=ramp(t*11)[:,None]*ramp((duration-t)/1.53)[:,None]
 save(name,.97*np.tanh(1.51*final))
lines=json.loads(Path('film/dialogue/lines.json').read_text())
script=[{'start':a,'end':round(min(a+d+.27,guide[i+1]-.031 if i+1<len(guide) else 75.91),3),'line':text} for i,(a,(text,d)) in enumerate(zip(guide,lines))]
Path('src/lines.json').write_text(json.dumps(script,ensure_ascii=False,indent=1))
def stamp(t):
 m=int(t/60);s=t-m*60
 return '00:%02d:%06.3f'%(m,s)
Path('public/story.vtt').write_text('WEBVTT\n\n'+'\n\n'.join(f"{stamp(l['start'])} --> {stamp(l['end'])}\n{l['line']}" for l in script))
air,creek=ambiance()
fx=field(78,air,creek)
slices=[(0,7.5),(12,14.5),(25,28),(34,38),(46,49),(55,58),(70.5,77.5)]
short=np.concatenate([fx[round(a*R):round(b*R)] for a,b in slices])
layer(short,23.21,whistle(.76)*.051,.31)
m=score(30,True)
combine('showcase',m,short,teaser,30)
for i in range(2):m[:,i]+=np.tile(air[:,i],2)[:len(m)]
m*=ramp(clock(30)*1.4)[:,None]*ramp(30-clock(30))[:,None]
save('walk',m)
combine('story',score(78),fx,dict(enumerate(guide)),78)

# A separate caption cut follows the short film's dialogue.
tc=list(teaser.items())
Path('public/showcase.vtt').write_text('WEBVTT\n\n'+'\n\n'.join(
 f"{stamp(t)} --> {stamp(min(tc[i+1][1]-.025 if i+1<len(tc) else 30,t+lines[k][1]+.16))}\n{lines[k][0]}" for i,(k,t) in enumerate(tc)))
