"""SABLE — dune-skiff racer of the sand clans (female)."""
from common import *

SKIN, SKIN_SH, BLUSH, FRECK = "#C68E60", "#9C6B44", "#DB7A6A", "#8E5A38"
HAIR, HAIR_HI, HAIR_SH = "#2E2440", "#6A58A0", "#1E1830"
VEST, VEST_SH, VEST_HI = "#4A4585", "#332F62", "#6560A6"
GOLD, GOLD_SH, GOLD_HI = "#E3AE48", "#AE7C26", "#F6D488"
CREAM, CREAM_SH = "#EEE0C0", "#C9B48C"
VEIL, VEIL_SH = "#4F8F7E", "#356657"
LEATH, LEATH_SH = "#6B4630", "#4A2F20"
BRASS, BRASS_SH, BRASS_HI = "#D4A23F", "#9C7228", "#F4D58E"
WOOD, WOOD_SH, WOOD_HI = "#8E5C36", "#6A4226", "#AE7A4C"
WICK, WICK_SH = "#C9A062", "#94713D"
SHELL, SHELL_SH = "#EFE8F2", "#BFB2CC"
WELL = "#3FD6C9"
IRIS = "#5C7A34"
CX = 215  # body centre


# ======================================================================
#  HEAD — FRONT
# ======================================================================
def eyes_front(expr, uid):
    o = []
    lx, rx_, y = 194, 236, 250
    if expr == "joyful":
        for cx in (lx, rx_):
            o.append(L(f"M{cx-10},{y+2} Q{cx},{y-9} {cx+10},{y+2}", 2.8))
            o.append(L(f"M{cx + (11 if cx > 215 else -11)},{y} L{cx + (15 if cx > 215 else -15)},{y-3}", 1.5))
    else:
        lids = {"neutral": (0, 0), "curious": (0, 0), "determined": (0.38, 0.38), "smirk": (0.5, 0.12)}[expr]
        for i, cx in enumerate((lx, rx_)):
            cid = f"se{uid}{i}"
            shape = f"M{cx-12.5},{y} Q{cx},{y-13.5} {cx+12.5},{y} Q{cx},{y+9.5} {cx-12.5},{y} Z"
            look = {"curious": -1.2, "smirk": 1.6}.get(expr, 0.6)
            o.append(f'<clipPath id="{cid}"><path d="{shape}"/></clipPath>')
            o.append(P(shape, fill="#FBF6EA", stroke=None))
            lid = lids[i]
            o.append(f'<g clip-path="url(#{cid})">'
                     + C(cx + look, y - 0.5, 7.6, fill=IRIS, stroke=None)
                     + C(cx + look, y - 0.5, 3.6, fill="#14140F", stroke=None)
                     + C(cx + look + 2.6, y - 3.4, 2.2, fill="#FFFFFF", stroke=None)
                     + C(cx + look - 2.4, y + 2.2, 0.9, fill="#FFFFFF", stroke=None, op=0.8)
                     + (f'<rect x="{cx-14}" y="{y-14}" width="28" height="{3 + 14*lid*1.4:.1f}" fill="{SKIN}"/>' if lid else "")
                     + "</g>")
            ly = y - 14.5 + 14 * lid * 1.4
            o.append(L(f"M{cx-14},{y+0.5} Q{cx},{ly:.1f} {cx+14},{y-0.8}", 3.0))
            side = 1 if cx > 215 else -1
            o.append(L(f"M{cx + 12*side},{y-2} L{cx + 16.5*side},{y-5.5}", 1.7))
            o.append(L(f"M{cx + 9*side},{y-5} L{cx + 12.5*side},{y-9}", 1.5))
            o.append(L(f"M{cx-7},{y+5.2} Q{cx},{y+7.5} {cx+7},{y+4.6}", 1.0, op=0.55))
    brows = {
        "neutral": ("M182,233 Q194,227 206,231", "M224,231 Q236,227 248,233"),
        "curious": ("M182,229 Q194,220 206,226", "M224,226 Q236,220 248,229"),
        "determined": ("M182,230 Q195,233 207,238", "M223,238 Q235,233 248,230"),
        "joyful": ("M182,230 Q194,223 206,229", "M224,229 Q236,223 248,230"),
        "smirk": ("M182,235 Q194,233 206,236", "M224,229 Q236,219 248,226"),
    }[expr]
    for b in brows:
        o.append(L(b, 2.8, stroke=HAIR))
    return "".join(o)


def mouth_front(expr):
    if expr == "joyful":
        return (P("M201,281 Q215,284 229,281 Q225,298 215,299 Q205,298 201,281 Z", fill="#6E2A26", sw=2.0)
                + P("M207,292 Q215,286 223,292 Q219,298 215,298 Q211,298 207,292 Z", fill="#C8605A", stroke=None)
                + P("M203,282 Q215,286 227,282 L226,285 Q215,289 204,285 Z", fill="#FBF6EA", stroke=None))
    if expr == "curious":
        return E(216, 286, 3.0, 3.6, fill="#5A2422", sw=1.5)
    if expr == "determined":
        return L("M207,286 Q215,285 223,286", 2.2) + L("M206,286 L204,288", 1.2)
    if expr == "smirk":
        return (P("M204,285 Q216,291 230,278 Q226,290 216,292 Q208,291 204,285 Z", fill="#6E2A26", sw=1.9)
                + P("M209,287 Q218,289 227,282 L226,285 Q218,291 210,289 Z", fill="#FBF6EA", stroke=None)
                + L("M230,278 L233,276", 1.5) + L("M228,288 Q231,287 232,284", 1.1, op=0.6))
    return L("M207,284 Q215,289 224,283", 2.2)


