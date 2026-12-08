"""In-game animation frames rendered from the model-sheet drawings.

Each character's side view is split into jointed parts (same paths, colours and watercolour
filter as the sheet), posed with forward kinematics, and rendered into frames:
run cycle, jump, slide, chime, hit, idle, stilled.
"""
import math, json, sys, re, os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "build")
os.makedirs(OUT, exist_ok=True)
INK_K = 2.3
from common import INK, P, S, L, C, E, G, wraps, bell, svg

# ---------------------------------------------------------------- 2D affine
def mul(m, n):
    a, b, c, d, e, f = m; A, B, Cc, D, Ee, F = n
    return (a*A + c*B, b*A + d*B, a*Cc + c*D, b*Cc + d*D, a*Ee + c*F + e, b*Ee + d*F + f)
def T(x, y): return (1, 0, 0, 1, x, y)
def R(deg, px=0.0, py=0.0):
    r = math.radians(deg); co, si = math.cos(r), math.sin(r)
    return mul(mul(T(px, py), (co, si, -si, co, 0, 0)), T(-px, -py))
def SKX(deg, px, py):
    return mul(mul(T(px, py), (1, 0, math.tan(math.radians(deg)), 1, 0, 0)), T(-px, -py))
def ap(m, x, y): a, b, c, d, e, f = m; return (a*x + c*y + e, b*x + d*y + f)
def grp(m, inner): return f'<g transform="matrix({m[0]:.4f},{m[1]:.4f},{m[2]:.4f},{m[3]:.4f},{m[4]:.2f},{m[5]:.2f})">{inner}</g>'
I = (1, 0, 0, 1, 0, 0)

# ---------------------------------------------------------------- curves
def curve(keys, t):
    """Periodic Catmull-Rom through (t, v) keys on [0,1)."""
    t %= 1.0
    ks = keys if keys[-1][0] >= 1.0 else keys + [(1.0, keys[0][1])]
    for i in range(len(ks) - 1):
        t0, v0 = ks[i]; t1, v1 = ks[i + 1]
        if t0 <= t <= t1:
            vp = ks[i - 1][1] if i > 0 else ks[-2][1]
            vn = ks[i + 2][1] if i + 2 < len(ks) else ks[1][1]
            u = (t - t0) / ((t1 - t0) or 1)
            u2, u3 = u*u, u*u*u
            return 0.5 * ((2*v0) + (-vp + v1)*u + (2*vp - 5*v0 + 4*v1 - vn)*u2 + (-vp + 3*v0 - 3*v1 + vn)*u3)
    return ks[0][1]

def lerp(a, b, u): return a + (b - a) * u
def mix_pose(p, q, u): return {k: lerp(p.get(k, 0), q.get(k, 0), u) if isinstance(p.get(k, 0), (int, float)) else p[k] for k in set(p) | set(q)}

# ---------------------------------------------------------------- ribbons (scarf / sash tails)
def ribbon(x0, y0, base, length, w0, w1, phase, amp, droop, fill, shade, n=14):
    pts = []; x, y = x0, y0; seg = length / n
    for i in range(n + 1):
        s = i / n
        pts.append((x, y, lerp(w0, w1, s) / 2))
        a = base + droop * s + amp * s * math.sin(phase * 2 * math.pi - s * 4.2)
        x += math.cos(a) * seg; y += math.sin(a) * seg
    left, right = [], []
    for i, (px, py, hw) in enumerate(pts):
        qx, qy = (pts[min(i + 1, n)][0] - pts[max(i - 1, 0)][0]), (pts[min(i + 1, n)][1] - pts[max(i - 1, 0)][1])
        ln = math.hypot(qx, qy) or 1; nx, ny = -qy / ln, qx / ln
        left.append((px + nx * hw, py + ny * hw)); right.append((px - nx * hw, py - ny * hw))
    d = "M" + " L".join(f"{x:.1f},{y:.1f}" for x, y in left + right[::-1]) + " Z"
    dsh = "M" + " L".join(f"{x:.1f},{y:.1f}" for x, y in [(lerp(l[0], r[0], .55), lerp(l[1], r[1], .55)) for l, r in zip(left, right)] + right[::-1]) + " Z"
    end = pts[-1]
    return P(d, fill=fill, sw=2.3) + S(dsh, shade, 0.5), end, (left[-1], right[-1])


# ================================================================ KAIRO
import kairo as K

