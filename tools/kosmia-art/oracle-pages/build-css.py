# builds public/k/or.css from or.css.src: "&" becomes the root selector that outranks the parchment skin (parch.css);
# "§" is the heavier root needed for inputs and textareas
import os,re
here=os.path.dirname(os.path.abspath(__file__));R='body.v22u #app#app#app>.mo-sh.orx:not(.rit)'
s=open(os.path.join(here,'or.css.src'),encoding='utf8').read().replace('§','html body.tp.tp.tp #app#app#app>.mo-sh.orx').replace('&',R)
open(os.path.join(here,'..','..','..','public','k','or.css'),'w',encoding='utf8',newline='\n').write(s)
print('or.css',len(s))