def ponytail_front():
    o = [P("M240,170 C250,160 262,155 276,159 C306,170 326,206 330,250 C334,292 322,332 302,380 C304,352 306,326 302,300 C296,262 280,228 258,206 C252,200 246,194 242,188 Z", fill=HAIR, sw=2.4),
         S("M258,206 C280,228 296,262 302,300 C306,326 304,352 302,380 C316,350 326,318 328,288 C320,298 312,292 306,276 C298,254 282,230 258,206 Z", HAIR_SH, 0.6),
         L("M272,166 C298,176 314,206 318,244", 1.6, stroke=HAIR_HI, op=0.9),
         L("M282,196 C302,226 312,262 314,298", 1.4, stroke=HAIR_HI, op=0.8),
         L("M302,252 C308,282 308,318 306,350", 1.2, stroke=HAIR_HI, op=0.7)]
    for (a, b, c, d) in [((247, 164), (255, 160), (258, 199), (250, 196)), ((261, 158), (269, 157), (271, 210), (263, 206))]:
        o.append(P(f"M{a[0]},{a[1]} Q{(a[0]+b[0])/2},{a[1]-3} {b[0]},{b[1]} Q{b[0]+3},{(b[1]+c[1])/2} {c[0]},{c[1]} Q{(c[0]+d[0])/2},{c[1]+2} {d[0]},{d[1]} Q{d[0]+3},{(a[1]+d[1])/2} {a[0]},{a[1]} Z", fill=BRASS, sw=1.6))
        o.append(L(f"M{a[0]+3},{a[1]+3} Q{a[0]+6},{(a[1]+d[1])/2} {d[0]+3},{d[1]-3}", 1.1, stroke=BRASS_HI))
    return "".join(o)


def headband():
    o = []
    o.append(P("M163,212 Q215,176 267,212 L266,220 Q215,185 164,220 Z", fill=GOLD, sw=1.7))
    for k in range(1, 12):
        t = k / 12
        x = (1-t)**2*163 + 2*t*(1-t)*215 + t*t*267
        yy = (1-t)**2*216 + 2*t*(1-t)*180.5 + t*t*216
        o.append(L(f"M{x-2:.1f},{yy+3:.1f} L{x+2:.1f},{yy-3:.1f}", 1.0, stroke=GOLD_SH))
    o.append(C(254, 200, 7.5, fill=SHELL, sw=1.6))
    o.append(L("M250,197 Q254,193 258,197", 1.0, stroke=SHELL_SH))
    o.append(L("M249,201 Q254,197 259,201", 1.0, stroke=SHELL_SH))
    o.append(C(252, 197, 1.6, fill="#FFFFFF", stroke=None))
    return "".join(o)


def head_front(expr="neutral", uid="a", tail=True):
    o = []
    if tail:
        o.append(ponytail_front())
    # back hair cap (behind face)
    o.append(P("M160,262 C152,208 176,158 215,156 C254,156 278,208 270,262 L262,268 L168,268 Z", fill=HAIR, sw=2.4))
    # neck
    o.append(P("M204,288 L205,326 L225,326 L226,288 Z", fill=SKIN, sw=2.2))
    o.append(S("M204,292 Q215,306 226,292 L226,306 Q215,314 204,306 Z", SKIN_SH, 0.75))
    # ears + shell earrings
    for x in (167, 263):
        o.append(E(x, 254, 5.8, 9, fill=SKIN, sw=1.9))
    # face
    face = "M168,224 C166,252 174,278 194,293 C204,300 226,300 236,293 C256,278 264,252 262,224 C260,198 243,184 215,184 C187,184 170,198 168,224 Z"
    o.append(P(face, fill=SKIN, sw=2.5))
    o.append(S("M246,204 C262,224 264,262 250,284 C244,291 240,295 234,297 C252,276 254,240 246,204 Z", SKIN_SH, 0.55))
    o.append(E(186, 272, 8.5, 4.6, fill=BLUSH, stroke=None, op=0.38))
    o.append(E(244, 272, 8.5, 4.6, fill=BLUSH, stroke=None, op=0.38))
    # freckles + clan marks
    for (x, y) in [(205, 263), (209, 268), (201, 268), (221, 263), (225, 268), (229, 263), (213, 260)]:
        o.append(C(x, y, 1.0, fill=FRECK, stroke=None, op=0.75))
    for (x0, y0) in [(180, 264), (184, 270), (240, 262), (238, 268)]:
        d = 8 if x0 > 215 else 8
        o.append(L(f"M{x0},{y0} L{x0 + d},{y0 - 2}", 2.4, stroke=GOLD))
    o.append(eyes_front(expr, uid))
    o.append(L("M214,262 Q212,269 215,271 Q218,271.5 220,269.5", 1.6))
    o.append(mouth_front(expr))
    # side locks framing the face
    o.append(P("M170,214 C162,236 160,264 168,290 C171,276 174,256 180,238 Z", fill=HAIR, sw=2.2))
    o.append(P("M260,214 C268,236 270,264 262,290 C259,276 256,256 250,238 Z", fill=HAIR, sw=2.2))
    # cap + side-swept fringe
    fr = "M164,242 C160,200 184,168 215,166 C246,166 270,196 266,238 C262,216 252,205 242,202 C230,205 214,215 200,228 C190,236 182,240 176,247 L172,238 L166,249 Z"
    o.append(P(fr, fill=HAIR, sw=2.4))
    o.append(L("M236,176 C220,184 200,200 184,224", 1.5, stroke=HAIR_HI, op=0.85))
    o.append(L("M252,184 C240,190 226,200 214,212", 1.3, stroke=HAIR_HI, op=0.75))
    o.append(L("M190,176 C182,186 176,200 172,216", 1.3, stroke=HAIR_HI, op=0.7))
    o.append(headband())
    o.append(P("M244,186 C218,192 192,212 178,238 L171,254 C186,238 204,224 228,212 C236,206 242,200 248,194 Z", fill=HAIR, sw=2.2))
    o.append(L("M236,194 C214,204 196,220 182,240", 1.3, stroke=HAIR_HI, op=0.85))
    # earrings (after locks so they hang visibly)
    for x in (166, 264):
        o.append(L(f"M{x},{262} L{x},{268}", 1.1))
        o.append(P(f"M{x},{268} C{x-4},{274} {x-3},{280} {x},{282} C{x+3},{280} {x+4},{274} {x},{268} Z", fill=SHELL, sw=1.3))
    return "".join(o)


