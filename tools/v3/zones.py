# Makes zones.js: where each time zone lies, to a tenth of a degree, and the older names of the same zones.
# From the public-domain time zone database (github.com/eggert/tz): python tools/v3/zones.py zone.tab backward
import sys, re, os, json
def deg(s):
    sign=-1 if s[0]=='-' else 1; n=s[1:]; k=len(n)-2 if len(n)<6 else len(n)-4
    return round(sign*(int(n[:k])+int(n[k:k+2])/60+(int(n[k+2:k+4])/3600 if len(n)>=6 else 0)),1)
Z={}
for l in open(sys.argv[1],encoding='utf-8'):
    if l.startswith('#') or not l.strip(): continue
    _,c,z=l.rstrip('\n').split('\t')[:3]; a,b=re.match(r'([+-]\d+)([+-]\d+)$',c).groups(); Z[z]=[deg(a),deg(b)]
for l in open(sys.argv[2],encoding='utf-8'):
    p=l.split('#')[0].split()
    if len(p)==3 and p[0]=='Link' and p[1] in Z and p[2] not in Z: Z[p[2]]=p[1]
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'zones.js'),'w',encoding='utf-8',newline='\n').write('/* where each time zone lies (made by zones.py from the public-domain time zone database) */\nwindow.KZONES='+json.dumps(Z,separators=(',',':'))+';\n')
print(len(Z),Z['Europe/London'],Z['America/Sao_Paulo'],Z['Pacific/Auckland'],Z['Asia/Calcutta'],Z['America/Los_Angeles'])
