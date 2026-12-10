import numpy as np, wave, sys
SR=48000
def save(name, x):
    x=np.asarray(x,dtype=np.float64); m=np.abs(x).max()+1e-9; x=x/m*0.89
    w=wave.open(f"{sys.argv[1]}/{name}.wav","wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((x*32767).astype(np.int16).tobytes()); w.close()
def t(d): return np.arange(int(SR*d))/SR
def env(n, a=0.005, r=None):
    e=np.ones(n); na=int(SR*a); e[:na]=np.linspace(0,1,na)
    if r: nr=int(SR*r); e[-nr:]*=np.linspace(1,0,nr)**2
    return e
rng=np.random.default_rng(3)
def noise(d): return rng.standard_normal(int(SR*d))
def lp(x,a): 
    y=np.zeros_like(x); s=0
    for i,v in enumerate(x): s+=a*(v-s); y[i]=s
    return y
# boing: sine with pitch wobble
tt=t(0.45); f0=180+220*np.exp(-tt*6)*(1+0.5*np.sin(2*np.pi*14*tt)); ph=2*np.pi*np.cumsum(f0)/SR
save("boing", np.sin(ph)*np.exp(-tt*6)*env(len(tt)))
# bonk: low thump + wood
tt=t(0.25); save("bonk", (np.sin(2*np.pi*(140*np.exp(-tt*8))*tt)+0.4*np.sin(2*np.pi*620*tt)*np.exp(-tt*40))*np.exp(-tt*14))
# switch: two sharp clicks
x=np.zeros(int(SR*0.12)); c=noise(0.006)*np.exp(-np.arange(int(SR*0.006))/40); x[:len(c)]+=c; x[2400:2400+len(c)]+=0.6*c; save("switch", x)
# whistle: referee trill
tt=t(0.55); fm=2900+120*np.sign(np.sin(2*np.pi*28*tt)); ph=2*np.pi*np.cumsum(fm)/SR
save("whistle", (np.sin(ph)+0.15*noise(0.55)[:len(tt)])*env(len(tt),0.01,0.08))
# bark: formant-ish burst
tt=t(0.22); f=np.interp(tt,[0,0.05,0.22],[400,700,300]); ph=2*np.pi*np.cumsum(f)/SR
b=(np.sign(np.sin(ph))*0.5+np.sin(ph*2))*np.exp(-tt*12)*env(len(tt),0.004); save("bark", lp(b,0.25))
# drawer: slide noise + close thud
sl=lp(noise(0.35),0.05)*np.linspace(0.2,1,int(SR*0.35)); th=t(0.12); thud=np.sin(2*np.pi*90*th)*np.exp(-th*30)
save("drawer", np.concatenate([sl, thud*2]))
# ticktock: accelerating ticks 1.3s
x=np.zeros(int(SR*1.3)); tick=noise(0.004)*np.exp(-np.arange(int(SR*0.004))/30)
pos=0; gap=0.16
while pos<1.25: i=int(pos*SR); x[i:i+len(tick)]+=tick; gap*=0.9; pos+=gap
save("ticktock", x)
# bell: desk bell
tt=t(1.0); save("bell", sum(a*np.sin(2*np.pi*f*tt) for f,a in [(2093,1),(5300,0.4),(3150,0.3)])*np.exp(-tt*4)*env(len(tt),0.001))
# breaker: big clunk + hum fade
tt=t(0.6); save("breaker", np.concatenate([noise(0.01)*1.5, np.sin(2*np.pi*60*tt)*np.exp(-tt*5)*0.5 + np.sin(2*np.pi*120*tt)*np.exp(-tt*9)*0.3]))
# crickets
tt=t(1.6); chirp=np.sin(2*np.pi*4500*tt)*(np.sin(2*np.pi*30*tt)>0.2)*((tt%0.5)<0.18); save("crickets", chirp*0.6)
# thud: box landing
tt=t(0.2); save("thud", np.sin(2*np.pi*(110*np.exp(-tt*5))*tt)*np.exp(-tt*18)+0.2*lp(noise(0.2),0.2)*np.exp(-tt*30))
# glass: shatter
tt=t(0.9); g=noise(0.9)*np.exp(-tt*5)
for f in [3100,4400,5200,6800,7700]:
    st=rng.uniform(0,0.3); g+=0.3*np.sin(2*np.pi*f*tt)*np.exp(-np.maximum(tt-st,0)*12)*(tt>st)
save("glass", g)
# rewind: fast descending warble
tt=t(0.7); f=np.interp(tt,[0,0.7],[1800,300])*(1+0.3*np.sin(2*np.pi*22*tt)); ph=2*np.pi*np.cumsum(f)/SR
save("rewind", (np.sign(np.sin(ph))*0.3+np.sin(ph))*env(len(tt),0.01,0.1))
# conveyor: rhythmic clank
x=np.zeros(int(SR*1.3)); cl=np.sin(2*np.pi*900*t(0.03))*np.exp(-np.arange(int(SR*0.03))/300)
for k in range(10): i=int(k*0.12*SR); x[i:i+len(cl)]+=cl
x+=0.15*lp(noise(1.3),0.05); save("conveyor", x)
# tada: two chords
def chord(fs,d): tt=t(d); return sum(np.sin(2*np.pi*f*tt)+0.3*np.sin(4*np.pi*f*tt) for f in fs)*np.exp(-tt*3)*env(len(tt),0.003)
save("tada", np.concatenate([chord([523,659,784],0.12)*0.7, chord([659,784,1046],0.6)]))
print("ok")