# ======================================================================
#  THE DUNECUTTER — a fallen minute-hand, ridden as a sand-skiff
# ======================================================================
def board(cx, sx=1.0, under=False, glow=True):
    def X(dx):
        return f"{cx + dx*sx:.1f}"
    o = []
    outer = (f"M{X(0)},248 L{X(24)},309 L{X(12)},318 C{X(18)},394 {X(31)},503 {X(31)},584 C{X(31)},662 {X(20)},727 {X(16)},760 "
             f"L{X(-16)},760 C{X(-20)},727 {X(-31)},662 {X(-31)},584 C{X(-31)},503 {X(-18)},394 {X(-12)},318 L{X(-24)},309 Z")
    inner = (f"M{X(0)},266 L{X(17)},308 L{X(6)},318 C{X(12)},394 {X(25)},503 {X(25)},584 C{X(25)},660 {X(15)},722 {X(11)},758 "
             f"L{X(-11)},758 C{X(-15)},722 {X(-25)},660 {X(-25)},584 C{X(-25)},503 {X(-12)},394 {X(-6)},318 L{X(-17)},308 Z")
    o.append(P(outer, fill=BRASS, sw=2.4))
    o.append(P(inner, fill=WOOD, sw=1.4))
    o.append(S(f"M{X(4)},300 L{X(6)},318 C{X(12)},394 {X(25)},503 {X(25)},584 C{X(25)},660 {X(15)},722 {X(11)},758 L{X(4)},758 Z", WOOD_SH, 0.45))
    if under:
        for dx in (-12, 0, 12):
            o.append(L(f"M{X(dx)},330 C{X(dx*1.6)},450 {X(dx*1.6)},650 {X(dx*0.9)},756", 1.0, op=0.5))
        o.append(P(f"M{X(-4)},640 L{X(4)},640 L{X(5)},748 L{X(-5)},748 Z", fill=BRASS_SH, sw=1.6))
    else:
        # Wellglass inlay
        if glow:
            o.append(f'<g filter="url(#glow)">{P(f"M{X(-3)},360 L{X(3)},360 L{X(3)},740 L{X(-3)},740 Z", fill=WELL, stroke=None, op=0.7)}</g>')
        o.append(P(f"M{X(-2.5)},360 L{X(2.5)},360 L{X(2.5)},740 L{X(-2.5)},740 Z", fill=WELL, sw=1.2))
        for yy in (420, 520, 620):
            o.append(P(f"M{X(0)},{yy-8} L{X(6)},{yy} L{X(0)},{yy+8} L{X(-6)},{yy} Z", fill="#A9F5EC", sw=1.2))
        # foot straps
        for yy in (548, 668):
            o.append(P(f"M{X(-30)},{yy} Q{X(0)},{yy-8} {X(30)},{yy} L{X(30)},{yy+12} Q{X(0)},{yy+4} {X(-30)},{yy+12} Z", fill=LEATH, sw=1.7))
            o.append(C(float(X(-24)), yy + 6, 1.8, fill=BRASS_HI, stroke=None))
            o.append(C(float(X(24)), yy + 6, 1.8, fill=BRASS_HI, stroke=None))
    # clock ticks along the rim
    for yy in range(380, 740, 34):
        o.append(L(f"M{X(-28 if yy>460 else -20)},{yy} L{X(-23 if yy>460 else -15)},{yy}", 1.1))
        o.append(L(f"M{X(28 if yy>460 else 20)},{yy} L{X(23 if yy>460 else 15)},{yy}", 1.1))
    # hub (the hand's pivot) with Wellglass core
    o.append(E(cx, 792, 34 * sx if sx < 1 else 34, 34, fill=BRASS, sw=2.4))
    o.append(E(cx, 792, 25 * (sx if sx < 1 else 1), 25, fill=WOOD, sw=1.5))
    if glow and not under:
        o.append(f'<g filter="url(#glow)">{C(cx, 792, 14, fill=WELL, stroke=None, op=0.8)}</g>')
    o.append(E(cx, 792, 11 * (sx if sx < 1 else 1), 11, fill=WELL if not under else BRASS_SH, sw=1.6))
    if not under:
        o.append(L(f"M{cx - 4*sx:.1f},{787} L{cx - 1*sx:.1f},{785}", 1.6, stroke="#FFFFFF"))
    for a in range(0, 360, 30):
        import math
        r0, r1 = 27, 32
        x0 = cx + r0 * math.cos(math.radians(a)) * (sx if sx < 1 else 1)
        y0 = 792 + r0 * math.sin(math.radians(a))
        x1 = cx + r1 * math.cos(math.radians(a)) * (sx if sx < 1 else 1)
        y1 = 792 + r1 * math.sin(math.radians(a))
        o.append(L(f"M{x0:.1f},{y0:.1f} L{x1:.1f},{y1:.1f}", 1.1))
    return "".join(o)


