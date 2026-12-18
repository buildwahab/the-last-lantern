"""Generate the performances locally with the English voices in Kokoro v1.0."""
import wave, json
from pathlib import Path
from kokoro_onnx import Kokoro
import numpy as np
from onnxruntime import InferenceSession,SessionOptions
lines=[
("Every night in Paper Valley, Mina left a light in the window.",.91),
("Her father drove the last train home.",.89),
("One winter evening, the wind blew out every lamp on the mountain.",.94),
("Far below, the train stopped.",.86),
("Grandmother had spoken of a magic lantern that held a fallen star.",.92),
("It slept beside the waterfall.",.89),
("Mina wound her red scarf tight, and followed the river upstream.",.91),
("There, beneath the pines, she found the lantern.",.89),
("But inside, the little star was shivering.",.87),
("I’m afraid of the dark,",.85),
("it whispered.",.88),
("So am I,",.84),
("said Mina.",.89),
("Shall we go together?",.86),
("She wrapped the lantern in her scarf.",.88),
("A tiny spark warmed her hands.",.88),
("With every step they took, another window glowed.",.89),
("Then, across the valley, a whistle answered.",.91),
("Who lit the way?",.94),
("her father asked.",.94),
("Mina smiled.",.87),
("Two of us.",.81),
("And in Paper Valley, to this day, if you’re afraid of the dark,",.9),
("someone walks with you.",.83)]
options=SessionOptions()
options.intra_op_num_threads=3
s=InferenceSession("scratch/kokoro.onnx",sess_options=options,providers=["CPUExecutionProvider"])
k=Kokoro.from_session(s,'scratch/voices.bin')
voices=k.voices
base=voices['af_heart']*.58+voices['af_bella']*.16+voices['af_sarah']*.26
out=[]
for i,(text,speed) in enumerate(lines):
 v=base
 if i in [11,13,21]:v=voices['af_sky']*.56+voices['af_heart']*.44
 if i==9:v=voices['af_bella']*.77+voices['af_sky']*.23
 if i==18:v=voices['am_michael']
 audio,sr=k.create(text.replace('’',"'").replace('Mina','Meena'),voice=v,speed=speed,lang='en-us')
 idx=np.where(abs(audio)>.011)[0]
 audio=audio[max(0,idx[0]-2200):idx[-1]+3200]
 with wave.open('film/dialogue/line%02d.wav'%i,'wb') as f:
  f.setnchannels(1);f.setsampwidth(2);f.setframerate(sr)
  f.writeframes((audio.clip(-1,1)*32766).astype('int16').tobytes())
 out.append([text,round(len(audio)/sr,3)])
 print(i,out[-1],flush=True)
print(sum(l for _,l in out))
Path('film/dialogue/lines.json').write_text(json.dumps(out,indent=2,ensure_ascii=False))
