from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from math import *
import random
random.seed(92)
ink='#192e46'
red='#b23521'
gold='#b78236'
def letters(words,size,y,color=ink,spacing=0,style='600-normal',x=420):
 f=TTFont('node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-'+style+'.woff')
 gs=f.getGlyphSet()
 scale=size/f['head'].unitsPerEm
 glyphs=[gs[f.getBestCmap()[ord(i)]] for i in words]
 x-=(sum(g.width*scale+spacing for g in glyphs)-spacing)/2
 for g in glyphs:
  p=SVGPathPen(gs)
  g.draw(p)
  put(f'<path fill="{color}" transform="translate({x},{y}) scale({scale},{-scale})" d="{p.getCommands()}"/>')
  x+=g.width*scale+spacing
def star(x,y,r,c=gold):
 put(f'<path fill="{c}" d="M{x} {y-r}q1 {r} {r*.8} {r} q{-r*.8} 1 {-r*.8} {r} q-1 {-r} {-r*.8} {-r} Q{x} {y} {x} {y-r}"/>')
def wire(d,col=gold,w=1.6):
 put(f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{w}"/>')
for ending in [0,1]:
 s=[]
 put=s.append
 put('<svg xmlns="http://www.w3.org/2000/svg" width="1680" height="2040" viewBox="0 0 840 1020">')
 put('<rect width="840" height="1020" fill="#fff3d9"/>')
 for k in [1,-1]:
  for q in [-1,1]:
   put(f'<g transform="translate(420 510) scale({k},{q}) translate(-420 -510)">')
   wire('M38 137V58Q58 58 58 38H166 M188 38H308 M38 156V409','#c9a55e',1)
   wire('M38 77Q77 77 77 38M51 107V90H91V50H109')
   star(61,61,9);star(177,38,6);star(38,146,5)
   put('</g>')
  put(f'<g transform="translate(420 0) scale({k},1)">')
  wire('M60 159H118q10 -5 0 -10H92q-10 -6 0 -10h76q11 -5 0 -10h-32M108 171h95M34 937h74m-61 5h44')
  for x,y,d in [(70,112,9),(151,100,4),(97,196,6),(216,148,7),(22,939,4)]:star(x,y,d)
  put('</g>')
 for i in range(33):
  x=random.randrange(48,788)
  if 137<x<710:continue
  star(x,random.randrange(158,887),random.randrange(2,8))
 put('<g transform="translate(420 149)"><path d="M-22 -41q0 -58 44 0" fill="none" stroke="#915126" stroke-width="4"/>')
 for v in [44,32,16]:
  put(f'<ellipse rx="{v}" ry="48" fill="{red if v==44 else "none"}" stroke="#f0b354" stroke-width="1.8"/>')
 for i in [-1,1]:
  put(f'<rect x="-23" y="{i*44-5}" width="46" height="10" rx="2" fill="{ink}"/>')
 for a in [-28,-14,0,14,28]:wire(f'M{-sqrt(44**2-(a*.91)**2)} {a} h{2*sqrt(44**2-(a*.91)**2)}','#ffb860',1)
 star(0,0,17,'#ffeeb1')
 wire('M0 50v30M-3 61l-3 18M3 61l3 18',red,2.8)
 put('</g>')
 if not ending:
  letters('The Last',133,377,ink,-3)
  letters('Lantern',159,507,ink,-4)
  for v in [1,-1]:
   wire(f'M{420+v*27} 564h{v*116}')
   star(420+v*166,564,5)
  star(420,564,13,red)
  for i,line in enumerate(['Every night in Paper Valley, Mina left','a light in the window. Her father drove','the last train home.']):
   letters(line,38,631+i*49,ink,-.33,'600-normal')
 else:
  letters('Two of us.',113,404,ink,-2,'600-italic')
  for i,line in enumerate(['And in Paper Valley, to this day,','if you’re afraid of the dark,','someone walks with you.']):
   letters(line,43,556+i*59,ink,-.5)
  letters('The End',58,834,red,1,'600-italic')
 letters('II' if ending else 'I',26,948,gold)
 put('</svg>')
 open('scratch/'+('end' if ending else 'title')+'.svg','w').write(''.join(s))