# ======================================================================
#  FRONT BODY (mirrored for the back)
# ======================================================================
HEAD_T = 'transform="translate(215 337) scale(1.08) translate(-215 -326)"'


def sash_tails_front():
    o = [P("M250,466 C276,476 300,496 320,522 C336,544 346,568 356,594 L342,600 C332,576 320,554 304,534 C288,514 270,500 248,490 Z", fill=GOLD, sw=2.2),
         S("M270,498 C290,512 304,528 318,548 C330,566 338,582 342,600 C332,576 320,554 304,534 C292,518 282,508 270,498 Z", GOLD_SH, 0.5),
         P("M252,478 C272,494 290,512 302,536 C310,552 314,566 318,580 L306,584 C302,566 296,552 288,538 C276,518 264,504 250,494 Z", fill=GOLD, sw=2.1),
         S("M290,540 C298,556 304,570 306,584 L318,580 C314,566 310,552 302,536 Z", GOLD_SH, 0.5)]
    for (x, y) in [(344, 604), (350, 602), (356, 599), (308, 588), (314, 586)]:
        o.append(L(f"M{x},{y-4} L{x+1},{y+6}", 1.4, stroke=GOLD_SH))
    return "".join(o)


def veil_front():
    o = [P("M180,318 C196,305 234,305 250,318 C260,330 254,346 238,350 C222,354 208,354 192,350 C176,346 170,330 180,318 Z", fill=VEIL, sw=2.4),
         S("M226,352 C240,350 254,344 254,330 C258,342 250,352 236,354 Z", VEIL_SH, 0.7),
         L("M186,328 C200,338 228,340 246,328", 1.3, op=0.55),
         L("M192,342 C206,348 226,348 240,340", 1.1, op=0.45),
         L("M204,344 C206,350 210,352 214,352", 1.0, op=0.4)]
    return "".join(o)


