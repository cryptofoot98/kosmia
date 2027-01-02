import sys,os,threading,queue
sys.path.insert(0,'C:/Users/eRic-/Downloads/kosmia/kosmia/tools/kosmia-art')
from oai import edit
from PIL import Image
ST=" TECHNIQUE: hand-painted gouache and watercolour with delicate fine engraved line work and a soft paper grain, like a premium vintage celestial botanical plate, exactly the technique of the reference. PALETTE, only these: night navy (#14233f to #274364), dusty blue, antique gold (#b8904a), ivory parchment (#f5e9d2), olive and sage green, dusty rose, warm umber. Refined, soft, luminous, never neon, never oversaturated. NO text, NO letters, NO numbers, NO buttons, NO arrows, NO interface, NO border or frame unless asked."
KEY=" The background everywhere around the object is ONE flat uniform pure magenta #FF00FF, with clean crisp edges, no cast shadow, no glow and no magenta tint on the object."
def crop(n,b,k):
    p=f'raw/_c_{k}.png'
    im=Image.open(f'ref/{n}.png').convert('RGB')
    if b:im=im.crop(b)
    im=im.resize((im.width*2,im.height*2),Image.LANCZOS) if max(im.size)<900 else im
    im.save(p);return p
J={}
def j(k,refs,size,p,key=False):J[k]=(refs,size,p+(KEY if key else '')+ST)
R=lambda n,*b:(n,b or None)
exec(open(sys.argv[1],encoding='utf8').read())
only=sys.argv[2:]
Q=queue.Queue()
for k in J:
    if (not only and not os.path.exists(f'raw/{k}.png')) or k in only:Q.put(k)
def run():
    while 1:
        try:k=Q.get_nowait()
        except queue.Empty:return
        refs,size,p=J[k];ps=[r if isinstance(r,str) else crop(r[0],r[1],k+str(i)) for i,r in enumerate(refs)]
        for t in range(2):
            try:
                if edit(ps,p,f'raw/{k}.png',size=size):break
            except Exception as e:print('EXC',k,e)
T=[threading.Thread(target=run) for _ in range(8)]
[t.start() for t in T];[t.join() for t in T];print('done')
