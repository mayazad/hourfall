"""KAIRO — the Tuner's apprentice (male protagonist)."""
from common import *

# ---------- palette ----------
SKIN, SKIN_SH, BLUSH = "#8E5B3E", "#6A4130", "#C0644E"
HAIR, HAIR_HI, DUST = "#2A1E22", "#55404A", "#E8B85A"
SCARF, SCARF_SH, SCARF_HI = "#C4552B", "#8E361C", "#E07A4A"
BRASS, BRASS_SH, BRASS_HI = "#D4A23F", "#9C7228", "#F4D58E"
COPPER, COPPER_SH = "#B5683A", "#7E4428"
LENS = "#A8E3DA"
COAT, COAT_SH, COAT_HI = "#4F7F74", "#365A51", "#6E9D91"
PATCH, PATCH2 = "#DCC89C", "#B5794A"
TROUS, TROUS_SH = "#B79868", "#8C7049"
WRAP, WRAP_SH = "#EADFC6", "#BFAE8C"
LEATH, LEATH_SH = "#6B4630", "#4A2F20"
WICK, WICK_SH = "#C9A062", "#94713D"
WELL = "#3FD6C9"
IRIS = "#5A3418"


# ======================================================================
#  HEAD — FRONT (shared by the front view and the expression busts)
# ======================================================================
def eyes_front(expr, uid):
    out = []
    lx, rx_, y = 179, 221, 252
    closed = expr in ("joyful", "humming")
    if not closed:
        for i, cx in enumerate((lx, rx_)):
            cid = f"eye{uid}{i}"
            shape = f"M{cx-12.5},{y} Q{cx},{y-13} {cx+12.5},{y} Q{cx},{y+9.5} {cx-12.5},{y} Z"
            look = 1.5 if expr == "curious" else 0.8
            out.append(f'<clipPath id="{cid}"><path d="{shape}"/></clipPath>')
            out.append(P(shape, fill="#FBF6EA", stroke=None))
            out.append(f'<g clip-path="url(#{cid})">'
                       + C(cx + look, y - 0.5, 7.6, fill=IRIS, stroke=None)
                       + C(cx + look, y - 0.5, 3.8, fill="#1C1214", stroke=None)
                       + C(cx + look + 2.6, y - 3.4, 2.2, fill="#FFFFFF", stroke=None)
                       + C(cx + look - 2.4, y + 2.2, 0.9, fill="#FFFFFF", stroke=None, op=0.8)
                       + "</g>")
            out.append(L(f"M{cx-14},{y+0.5} Q{cx},{y-14.5} {cx+14},{y-0.8}", 3.0))
            out.append(L(f"M{cx+12},{y-2} L{cx+15.5},{y-4.5}", 1.6))
            out.append(L(f"M{cx-7},{y+5.2} Q{cx},{y+7.5} {cx+7},{y+4.6}", 1.0, op=0.55))
    elif expr == "joyful":
        for cx in (lx, rx_):
            out.append(L(f"M{cx-10},{y+2} Q{cx},{y-9} {cx+10},{y+2}", 2.8))
            out.append(L(f"M{cx+9},{y-1} L{cx+13},{y-4}", 1.4))
    else:  # humming: soft closed lids
        for cx in (lx, rx_):
            out.append(L(f"M{cx-10},{y-1} Q{cx},{y+6} {cx+10},{y-1}", 2.6))
            out.append(L(f"M{cx-6},{y+4} L{cx-7},{y+7}", 1.1, op=0.7))
            out.append(L(f"M{cx+2},{y+5} L{cx+2},{y+8}", 1.1, op=0.7))
    # brows
    brows = {
        "neutral": ("M167,236 Q179,230 191,235", "M209,235 Q221,230 233,236"),
        "curious": ("M167,232 Q179,223 191,230", "M209,236 Q221,232 233,237"),
        "determined": ("M167,232 Q180,234 192,240", "M208,240 Q220,234 233,232"),
        "joyful": ("M167,233 Q179,226 191,232", "M209,232 Q221,226 233,233"),
        "humming": ("M167,235 Q179,231 191,235", "M209,235 Q221,231 233,235"),
    }[expr]
    for b in brows:
        out.append(L(b, 3.6, stroke=HAIR))
    return "".join(out)


def mouth_front(expr):
    if expr == "joyful":
        return (P("M186,280 Q200,283 214,280 Q210,298 200,299 Q190,298 186,280 Z", fill="#6E2A26", sw=2.0)
                + P("M192,292 Q200,286 208,292 Q204,298 200,298 Q196,298 192,292 Z", fill="#C8605A", stroke=None)
                + P("M188,281 Q200,285 212,281 L211,284 Q200,288 189,284 Z", fill="#FBF6EA", stroke=None))
    if expr == "curious":
        return E(201, 286, 3.6, 4.4, fill="#5A2422", sw=1.6)
    if expr == "determined":
        return L("M191,287 Q200,284 209,287", 2.2) + L("M209,287 L211,285", 1.4)
    if expr == "humming":
        return L("M194,284 Q200,288 206,284", 2.0) + E(200, 286, 2.2, 1.6, fill="#5A2422", stroke=None, op=0.8)
    return L("M192,283 Q200,289 208,283", 2.2)