def k_arm(fill, shade, patch=True):
    """Arm in rest pose, hanging from shoulder (200,356); elbow (202,426); wrist (202,488)."""
    up = (P("M186,350 C184,380 186,404 188,428 L216,428 C216,404 216,380 214,350 Z", fill=fill, stroke=None)
          + L("M186,350 C184,380 186,404 188,428", 2.4) + L("M214,350 C216,380 216,404 216,428", 2.4)
          + S("M206,356 C212,380 214,404 214,428 L208,428 C208,404 208,380 204,356 Z", shade, 0.55))
    if patch: up += P("M188,398 L204,396 L206,416 L190,418 Z", fill=K.PATCH2, sw=1.5)
    elbow = C(202, 426, 14.2, fill=fill, sw=2.3)
    fore = (P("M189,424 C189,450 190,470 190,482 L214,482 C214,470 215,450 215,424 Z", fill=fill, stroke=None)
            + L("M189,424 C189,450 190,470 190,482", 2.3) + L("M215,424 C215,450 214,470 214,482", 2.3)
            + S("M207,428 C210,450 210,470 210,482 L214,482 C214,470 215,450 215,428 Z", shade, 0.5)
            + P("M188,478 L215,476 L216,494 L188,496 Z", fill=K.COAT_HI if fill == K.COAT else K.COAT, sw=2.0)
            + P("M191,495 C189,506 191,518 197,524 C205,528 213,522 215,510 L214,495 Z", fill=K.WRAP, sw=2.1)
            + wraps(191, 214, 496, 514, 3, 1.0))
    return up, elbow, fore

def k_leg(tr, tr_sh, wrap, leath):
    thigh = (P("M178,584 C177,620 180,660 184,694 L214,694 C216,660 218,620 220,584 Z", fill=tr, stroke=None)
             + L("M178,584 C177,620 180,660 184,694", 2.3) + L("M220,584 C218,620 216,660 214,694", 2.3)
             + S("M206,596 L220,596 C218,640 216,670 214,694 L206,694 C208,670 210,640 206,596 Z", tr_sh, 0.5)
             + L("M194,640 Q202,652 196,664", 1.1, op=0.6))
    knee = C(199, 692, 15.4, fill=tr, sw=2.2)
    shin = (P("M184,690 C184,706 185,722 186,738 L212,738 C212,722 213,706 214,690 Z", fill=tr, stroke=None)
            + L("M184,690 C184,706 185,722 186,738", 2.2) + L("M214,690 C213,706 212,722 212,738", 2.2)
            + L("M190,700 Q200,706 204,718", 1.0, op=0.5)
            + P("M182,730 L214,730 L216,752 L181,752 Z", fill=tr, sw=2.1) + L("M182,741 L215,741", 1.0, op=0.6)
            + P("M187,752 L210,752 L209,806 L189,806 Z", fill=wrap, sw=2.0) + wraps(187, 210, 754, 806, 6))
    foot = (P("M186,800 C185,812 185,822 186,830 L240,830 C242,821 234,813 222,809 C214,806 211,802 210,800 Z", fill=wrap, sw=2.1)
            + P("M186,827 L241,827 L241,832 L186,832 Z", fill=leath, sw=1.4)
            + L("M200,812 L226,822", 1.2, stroke=leath, op=0.9) + L("M214,808 Q222,816 226,826", 1.1, op=0.6))
    return thigh, knee, shin, foot