def body_front(back=False):
    o = [sash_tails_front()]
    o.append(board(110, under=back))
    # trousers (baggy, gathered into the boots)
    o.append(P("M180,476 C158,540 156,630 176,704 L212,704 C214,630 216,560 216,492 Z", fill=CREAM, sw=2.3))
    o.append(P("M214,492 C214,560 216,630 218,704 L254,704 C274,630 272,540 250,476 Z", fill=CREAM, sw=2.3))
    o.append(S("M200,500 L216,492 C214,560 212,624 210,704 L200,704 C204,630 204,560 200,500 Z", CREAM_SH, 0.5))
    o.append(S("M240,496 L250,476 C272,540 274,630 254,704 L244,704 C260,620 256,550 240,496 Z", CREAM_SH, 0.5))
    for (a, b) in [("M180,560 Q192,572 184,590", "M250,560 Q238,572 246,590"), ("M174,620 Q190,630 188,648", "M256,620 Q240,630 242,648"), ("M180,672 Q196,682 198,696", "M250,672 Q234,682 232,696"), ("M186,690 L190,700", "M244,690 L240,700")]:
        o.append(L(a, 1.1, op=0.55))
        o.append(L(b, 1.1, op=0.55))
    # boots
    if back:
        o.append(P("M178,696 L210,696 L208,808 C208,818 208,826 208,832 L176,832 C174,822 174,812 176,804 Z", fill=LEATH, sw=2.3))
        o.append(P("M220,696 L252,696 L254,804 C256,812 256,822 254,832 L222,832 C222,826 222,818 222,808 Z", fill=LEATH, sw=2.3))
    else:
        o.append(P("M178,696 L210,696 L208,806 C210,816 214,824 214,832 L168,832 C166,822 170,812 176,804 Z", fill=LEATH, sw=2.3))
        o.append(P("M220,696 L252,696 L254,804 C260,812 264,822 262,832 L216,832 C216,824 220,816 222,806 Z", fill=LEATH, sw=2.3))
    o.append(S("M198,698 L210,698 L208,806 C210,816 214,824 214,832 L204,832 C204,820 200,810 200,800 Z", LEATH_SH, 0.6))
    o.append(S("M240,698 L252,698 L254,804 C260,812 264,822 262,832 L252,832 C252,820 246,810 244,800 Z", LEATH_SH, 0.6))
    for (x0, x1) in [(178, 210), (220, 252)]:
        o.append(P(f"M{x0-2},{694} L{x1+2},{694} L{x1+2},{706} L{x0-2},{706} Z", fill=CREAM, sw=1.8))
        o.append(L(f"M{x0},{700} L{x1},{700}", 0.9, op=0.5))
        for yy in (774, 790):
            o.append(L(f"M{x0+1},{yy} L{x1-1},{yy+4}", 1.6, stroke=LEATH_SH))
        if not back:
            mx = (x0 + x1) / 2
            o.append(P(f"M{mx-11},{716} Q{mx},{710} {mx+11},{716} L{mx+10},{764} Q{mx},{770} {mx-10},{764} Z", fill=BRASS, sw=1.8))
            o.append(S(f"M{mx+2},{714} Q{mx+8},{714} {mx+11},{716} L{mx+10},{764} Q{mx+6},{767} {mx+2},{768} Z", BRASS_SH, 0.6))
            for yy in (722, 758):
                o.append(C(mx - 6, yy, 1.6, fill=BRASS_HI, stroke=None))
                o.append(C(mx + 6, yy, 1.6, fill=BRASS_HI, stroke=None))
    o.append(P("M166,830 L215,830 L215,835 L165,835 Z", fill=LEATH_SH, sw=1.4) if not back else "")
    o.append(P("M215,830 L264,830 L265,835 L215,835 Z", fill=LEATH_SH, sw=1.4) if not back else "")
    # sash band
    o.append(P("M178,456 C200,462 230,462 252,456 L254,482 C232,488 198,488 176,482 Z", fill=GOLD, sw=2.2))
    o.append(S("M232,460 C240,460 246,458 252,456 L254,482 C248,484 242,485 236,486 Z", GOLD_SH, 0.5))
    o.append(L("M180,468 C204,474 228,474 252,468", 1.0, op=0.5))
    # vest
    vest = "M180,334 C190,330 204,328 215,328 C226,328 240,330 250,334 C246,346 250,356 254,364 C250,400 250,432 252,462 L178,462 C180,432 180,400 176,364 C180,356 184,346 180,334 Z"
    o.append(P(vest, fill=VEST, sw=2.5))
    o.append(S("M232,332 C240,332 246,334 250,334 C246,346 250,356 254,364 C250,400 250,432 252,462 L236,462 C242,420 242,380 232,332 Z", VEST_SH, 0.6))
    if back:
        o.append(C(215, 400, 18, fill="none", stroke=GOLD, sw=2.2))
        o.append(P("M215,388 C224,394 224,406 215,412 C220,404 220,396 215,388 Z", fill=GOLD, sw=1.0))
        o.append(L("M215,378 L215,384 M215,416 L215,422 M193,400 L199,400 M231,400 L237,400", 1.6, stroke=GOLD))
        o.append(L("M180,446 L250,446", 1.6, stroke=GOLD))
    else:
        o.append(L("M230,334 C224,380 210,420 200,462", 2.0, stroke=GOLD))
        o.append(L("M230,334 C224,380 210,420 200,462", 0.0))
        for (x, y) in [(225, 366), (217, 398), (208, 430)]:
            o.append(P(f"M{x-6},{y-3} L{x+6},{y-3} L{x+6},{y+3} L{x-6},{y+3} Z", fill=BRASS, sw=1.3))
        o.append(L("M180,446 L250,446", 1.6, stroke=GOLD))
    o.append(L("M180,336 C186,346 182,356 178,364", 2.0, stroke=GOLD))
    o.append(L("M250,336 C244,346 248,356 252,364", 2.0, stroke=GOLD))
    # sash knot (left hip)
    if back:
        pass
    else:
        o.append(P("M236,462 C246,456 260,458 262,470 C264,482 252,488 240,484 C232,480 230,468 236,462 Z", fill=GOLD, sw=2.1))
        o.append(L("M240,468 Q248,472 256,468", 1.0, op=0.6))
    # right arm (viewer left) — holding the board's edge
    o.append(P("M180,336 C170,338 164,346 162,358 C158,380 152,400 148,420 C146,432 142,444 140,456 L156,460 C158,446 162,434 166,422 C172,402 178,382 184,362 Z", fill=SKIN, sw=2.3))
    o.append(S("M172,370 C168,390 162,410 158,428 C156,440 154,450 152,458 L156,460 C158,446 162,434 166,422 C172,402 178,382 182,366 Z", SKIN_SH, 0.55))
    o.append(P("M138,448 L158,452 L156,466 L136,462 Z", fill=WICK, sw=1.8))
    o.append(P("M134,462 C130,472 132,486 138,492 L154,494 C160,488 160,474 157,466 Z", fill=LEATH, sw=2.0))
    for yy in (474, 482, 489):
        o.append(L(f"M{136},{yy} L{157},{yy+1}", 1.0, op=0.6))
    o.append(P("M134,470 C130,474 130,480 134,482", fill=SKIN, sw=1.4))
    # left arm (viewer right) — hand on hip
    o.append(P("M250,336 C262,338 270,348 274,360 C282,380 292,396 296,408 C298,416 294,422 288,424 L276,428 C270,430 262,438 258,450 L244,446 C248,432 256,418 268,412 L278,406 C272,392 264,378 258,366 Z", fill=SKIN, sw=2.3))
    o.append(S("M262,372 C270,388 280,402 286,412 L276,418 C270,404 264,392 258,380 Z", SKIN_SH, 0.5))
    o.append(P("M262,418 L288,410 L294,426 L268,434 Z", fill=WICK, sw=1.8))
    for t in range(4):
        o.append(L(f"M{266 + t*6},{418 - t*2} L{270 + t*6},{432 - t*2}", 0.9, op=0.6))
    o.append(L("M265,426 L291,418", 0.9, op=0.6))
    o.append(P("M244,444 C238,452 238,464 246,468 L258,468 C262,460 262,452 258,448 Z", fill=LEATH, sw=2.0))
    o.append(veil_front())
    return "".join(o)


