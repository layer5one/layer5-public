# All voices are synthetic, all other sounds are synthesized here.
import numpy as np
from scipy import signal as sig
from scipy.io import wavfile
from pathlib import Path
rng=np.random.default_rng(41)
sr=24000
dur=42
N=sr*dur
mix=np.zeros((N,2))
def tt(d):return np.arange(round(sr*d))/sr
def env(t,a,b):return np.clip(t/a,0,1)*np.clip((len(t)/sr-t)/b,0,1)
def filt(x,hz,kind='lowpass'):return sig.sosfilt(sig.butter(3,hz,btype=kind,fs=sr,output='sos'),x)
def add(at,x,pan=0,g=1):
    i=round(at*sr)
    stop=min(i+len(x),N)
    mix[i:stop]+=x[:stop-i,None]*np.sqrt([(1-pan)/2,(1+pan)/2])*g
def voice(name,at,pan,level=1,tel=False,ghost=False):
    r,v=wavfile.read('source/dialogue/'+name+'.wav')
    assert r==sr
    x=filt(v/32768,97,'highpass')
    if tel:x=filt(x,[370,3500],'bandpass')
    if ghost:x=filt(x,3250)
    x=np.tanh(x*.152/np.sqrt(np.mean(x*x)))*.85
    add(at,x,pan,level)
    for lag,v in [(.031,.07),(.064,.038),(.093,.026),(.14,.016)]:
        add(at+lag,filt(x,2400),-pan,level*v*(1.6 if ghost else 1))
def sin(t,f):return np.sin(t*2*np.pi*f)
def hum(at,d,hz,level,attack=.6,release=.48,pan=0):
    t=tt(d)
    x=.68*sin(t,hz)+.22*sin(t,hz*2+.15)+.1*sin(t,hz*3-.05)
    add(at,x*env(t,attack,release),pan,level)
def hiss(at,d,hz,level,pan,a=.16,b=.3):
    t=tt(d)
    x=filt(rng.normal(size=t.size),hz)
    add(at,x/np.std(x)*env(t,a,b),pan,level)
def bell(at,f,pan,g,decay=1.2):
    t=tt(2.3*decay)
    x=sum(sin(t,f*ratio)*np.exp(-t*k/decay)*w for ratio,w,k in [(1,1,2.5),(2.63,.28,4.7),(4.11,.2,7.5),(1.004,.35,3.2)])
    add(at,x*env(t,.003,.05),pan,g)
    add(at+.037,x*env(t,.005,.08),-pan,.25*g)
def impact(at,low=80,g=.6):
    t=tt(.62)
    add(at,np.exp(-t*14)*sin(t,low+54*np.exp(-t*26))*env(t,.003,.1),0,g)
    hiss(at,.13,5300,g*.22,.2,.002,.12)
# Glass, ventilation, rain and a spoon
for p in [-.88,.88]:
    hiss(0,6.7,3400,.009,p)
    hiss(23.98,11.5,3700,.008,p,.3,3)
    for at in rng.uniform(.1,6,42):
        bell(at,rng.uniform(720,1950),p,rng.uniform(.002,.012),.047)
hum(0,6.6,103,.024)
bell(.2,1180,.5,.07,.34);bell(.34,1710,.6,.045,.29)
voice('wife',.66,-.34)
voice('promise',3.65,.51,.91,True)
hiss(4.04,2.6,1400,.018,.48)
bell(6.36,904,.39,.167,.62)
# Counter and intake
hum(6.35,4.76,60,.051,.05,.1)
hiss(6.38,4.72,780,.021,-.35)
impact(6.66,70,.32)
voice('clerk',7.32,-.61,1,ghost=True)
hum(10.86,4.36,119,.03,.06,.12)
hiss(10.87,4.3,2050,.013,.53,.03,.12)
for t in rng.uniform(10.89,11.54,14):hiss(t,.061,6240,.02,-.3,.012,.03)
voice('worker',11.47,.33,.88)
voice('lunch',13.26,-.31,.82)
# The return to the door
bell(15.17,904,.39,.164,.72)
voice('turned',15.65,.52,1)
hum(14.88,3.57,60,.064,.46,.03)
hiss(15,3.43,1850,.012,-.84)
impact(18.45)
for at in rng.uniform(18.59,19.15,18):hiss(at,.07,5500,.025,-.7,.006,.04)
hum(18.51,5.1,2230,.016,.03,4.8)
hum(18.5,6,49,.064,.01,1.42)
voice('floor',20.02,-.08,.91,ghost=True)
bell(23.33,682,-.51,.114,1.25)
hum(24.39,.42,176,.067,.036,.06)
hum(24.94,.42,176,.067,.036,.06)
voice('waiting',25.67,.02,.94,True)
hum(24,6.63,103,.023)
# Distinct pronouns begin to share one position in the stereo image.
for i,(t,p) in enumerate([(29.13,-.86),(30.23,.78),(31.62,-.54),(32.57,.43),(33.56,0)]):
    voice('i'+str(i+1),t,p,.83)
for f in [103.82,155.56,207.65,246.94]:hum(27.6,9.1,f,.022,5,1.3)
bell(34.87,904,.41,.038);bell(35.34,682,-.47,.048)
for i,p in enumerate([-.8,-.43,.77,.55,.2]):
    voice('unison'+str(i),36.21+.029*i,p,.148,ghost=True)
voice('chorus',36.29,0,.88)
hum(38.74,3,103,.015)
bell(40.37,1180,.5,.056,.34);bell(40.51,1710,.6,.042,.29)
mix=np.tanh(mix*1.75)*.95
wavfile.write('tmp/mix.wav',sr,(mix*32767).astype('int16'))
wavfile.write('tmp/both.wav',sr,(mix[round(35.85*sr):]*32767).astype('int16'))

# The call from the kitchen uses the selected line in the reel's final voice.
# Keep the two spoon taps common to both readings.
for i in (1,2):
    mix.fill(0)
    for p in [-.88,.88]:
        hiss(0,7,3400,.012,p,.35,1.6)
    hum(.1,6.5,103,.028)
    bell(.15,432,.36,.055,.12)
    voice('return'+str(i),1.17,0,.92,tel=True)
    bell(4.63,1180,.5,.084,.34)
    bell(4.77,1710,.6,.057,.29)
    wavfile.write('tmp/call'+str(i)+'.wav',sr,(np.tanh(mix[:7*sr]*1.65)*30000).astype('int16'))

mix.fill(0)
for start in [0.0,1.8]:
    for at in [start,start+.37]:
        t=tt(.31)
        x=(sin(t,780)+sin(t,980))*(.55+.45*sin(t,22))
        add(at,x*env(t,.02,.07),.38,.074)
        add(at+.075,x*env(t,.02,.07),-.34,.021)
wavfile.write('tmp/ring.wav',sr,(mix[:3*sr]*32767).astype('int16'))
