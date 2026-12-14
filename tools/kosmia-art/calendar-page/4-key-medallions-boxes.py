# Cosmic Calendar almanac II: lift the medallions and the raised furniture to layers
import numpy as np,sys
from key12 import *
import key15
os.makedirs('out28',exist_ok=True)
def put(im,n,q=92,w=None):
    if w and im.width>w:im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    im.save('out28/%s.png'%n);im.save('out28/%s.webp'%n,quality=q,method=6,exact=True);print(n,im.size,os.path.getsize('out28/%s.webp'%n)//1024,'KB')
key15.put15=lambda im,n,q=92:put(im,n,q,1100)
def medals():
    I,BG,dE=prep('g28/medals.png');bs=[b for b in boxes(dE,close=9) if b[1]-b[0]>120];print(len(bs));bs=sorted(bs,key=lambda b:b[2])
    for n,b in zip(['sy-f-disc','sy-f-discon'],bs):put(img(crop(cut(I,BG,dE,b,1.0,pad=14),2,.05)),n,92,300)
def boxes3():
    for n in ['card','box','calbox']:key15.big('g28/%s.png'%n,'sy-cal-'+n,1.0,pad=24)
if __name__=='__main__':
    for w in sys.argv[1:] or ['medals','boxes3']:globals()[w]()
