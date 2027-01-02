import sys
from PIL import Image
o=sys.argv[1];w,h,c=map(int,sys.argv[2].split('x'));L=sys.argv[3:]
S=Image.new('RGB',(w*c,h*-(-len(L)//c)),(90,90,90))
for i,n in enumerate(L):
    im=Image.open(f'raw/{n}.png').convert('RGB');im.thumbnail((w-6,h-6));S.paste(im,(i%c*w,i//c*h))
S.save(o)