K_PARTS = None
def k_parts():
    global K_PARTS
    if K_PARTS: return K_PARTS
    p = {}
    p['near_arm'] = tuple(widen(x, 202) for x in k_arm(K.COAT, K.COAT_SH))
    p['far_arm'] = tuple(widen(x, 202) for x in k_arm(K.COAT_SH, "#24423B", patch=False))
    p['near_leg'] = tuple(widen(x, 199) for x in k_leg(K.TROUS, K.TROUS_SH, K.WRAP, K.LEATH))
    p['far_leg'] = tuple(widen(x, 199) for x in k_leg(K.TROUS_SH, "#6E5636", K.WRAP_SH, K.LEATH_SH))
    p['staff'] = K.diapason(272, 30, 828, grip=(458, 512))
    p['skirt'] = (P("M166,466 L240,466 L256,596 C226,604 180,604 146,596 Z", fill=K.COAT, sw=2.4)
                  + S("M222,470 L240,470 L256,596 C246,599 236,601 226,602 Z", K.COAT_SH, 0.5)
                  + L("M186,476 Q182,540 172,598", 1.1, op=0.5) + L("M168,476 Q160,540 150,596", 1.4)
                  + P("M196,546 L218,543 L221,567 L199,570 Z", fill=K.PATCH, sw=1.6)
                  + P("M150,560 L166,558 L167,574 L151,576 Z", fill=K.PATCH2, sw=1.4))
    t = [P("M172,340 C186,332 214,332 226,336 C238,348 242,380 242,410 L240,462 L166,462 C162,420 162,380 168,350 Z", fill=K.COAT, sw=2.5),
         S("M226,336 C238,348 242,380 242,410 L240,462 L226,462 C232,420 234,380 226,336 Z", K.COAT_SH, 0.5)]
    for yy in (380, 410, 440): t.append(C(236, yy, 3.2, fill=K.BRASS, sw=1.3))
    t += [P("M234,356 L242,362 L212,470 L203,468 Z", fill=K.LEATH, sw=1.8),
          P("M164,456 L242,456 L242,470 L164,470 Z", fill=K.LEATH, sw=2.0),
          P("M234,455 L245,455 L245,471 L234,471 Z", fill=K.BRASS, sw=1.5)]
    sat = [P("M186,466 L220,464 C224,480 224,504 216,516 L192,518 C184,506 184,482 186,466 Z", fill=K.WICK, sw=2.1)]
    for yy in (476, 488, 500, 510): sat.append(L(f"M188,{yy} Q204,{yy+3} 221,{yy-1}", 1.0, op=0.65))
    for xx in (194, 202, 210): sat.append(L(f"M{xx},468 L{xx+1},516", 0.8, op=0.45))
    sat += [P("M184,462 L222,460 L222,474 Q204,480 184,476 Z", fill=K.WICK_SH, sw=1.8), C(204, 474, 3, fill=K.BRASS, sw=1.2)]
    p['torso'] = "".join(t); p['satchel'] = "".join(sat)
    # the Glass lantern on the belt (front hip)
    p['glass'] = G(K.the_glass(248, 468, 0.42), "")
    p['head'] = G(K.head_side(), f'transform="translate(204 331) scale({HEAD_K}) translate(-204 -326)"')
    roll = [P("M180,326 C194,314 224,316 236,330 C242,342 236,354 224,358 C208,362 190,358 182,352 C172,344 172,334 180,326 Z", fill=K.SCARF, sw=2.5),
            S("M224,358 C236,354 242,342 236,330 C242,346 236,356 222,360 Z", K.SCARF_SH, 0.6),
            L("M184,334 C200,344 222,344 234,336", 1.3, op=0.6)]
    for bx in (192, 206, 220): roll.append(bell(bx, 357, 2.6))
    p['roll'] = "".join(roll)
    K_PARTS = p
    return p

# second strap across the chest for the slung Diapason
SLING = (176, 410, -38, 0.92, 0.6)   # anchor x, y, angle, scale x, scale y
LIMB_W = 1.22    # in-game limbs a little chunkier than the sheet so they read at phone size
HEAD_K = 1.2     # and a slightly bigger head
def widen(svg_, axis_x, k=None):
    k = k or LIMB_W
    return f'<g transform="translate({axis_x} 0) scale({k} 1) translate({-axis_x} 0)">{svg_}</g>'
STRAP_K = P("M174,352 L184,346 L240,452 L231,458 Z", fill=K.LEATH_SH, sw=1.8) + C(206, 400, 4, fill=K.BRASS, sw=1.3)

K_RIG = dict(waist=(203, 466), lean_pivot=(203, 560), neck=(204, 333), n_sh=(200, 356), f_sh=(200, 360), elbow=(202, 426),
             grip=(203, 511), hip=(199, 590), knee=(199, 692), ankle=(198, 806), heel=(186, 832), toe=(241, 832),
             far_off=(14, -2), far_arm_off=(36, 6), staff_grip=(272, 485), tail_root=(190, 338), tail2_root=(214, 348))

