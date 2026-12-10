import numpy as np, wave, sys
SR=48000; BPM=100; beat=60/BPM; bar=4*beat
dur=float(sys.argv[2]); N=int(SR*dur)
L=np.zeros(N); R=np.zeros(N); rng=np.random.default_rng(7)
def add(buf, x, t0, g=1.0):
    i=int(t0*SR); 
    if i>=N: return
    x=x[:N-i]; buf[i:i+len(x)]+=g*x
def tt(d): return np.arange(int(SR*d))/SR
def kick():
    t=tt(0.35); f=50+90*np.exp(-t*30); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*9)
def snare():
    t=tt(0.25); return (rng.standard_normal(len(t))*0.6+np.sin(2*np.pi*190*t)*0.5)*np.exp(-t*18)
def hat(o=False):
    t=tt(0.12 if o else 0.04); n=rng.standard_normal(len(t)); n=np.diff(np.concatenate([[0],n])); return n*np.exp(-t*(25 if o else 90))*0.35
def lpf_old(x,a):
    # one-pole, vectorized via scipy-free recursion on blocks
    y=np.empty_like(x); s=0.0
    for i in range(len(x)): s+=a*(x[i]-s); y[i]=s
    return y
def mtof(m): return 440*2**((m-69)/12)
def pad(notes,d):
    t=tt(d); x=sum(((2*((t*mtof(n)*(1+dt))%1)-1)) for n in notes for dt in (-0.004,0.004))
    e=np.minimum(1,t/0.25)*np.minimum(1,(d-t)/0.3); return x*e/len(notes)/2
def bass(n,d):
    t=tt(d); f=mtof(n); x=np.sin(2*np.pi*f*t)+0.3*np.sin(4*np.pi*f*t); return x*np.minimum(1,t/0.01)*np.exp(-t*1.2)
def pluck(n):
    t=tt(0.35); f=mtof(n); return (np.sin(2*np.pi*f*t)+0.4*np.sin(6*np.pi*f*t))*np.exp(-t*9)
prog=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]]  # Am F C G
roots=[45,41,36,43]
nb=int(dur/bar)+1
padbuf=np.zeros(N)
for b in range(nb):
    t0=b*bar; ch=prog[b%4]
    add(padbuf, pad([n+12 for n in ch], bar), t0, 0.5)
    for k in range(4):
        tb=t0+k*beat
        if k in (0,2): add(L,kick(),tb,0.9); add(R,kick(),tb,0.9)
        if k==2 and b%2==1: add(L,kick(),tb+beat*0.5,0.5); add(R,kick(),tb+beat*0.5,0.5)
        if k in (1,3): add(L,snare(),tb,0.33); add(R,snare(),tb,0.33)
        for h in (0,1):
            th=tb+h*beat*0.56
            add(L,hat(h==1 and k==3),th,0.28); add(R,hat(h==1 and k==3),th+0.004,0.32)
    for k,(off,ln) in enumerate([(0,1.5),(1.5,0.5),(2,1.5),(3.5,0.5)]):
        add(L,bass(roots[b%4]+ (12 if k==3 else 0),ln*beat),t0+off*beat,0.55); add(R,bass(roots[b%4]+(12 if k==3 else 0),ln*beat),t0+off*beat,0.55)
    if b%8>=4:
        arp=[ch[0]+24,ch[1]+24,ch[2]+24,ch[1]+24]
        for k in range(8):
            add(L,pluck(arp[k%4]),t0+k*beat/2,0.18); add(R,pluck(arp[k%4]),t0+k*beat/2+0.012,0.14)
from scipy.signal import lfilter
padbuf=lfilter([0.08],[1,-0.92],padbuf)
L+=padbuf*1.1; R+=padbuf*1.1
m=max(np.abs(L).max(),np.abs(R).max()); L/=m*1.15; R/=m*1.15
st=np.stack([L,R],1)
w=wave.open(sys.argv[1],"wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st*32767).astype(np.int16).tobytes()); w.close()
print("ok", dur)
