from kokoro_onnx import Kokoro
from pathlib import Path
import numpy as np, wave
tmp=Path(__file__).resolve().parent/'dialogue'
tmp.mkdir(exist_ok=True)
model=next((Path.home()/'.cache/huggingface/hub/models--fastrtc--kokoro-onnx/snapshots').glob('*/kokoro-v1.0.onnx'))
tts=Kokoro(str(model),str(model.with_name('voices-v1.0.bin')))
lines=[
 ('wife','af_heart',.94,'Hey, on your way home, would you pick up some bread?'),
 ('promise','am_michael',.97,"Yeah. The one with the little yellow tie."),
 ('clerk','af_nicole',.93,"I was trying to make my hands stop shaking."),
 ('worker','am_fenrir',1.01,"Time of death, six fourteen."),
 ('lunch','af_kore',1.06,'You still going to lunch?'),
 ('turned','am_eric',.91,'That little bell. I turned around.'),
 ('floor','am_michael',.90,"I remember thinking... don't let it get wet."),
 ('waiting','af_heart',.92,'Hey. Did you get the bread?'),
 ('i1','af_heart',1.0,'I was still waiting.'),
 ('i2','af_nicole',1.0,'I was under the counter.'),
 ('i3','am_fenrir',1.0,'I wrote down the time.'),
 ('i4','am_eric',1.0,'I turned around.'),
 ('i5','am_michael',1.0,'I was almost home.'),
 ('phone','af_bella',.93,"You're back. I kept the light on for you."),
 ('phone2','af_bella',.93,"You're back. The light is on."),
 ('return1','bf_isabella',.94,"You're back. I kept the light on for you."),
 ('return2','bf_isabella',.94,"You're back. The light is on."),
 ('chorus','bf_isabella',.96,"I was on both sides of the door.")
]
for i, v in enumerate(["af_heart","af_nicole","am_fenrir","am_eric","am_michael"]):
    lines.append(("unison"+str(i), v, .96, "I was on both sides of the door."))
for key,voice,speed,line in lines:
    if (tmp/(key+".wav")).exists():continue
    x,sr=tts.create(line,voice=voice,speed=speed,lang='en-us' if voice!='bf_isabella' else 'en-gb')
    with wave.open(str(tmp/(key+'.wav')),'wb') as w:
        w.setparams((1,2,sr,0,'NONE','uncompressed'))
        w.writeframes((x/np.max(abs(x))*29000).astype('<i2').tobytes())
    print(key, round(len(x)/sr,3),flush=True)
