import proc
from proc import *
proc.O='../k15/new/a/'
for n,w in (('dayface',820),('dayback',820),('seal',300)):
    y=trim(key(n));print(n,y.shape);save(y,'n-'+n,w,86)
