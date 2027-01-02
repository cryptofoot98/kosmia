# The painted grounds of the collectible cards of /v3: full scenes with an open sky in which the app sets a planet, a sign or the Moon.
# python cards.py <landscape.png> <out folder> <job> [<job> ...]   jobs: planets zodiac moon wisdom
import sys, threading
sys.path.insert(0, 'C:/Users/eRic-/Downloads/kosmia/kosmia/tools/kosmia-art')
import oai
REF, OUT = sys.argv[1], sys.argv[2]
HEAD = "Image 1 is a finished painting. Use its painting technique, its stone, water, plants and palette. Paint a NEW, different, vertical picture in the same hand, as the ground of a precious collectible card. Full bleed to every edge: NO border, NO frame, NO card edge, NO rounded corners. "
SKY = " COMPOSITION: the upper 78 percent is open sky; its centre, a wide circle in the middle of the picture, is kept calm and empty, a gentle luminous glow with nothing in it, because an object will be placed there later. NO sun, NO moon, NO planet anywhere. Everything solid stays low, in the bottom 22 percent, small and quiet. "
ST = " TECHNIQUE: hand-painted gouache and watercolour with delicate fine engraved line work and a soft paper grain, exactly as in image 1 (not a 3D render, not glossy, not a flat vector). PALETTE: night navy, dusty blue, soft lilac, muted rose, a little ivory and very little antique gold. Atmospheric, deep, soft, never neon, never orange. NO text, NO letters, NO numbers, NO crosses, NO church, NO people."
JOBS = {
 'planets': HEAD + "SCENE: deep twilight above a still dark lake with low far hills; a veil of faint stars and a soft band of milky lilac nebula curving up the sky like an orbit." + SKY + ST,
 'zodiac': HEAD + "SCENE: a clear star-filled night seen from a small round stone terrace; very fine pale engraved arcs of a celestial sphere curve across the sky behind the empty centre; two slender cypresses low at the sides." + SKY + ST,
 'moon': HEAD + "SCENE: moonlit mist over quiet dark water with reeds and a few pale night flowers low at the sides; soft silver-edged clouds open in a ring around the empty luminous centre." + SKY + ST,
 'wisdom': HEAD + "SCENE: the first light of dawn, rose and lilac fading up into navy with the last stars, over a low garden of white lilies and lavender." + SKY + ST}
def run(n): oai.edit([REF], JOBS[n], f'{OUT}/{n}.png', '1024x1536'); print('ok', n, flush=True)
ts = [threading.Thread(target=run, args=(n,)) for n in sys.argv[3:]]
[t.start() for t in ts]; [t.join() for t in ts]
