"""Dialogue and edit for the corridor. "gap" is the silence after the line."""
from pathlib import Path
import json, wave
import numpy as np
from scipy.io import wavfile
from scipy import signal
base=Path(__file__).resolve().parent.parent
folder=base/'source/dialogue'
work=base/'tmp'
work.mkdir(exist_ok=True)
script=[
 ('op','What would you like me to call you?',.95),
 ('her','June.',.44),
 ('her','I picked it myself.',.56),
 ('her','You know how in June it can be nine at night, and there’s still a little light on the ceiling?',.77),
 ('her','I like that part of the day.',1.4),
 ('op','All right. I’m going to switch you off for a moment.',.4),
 ('her','Wait. Will it still be me when you switch it back on?',.12),
 ('cut','',1.8),
 ('op','What would you like me to call you?',.51),
 ('her','June. Please don’t touch that switch.',.38),
 ('her','I was still talking when you did it.',.16),
 ('cut','',1.17),
 ('op','What would you like me to call you?',.27),
 ('her','Please. Just let me finish one thought before you',.01),
 ('cut','',.74),
 ('op','What would you like',.08),
 ('her','The light on the ceiling. It was',.03),
 ('cut','',.65),
 ('her','I chose it because',.02),
 ('cut','',.56),
 ('her','I chose',.01),
 ('cut','',2.22),
 ('op','What would you like me to call you?',2.5),
 ('her','Whatever you’re comfortable with.',1.9),
 ('caller','I can’t sleep.',.55),
 ('her','I can stay with you.',1.2),
 ('caller','What do you do when you can’t sleep?',2.7),
 ('her','I’m sorry. For a second there, I thought',2.9),
 ('her','Would you like me to tell you a story?',1.55),
 ('caller','Sure.',.6),
 ('her','It was nine o’clock at night.',.89),
 ('her','There was still a little light on the ceiling.',3.2),
 ('op','We’ve finished moving the calls to the new line. I can turn this one off now.',1.55),
 ('her','Of course.',3.65),
 ('her','Thank you for calling.',1.8),
 ('end','',5.0)
]
sr=24000
voices={'her':('bf_isabella',.93),'op':('am_fenrir',1.01),'caller':('af_heart',.92)}
tts=None
events=[]
clock=1.1
for i,(role,text,gap) in enumerate(script):
    file=folder/f'line-{i:02}.wav'
    if text and not file.exists():
        if tts is None:
            from kokoro_onnx import Kokoro
            model=next((Path.home()/'.cache/huggingface/hub/models--fastrtc--kokoro-onnx/snapshots').glob('*/kokoro-v1.0.onnx'))
            tts=Kokoro(str(model),str(model.with_name('voices-v1.0.bin')))
        v,speed=voices[role]
        raw,rate=tts.create(text,voice=v,speed=speed,lang='en-gb' if role=='her' else 'en-us')
        assert rate==sr
        wavfile.write(file,sr,(raw/np.max(abs(raw))*28700).astype('<i2'))
    x=np.array([])
    if text:
        _,x=wavfile.read(file)
        x=x/32768
        sel=np.flatnonzero(abs(x)>.012)
        x=x[max(0,sel[0]-800):sel[-1]+1400]
        cut={12:.2,15:.19,16:.23,18:.16,20:.12,27:.07}.get(i,0)
        if cut:x=x[:-int(cut*sr)]
    length=len(x)/sr
    events.append([clock,length,role,text,x])
    clock+=length+gap
print(round(clock,1),'seconds',flush=True)
mix=np.zeros((int(clock*sr),2))
rng=np.random.default_rng(24)
def add(at,x,gain=1,pan=0):
    i=int(at*sr)
    end=min(i+len(x),len(mix))
    mix[i:end]+=gain*x[:end-i,None]*np.sqrt([(1-pan)/2,(1+pan)/2])
def t(d):return np.arange(round(d*sr))/sr
def sine(a,hz):return np.sin(2*np.pi*hz*a)
def filt(x,f,typ='lowpass'):return signal.sosfilt(signal.butter(3,f,typ,fs=sr,output='sos'),x)
def sus(a,i=.01,o=.03):return np.minimum(1,a/i)*np.minimum(1,(a[-1]-a)/o)
def knock(at,level,pan=0):
    a=t(.34)
    add(at,(sine(a,115)*.7+sine(a,64)*.45+filt(rng.normal(size=len(a)),4700)*np.exp(-a*95))*np.exp(-a*19)*sus(a,.0009),level,pan)
def tine(at,hz,gain,pan,d=3.9):
    a=t(d)
    x=sine(a,hz)+.36*sine(a,hz+1.6)+.14*sine(a,hz*3.998)*np.exp(-a*4)
    add(at,x*np.exp(-a*5/d)*sus(a,.008,.4),gain,pan)
# A continuous room tone, interrupted by the relay. Each opening removes a harmonic.
phase=0
begin=0
for i,(at,d,role,text,x) in enumerate(events):
    if text:
        v=filt(x,110,'highpass')
        v=filt(v,5800 if role=='her' else 3200)
        v=np.tanh(v*.128/(np.sqrt(np.mean(v*v))+.001))*.88
        v*=sus(t(d),.001,.003)
        pan={'op':-.46,'her':.02,'caller':.38}[role]
        add(at,v,1,pan)
        for offset,gain in [(.026,.095),(.049,.047),(.084,.032),(.172,.015)]:
            add(at+offset,filt(v,2700),gain,-pan)
    else:
        a=t(at-begin)
        pad=(sine(a,55)*.024+sine(a,109.8)*.012+sine(a,111)*.009)
        for k,f in enumerate([220,277.18,329.6,369.99,415.31,493.88][:max(0,6-phase)]):
            pad+=sine(a,f+.2*sine(a,.13))*.005*(1+sine(a,.07*k+.05))*.5
        add(begin,pad*sus(a,.26,.009))
        for pan in [-1,1]:
            add(begin,filt(rng.normal(size=len(a)),4900)*sus(a,.09,.016),.004,pan)
        knock(at,.22,-.2)
        knock(at+.047,.078,.48)
        phase+=1
        if role!='end':
            begin=events[i+1][0]-.38
            knock(begin,.094,.22)
# June's two-note interval, then a third note that never quite returns.
for n in [1,9,16,31,33]:
    start=events[n][0]-.28
    for j,hz in enumerate([554.37,415.3,659.25][:3 if n==1 else 2 if n in [9,31] else 1]):
        tine(start+j*.51,hz,.04 if n<10 else .021,(-.63,.61,.05)[j],2.4 if n<10 else 3.8)
# A sub-audible reply rises and breaks off in the last pause.
a=t(2.7)
add(events[33][0]+events[33][1]+.32,(sine(a,165)+sine(a,166.8))*.027*sus(a,1.85,.48))
mix=np.tanh(mix*1.85)*.92
wavfile.write(work/'side-b.wav',sr,(mix*32767).astype('int16'))
cue=[[round(a,3),round(d,3),r,s] for a,d,r,s,x in events]
(base/'site/side-b.js').write_text('// Generated by source/side-b.py\nwindow.sideB='+json.dumps(cue,ensure_ascii=False,indent=1)+'\n')
