# Cosmic Calendar almanac II: round filter medallions and furniture with painted depth
import sys
from gen14 import IV,ST,edit,ThreadPoolExecutor
NB=" No text, no letters, no numbers, no words anywhere."
ON="On "+IV+", painted "+ST+": "
AGED=("old cream parchment, slightly darker and toasted toward its edges and corners like aged paper, with faint mottling; a fine antique-gold DOUBLE outline (a thicker gold line with a thin gold line just inside it); it is gently RAISED from the page: a soft, warm brown shadow falls below it and a little to its lower right, and its top edge catches a faint light, exactly like the raised cards of the reference. ")
SH={
 'medals':(['g17/zr-horo-cats.png'],ON+"TWO perfectly round medallions side by side, the same size, each about 30 percent of the canvas width, well separated, exactly in the manner of the round medallions of the reference, completely EMPTY inside (no picture, no icon, no star). LEFT: a pale ivory cream disc with soft mottling, a fine antique-gold rim with a thin second line inside it, and a soft warm shadow below it. RIGHT: a deep navy-blue disc (clearly blue, not black) with a faint watercolour texture and a few tiny gold stars near its edge only, a rich antique-gold rim with a thin second line inside it, and a soft warm shadow below it."+NB,"1536x1024"),
 'card':(['g27/zr-row.png'],ON+"ONE wide, low card with softly rounded corners, centred, about 88 percent of the canvas width and 26 percent of its height, of "+AGED+"Completely EMPTY inside: no icon, no circle, no arrow, no lines."+NB,"1536x1024"),
 'box':(['g27/zr-hlp.png','g27/zr-row.png'],ON+"ONE large rectangular panel with softly rounded corners, centred, about 84 percent of the canvas width and 70 percent of its height, of "+AGED+"Completely EMPTY inside: no rows, no lines, no ornaments."+NB,"1536x1024"),
 'calbox':(['g27/zr-cal.png','g27/zr-row.png'],ON+"ONE large rectangular panel with softly rounded corners, centred, about 84 percent of the canvas width and 76 percent of its height, of "+AGED+"INSIDE each of its four corners a small delicate gold corner flourish (a little right-angled scroll ornament), exactly as in the first reference. No grid, nothing else inside."+NB,"1536x1024"),
}
def run(n):
    refs,d,size=SH[n];return n,edit(refs,d,'g28/%s.png'%n,size=size)
if __name__=='__main__':
    import os;os.makedirs('g28',exist_ok=True)
    for r in ThreadPoolExecutor(4).map(run,sys.argv[1:] or list(SH)):print(r)