def head_front(expr="neutral", uid="a"):
    o = []
    # back hair cloud
    back = scallop(200, 224, 66, 62, 140, 400, 15, bump=0.42)
    o.append(P(back + " Q200,300 149.4,263.9 Z", fill=HAIR, sw=2.4))
    # ears
    for x in (148, 252):
        o.append(E(x, 256, 6.5, 10, fill=SKIN, sw=2.0))
        o.append(L(f"M{x + (2 if x < 200 else -2)},{250} Q{x},{256} {x + (2 if x < 200 else -2)},{262}", 1.1, op=0.6))
    # neck
    o.append(P("M187,288 L189,326 L211,326 L213,288 Z", fill=SKIN, sw=2.2))
    o.append(S("M187,292 Q200,308 213,292 L213,306 Q200,316 187,306 Z", SKIN_SH, 0.75))
    # face
    face = "M151,226 C149,254 157,280 177,294 C188,302 212,302 223,294 C243,280 251,254 249,226 C247,200 230,186 200,186 C170,186 153,200 151,226 Z"
    o.append(P(face, fill=SKIN, sw=2.5))
    o.append(S("M233,206 C250,226 251,262 237,285 C231,292 226,296 220,298 C238,278 241,242 233,206 Z", SKIN_SH, 0.6))
    o.append(S("M150,236 Q200,254 250,236 L250,248 Q200,262 150,248 Z", SKIN_SH, 0.28))
    o.append(E(169, 272, 9, 5, fill=BLUSH, stroke=None, op=0.38))
    o.append(E(231, 272, 9, 5, fill=BLUSH, stroke=None, op=0.38))
    o.append(eyes_front(expr, uid))
    o.append(L("M199,262 Q196,270 200,272.5 Q204,273 206,270", 1.7))
    o.append(mouth_front(expr))
    # fringe curls (front)
    fringe_edge = "M146,240 Q150,252 162,229 Q169,243 178,226 Q186,240 193,222 Q201,238 209,224 Q218,239 224,223 Q233,240 239,229 Q249,250 254,240"
    o.append(P(fringe_edge + " L252,214 C248,188 230,176 200,176 C170,176 152,188 148,214 Z", fill=HAIR, stroke=None))
    o.append(L(fringe_edge, 2.4))
    # curl texture + sand dust
    for (x, y, r) in [(170, 205, 7), (196, 196, 8), (226, 204, 7), (160, 176, 6), (238, 178, 6), (208, 166, 7), (184, 170, 6), (145, 214, 6), (256, 214, 6)]:
        o.append(L(f"M{x-r},{y} A{r},{r} 0 1 1 {x+r*0.6},{y+r*0.7}", 1.5, stroke=HAIR_HI, op=0.9))
    for (x, y) in [(176, 212), (214, 186), (247, 196), (156, 196), (232, 168), (190, 160), (204, 214), (165, 226), (240, 224)]:
        o.append(C(x, y, 1.4, fill=DUST, stroke=None, op=0.95))
    # goggles pushed up on the curls
    o.append(P("M137,206 Q200,182 263,206 L262,214 Q200,192 138,214 Z", fill=LEATH, sw=1.8))
    for cx in (180, 220):
        o.append(C(cx, 192, 17, fill=COPPER, sw=2.2))
        o.append(S(f"M{cx+4},{176} A17,17 0 0 1 {cx+12},{204} A14,14 0 0 0 {cx+4},{178} Z", COPPER_SH, 0.7))
        o.append(C(cx, 192, 11.5, fill=LENS, sw=1.8))
        o.append(L(f"M{cx-6},{186} Q{cx-3},{182} {cx+1},{182}", 1.8, stroke="#FFFFFF", op=0.85))
        for a in (0, 90, 180, 270):
            import math
            rx, ry = cx + 14.5 * math.cos(math.radians(a + 45)), 192 + 14.5 * math.sin(math.radians(a + 45))
            o.append(C(round(rx, 1), round(ry, 1), 1.3, fill=BRASS_HI, stroke=None))
    o.append(P("M196,190 Q200,186 204,190", sw=3, stroke=COPPER_SH))
    # the crack (his left lens)
    o.append(L("M213,184 L218,190 L215,193 L222,198 L220,201 L226,203", 1.3))
    o.append(L("M218,190 L224,188", 1.0))
    return "".join(o)


# ======================================================================
#  DIAPASON (tuning-fork staff)
# ======================================================================
def diapason(x, top, bottom, grip=(450, 520), charm=True):
    o = []
    # tines
    for dx in (-13, 13):
        o.append(P(f"M{x+dx-3.2},{top+120} L{x+dx-3.2},{top+6} Q{x+dx},{top-3} {x+dx+3.2},{top+6} L{x+dx+3.2},{top+120} Z", fill=BRASS, sw=2.0))
        o.append(S(f"M{x+dx+0.6},{top+8} L{x+dx+3.2},{top+8} L{x+dx+3.2},{top+120} L{x+dx+0.6},{top+120} Z", BRASS_SH, 0.6))
        for t in range(5):
            yy = top + 22 + t * 20
            o.append(L(f"M{x+dx-3},{yy} L{x+dx+1},{yy}", 1.1))
    # U yoke
    o.append(P(f"M{x-16.2},{top+118} Q{x-16},{top+146} {x},{top+148} Q{x+16},{top+146} {x+16.2},{top+118} L{x+9.8},{top+118} Q{x+9},{top+138} {x},{top+139} Q{x-9},{top+138} {x-9.8},{top+118} Z", fill=BRASS, sw=2.0))
    # shaft
    o.append(P(f"M{x-3.6},{top+148} L{x-3.6},{bottom-18} L{x},{bottom} L{x+3.6},{bottom-18} L{x+3.6},{top+148} Z", fill=BRASS, sw=2.0))
    o.append(S(f"M{x+0.8},{top+150} L{x+3.6},{top+150} L{x+3.6},{bottom-18} L{x+0.8},{bottom-8} Z", BRASS_SH, 0.6))
    o.append(P(f"M{x-5},{bottom-24} L{x+5},{bottom-24} L{x+4},{bottom-16} L{x-4},{bottom-16} Z", fill=COPPER, sw=1.6))
    # knob
    o.append(C(x, top + 152, 8.5, fill=BRASS, sw=2.0))
    o.append(L(f"M{x-8},{top+152} Q{x},{top+156} {x+8},{top+152}", 1.2))
    o.append(C(x - 2.8, top + 149, 2.2, fill=BRASS_HI, stroke=None))
    # leather grip
    g0, g1 = grip
    o.append(P(f"M{x-5},{g0} L{x+5},{g0} L{x+5},{g1} L{x-5},{g1} Z", fill=LEATH, sw=1.8))
    for yy in range(g0 + 6, g1, 9):
        o.append(L(f"M{x-5},{yy+3} L{x+5},{yy-3}", 1.1, op=0.8))
    if charm:
        o.append(L(f"M{x+5},{top+158} Q{x+12},{top+172} {x+14},{top+186}", 1.3))
        o.append(crystal(x + 14, top + 200, 0.95))
    return "".join(o)