def kairo_svg(ps, view):
    p = k_parts(); r = K_RIG
    root = T(0, ps['dy'])
    torso = mul(root, R(ps['lean'], *r['lean_pivot']))
    skirt = mul(torso, mul(R(ps.get('skirt_rot', 0), *r['waist']), SKX(ps['skirt'], *r['waist'])))
    head = mul(torso, R(ps['head'], *r['neck']))
    def arm(sh, el, off):
        base = mul(torso, T(*off))
        up = mul(base, R(sh, *r['n_sh']))
        lo = mul(up, R(el, *r['elbow']))
        return up, lo
    n_up, n_lo = arm(ps['nSh'], ps['nEl'], (0, 0))
    f_up, f_lo = arm(ps['fSh'], ps['fEl'], r['far_arm_off'])
    def leg(th, kn, ft, off):
        base = mul(root, T(*off))
        a = mul(base, R(th, *r['hip'])); b = mul(a, R(kn, *r['knee'])); c = mul(b, R(ft, *r['ankle']))
        return a, b, c
    nl = leg(ps['nTh'], ps['nKn'], ps['nFt'], (0, 0))
    fl = leg(ps['fTh'], ps['fKn'], ps['fFt'], r['far_off'])
    # staff: slung across the back while running; in the far hand for idle and the Chime strike
    if ps.get('carry', 'back') == 'back':
        # slung diagonally across the back: fork head over the back shoulder, foot behind the hip
        bx, by = ap(torso, SLING[0], SLING[1])
        staff = mul(mul(mul(T(bx, by), R(ps['lean'] + SLING[2])), ((SLING[3], 0, 0, SLING[4], 0, 0))), T(-272, -429))
    else:
        hx, hy = ap(f_lo, *r['grip'])
        staff = mul(mul(T(hx, hy), R(ps['staff'])), T(-r['staff_grip'][0], -r['staff_grip'][1]))
    # scarf tails from the neck
    tx, ty = ap(torso, *r['tail_root']); t2x, t2y = ap(torso, *r['tail2_root'])
    tail, end, _ = ribbon(tx, ty, ps['tail'], ps.get('tail_len', 175), 26, 19, ps['tail_ph'], ps['tail_amp'], ps.get('tail_droop', 0.15), K.SCARF, K.SCARF_SH)
    tail2, end2, _ = ribbon(t2x, t2y, ps['tail'] + ps.get('tail2_off', 0.35), 96, 17, 14, ps['tail_ph'] + 0.3, ps['tail_amp'] * 0.8, 0.2, K.SCARF, K.SCARF_SH, n=9)
    bells = "".join(bell(end[0] + dx, end[1] + 6 + abs(dx) * 0.3, 3.6) for dx in (-7, 0, 7))
    bells2 = "".join(bell(end2[0] + dx, end2[1] + 5, 3.2) for dx in (-5, 5))
    nup, nel, nfo = p['near_arm']; fup, fel, ffo = p['far_arm']
    th, kn, sh, ft = p['near_leg']; fth, fkn, fsh, fft = p['far_leg']
    o = [tail, bells,
         grp(staff, p['staff']) if ps.get('staff_behind', True) else '',
         grp(f_up, fup), grp(f_lo, fel + ffo),
         grp(fl[1], fkn), grp(fl[0], fth), grp(fl[1], fsh), grp(fl[2], fft),
         grp(nl[1], kn), grp(nl[0], th), grp(nl[1], sh), grp(nl[2], ft),
         grp(skirt, p['skirt']), grp(torso, p['torso'] + p['satchel'] + p['glass'] + (STRAP_K if ps.get('carry', 'back') == 'back' else '')),
         tail2, bells2,
         grp(staff, p['staff']) if not ps.get('staff_behind', True) else '',
         grp(n_up, nup), grp(n_lo, nel + nfo),
         grp(head, p['head']), grp(torso, p['roll'])]
    feet = [ap(nl[2], *r['heel']), ap(nl[2], *r['toe']), ap(fl[2], *r['heel']), ap(fl[2], *r['toe'])]
    return svg(view, "".join(o), seed=4), feet


# ================================================================ SABLE
import sable as SB

def s_arm():
    """Bare arm with bracer + leather glove, rest pose from shoulder (210,346)."""
    up = (P("M197,340 C195,370 197,396 199,420 L223,420 C223,396 223,370 223,340 Z", fill=SB.SKIN, stroke=None)
          + L("M197,340 C195,370 197,396 199,420", 2.3) + L("M223,340 C223,370 223,396 223,420", 2.3)
          + S("M215,346 C220,370 221,396 221,420 L216,420 C216,396 216,370 212,346 Z", SB.SKIN_SH, 0.5))
    elbow = C(211, 420, 12.4, fill=SB.SKIN, sw=2.2)
    fore = (P("M200,418 C200,444 201,466 202,478 L222,478 C222,466 223,444 223,418 Z", fill=SB.SKIN, stroke=None)
            + L("M200,418 C200,444 201,466 202,478", 2.2) + L("M223,418 C223,444 222,466 222,478", 2.2)
            + P("M198,436 L224,432 L225,470 L200,474 Z", fill=SB.WICK, sw=1.8)
            + L("M198,444 L224,440", 1.5, stroke=SB.LEATH) + L("M199,466 L225,462", 1.5, stroke=SB.LEATH)
            + "".join(L(f"M{201 + t*4.5},{437 - t*0.6} L{203 + t*4.5},{472 - t*0.6}", 0.9, op=0.55) for t in range(5))
            + P("M202,476 C198,488 200,504 208,510 L220,510 C226,502 226,488 222,478 Z", fill=SB.LEATH, sw=2.0))
    return up, elbow, fore