def head_back():
    o = []
    o.append(P("M204,288 L205,326 L225,326 L226,288 Z", fill=SKIN, sw=2.2))
    o.append(S("M204,288 L226,288 L226,302 Q215,298 204,302 Z", SKIN_SH, 0.6))
    for x in (167, 263):
        o.append(E(x, 254, 5.8, 9, fill=SKIN, sw=1.9))
        o.append(L(f"M{x},{262} L{x},{268}", 1.1))
        o.append(P(f"M{x},{268} C{x-4},{274} {x-3},{280} {x},{282} C{x+3},{280} {x+4},{274} {x},{268} Z", fill=SHELL, sw=1.3))
    o.append(P("M160,262 C152,208 176,158 215,156 C254,156 278,208 270,262 C262,280 240,292 215,292 C190,292 168,280 160,262 Z", fill=HAIR, sw=2.4))
    o.append(L("M215,170 C200,200 188,236 182,270", 1.4, stroke=HAIR_HI, op=0.8))
    o.append(L("M215,170 C230,200 242,236 248,270", 1.4, stroke=HAIR_HI, op=0.8))
    o.append(L("M215,170 C214,210 214,250 215,288", 1.2, stroke=HAIR_HI, op=0.6))
    # headband round the back with a knot
    o.append(P("M163,212 Q215,236 267,212 L266,220 Q215,244 164,220 Z", fill=GOLD, sw=1.7))
    o.append(P("M208,222 L222,222 L222,236 L208,236 Z", fill=GOLD, sw=1.4))
    o.append(P("M212,236 L206,252 L211,252 L215,238 Z", fill=GOLD, sw=1.2))
    o.append(P("M218,236 L224,252 L219,252 L215,238 Z", fill=GOLD, sw=1.2))
    # ponytail falling down the back, swaying left
    o.append(P("M204,170 C196,150 234,150 226,170 C232,200 226,240 214,280 C204,316 190,352 178,392 C176,370 178,346 184,320 C192,288 200,250 204,212 Z", fill=HAIR, sw=2.4))
    o.append(S("M214,280 C204,316 190,352 178,392 C176,370 178,346 184,320 C190,300 196,290 200,276 Z", HAIR_SH, 0.5))
    o.append(L("M214,190 C214,230 206,270 194,310", 1.4, stroke=HAIR_HI, op=0.85))
    o.append(L("M206,260 C198,296 188,336 182,370", 1.2, stroke=HAIR_HI, op=0.7))
    for (y0, x0, x1) in [(178, 202, 228), (198, 202, 228)]:
        o.append(P(f"M{x0},{y0} L{x1},{y0} L{x1},{y0+8} L{x0},{y0+8} Z", fill=BRASS, sw=1.5))
        o.append(L(f"M{x0+2},{y0+2.5} L{x1-2},{y0+2.5}", 1.0, stroke=BRASS_HI))
    return "".join(o)


def front():
    o = [ground_shadow(214, 834, 96), body_front(False), G(head_front("neutral", "f"), HEAD_T)]
    return svg((44, 120, 330, 726), "".join(o), seed=13)


def back():
    mirror = f'transform="matrix(-1 0 0 1 {2*CX} 0)"'
    body = body_front(True)
    o = [ground_shadow(216, 834, 96), G(body, mirror), G(head_back(), HEAD_T), G(veil_front(), mirror)]
    # sash knot seen from behind (her left hip = viewer left)
    o.append(P("M168,462 C178,456 192,458 194,470 C196,482 184,488 172,484 C164,480 162,468 168,462 Z", fill=GOLD, sw=2.1))
    return svg((56, 120, 330, 726), "".join(o), seed=15)


# ======================================================================
#  SIDE VIEW (facing right)
# ======================================================================
def head_side():
    o = []
    # ponytail streaming back
    o.append(P("M196,168 C174,150 140,154 116,176 C92,198 78,232 70,270 C66,290 60,308 52,322 C70,312 84,294 96,272 C110,244 128,220 150,204 C166,194 182,190 196,192 Z", fill=HAIR, sw=2.4))
    o.append(S("M150,204 C128,220 110,244 96,272 C84,294 70,312 52,322 C64,300 74,280 84,258 C100,228 120,208 150,196 Z", HAIR_SH, 0.5))
    o.append(L("M180,172 C150,170 122,190 104,220", 1.5, stroke=HAIR_HI, op=0.85))
    o.append(L("M150,190 C124,206 104,236 90,270", 1.3, stroke=HAIR_HI, op=0.75))
    for (x, y) in [(176, 170), (160, 176)]:
        o.append(P(f"M{x},{y-12} L{x+8},{y-14} L{x+10},{y+12} L{x+2},{y+14} Z", fill=BRASS, sw=1.5))
    # back of head
    o.append(P("M196,160 C230,156 252,180 252,214 L250,262 L200,296 C182,290 170,272 168,246 C164,206 172,166 196,160 Z", fill=HAIR, sw=2.4))
    o.append(P("M204,288 L206,326 L226,326 L230,292 Z", fill=SKIN, sw=2.2))
    o.append(S("M208,294 Q218,306 230,296 L229,310 Q217,314 206,306 Z", SKIN_SH, 0.7))
    face = ("M212,190 C232,186 248,198 251,222 C252,232 253,240 254,244 C257,251 261,257 262,261 C263,265 259,267 255,267 "
            "C256,272 255,276 253,279 C255,283 253,287 249,288 C249,294 245,299 237,301 C228,303 216,298 208,290 L196,274 L196,220 Z")
    o.append(P(face, fill=SKIN, sw=2.5))
    o.append(S("M210,262 C214,280 224,294 238,300 C228,303 216,298 208,290 L200,280 Z", SKIN_SH, 0.55))
    o.append(E(238, 270, 8, 4.6, fill=BLUSH, stroke=None, op=0.4))
    for (x, y) in [(246, 262), (250, 266), (243, 267)]:
        o.append(C(x, y, 1.0, fill=FRECK, stroke=None, op=0.75))
    o.append(L("M232,265 L240,263", 2.4, stroke=GOLD))
    o.append(L("M233,271 L241,269", 2.4, stroke=GOLD))
    sh = "M232,244 Q241,240.5 247,248 Q242,255 233,253 Z"
    o.append(f'<clipPath id="eyeSS"><path d="{sh}"/></clipPath>')
    o.append(P(sh, fill="#FBF6EA", stroke=None))
    o.append('<g clip-path="url(#eyeSS)">' + C(242.5, 248.5, 6, fill=IRIS, stroke=None) + C(243.5, 248.5, 3, fill="#14140F", stroke=None)
             + C(245, 246, 1.7, fill="#FFFFFF", stroke=None) + "</g>")
    o.append(L("M230,244 Q240,238 248,247", 3.0))
    o.append(L("M247,246.5 L252,243", 1.6))
    o.append(L("M245,243 L249,238.5", 1.4))
    o.append(L("M229,231 Q239,226 249,231", 2.8, stroke=HAIR))
    o.append(L("M256,262 Q259,263.5 258,266", 1.2))
    o.append(L("M247,284 Q251,285 254,282", 1.9))
    # fringe + temple hair
    edge = "M254,220 Q250,232 244,222 Q238,236 230,226 Q224,240 216,232 Q218,248 210,252 Q214,262 206,266"
    o.append(P(edge + " L190,276 L188,204 L194,170 Q226,160 246,178 Q258,194 254,220 Z", fill=HAIR, stroke=None))
    o.append(L(edge, 2.4))
    o.append(L("M238,180 C226,190 214,206 206,226", 1.4, stroke=HAIR_HI, op=0.8))
    o.append(E(204, 256, 7, 10.5, fill=SKIN, sw=1.9))
    o.append(L("M205.5,250 Q200,256 205,263", 1.1, op=0.7))
    o.append(L("M203,265 L203,270", 1.1))
    o.append(P("M203,270 C199,276 200,282 203,284 C206,282 207,276 203,270 Z", fill=SHELL, sw=1.3))
    # headband
    o.append(P("M188,206 Q222,186 252,196 L252,204 Q222,195 190,214 Z", fill=GOLD, sw=1.7))
    o.append(C(246, 198, 6.5, fill=SHELL, sw=1.5))
    return "".join(o)