def the_glass(cx, top, s=1.0):
    """Kairo's hourglass-lantern life meter."""
    o = []
    w, h = 13 * s, 40 * s
    o.append(f'<g filter="url(#glow)">{C(cx, top + h/2, 16*s, fill=DUST, stroke=None, op=0.55)}</g>')
    # bulbs
    up = f"M{cx-w+2},{top+5*s} Q{cx-w+1},{top+15*s} {cx-2*s},{top+h/2} L{cx+2*s},{top+h/2} Q{cx+w-1},{top+15*s} {cx+w-2},{top+5*s} Z"
    dn = f"M{cx-w+2},{top+h-5*s} Q{cx-w+1},{top+h-15*s} {cx-2*s},{top+h/2} L{cx+2*s},{top+h/2} Q{cx+w-1},{top+h-15*s} {cx+w-2},{top+h-5*s} Z"
    o.append(P(up, fill="#EAF6F2", sw=1.5))
    o.append(P(dn, fill="#EAF6F2", sw=1.5))
    o.append(P(f"M{cx-w+3},{top+h-6*s} Q{cx},{top+h-15*s} {cx+w-3},{top+h-6*s} Z", fill=DUST, stroke=None))
    o.append(P(f"M{cx-6*s},{top+13*s} Q{cx},{top+17*s} {cx+6*s},{top+13*s} L{cx+1.5*s},{top+h/2-1} L{cx-1.5*s},{top+h/2-1} Z", fill=DUST, stroke=None))
    o.append(L(f"M{cx},{top+h/2} L{cx},{top+h-12*s}", 1.0, stroke="#B88A2E"))
    # crack
    o.append(L(f"M{cx+w-5},{top+8*s} L{cx+w-8},{top+12*s} L{cx+w-6},{top+15*s}", 0.9))
    # frame
    o.append(P(f"M{cx-w-2},{top} L{cx+w+2},{top} L{cx+w+2},{top+5*s} L{cx-w-2},{top+5*s} Z", fill=BRASS, sw=1.6))
    o.append(P(f"M{cx-w-2},{top+h-5*s} L{cx+w+2},{top+h-5*s} L{cx+w+2},{top+h} L{cx-w-2},{top+h} Z", fill=BRASS, sw=1.6))
    for dx in (-w, w):
        o.append(L(f"M{cx+dx},{top+5*s} L{cx+dx},{top+h-5*s}", 2.2, stroke=BRASS_SH))
    o.append(L(f"M{cx},{top} L{cx},{top-6*s}", 1.6))
    o.append(C(cx, top - 8 * s, 3 * s, fill="none", stroke=BRASS_SH, sw=1.6))
    return "".join(o)


# ======================================================================
#  BODY — FRONT (also mirrored for the back view)
# ======================================================================
HEAD_T = 'transform="translate(200 331) scale(1.08) translate(-200 -326)"'


def scarf_roll_front():
    o = [P("M158,326 C170,312 230,312 242,326 C250,336 246,350 236,354 C218,362 182,362 164,354 C154,350 150,336 158,326 Z", fill=SCARF, sw=2.5),
         S("M206,354 C220,354 234,352 240,344 C246,336 246,330 242,326 C246,340 240,350 226,356 C218,358 210,358 206,354 Z", SCARF_SH, 0.6),
         L("M164,334 C182,344 216,346 238,334", 1.3, op=0.6),
         L("M170,346 C186,352 212,353 232,346", 1.1, op=0.45)]
    for bx in (172, 188, 204, 220):
        o.append(bell(bx, 354 + (2 if bx in (188, 204) else 0), 2.6))
    return "".join(o)


def streaming_tail_front():
    o = [P("M246,338 C276,342 300,352 318,372 C334,390 340,408 352,428 L340,436 C330,420 326,410 314,398 C298,382 282,374 252,368 Z", fill=SCARF, sw=2.3),
         S("M262,366 C288,372 306,384 322,404 L340,436 C330,420 322,408 308,396 C292,382 278,376 256,372 Z", SCARF_SH, 0.55),
         L("M270,352 C292,360 306,372 318,388", 1.2, op=0.5)]
    for (bx, by) in [(338, 444), (346, 441), (354, 436)]:
        o.append(L(f"M{bx},{by-8} L{bx},{by-3}", 1.0))
        o.append(bell(bx, by, 3.6))
    return "".join(o)


