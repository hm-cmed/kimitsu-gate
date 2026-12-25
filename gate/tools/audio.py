import numpy as np,wave,os
sr=44100;d=14.4;t=np.arange(int(sr*d))/sr;o=np.zeros_like(t)
def note(at,f,l,v=.12,k='sq'):
    n=int(l*sr);i=int(at*sr);x=np.arange(n)/sr
    w=np.sin(2*np.pi*f*x)+.35*np.sin(4*np.pi*f*x)+.15*np.sin(6*np.pi*f*x)
    e=np.minimum(1,x/.01)*np.exp(-3*x/l);n=min(n,len(o)-i);o[i:i+n]+=(w*e*v)[:n]
C=[523,659,784,659,587,698,880,698]
for b in range(16): note(b*.25,C[b%8],.3); note(b*.25,C[b%8]/4,.25,.12) if b%2==0 else None
for b in range(12): note(4+b*.32,[440,415,392,370][b//3],.4,.09); note(4+b*.32,110,.3,.1) if b%3==0 else None
i,j=int(8*sr),int(11.2*sr);x=t[i:j]-8;f=700+220*np.sign(np.sin(2*np.pi*1.4*x));o[i:j]+=.10*np.sin(2*np.pi*np.cumsum(f)/sr)*np.minimum(1,np.minimum(x/.05,(3.2-x)/.1))
for k,f in enumerate([523,659,784,1047]): note(11.25+k*.13,f,.5,.14)
for f in (523,659,784,1047): note(12.2,f,1.8,.1)
o=np.clip(o,-.95,.95);w=wave.open('/tmp/a.wav','wb');w.setparams((1,2,sr,0,'NONE',''));w.writeframes((o*32767).astype('<i2').tobytes())