def side():
    o = [ground_shadow(222, 834, 82)]
    # sash tails streaming back
    o.append(P("M196,466 C170,476 146,494 126,520 C110,542 100,566 92,592 L106,598 C114,574 124,552 140,532 C156,512 176,500 198,490 Z", fill=GOLD, sw=2.2))
    o.append(P("M196,478 C176,494 160,512 148,536 C140,552 136,566 132,580 L144,584 C148,566 154,552 162,538 C174,518 186,504 198,494 Z", fill=GOLD, sw=2.1))
    o.append(S("M140,532 C124,552 114,574 106,598 L96,594 C104,570 114,548 128,528 Z", GOLD_SH, 0.5))
    # board held out front (edge-on-ish)
    o.append(board(290, sx=0.55))
    # far leg
    o.append(P("M206,490 C206,560 212,630 220,704 L248,704 C252,630 252,560 246,486 Z", fill=CREAM_SH, sw=2.2))
    o.append(P("M218,696 L248,696 L250,806 C258,812 268,820 270,832 L218,832 C218,822 218,812 218,804 Z", fill=LEATH_SH, sw=2.2))
    # near leg
    o.append(P("M190,480 C170,550 176,632 194,704 L230,704 C242,630 246,560 234,484 Z", fill=CREAM, sw=2.3))
    o.append(S("M222,490 L234,484 C240,560 236,630 228,704 L220,704 C228,630 228,560 222,490 Z", CREAM_SH, 0.5))
    o.append(L("M200,560 Q212,572 206,590", 1.1, op=0.55))
    o.append(L("M196,630 Q210,640 210,656", 1.1, op=0.55))
    o.append(L("M200,676 Q214,684 218,696", 1.0, op=0.5))
    o.append(P("M196,696 L228,696 L230,804 C240,810 252,818 254,832 L196,832 C196,822 196,812 196,804 Z", fill=LEATH, sw=2.3))
    o.append(P("M194,694 L230,694 L230,706 L194,706 Z", fill=CREAM, sw=1.8))
    o.append(P("M224,714 Q232,712 236,716 L234,764 Q230,768 224,768 Z", fill=BRASS, sw=1.8))
    for yy in (774, 790):
        o.append(L(f"M{197},{yy} L{229},{yy+4}", 1.6, stroke=LEATH_SH))
    o.append(P("M196,830 L255,830 L255,835 L196,835 Z", fill=LEATH_SH, sw=1.4))
    # far arm reaching to the board (behind torso)
    o.append(P("M232,350 C246,380 256,420 262,452 L278,450 C272,418 262,380 248,346 Z", fill=SKIN_SH, sw=2.2))
    o.append(P("M260,446 L280,442 L282,456 L262,460 Z", fill=WICK, sw=1.7))
    o.append(P("M262,460 C258,470 260,484 266,490 L282,490 C287,484 287,470 284,462 Z", fill=LEATH, sw=2.0))
    # sash band (side)
    o.append(P("M190,456 L246,456 L248,482 L188,482 Z", fill=GOLD, sw=2.2))
    o.append(P("M184,460 C192,456 204,458 206,470 C208,482 196,488 184,484 C176,480 176,466 184,460 Z", fill=GOLD, sw=2.1))
    # vest (side)
    o.append(P("M196,334 C210,328 230,330 238,336 C248,350 252,380 250,410 L248,462 L190,462 C186,420 186,380 190,350 Z", fill=VEST, sw=2.5))
    o.append(S("M230,334 C246,348 252,380 250,410 L248,462 L236,462 C242,420 242,380 230,334 Z", VEST_SH, 0.55))
    o.append(L("M246,352 C240,396 236,430 236,462", 2.0, stroke=GOLD))
    o.append(L("M190,446 L248,446", 1.6, stroke=GOLD))
    o.append(P("M240,388 L250,388 L250,394 L240,394 Z", fill=BRASS, sw=1.2))
    # near arm — hand on hip
    o.append(P("M206,338 C220,336 228,348 226,362 C224,380 214,396 206,408 C214,420 226,436 234,452 L222,458 C212,442 196,424 192,410 C190,402 194,392 198,380 C202,368 200,352 206,338 Z", fill=SKIN, sw=2.3))
    o.append(S("M218,350 C222,368 216,384 206,400 L200,396 C208,382 214,368 214,352 Z", SKIN_SH, 0.5))
    o.append(P("M198,414 L210,404 L226,424 L214,434 Z", fill=WICK, sw=1.8))
    o.append(L("M204,410 L220,430", 0.9, op=0.6))
    o.append(P("M220,448 C216,456 220,468 228,470 L238,466 C240,458 238,450 234,446 Z", fill=LEATH, sw=2.0))
    # veil (side)
    o.append(P("M196,320 C210,310 238,312 248,324 C254,336 248,348 236,352 C220,356 204,352 196,346 C188,338 188,328 196,320 Z", fill=VEIL, sw=2.4))
    o.append(S("M236,352 C248,348 254,336 248,324 C254,340 248,350 234,354 Z", VEIL_SH, 0.7))
    o.append(L("M200,330 C214,340 236,340 246,332", 1.3, op=0.55))
    o.append(G(head_side(), 'transform="translate(218 337) scale(1.08) translate(-218 -326)"'))
    return svg((40, 120, 330, 726), "".join(o), seed=14)