def body_front(back=False):
    o = [streaming_tail_front(), diapason(108, 30, 828, grip=(458, 512))]
    # legs / trousers (baggy, rolled at the calf)
    o.append(P("M166,588 C163,640 167,690 170,738 L198,738 C199,690 199,640 199,588 Z", fill=TROUS, sw=2.3))
    o.append(P("M201,588 C201,640 201,690 202,738 L230,738 C233,690 237,640 234,588 Z", fill=TROUS, sw=2.3))
    o.append(S("M187,600 L199,600 C199,650 199,700 198,736 L190,736 C192,700 190,650 187,600 Z", TROUS_SH, 0.5))
    o.append(S("M220,600 L234,600 C236,650 232,700 230,736 L222,736 C226,700 224,650 220,600 Z", TROUS_SH, 0.5))
    o.append(L("M180,650 Q186,660 181,672", 1.1, op=0.6))
    o.append(L("M218,650 Q213,660 219,672", 1.1, op=0.6))
    o.append(L("M176,700 Q184,706 186,716", 1.0, op=0.5))
    o.append(L("M224,700 Q216,706 214,716", 1.0, op=0.5))
    o.append(P("M167,730 L199,730 L200,752 L166,752 Z", fill=TROUS, sw=2.1))
    o.append(P("M201,730 L233,730 L234,752 L200,752 Z", fill=TROUS, sw=2.1))
    o.append(L("M167,741 L199,741", 1.0, op=0.6))
    o.append(L("M201,741 L233,741", 1.0, op=0.6))
    o.append(P("M172,752 L194,752 L193,806 L175,806 Z", fill=WRAP, sw=2.0))
    o.append(P("M206,752 L228,752 L225,806 L207,806 Z", fill=WRAP, sw=2.0))
    o.append(wraps(172, 194, 754, 806, 6))
    o.append(wraps(206, 228, 754, 806, 6, lean=-1))
    o.append(S("M186,752 L194,752 L193,806 L187,806 Z", WRAP_SH, 0.55))
    o.append(S("M220,752 L228,752 L225,806 L219,806 Z", WRAP_SH, 0.55))
    if back:  # heels
        o.append(P("M174,800 C170,812 170,824 174,830 L194,831 C197,822 196,810 193,800 Z", fill=WRAP, sw=2.1))
        o.append(P("M207,800 C204,810 203,822 206,831 L226,830 C230,824 230,812 226,800 Z", fill=WRAP, sw=2.1))
        o.append(P("M173,828 L195,829 L195,833 L172,832 Z", fill=LEATH, sw=1.4))
        o.append(P("M205,829 L227,828 L228,832 L205,833 Z", fill=LEATH, sw=1.4))
    else:
        o.append(P("M174,802 C166,808 158,818 160,827 C170,832 186,831 195,829 C196,818 195,808 193,802 Z", fill=WRAP, sw=2.1))
        o.append(P("M207,802 C205,808 204,818 205,829 C214,831 230,832 240,827 C242,818 234,808 226,802 Z", fill=WRAP, sw=2.1))
        o.append(P("M160,826 C170,831 186,831 195,829 L195,832 C186,835 168,835 159,830 Z", fill=LEATH, sw=1.5))
        o.append(P("M205,829 C214,831 230,831 240,826 L241,830 C232,835 214,835 205,832 Z", fill=LEATH, sw=1.5))
        o.append(L("M168,813 Q178,817 192,811", 1.1, op=0.7))
        o.append(L("M208,811 Q222,817 232,813", 1.1, op=0.7))
        o.append(L("M176,806 L190,824", 1.2, stroke=LEATH, op=0.9))
        o.append(L("M224,806 L210,824", 1.2, stroke=LEATH, op=0.9))
    # coat skirt panels
    o.append(P("M156,466 L198,466 L194,600 C172,606 148,602 128,594 Z", fill=COAT, sw=2.4))
    o.append(P("M202,466 L244,466 L272,594 C252,602 228,606 206,600 Z", fill=COAT, sw=2.4))
    o.append(S("M226,470 L244,470 L272,594 C262,598 252,600 244,601 Z", COAT_SH, 0.6))
    o.append(S("M180,470 L198,470 L194,600 C188,602 182,603 176,603 Z", COAT_SH, 0.35))
    o.append(L("M172,480 Q168,540 156,596", 1.1, op=0.5))
    o.append(L("M222,480 Q232,540 248,598", 1.1, op=0.5))
    if back:
        o.append(P("M214,520 L240,517 L243,545 L217,548 Z", fill=PATCH, sw=1.7))
        o.append(L("M218,522 L237,520 L239,542 L220,544 Z", 0.9, op=0.7, stroke=LEATH))
    else:
        o.append(P("M146,540 L170,537 L172,563 L148,566 Z", fill=PATCH, sw=1.7))
        o.append(L("M150,542 L168,540 L170,560 L151,562 Z", 0.9, op=0.7, stroke=LEATH))
        o.append(P("M236,560 L254,556 L258,574 L240,578 Z", fill=PATCH2, sw=1.6))
    # torso
    o.append(P("M146,350 C152,344 170,338 186,334 L214,334 C230,338 248,344 254,350 L250,404 L245,462 L155,462 L150,404 Z", fill=COAT, sw=2.5))
    o.append(S("M222,338 C236,342 248,346 254,350 L250,404 L245,462 L228,462 C236,420 236,380 222,338 Z", COAT_SH, 0.6))
    if back:
        o.append(L("M200,350 L200,456", 1.2, op=0.6))
        o.append(L("M162,372 Q200,384 238,372", 1.0, op=0.45))
    else:
        o.append(L("M205,344 L206,458", 1.6))
        for yy in (380, 410, 440):
            o.append(C(212, yy, 3.4, fill=BRASS, sw=1.4))
    # satchel strap
    o.append(P("M160,348 L170,344 L250,468 L240,474 Z", fill=LEATH, sw=1.8))
    o.append(L("M166,352 L244,468", 0.9, op=0.5, stroke=BRASS_HI))
    # belt
    o.append(P("M153,456 L247,456 L247,470 L153,470 Z", fill=LEATH, sw=2.0))
    if not back:
        o.append(P("M193,455 L207,455 L207,471 L193,471 Z", fill=BRASS, sw=1.6))
        o.append(P("M197,459 L203,459 L203,467 L197,467 Z", fill=LEATH_SH, stroke=None))
    # satchel (wicker pouch, left hip)
    o.append(P("M230,466 L262,464 C266,480 266,504 258,516 L236,518 C228,506 228,482 230,466 Z", fill=WICK, sw=2.1))
    for yy in (476, 488, 500, 510):
        o.append(L(f"M{232},{yy} Q{247},{yy+3} {263},{yy-1}", 1.0, op=0.65))
    for xx in (238, 246, 254):
        o.append(L(f"M{xx},{468} L{xx+1},{516}", 0.8, op=0.45))
    if not back:
        o.append(P("M228,462 L264,460 L264,474 Q247,480 228,476 Z", fill=WICK_SH, sw=1.8))
        o.append(C(247, 474, 3, fill=BRASS, sw=1.2))
        o.append(the_glass(170, 478, 0.95))
    # left arm (viewer right), relaxed
    o.append(P("M250,350 C264,364 270,396 272,428 C274,452 274,474 274,492 L250,494 C250,472 249,450 247,430 C245,406 240,382 236,364 Z", fill=COAT, sw=2.4))
    o.append(S("M262,372 C268,398 272,428 274,492 L264,493 C264,460 264,420 262,372 Z", COAT_SH, 0.6))
    o.append(P("M249,484 L275,482 L276,498 L249,500 Z", fill=COAT_HI, sw=2.0))
    if not back:
        o.append(P("M240,412 L256,410 L258,430 L242,432 Z", fill=PATCH, sw=1.5))
    o.append(P("M252,499 C250,510 252,522 258,528 C266,532 274,526 276,514 L275,499 Z", fill=WRAP, sw=2.1))
    o.append(P("M252,503 C248,508 248,514 252,516", fill=WRAP, sw=1.6))
    o.append(wraps(252, 275, 500, 518, 3, 1.0))
    # right arm (viewer left), holding the staff
    o.append(P("M150,350 C138,362 130,392 122,420 C116,440 108,452 101,466 L127,476 C133,462 141,446 147,428 C153,410 160,386 166,366 Z", fill=COAT, sw=2.4))
    o.append(S("M150,370 C146,392 140,414 134,432 C130,446 126,458 120,470 L127,476 C133,462 141,446 147,428 C152,412 156,394 158,376 Z", COAT_SH, 0.5))
    if back:
        o.append(P("M128,404 L144,408 L140,428 L124,424 Z", fill=PATCH2, sw=1.5))
    o.append(P("M99,462 L128,472 L124,484 L95,474 Z", fill=COAT_HI, sw=2.0))
    o.append(P("M97,476 C94,486 96,498 102,504 L120,505 C125,498 126,486 123,478 Z", fill=WRAP, sw=2.1))
    o.append(L("M101,484 L121,486", 1.1, op=0.7))
    o.append(L("M100,492 L121,494", 1.1, op=0.7))
    o.append(L("M102,499 L120,500", 1.1, op=0.7))
    o.append(P("M118,478 C126,476 130,482 126,488 L120,488 Z", fill=WRAP, sw=1.6))
    if not back:
        o.append(P("M226,334 C236,360 240,392 242,428 L226,432 C224,400 220,370 212,346 Z", fill=SCARF, sw=2.3))
        o.append(S("M232,350 C238,380 240,404 242,428 L234,430 C234,404 232,378 226,354 Z", SCARF_SH, 0.6))
        o.append(P("M226,428 L242,426 L244,438 L224,440 Z", fill=SCARF_HI, sw=1.6))
        for i, bx in enumerate((227, 233, 239)):
            o.append(L(f"M{bx},{440} L{bx},{446}", 1.0))
            o.append(bell(bx, 450 + (i % 2) * 3, 3.4))
    return "".join(o)