def s_leg(cream, cream_sh, leath):
    thigh = (P("M188,480 C184,540 186,600 192,646 L230,646 C236,600 238,540 236,480 Z", fill=cream, stroke=None)
             + L("M188,480 C184,540 186,600 192,646", 2.3) + L("M236,480 C238,540 236,600 230,646", 2.3)
             + S("M222,490 L236,484 C238,560 234,610 230,646 L222,646 C226,610 226,560 222,490 Z", cream_sh, 0.5)
             + L("M200,560 Q212,572 206,590", 1.1, op=0.55))
    knee = C(211, 646, 18.6, fill=cream, sw=2.2)
    shin = (P("M193,642 C193,662 194,680 196,696 L230,696 C230,680 230,662 230,642 Z", fill=cream, stroke=None)
            + L("M193,642 C193,662 194,680 196,696", 2.2) + L("M230,642 C230,662 230,680 230,696", 2.2)
            + L("M200,668 Q214,676 218,690", 1.0, op=0.5)
            + P("M196,696 L228,696 L230,804 L196,804 Z", fill=leath, sw=2.3)
            + P("M194,694 L230,694 L230,706 L194,706 Z", fill=cream, sw=1.8)
            + P("M224,714 Q232,712 236,716 L234,764 Q230,768 224,768 Z", fill=SB.BRASS, sw=1.8)
            + L("M197,774 L229,778", 1.6, stroke=SB.LEATH_SH) + L("M197,790 L229,794", 1.6, stroke=SB.LEATH_SH))
    foot = (P("M196,800 L230,800 C240,810 252,818 254,832 L196,832 C196,822 196,812 196,800 Z", fill=leath, sw=2.3)
            + P("M196,830 L255,830 L255,835 L196,835 Z", fill=SB.LEATH_SH, sw=1.4))
    return thigh, knee, shin, foot

S_PARTS = None
def s_parts():
    global S_PARTS
    if S_PARTS: return S_PARTS
    p = {}
    p['near_arm'] = tuple(widen(x, 211) for x in s_arm()); p['far_arm'] = tuple(widen(x, 211) for x in s_arm())
    p['near_leg'] = tuple(widen(x, 212, 1.12) for x in s_leg(SB.CREAM, SB.CREAM_SH, SB.LEATH))
    p['far_leg'] = tuple(widen(x, 212, 1.12) for x in s_leg(SB.CREAM_SH, "#A8946C", SB.LEATH_SH))
    p['board'] = SB.board(290, sx=0.55)
    p['board_back'] = SB.board(290, sx=0.95)
    p['torso'] = "".join([
        P("M190,456 L246,456 L248,482 L188,482 Z", fill=SB.GOLD, sw=2.2),
        P("M196,334 C210,328 230,330 238,336 C248,350 252,380 250,410 L248,462 L190,462 C186,420 186,380 190,350 Z", fill=SB.VEST, sw=2.5),
        S("M230,334 C246,348 252,380 250,410 L248,462 L236,462 C242,420 242,380 230,334 Z", SB.VEST_SH, 0.55),
        L("M246,352 C240,396 236,430 236,462", 2.0, stroke=SB.GOLD), L("M190,446 L248,446", 1.6, stroke=SB.GOLD),
        P("M240,388 L250,388 L250,394 L240,394 Z", fill=SB.BRASS, sw=1.2),
        P("M190,458 L246,458 L248,484 L188,484 Z", fill=SB.GOLD, sw=2.2),
        P("M184,460 C192,456 204,458 206,470 C208,482 196,488 184,484 C176,480 176,466 184,460 Z", fill=SB.GOLD, sw=2.1)])
    p['head'] = G(SB.head_side(), f'transform="translate(218 337) scale({HEAD_K}) translate(-218 -326)"')
    p['roll'] = "".join([P("M196,320 C210,310 238,312 248,324 C254,336 248,348 236,352 C220,356 204,352 196,346 C188,338 188,328 196,320 Z", fill=SB.VEIL, sw=2.4),
                         S("M236,352 C248,348 254,336 248,324 C254,340 248,350 234,354 Z", SB.VEIL_SH, 0.7),
                         L("M200,330 C214,340 236,340 246,332", 1.3, op=0.55)])
    S_PARTS = p
    return p

# Sable is drawn in her sheet's coordinate space; this offset lines her up with Kairo's frame (same ground, same centre).
STRAP_S = P("M194,356 L203,350 L250,448 L241,454 Z", fill=SB.LEATH, sw=1.8)