# ======================================================================
#  EXPRESSION BUSTS
# ======================================================================
def bust(expr):
    o = ['<defs><linearGradient id="fade" gradientUnits="userSpaceOnUse" x1="0" y1="340" x2="0" y2="392"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>'
         '<mask id="m"><rect x="0" y="0" width="460" height="420" fill="url(#fade)"/></mask></defs>']
    inner = [P("M150,370 C156,346 170,338 182,336 C190,330 204,328 215,328 C226,328 240,330 248,336 C260,338 274,346 280,370 L286,420 L144,420 Z", fill=SKIN, sw=2.4),
             P("M180,334 C190,330 204,328 215,328 C226,328 240,330 250,334 C246,346 250,356 254,364 L256,420 L174,420 L176,364 C180,356 184,346 180,334 Z", fill=VEST, sw=2.4),
             L("M230,334 C226,360 220,390 214,420", 2.0, stroke=GOLD),
             G(head_front(expr, expr[:2]), HEAD_T), veil_front()]
    o.append(f'<g mask="url(#m)">{"".join(inner)}</g>')
    return svg((114, 118, 232, 272), "".join(o), seed=17)


# ======================================================================
#  PROP CALLOUTS
# ======================================================================
def prop_board():
    return svg((-834, 70, 590, 80), G(board(110), 'transform="rotate(90)"'), seed=18, rough=1.6)


def prop_hub():
    return svg((72, 754, 76, 76), board(110), seed=19, rough=1.2)


def prop_bracer():
    o = [P("M120,40 C124,70 126,100 126,130 L150,130 C150,100 148,70 144,40 Z", fill=SKIN, sw=2.2),
         S("M136,44 C140,74 142,104 142,130 L150,130 C150,100 148,70 144,40 Z", SKIN_SH, 0.5),
         P("M118,62 L148,58 L152,112 L122,116 Z", fill=WICK, sw=2.0)]
    for t in range(6):
        o.append(L(f"M{121 + t*5},{62 - t*0.6} L{124 + t*5},{115 - t*0.6}", 1.0, op=0.6))
    for yy in (74, 88, 102):
        o.append(L(f"M119,{yy} L150,{yy-4}", 1.0, op=0.6))
    o.append(L("M118,70 L150,66", 1.6, stroke=LEATH))
    o.append(L("M121,108 L152,104", 1.6, stroke=LEATH))
    o.append(P("M122,128 C118,140 120,156 128,164 L146,164 C152,156 154,142 150,130 Z", fill=LEATH, sw=2.0))
    for x in (128, 134, 140, 146):
        o.append(P(f"M{x-2.5},164 L{x+2.5},164 L{x+2.2},170 L{x-2.2},170 Z", fill=SKIN, sw=1.2))
    return svg((108, 34, 56, 142), "".join(o), seed=20, rough=1.4)


def prop_headband():
    return svg((158, 178, 116, 46), headband(), seed=21, rough=1.2)


if __name__ == "__main__":
    open("out/sable_front.svg", "w").write(front())
    open("out/sable_side.svg", "w").write(side())
    open("out/sable_back.svg", "w").write(back())
    for e in ("curious", "determined", "joyful", "smirk"):
        open(f"out/sable_{e}.svg", "w").write(bust(e))
    open("out/sable_prop_board.svg", "w").write(prop_board())
    open("out/sable_prop_hub.svg", "w").write(prop_hub())
    open("out/sable_prop_bracer.svg", "w").write(prop_bracer())
    open("out/sable_prop_headband.svg", "w").write(prop_headband())