def head_back():
    o = []
    o.append(P("M187,288 L189,326 L211,326 L213,288 Z", fill=SKIN, sw=2.2))
    o.append(S("M187,288 L213,288 L212,304 Q200,300 188,304 Z", SKIN_SH, 0.6))
    for x in (148, 252):
        o.append(E(x, 256, 6.5, 10, fill=SKIN, sw=2.0))
    top = scallop(200, 224, 66, 62, 140, 400, 15, bump=0.42)
    nape = " Q252,280 240,284 Q236,296 224,292 Q220,304 208,298 Q200,308 192,298 Q180,304 176,292 Q164,296 160,284 Q148,280 149.4,263.9 Z"
    o.append(P(top + nape, fill=HAIR, sw=2.4))
    for (x, y, r) in [(170, 205, 7), (196, 196, 8), (226, 204, 7), (160, 176, 6), (238, 178, 6), (208, 166, 7), (184, 170, 6),
                      (182, 250, 7), (214, 248, 7), (198, 272, 6), (165, 240, 6), (234, 236, 6)]:
        o.append(L(f"M{x-r},{y} A{r},{r} 0 1 1 {x+r*0.6},{y+r*0.7}", 1.5, stroke=HAIR_HI, op=0.9))
    for (x, y) in [(176, 212), (214, 186), (247, 196), (156, 196), (232, 168), (190, 160), (204, 230), (188, 262), (222, 262), (170, 250)]:
        o.append(C(x, y, 1.4, fill=DUST, stroke=None, op=0.95))
    o.append(P("M136,206 Q200,224 264,206 L264,215 Q200,233 136,215 Z", fill=LEATH, sw=1.8))
    o.append(P("M194,214 L206,214 L206,226 L194,226 Z", fill=BRASS, sw=1.4))
    o.append(L("M197,220 L203,220", 1.2))
    return "".join(o)