S_RIG = dict(waist=(218, 470), lean_pivot=(218, 560), neck=(218, 336), n_sh=(210, 346), elbow=(211, 420), grip=(212, 494),
             hip=(212, 488), knee=(211, 646), ankle=(212, 806), heel=(196, 834), toe=(254, 834),
             far_off=(14, -2), far_arm_off=(30, 6), board_grip=(290, 640), tail_root=(196, 470))

def sable_svg(ps, view):
    p = s_parts(); r = S_RIG
    root = mul(T(-15, -2), T(0, ps['dy']))
    torso = mul(root, R(ps['lean'], *r['lean_pivot']))
    head = mul(torso, R(ps['head'], *r['neck']))
    def arm(sh, el, off):
        base = mul(torso, T(*off)); up = mul(base, R(sh, *r['n_sh'])); lo = mul(up, R(el, *r['elbow'])); return up, lo
    n_up, n_lo = arm(ps['nSh'], ps['nEl'], (0, 0))
    f_up, f_lo = arm(ps['fSh'], ps['fEl'], r['far_arm_off'])
    def leg(th, kn, ft, off):
        base = mul(root, T(*off)); a = mul(base, R(th, *r['hip'])); b = mul(a, R(kn, *r['knee'])); c = mul(b, R(ft, *r['ankle'])); return a, b, c
    nl = leg(ps['nTh'], ps['nKn'], ps['nFt'], (0, 0)); fl = leg(ps['fTh'], ps['fKn'], ps['fFt'], r['far_off'])
    if ps.get('carry', 'back') == 'back':
        # slung diagonally like Kairo's Diapason: nose over the back shoulder, gem tail behind the hip
        bx, by = ap(torso, 196, 430)
        board = mul(mul(mul(T(bx, by), R(ps['lean'] - 34)), ((0.8, 0, 0, 0.7, 0, 0))), T(-290, -504))
    else:
        hx, hy = ap(f_lo, *r['grip'])
        board = mul(mul(T(hx, hy), R(ps['staff'] - 8)), T(-r['board_grip'][0], -r['board_grip'][1]))
    tx, ty = ap(torso, *r['tail_root'])
    sash1, e1, _ = ribbon(tx, ty, ps['tail'] + 0.1, ps.get('tail_len', 175) * 0.92, 22, 16, ps['tail_ph'], ps['tail_amp'], ps.get('tail_droop', 0.15), SB.GOLD, SB.GOLD_SH)
    sash2, e2, _ = ribbon(tx, ty + 10, ps['tail'] + 0.42, ps.get('tail_len', 175) * 0.62, 16, 12, ps['tail_ph'] + 0.25, ps['tail_amp'], 0.2, SB.GOLD, SB.GOLD_SH, n=10)
    # veil end streaming from the neck
    vx, vy = ap(torso, 200, 340)
    veil, _, _ = ribbon(vx, vy, ps['tail'] - 0.1, 70, 18, 10, ps['tail_ph'] + 0.5, ps['tail_amp'] * 0.7, 0.1, SB.VEIL, SB.VEIL_SH, n=7)
    nup, nel, nfo = p['near_arm']; fup, fel, ffo = p['far_arm']
    th, kn, sh, ft = p['near_leg']; fth, fkn, fsh, fft = p['far_leg']
    o = [sash2, sash1, veil,
         grp(board, p['board_back'] if ps.get('carry', 'back') == 'back' else p['board']),
         grp(f_up, fup.replace(SB.SKIN, SB.SKIN_SH)), grp(f_lo, (fel + ffo).replace(SB.SKIN, SB.SKIN_SH)),
         grp(fl[1], fkn), grp(fl[0], fth), grp(fl[1], fsh), grp(fl[2], fft),
         grp(nl[1], kn), grp(nl[0], th), grp(nl[1], sh), grp(nl[2], ft),
         grp(torso, p['torso'] + (STRAP_S if ps.get('carry', 'back') == 'back' else '')),
         grp(n_up, nup), grp(n_lo, nel + nfo),
         grp(torso, p['roll']), grp(head, p['head'])]
    off = (-15, -2)
    feet = [ap(nl[2], *r['heel']), ap(nl[2], *r['toe']), ap(fl[2], *r['heel']), ap(fl[2], *r['toe'])]
    return svg(view, "".join(o), seed=14), feet


