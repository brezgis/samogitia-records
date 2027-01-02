"""The stitched alphabet of the masthead. Each letter in sash-glyphs.txt is drawn on a grid, one stitch per cell.

Usage: python3 site/make_sash_glyphs.py            writes site/sash-glyphs.js, which sash.js weaves the title from
       python3 site/make_sash_glyphs.py OUT_DIR    also writes the alphabet as a font, SamogitiaSash.ttf and .woff2
                                                   (needs fonttools and brotli)
"""
import json,sys,unicodedata
from pathlib import Path
H=Path(__file__).resolve().parent
g={};k=None
for l in (H/'sash-glyphs.txt').read_text().splitlines():
    if set(l)<=set('.#') and l: g[k].append(l)
    elif l: k=l; g[k]=[]
for k,v in g.items():
    assert len({len(r) for r in v})==1,(k,[len(r) for r in v])
    assert len(v)==(11 if len(k)==1 and k.isalpha() else 3 if len(k)>1 else 9),(k,len(v))
H.joinpath('sash-glyphs.js').write_text('window.SASH_GLYPHS='+json.dumps(g)+';\n')
if len(sys.argv)<2: sys.exit()
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
OUT=Path(sys.argv[1])
MARK={'\u030c':'caron','\u0301':'acute','\u0307':'dot','\u0304':'macron','\u0328':'ogonek'}
U=64
def cells(ch):
    b,*ms=unicodedata.normalize('NFD',ch); rows=g[b]; n=len(rows); c={(x,n-1-y) for y,r in enumerate(rows) for x,v in enumerate(r) if v=='#'}
    w=len(rows[0])
    for m in ms:
        a=g[MARK[m]]; aw=len(a[0]); ox=w-aw if m=='\u0328' else (w-aw)//2; top=-1 if m=='\u0328' else n+2
        c|={(x+ox,top-y) for y,r in enumerate(a) for x,v in enumerate(r) if v=='#'}
    return c,w
def draw(c):
    p=TTGlyphPen(None)
    for x,y in sorted(c):
        a,b=x*U+2,y*U+4; w,h=U-4+2,U-8; q=18
        pts=[(a+q,b),(a,b+q),(a,b+h-q),(a+q,b+h),(a+w-q,b+h),(a+w,b+h-q),(a+w,b+q),(a+w-q,b)]
        p.moveTo(pts[0]); [p.lineTo(t) for t in pts[1:]]; p.closePath()
    return p.glyph()
chars='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-ĄČĘĖĮŠŲŪŽĆŃÓŚŹŻ'+'Ł'
names=['.notdef','space'];cm={32:'space'};gl={'.notdef':TTGlyphPen(None).glyph(),'space':TTGlyphPen(None).glyph()};mt={'.notdef':(320,0),'space':(320,0)}
for ch in chars:
    src='L' if ch=='Ł' else ch
    if ch=='Ł':
        c,w=cells('L'); c|={(0,4),(2,5),(3,6),(4,7)}
    else: c,w=cells(ch)
    n='uni%04X'%ord(ch); names.append(n); cm[ord(ch)]=n
    if ch.isalpha(): cm[ord(ch.lower())]=n
    gl[n]=draw(c); mt[n]=((w+2)*U,2+min(x for x,_ in c)*U)
fb=FontBuilder(1024,isTTF=True); fb.setupGlyphOrder(names); fb.setupCharacterMap(cm); fb.setupGlyf(gl); fb.setupHorizontalMetrics(mt)
fb.setupHorizontalHeader(ascent=960,descent=-256); fb.setupNameTable({'familyName':'Samogitia Sash','styleName':'Regular'})
fb.setupOS2(sTypoAscender=960,sTypoDescender=-256,usWinAscent=960,usWinDescent=256,sCapHeight=704); fb.setupPost()
fb.save(OUT/'SamogitiaSash.ttf'); fb.font.flavor='woff2'; fb.save(OUT/'SamogitiaSash.woff2')