def front():
    o = [ground_shadow(196, 832, 92), body_front(False), G(head_front("neutral", "f"), HEAD_T), scarf_roll_front()]
    return svg((40, 10, 340, 840), "".join(o), seed=3)


def back():
    mirror = 'transform="matrix(-1 0 0 1 400 0)"'
    o = [ground_shadow(204, 832, 92), G(body_front(True), mirror), G(head_back(), HEAD_T), G(scarf_roll_front(), mirror)]
    return svg((20, 10, 340, 840), "".join(o), seed=5)


# ======================================================================
#  SIDE VIEW (facing right)
# ======================================================================
def head_side(expr="neutral"):
    o = []
    back_hair = scallop(192, 224, 60, 62, 300, 112, 14, bump=0.42)
    o.append(P(back_hair + " Q172,292 186,298 Q194,302 198,296 L236,206 Z", fill=HAIR, sw=2.4))
    o.append(P("M192,286 L194,326 L216,326 L219,292 Z", fill=SKIN, sw=2.2))
    o.append(S("M196,294 Q208,306 219,296 L218,310 Q206,314 195,306 Z", SKIN_SH, 0.7))
    face = ("M200,190 C222,186 240,198 243,222 C244,230 245,238 246,242 C249,250 254,258 256,263 C257,267 253,269 248,269 "
            "C249,274 248,278 246,281 C248,285 246,289 242,290 C242,296 238,301 230,303 C220,305 208,300 200,292 L186,276 L184,220 Z")
    o.append(P(face, fill=SKIN, sw=2.5))
    o.append(S("M200,262 C204,280 214,296 230,302 C220,305 208,300 200,292 L190,280 Z", SKIN_SH, 0.6))
    o.append(E(228, 272, 8, 5, fill=BLUSH, stroke=None, op=0.4))
    # eye
    sh = "M224,245 Q233,241.5 239,249 Q234,256 225,254 Z"
    o.append(f'<clipPath id="eyeS"><path d="{sh}"/></clipPath>')
    o.append(P(sh, fill="#FBF6EA", stroke=None))
    o.append('<g clip-path="url(#eyeS)">' + C(234.5, 249.5, 6, fill=IRIS, stroke=None) + C(235.5, 249.5, 3, fill="#1C1214", stroke=None)
             + C(237, 247, 1.7, fill="#FFFFFF", stroke=None) + "</g>")
    o.append(L("M222,245 Q232,239 240,248", 3.0))
    o.append(L("M239,247.5 L243,245", 1.5))
    o.append(L("M226,256 Q232,257 236,255", 1.0, op=0.5))
    o.append(L("M221,233 Q231,228 241,233", 3.6, stroke=HAIR))
    o.append(L("M249,264 Q252,265.5 251,268", 1.3))
    o.append(L("M239,286 Q243,287.5 246,285", 1.9))
    # front / top hair (fringe overhang + temple)
    edge = "M246,214 Q242,228 234,214 Q230,230 222,216 Q216,232 210,220 Q212,238 204,240 Q209,252 199,258"
    o.append(P(edge + " L182,272 L178,206 L178,168 Q212,156 238,174 Q250,190 246,214 Z", fill=HAIR, stroke=None))
    o.append(L(edge, 2.4))
    o.append(E(193, 259, 8, 12, fill=SKIN, sw=2.0))
    o.append(L("M195,252 Q189,258 194,266", 1.2, op=0.7))
    for (x, y, r) in [(160, 210, 7), (176, 186, 7), (150, 240, 6), (204, 176, 7), (168, 262, 6), (222, 192, 6), (186, 230, 5)]:
        o.append(L(f"M{x-r},{y} A{r},{r} 0 1 1 {x+r*0.6},{y+r*0.7}", 1.5, stroke=HAIR_HI, op=0.9))
    for (x, y) in [(172, 200), (196, 170), (150, 222), (214, 204), (162, 246), (230, 180), (184, 248)]:
        o.append(C(x, y, 1.4, fill=DUST, stroke=None, op=0.95))
    # goggles from the side
    o.append(P("M226,186 Q190,190 156,208 L158,217 Q192,200 226,197 Z", fill=LEATH, sw=1.8))
    o.append(E(230, 190, 8, 17, fill=COPPER, sw=2.2, rot=-12))
    o.append(E(235, 189, 3.5, 13, fill=LENS, sw=1.6, rot=-12))
    o.append(S("M226,176 Q233,190 228,205 L232,206 Q238,190 231,175 Z", COPPER_SH, 0.6))
    return "".join(o)