# ================================================================ POSES
GROUND = 832
def run_pose(ph):
    """Run cycle at phase ph (0 = near foot strikes)."""
    def leg(f):
        th = curve([(0, -30), (0.12, -20), (0.26, -2), (0.40, 18), (0.50, 28), (0.60, 14), (0.72, -24), (0.86, -46)], f)
        kn = curve([(0, 10), (0.12, 32), (0.26, 20), (0.40, 16), (0.50, 30), (0.62, 92), (0.72, 112), (0.86, 62), (0.95, 18)], f)
        fw = curve([(0, -12), (0.10, 0), (0.32, 0), (0.45, 22), (0.55, 52), (0.68, 40), (0.84, 12), (0.95, -8)], f)
        return th, kn, fw - th - kn
    nTh, nKn, nFt = leg(ph); fTh, fKn, fFt = leg(ph + 0.5)
    c = math.cos(2 * math.pi * (ph - 0.04))
    return dict(lean=10 + 2.2 * math.cos(4 * math.pi * ph), head=-7 - 1.8 * math.cos(4 * math.pi * ph + 0.6),
                skirt=-9 + 6 * math.sin(4 * math.pi * ph - 1.1), skirt_rot=0,
                nSh=40 * c - 6, nEl=-52 - 34 * (1 - c) / 2,
                fSh=-40 * c - 10, fEl=-52 - 34 * (1 + c) / 2, staff=12 + 3 * math.sin(4 * math.pi * ph),
                nTh=nTh, nKn=nKn, nFt=nFt, fTh=fTh, fKn=fKn, fFt=fFt,
                tail=math.pi - 0.22, tail_ph=ph * 2, tail_amp=0.30, tail_droop=0.12,
                lift=11 * max(0.0, math.cos(4 * math.pi * (ph - 0.47))) ** 3)

STAND = dict(carry='hand', lean=1.5, head=-2, skirt=0, nSh=6, nEl=-8, fSh=-6, fEl=-22, staff=4,
             nTh=-4, nKn=6, nFt=-2, fTh=4, fKn=4, fFt=-8, tail=math.pi * 0.62, tail_ph=0, tail_amp=0.08, tail_droop=0.35, lift=0)

