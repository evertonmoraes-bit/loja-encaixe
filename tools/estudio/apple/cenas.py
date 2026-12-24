import os; D=os.path.dirname(os.path.abspath(__file__))
for f in('base','fones','outros','tres','luz'):
    if os.path.exists(f'{D}/{f}.py'): exec(open(f'{D}/{f}.py').read())
mats()
F_={'iphone-18-pro-max':('pro',7.8,16.34,.875,'#4d2830','#5c323b','r',4),'iphone-18-pro':('pro',7.19,15.0,.875,'#e3e4e6','#dcdde0','c',9),'iphone-air':('air',7.47,15.62,.564,'#dce9f2','#cfe0ec','a',6),'iphone-17':('std',7.15,14.96,.795,'#dccdea','#cdbbe0','l',2),'iphone-17e':('e',7.15,14.67,.78,'#f3dcda','#e9cfcd','p',11),'iphone-16':('std',7.16,14.76,.78,'#8fa3ee','#7d92e6','b',7)}
if ID in F_: dupla(*F_[ID]); H=F_[ID][2]; estudio((.2,0,H*.485),84*H/15.6,7,lente_=135,az=0)
else: CENA[ID]()
