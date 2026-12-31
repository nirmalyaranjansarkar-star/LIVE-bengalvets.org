import math, random
U=(.1438,.9896); N=(.9896,-.1438); G0=(-114.5,-54.0)
def W(t,o=0): return (G0[0]+U[0]*t+N[0]*o, G0[1]+U[1]*t+N[1]*o)
R0=(-153.1,-54.0)
def R(s,o=0): return (R0[0]+U[0]*s+N[0]*o, R0[1]+U[1]*s+N[1]*o)
RA=math.degrees(math.atan2(U[1],U[0]))
GROUND=[W(-72),(-62.6,-135.3),(26.6,-149.5),(111,-140),(105.5,-5.3),(99.3,141.5),(-85.5,147.3)]
TENT=(-66.2,-126,32.2,71); HX=-17.0
BL=[(-61.7,-43.1),(-39.6,-21.0),(-13.0,5.6),(9.1,27.7)]
SOFA=[(b[0]+.3+6.1*i,y) for y in (-80,-74) for b in BL for i in range(3)]
CH=[(b[0]+.93+1.86*i,-66+3*r) for r in range(8) for b in BL for i in range(10)]
TB=[]
for y in [-30,-22.5]+[-7+7.5*i for i in range(10)]:
    for side in ((-61.7,-21.0),(-13.0,27.7)):
        for i in range(6):
            x=side[0]+3.4+6.78*i
            if side[0]<-50 and i>=4 and y in (8,15.5): continue
            TB.append((x,y))
FOH=(-34.2,4.6,13,14.4)
A=[('A%d'%(i+1),20+10*i) for i in range(13)]+[('MEDICAL',-20)]+[('A%d'%(14+i),-30-10*i) for i in range(4)]
BC=[]
for i in range(8):
    y=28-10*i-(16 if i>3 else 0)
    BC+= [('B%d'%(i+1),40.5,y),('C%d'%(i+1),50.6,y)]
BINS=[(71.6,20),(71.6,-15),(71.6,-52),(71.6,-89),(59.5,-67.5),(38.5,-69),(38.5,-104),(69,-105),W(8,18),W(60,17),W(120,17),W(150,16),W(-40,17),W(-64,17),(-30,76),(8,76),(66.5,96),(33,86),(-31,86),(-80,128),(-30,130),(35,102),(-157,-13),(-160,-82),W(-7,-14)]
RB=[(s,9.6 if i%2 else -9.6) for i,s in enumerate((-965,-860,-740,-600,-460,-300,-160,150,280,400,520,640))]
BASIN=[(43+i*2.6,-108.5) for i in range(5)]+[(45+i*2.6,58) for i in range(5)]+[(-29,133+i*2.4) for i in range(4)]+[(67,88),(84,-110.5),(87,-110.5),W(-12,8)]
WATER=[(-48,76),(37,-66),(62,61),W(-10,24)]
MAST=[(-62.6,80),(-31,80),(25.1,78),(62.6,39.6),(62.6,-15),(62.6,-83.3),W(-55,20)]
OBS=[(x,y,4.7) for x,y in BINS+BASIN]+[(x,y,5.5) for x,y in WATER]+[(x,y,4) for x,y in MAST]
def zone(x0,x1,y0,y1,skip=()):
    best=[]
    for ox in (0,.8,1.6,2.4):
        for oy in (0,.8,1.6,2.4,3.2,4):
            for dx,dy,sh in ((6.3,6.7,3.35),(5.9,6.7,3.35),(6.7,5.9,0)):
                t=[];i=0;x=x0+ox
                while x<=x1+.01:
                    y=y0+oy+(sh if i%2 else 0)-3.35
                    while y<=y1+.01:
                        if y>=y0 and all(math.dist((x,y),(a,b))>r for a,b,r in OBS) and all(math.dist((x,y),q)>6.5 for q in t) and not any(a<y<b for a,b in skip): t.append((x,y))
                        y+=dy
                    x+=dx;i+=1
                if len(t)>len(best): best=t
    return best
OBS.append((63.5,50,5.5))
FT=zone(63.6,69.9,-84,22,((-21,-10),))
for z in ((41.5,67.5,-101,-75),(40,60,37.5,51)):
    OBS+= [(x,y,6.5) for x,y in FT]; FT+=zone(*z)
STREET=[(-960+50*k,1 if k%2==0 else -1) for k in range(33)]
RSP=[(s,sd) for i,(s,sd) in enumerate(STREET) if i%2==0]
GSP=[MAST[0],MAST[1],MAST[2],MAST[3],MAST[4],MAST[5],MAST[6],W(75,16),W(135,16),(34.8,96),(-99,-32),(60,132)]
EMG=(146,160)
MWALL=(163,199)
ARCH=[-955+i*14 for i in range(6)]+[-70,-54,-38,38,54,70]
if __name__=='__main__':
    print('sofas',len(SOFA),'chairs',len(CH),'tables',len(TB),'food',len(FT),'bins',len(BINS)+len(RB),'basin',len(BASIN))
    print('seats',len(SOFA)*3+len(CH)+4*len(TB),'food seats',5*len(FT))
    for n,t in A: print(n,[round(v,1) for v in W(t,10)],'gap to tent',round(-67.8-W(t,10)[0],1))
    def clear(vy,eye,oy,ob): return eye+(ob-eye)*(vy+119.4)/(vy-oy)
    for nm,oy,ob in (('sit dais',-111,8.6),('stand dais',-111,10.0),('stand podium',-108,10.0)): print(nm,[(v,round(clear(v,3.6 if v<-60 else 3.9,oy,ob),1)) for v in (-80,-66,-45,-30,0,60)])
    for r in (0,19.7,29.5,36.5): print('ceiling at',r,round(15+17.8*(1-r/49.2),1))
    print('delay ms',round((2+89)*.3048/343*1000))