def poses():
    out = []
    for i in range(16):
        out.append((f"run_{i:02d}", run_pose(i / 16), 'ground'))
    crouch = dict(lean=20, head=-12, skirt=-4, nSh=40, nEl=-50, fSh=10, fEl=-60, staff=12,
                  nTh=-48, nKn=86, nFt=-38, fTh=-30, fKn=88, fFt=-58, tail=math.pi - 0.5, tail_ph=0.2, tail_amp=0.15, tail_droop=0.3, lift=0)
    takeoff = dict(lean=8, head=-6, skirt=-12, nSh=-60, nEl=-70, fSh=40, fEl=-60, staff=26,
                   nTh=18, nKn=12, nFt=30, fTh=-72, fKn=96, fFt=-20, tail=math.pi + 0.35, tail_ph=0.4, tail_amp=0.2, tail_droop=-0.1)
    apex = dict(lean=4, head=-4, skirt=-6, nSh=-95, nEl=-60, fSh=-30, fEl=-80, staff=34,
                nTh=-58, nKn=104, nFt=-30, fTh=-36, fKn=88, fFt=-40, tail=math.pi + 0.1, tail_ph=0.6, tail_amp=0.25, tail_droop=0.05)
    fall = dict(lean=2, head=-1, skirt=6, nSh=-140, nEl=-30, fSh=60, fEl=-30, staff=16,
                nTh=-22, nKn=30, nFt=-10, fTh=-6, fKn=22, fFt=-6, tail=math.pi * 1.32, tail_ph=0.8, tail_amp=0.25, tail_droop=-0.15)
    out.append(("jump_0", crouch, 'ground'))
    out.append(("jump_1", takeoff, 'air'))
    out.append(("jump_2", mix_pose(takeoff, apex, 0.5), 'air'))
    out.append(("jump_3", apex, 'air'))
    out.append(("jump_4", mix_pose(apex, fall, 0.5), 'air'))
    out.append(("jump_5", fall, 'air'))
    land = dict(crouch); land.update(lean=16, nTh=-40, nKn=70, nFt=-30, fTh=-18, fKn=74, fFt=-56, nSh=-30, nEl=-40, tail=math.pi * 1.15)
    out.append(("land", land, 'ground'))
    for i in range(3):
        j = math.sin(i / 3 * 2 * math.pi)
        out.append((f"slide_{i}", dict(lean=-34 + j, head=26, skirt=18, skirt_rot=-10, nSh=58 + 4 * j, nEl=-6, fSh=-70, fEl=-40, staff=-62,
                                       nTh=-92, nKn=18, nFt=-8, fTh=-58, fKn=118, fFt=-60,
                                       tail=math.pi - 0.05, tail_ph=i / 3, tail_amp=0.35, tail_droop=0.02, lift=0, slide=True), 'slide'))
    # chime: lift the Diapason high, then plant its foot on the ground ahead so the tines ring
    raise_ = dict(carry='hand', lean=-6, head=-12, skirt=-8, nSh=-150, nEl=-25, fSh=-165, fEl=-15, staff=-8,
                  nTh=-30, nKn=50, nFt=-10, fTh=10, fKn=40, fFt=10, tail=math.pi - 0.1, tail_ph=0.1, tail_amp=0.3, tail_droop=0.2, staff_behind=False)
    swing = dict(carry='hand', lean=12, head=-6, skirt=-12, nSh=-70, nEl=-40, fSh=-95, fEl=-30, staff=-18,
                 nTh=-36, nKn=50, nFt=-6, fTh=16, fKn=36, fFt=20, tail=math.pi - 0.35, tail_ph=0.3, tail_amp=0.3, tail_droop=0.2, staff_behind=False)
    strike = dict(carry='hand', lean=22, head=-10, skirt=-6, nSh=-44, nEl=-46, fSh=-62, fEl=-38, staff=-30,
                  nTh=-46, nKn=78, nFt=-30, fTh=14, fKn=66, fFt=30, tail=math.pi - 0.6, tail_ph=0.5, tail_amp=0.2, tail_droop=0.3, staff_behind=False)
    out.append(("chime_0", raise_, 'ground')); out.append(("chime_1", swing, 'ground'))
    out.append(("chime_2", strike, 'ground')); out.append(("chime_3", mix_pose(strike, run_pose(0.25), 0.35) | {'staff_behind': False, 'carry': 'hand'}, 'ground'))
    out.append(("chime_4", mix_pose(strike, run_pose(0.25), 0.75) | {'carry': 'hand'}, 'ground'))
    hit0 = dict(lean=-16, head=14, skirt=14, nSh=-110, nEl=-60, fSh=-40, fEl=-80, staff=-14,
                nTh=-10, nKn=40, nFt=10, fTh=24, fKn=20, fFt=10, tail=math.pi * 1.5 - 0.2, tail_ph=0.2, tail_amp=0.4, tail_droop=0.2)
    out.append(("hit_0", hit0, 'ground')); out.append(("hit_1", mix_pose(hit0, run_pose(0.1), 0.5), 'ground'))
    for i in range(6):
        b = math.sin(i / 6 * 2 * math.pi)
        q = dict(STAND); q.update(lean=1.5 + 1.2 * b, head=-2 - 1.5 * b, nSh=6 + 2 * b, tail_ph=i / 6, tail_amp=0.12, nKn=6 + 3 * b, fKn=4 + 3 * b, lift=-2 * b)
        out.append((f"idle_{i}", q, 'ground'))
    stilled = dict(lean=30, head=24, skirt=6, nSh=20, nEl=-40, fSh=-20, fEl=-60, staff=6,
                   nTh=-70, nKn=120, nFt=-50, fTh=10, fKn=110, fFt=-30, tail=math.pi * 0.55, tail_ph=0, tail_amp=0.0, tail_droop=0.4)
    out.append(("stilled", stilled, 'ground'))
    return out

def solve(draw, ps, mode, air_dy):
    """Place the pose: feet on the ground line, or at the run cycle's average body height when airborne."""
    ps = dict(ps); ps['dy'] = 0
    _, feet = draw(ps, (0, 0, 10, 10))
    low = max(y for _, y in feet)
    if mode == 'air': ps['dy'] = air_dy
    else: ps['dy'] = GROUND - low - ps.get('lift', 0)
    return ps

VIEW = (-40, -150, 520, 1000)   # frame box in sheet units (ground at y=832)

def build(char):
    draw = kairo_svg if char == 'kairo' else sable_svg
    frames = poses()
    # average airborne height = mean dy over the run cycle
    run_dy = [solve(draw, ps, 'ground', 0)['dy'] for n, ps, m in frames if n.startswith('run_')]
    air_dy = sum(run_dy) / len(run_dy) - 26
    out = {}
    for name, ps, mode in frames:
        q = solve(draw, ps, mode, air_dy)
        svg_ = draw(q, VIEW)[0]
        # bolder ink for in-game size: the sheet's lines are drawn for a big print, the game shows him ~3x smaller
        svg_ = re.sub(r'stroke-width="([0-9.]+)"', lambda m: f'stroke-width="{float(m.group(1)) * INK_K:.2f}"', svg_)
        out[name] = svg_
    return out

if __name__ == "__main__":
    char = sys.argv[1]
    frames = build(char)
    json.dump(frames, open(os.path.join(OUT, f"frames_{char}.json"), "w"))
    print(len(frames), "frames")