def side():
    o = [ground_shadow(214, 832, 80)]
    # streaming tail
    o.append(P("M190,330 C160,334 128,344 104,364 C84,380 72,400 60,424 L74,431 C84,410 96,394 112,382 C134,366 162,360 194,356 Z", fill=SCARF, sw=2.3))
    o.append(S("M112,382 C96,394 84,410 74,431 L66,428 C78,404 90,388 106,374 C130,358 160,352 190,350 L194,356 C162,360 134,366 112,382 Z", SCARF_SH, 0.55))
    for (bx, by) in [(62, 436), (70, 439), (78, 438)]:
        o.append(L(f"M{bx},{by-8} L{bx},{by-3}", 1.0))
        o.append(bell(bx, by, 3.6))
    o.append(diapason(272, 30, 828, grip=(458, 512)))
    # far leg
    o.append(P("M192,588 C192,640 196,690 200,738 L226,738 C228,690 230,640 230,588 Z", fill=TROUS_SH, sw=2.2))
    o.append(P("M198,730 L228,730 L229,752 L197,752 Z", fill=TROUS_SH, sw=2.0))
    o.append(P("M202,752 L224,752 L223,806 L204,806 Z", fill=WRAP_SH, sw=2.0))
    o.append(P("M202,800 C201,812 201,822 202,830 L250,830 C252,821 244,813 234,809 C226,806 224,802 224,800 Z", fill=WRAP_SH, sw=2.0))
    o.append(P("M202,827 L251,827 L251,832 L202,832 Z", fill=LEATH_SH, sw=1.4))
    # near leg
    o.append(P("M176,588 C174,640 180,690 184,738 L212,738 C214,690 218,640 220,588 Z", fill=TROUS, sw=2.3))
    o.append(S("M206,600 L220,600 C218,650 214,700 212,736 L204,736 C208,700 210,650 206,600 Z", TROUS_SH, 0.5))
    o.append(L("M196,640 Q204,652 198,664", 1.1, op=0.6))
    o.append(L("M190,700 Q200,706 204,718", 1.0, op=0.5))
    o.append(P("M182,730 L214,730 L216,752 L181,752 Z", fill=TROUS, sw=2.1))
    o.append(L("M182,741 L215,741", 1.0, op=0.6))
    o.append(P("M187,752 L210,752 L209,806 L189,806 Z", fill=WRAP, sw=2.0))
    o.append(wraps(187, 210, 754, 806, 6))
    o.append(P("M186,800 C185,812 185,822 186,830 L240,830 C242,821 234,813 222,809 C214,806 211,802 210,800 Z", fill=WRAP, sw=2.1))
    o.append(P("M186,827 L241,827 L241,832 L186,832 Z", fill=LEATH, sw=1.4))
    o.append(L("M200,812 L226,822", 1.2, stroke=LEATH, op=0.9))
    o.append(L("M214,808 Q222,816 226,826", 1.1, op=0.6))
    # glass peeking past the coat front (far hip)
    # coat skirt
    o.append(P("M166,466 L240,466 L256,596 C226,604 180,604 146,596 Z", fill=COAT, sw=2.4))
    o.append(S("M222,470 L240,470 L256,596 C246,599 236,601 226,602 Z", COAT_SH, 0.5))
    o.append(L("M186,476 Q182,540 172,598", 1.1, op=0.5))
    o.append(L("M168,476 Q160,540 150,596", 1.4))
    o.append(P("M196,546 L218,543 L221,567 L199,570 Z", fill=PATCH, sw=1.6))
    # far arm holding the staff (behind torso)
    o.append(P("M224,368 C240,396 254,430 258,460 L282,456 C276,428 262,396 246,362 Z", fill=COAT_SH, sw=2.3))
    o.append(P("M256,456 L283,452 L286,467 L258,471 Z", fill=COAT, sw=2.0))
    o.append(P("M260,470 C257,480 258,494 262,500 L282,500 C287,494 288,482 285,472 Z", fill=WRAP, sw=2.1))
    o.append(L("M262,480 L284,482", 1.1, op=0.7))
    o.append(L("M262,488 L285,490", 1.1, op=0.7))
    o.append(L("M263,495 L283,496", 1.1, op=0.7))
    # torso
    o.append(P("M172,340 C186,332 214,332 226,336 C238,348 242,380 242,410 L240,462 L166,462 C162,420 162,380 168,350 Z", fill=COAT, sw=2.5))
    o.append(S("M226,336 C238,348 242,380 242,410 L240,462 L226,462 C232,420 234,380 226,336 Z", COAT_SH, 0.5))
    for yy in (380, 410, 440):
        o.append(C(236, yy, 3.2, fill=BRASS, sw=1.3))
    # strap across chest
    o.append(P("M234,356 L242,362 L212,470 L203,468 Z", fill=LEATH, sw=1.8))
    # belt
    o.append(P("M164,456 L242,456 L242,470 L164,470 Z", fill=LEATH, sw=2.0))
    o.append(P("M234,455 L245,455 L245,471 L234,471 Z", fill=BRASS, sw=1.5))
    # satchel
    o.append(P("M186,466 L220,464 C224,480 224,504 216,516 L192,518 C184,506 184,482 186,466 Z", fill=WICK, sw=2.1))
    for yy in (476, 488, 500, 510):
        o.append(L(f"M{188},{yy} Q{204},{yy+3} {221},{yy-1}", 1.0, op=0.65))
    for xx in (194, 202, 210):
        o.append(L(f"M{xx},{468} L{xx+1},{516}", 0.8, op=0.45))
    o.append(P("M184,462 L222,460 L222,474 Q204,480 184,476 Z", fill=WICK_SH, sw=1.8))
    o.append(C(204, 474, 3, fill=BRASS, sw=1.2))
    # near arm, relaxed
    o.append(P("M188,348 C206,346 216,368 216,396 C216,430 214,462 214,488 L190,490 C190,462 188,430 186,400 C184,380 180,360 188,348 Z", fill=COAT, sw=2.4))
    o.append(S("M206,360 C214,380 216,410 214,488 L206,489 C206,450 208,410 206,360 Z", COAT_SH, 0.55))
    o.append(P("M186,408 L204,406 L206,428 L188,430 Z", fill=PATCH2, sw=1.5))
    o.append(P("M188,480 L215,478 L216,494 L188,496 Z", fill=COAT_HI, sw=2.0))
    o.append(P("M191,495 C189,506 191,518 197,524 C205,528 213,522 215,510 L214,495 Z", fill=WRAP, sw=2.1))
    o.append(wraps(191, 214, 496, 514, 3, 1.0))
    # front scarf tail
    o.append(P("M222,346 C232,370 236,396 238,428 L224,432 C222,404 218,378 210,354 Z", fill=SCARF, sw=2.3))
    o.append(P("M224,428 L238,426 L240,438 L222,440 Z", fill=SCARF_HI, sw=1.6))
    for i, bx in enumerate((225, 231, 237)):
        o.append(L(f"M{bx},{440} L{bx},{446}", 1.0))
        o.append(bell(bx, 450 + (i % 2) * 3, 3.4))
    o.append(G(head_side(), 'transform="translate(204 331) scale(1.08) translate(-204 -326)"'))
    # scarf roll (side)
    o.append(P("M180,326 C194,314 224,316 236,330 C242,342 236,354 224,358 C208,362 190,358 182,352 C172,344 172,334 180,326 Z", fill=SCARF, sw=2.5))
    o.append(S("M224,358 C236,354 242,342 236,330 C242,346 236,356 222,360 Z", SCARF_SH, 0.6))
    o.append(L("M184,334 C200,344 222,344 234,336", 1.3, op=0.6))
    for bx in (192, 206, 220):
        o.append(bell(bx, 357, 2.6))
    return svg((40, 10, 340, 840), "".join(o), seed=4)


