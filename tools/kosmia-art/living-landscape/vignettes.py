# Painted still lifes and ornaments for the windows of the living home screen, painted from its own landscape.
# python vignettes.py <landscape.png> <out folder> <job> [<job> ...]   jobs: va vb vc vd orn ring
import sys, threading, time
sys.path.insert(0, 'C:/Users/eRic-/Downloads/kosmia/kosmia/tools/kosmia-art')
import oai
REF, OUT = sys.argv[1], sys.argv[2]
HEAD = ("Image 1 is a finished painting. Use its painting technique, its antique gold, its stone, its flowers and its palette: look closely at the gold dome, the armillary sphere, the lanterns, the crystals, the white lilies, the olive tree and the celestial wheel in the paving. Do NOT paint its landscape. ")
ST = (" TECHNIQUE: hand-painted gouache and watercolour with delicate fine engraved line work and a soft paper grain, exactly as in image 1 (not a 3D render, not glossy, not a flat vector). Rich in small exquisite detail. PALETTE, only these: antique gold (#b8904a) with ivory highlights and warm umber lines, night navy, dusty blue, ivory, soft lilac (only in crystals), sage and olive green. Soft and luminous, never neon, never orange. NO text, NO letters, NO numbers, NO crosses, NO church, NO people.")
BG = (" BACKGROUND: everything around the objects, and every gap seen through them, is ONE FLAT, UNIFORM, PURE MAGENTA (#FF00FF), with no gradient, no texture, no shadow, no glow, no haze and no smoke on it; it will be cut away. Every object has a crisp clean edge against the magenta. No magenta or pink inside the objects.")
TRIO = ("Paint THREE SEPARATE STILL LIFES stacked one above the other on one tall sheet, each in its own third of the height, with a clear empty band of magenta between them and around them; nothing touches another still life or the edge of the sheet. Each is a WIDE, LOW arrangement, about twice as wide as it is high, spanning about 88 percent of the width of the sheet, balanced around its centre, tallest in the middle and tapering to both sides with leaves and flowers. Each stands on a thin irregular strip of pale stone with small white flowers and sage leaves. ")
def trio(a, b, c): return HEAD + TRIO + f"TOP THIRD: {a}. MIDDLE THIRD: {b}. BOTTOM THIRD: {c}." + BG + ST
JOBS = {
 'va': ('1024x1536', trio("THE NEW DAY: an antique gold sundial on a low marble pedestal, a small gold sun with fine solid rays rising behind it, an olive branch, white lilies to both sides and a little bird's nest of gold stars",
   "THE OBSERVATORY: a large antique gold armillary sphere in the centre, a brass telescope on a tripod to its right, a night-navy celestial globe with gold stars to its left, rolled star charts and a pair of compasses at their feet",
   "THE ORACLE: three upright tarot cards with night-navy backs and gold stars fanned in the centre, clusters of lilac crystals to both sides, a shallow bronze bowl of dark water with a crescent reflected in it, and a lit candle in a gold holder")),
 'vb': ('1024x1536', trio("THE STAR PATH: a little flight of pale stone steps rising to a slender open round gate of antique gold set with small stars, a lit lantern on each side of the steps, lilies and crystals along them",
   "THE SEER: a gold all-seeing eye with fine solid rays resting above an antique bronze tripod brazier with a small ivory flame, laurel branches curving up on both sides, a few crystals at its feet",
   "THE MOON POOL: a wide shallow marble basin of dusty-blue water with a full ivory moon reflected in it, a gold crescent ornament standing behind it, two pale luna moths, white night flowers and reeds to both sides")),
 'vc': ('1024x1536', trio("THE MIRROR: an ornate oval antique gold standing mirror with a plain dusty-blue glass, a small ivory cameo on a navy ribbon, a gold key and a string of pearls at its foot, white lilies to both sides",
   "THE JOURNAL: a large open ivory book with a gold crescent painted on one page and a sprig of pressed flowers on the other, a white quill in a small gold inkwell, a lit candle, a closed navy book with gold stars under it",
   "THE ALMANAC: an antique gold astrolabe standing upright in the centre, a gold hourglass to its left, an ivory almanac page with painted moon phases to its right, a small gold bell and sprigs of olive")),
 'vd': ('1024x1536', trio("THE MEETING: two white doves facing each other on two interlaced antique gold rings standing upright, one ring wreathed with olive leaves and the other with small white flowers, lilies to both sides",
   "THE TREASURE: an open domed antique gold casket full of small gold stars, pearls and lilac gems, a gold key and a few navy star cards beside it, crystals to both sides",
   "THE QUIET LANTERN: one lit antique gold lantern in the centre, a smooth stack of three pale balanced stones to its left, a small bronze singing bowl to its right, a sleeping white hare, and ferns and white flowers to both sides")),
 'orn': ('1024x1536', HEAD + "Paint A SHEET OF FIVE SEPARATE ORNAMENTS for the pages of a precious book, stacked with clear empty magenta between them; nothing touches another ornament or the edge of the sheet. "
   "FIRST, across the top, about 90 percent of the width and very low (about 90 pixels high): a slender symmetrical divider of fine antique gold scrollwork with an eight-pointed gold star in the centre and a tiny crescent on each side. "
   "SECOND, below it, same width and height: a slender symmetrical divider of two olive branches meeting at a small white lily. "
   "THIRD, side by side in the middle of the sheet: on the left, one TOP-LEFT CORNER ornament of antique gold filigree with a white lily, sage leaves and a small star, its two arms running right along the top and down along the left side, about 440 pixels wide and 440 high; on the right, a round antique gold seal medallion with a raised crescent and star, about 300 pixels across. "
   "FOURTH, across the bottom, about 94 percent of the width and about 260 pixels high: a long low garland to close a page, symmetrical, standing on a level base line: white lilies and lilac crystals in the centre, sage leaves, olive twigs and small white flowers running out thinner and thinner to both sides." + BG + ST),
 'ring': ('1024x1024', HEAD + "Paint ONE LARGE CIRCULAR INSTRUMENT seen exactly from the front, perfectly round and centred, filling about 92 percent of the picture: the flat dial of an antique gold orrery. It is made only of thin rings: an outer ring of night-navy enamel, narrow, edged with antique gold and engraved with fine degree marks and tiny gold stars; well inside it, at about 62 percent of the radius, one slim gold orbit ring; and at about 30 percent of the radius a ring of fine gold sun rays pointing outward around an EMPTY centre. Thin gold spokes join them at eight points. Everything between the rings is open and shows the flat magenta." + BG + ST),
}
def run(k):
    size, pr = JOBS[k]
    for i in range(3):
        try:
            ok = oai.edit([REF], pr, f'{OUT}/{k}.png', size=size); print(k, ok)
            if ok: return
        except Exception as e: print(k, 'again:', type(e).__name__)
        time.sleep(8)
ts = [threading.Thread(target=run, args=(k,)) for k in sys.argv[3:]]
[t.start() for t in ts]; [t.join() for t in ts]