# ======================================================================
#  EXPRESSION BUSTS
# ======================================================================
def note(x, y, s=1.0, col="#2E9C94"):
    return (E(x, y, 4.2 * s, 3.2 * s, fill=col, stroke=INK, sw=1.2, rot=-20)
            + L(f"M{x + 3.8*s},{y - 1*s} L{x + 3.8*s},{y - 18*s}", 1.6)
            + L(f"M{x + 3.8*s},{y - 18*s} Q{x + 10*s},{y - 14*s} {x + 9*s},{y - 8*s}", 1.6))


def bust(expr):
    o = ['<defs><linearGradient id="fade" gradientUnits="userSpaceOnUse" x1="0" y1="340" x2="0" y2="392"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>'
         '<mask id="m"><rect x="0" y="0" width="400" height="420" fill="url(#fade)"/></mask></defs>']
    inner = [P("M140,360 C146,344 170,338 186,334 L214,334 C230,338 254,344 260,360 L266,420 L134,420 Z", fill=COAT, sw=2.5),
             S("M222,338 C236,342 250,346 258,356 L264,420 L236,420 C240,390 236,360 222,338 Z", COAT_SH, 0.6),
             P("M160,350 L170,344 L214,420 L202,420 Z", fill=LEATH, sw=1.8),
             G(head_front(expr, expr[:2]), HEAD_T), scarf_roll_front()]
    if expr == "humming":
        inner += [note(268, 214, 1.0), note(284, 186, 0.8), note(122, 236, 0.75)]
    o.append(f'<g mask="url(#m)">{"".join(inner)}</g>')
    return svg((112, 128, 176, 262), "".join(o), seed=7)


# ======================================================================
#  PROP CALLOUTS
# ======================================================================
def prop_diapason():
    return svg((-252, 74, 234, 78), G(diapason(108, 30, 828, grip=(458, 512)), 'transform="rotate(90)"'), seed=8)


def prop_glass():
    return svg((134, 452, 72, 76), the_glass(170, 470, 1.25), seed=9, rough=1.4)


def prop_goggles():
    g = head_front("neutral", "g")
    # isolate the goggles by drawing them on their own
    i = g.index('<path d="M137,206')
    return svg((132, 168, 136, 54), g[i:], seed=10, rough=1.4)


def prop_bells():
    o = [P("M180,300 C186,330 190,360 192,392 L172,396 C170,364 166,334 158,306 Z", fill=SCARF, sw=2.3),
         S("M184,316 C188,344 190,368 192,392 L182,394 C182,368 180,342 176,320 Z", SCARF_SH, 0.6),
         P("M172,392 L192,390 L194,404 L170,406 Z", fill=SCARF_HI, sw=1.6)]
    for i, bx in enumerate((173, 181, 189)):
        o.append(L(f"M{bx},{406} L{bx},{413}", 1.1))
        o.append(bell(bx, 418 + (i % 2) * 4, 4.6))
    return svg((150, 296, 56, 134), "".join(o), seed=11, rough=1.4)


if __name__ == "__main__":
    open("out/kairo_front.svg", "w").write(front())
    open("out/kairo_side.svg", "w").write(side())
    open("out/kairo_back.svg", "w").write(back())
    for e in ("curious", "determined", "joyful", "humming"):
        open(f"out/kairo_{e}.svg", "w").write(bust(e))
    open("out/kairo_prop_diapason.svg", "w").write(prop_diapason())
    open("out/kairo_prop_glass.svg", "w").write(prop_glass())
    open("out/kairo_prop_goggles.svg", "w").write(prop_goggles())
    open("out/kairo_prop_bells.svg", "w").write(prop_bells())
