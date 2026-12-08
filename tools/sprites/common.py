"""Shared helpers for the Hourfall character sheets (storybook ink + watercolour look)."""
import math

INK = "#2A2A3A"


def P(d, fill="none", stroke=INK, sw=2.4, op=None, extra=""):
    o = f' opacity="{op}"' if op is not None else ""
    s = f' stroke="{stroke}" stroke-width="{sw}"' if stroke else ' stroke="none"'
    return f'<path d="{d}" fill="{fill}"{s}{o} stroke-linejoin="round" stroke-linecap="round" {extra}/>'


def S(d, fill, op=0.55):
    """Shadow / wash shape: no outline, multiplied tone."""
    return f'<path d="{d}" fill="{fill}" opacity="{op}" stroke="none"/>'


def L(d, sw=1.6, stroke=INK, op=None):
    """Plain ink line."""
    o = f' opacity="{op}"' if op is not None else ""
    return f'<path d="{d}" fill="none" stroke="{stroke}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"{o}/>'


def C(cx, cy, r, fill="none", stroke=INK, sw=2.0, op=None):
    o = f' opacity="{op}"' if op is not None else ""
    s = f' stroke="{stroke}" stroke-width="{sw}"' if stroke else ' stroke="none"'
    return f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{fill}"{s}{o}/>'


def E(cx, cy, rx, ry, fill="none", stroke=INK, sw=2.0, op=None, rot=0):
    o = f' opacity="{op}"' if op is not None else ""
    s = f' stroke="{stroke}" stroke-width="{sw}"' if stroke else ' stroke="none"'
    t = f' transform="rotate({rot} {cx} {cy})"' if rot else ""
    return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{fill}"{s}{o}{t}/>'


def G(inner, extra=""):
    return f"<g {extra}>{''.join(inner) if isinstance(inner, (list, tuple)) else inner}</g>"


def scallop(cx, cy, rx, ry, a0, a1, n, bump=0.35, jitter=None):
    """Bumpy arc (curls / cloud edge) from angle a0 to a1 (degrees, SVG coords: 0=right, 90=down).
    Returns path data starting with M."""
    pts = []
    for i in range(n + 1):
        a = math.radians(a0 + (a1 - a0) * i / n)
        pts.append((cx + rx * math.cos(a), cy + ry * math.sin(a)))
    d = f"M{pts[0][0]:.1f},{pts[0][1]:.1f}"
    for i in range(n):
        (x0, y0), (x1, y1) = pts[i], pts[i + 1]
        mx, my = (x0 + x1) / 2, (y0 + y1) / 2
        # outward normal from centre
        nx, ny = mx - cx, my - cy
        ln = math.hypot(nx, ny) or 1
        seg = math.hypot(x1 - x0, y1 - y0)
        b = bump * seg * (1 + (0.25 * math.sin(i * 2.3) if jitter is None else jitter[i % len(jitter)]))
        qx, qy = mx + nx / ln * b, my + ny / ln * b
        d += f" Q{qx:.1f},{qy:.1f} {x1:.1f},{y1:.1f}"
    return d


def svg(view, body, w=None, h=None, seed=3, rough=2.2):
    vb = " ".join(str(v) for v in view)
    W = w or view[2]
    H = h or view[3]
    defs = f'''<defs>
<filter id="wc" x="-6%" y="-6%" width="112%" height="112%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="0.032" numOctaves="2" seed="{seed}" result="warp"/>
  <feDisplacementMap in="SourceGraphic" in2="warp" scale="{rough}" xChannelSelector="R" yChannelSelector="G" result="wob"/>
  <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="3" seed="{seed+6}" result="grain"/>
  <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0.18  0 0 0 0 0.12  0 0 0 0 0.10  0 0 0 0.42 -0.12" result="g2"/>
  <feComposite in="g2" in2="wob" operator="in" result="g3"/>
  <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="2" seed="{seed+2}" result="blot"/>
  <feColorMatrix in="blot" type="matrix" values="0 0 0 0 1  0 0 0 0 0.98  0 0 0 0 0.92  0 0 0 0.5 -0.18" result="b2"/>
  <feComposite in="b2" in2="wob" operator="in" result="b3"/>
  <feMerge><feMergeNode in="wob"/><feMergeNode in="g3"/><feMergeNode in="b3"/></feMerge>
</filter>
<filter id="glow" x="-80%" y="-80%" width="260%" height="260%">
  <feGaussianBlur stdDeviation="6"/>
</filter>
<filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
  <feGaussianBlur stdDeviation="1.6"/>
</filter>
</defs>'''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" width="{W}" height="{H}">'
            f'{defs}<g filter="url(#wc)">{body}</g></svg>')


def ground_shadow(cx, y, rx):
    return E(cx, y, rx, 7, fill=INK, stroke=None, op=0.13)


def wraps(x0, x1, y0, y1, n, sw=1.2, lean=1):
    """Diagonal linen wrap lines across a limb band."""
    out = []
    h = (y1 - y0) / n
    for i in range(n):
        ya = y0 + i * h
        if lean > 0:
            out.append(L(f"M{x0:.1f},{ya + h*0.9:.1f} Q{(x0+x1)/2:.1f},{ya + h*0.55:.1f} {x1:.1f},{ya + h*0.1:.1f}", sw, op=0.7))
        else:
            out.append(L(f"M{x0:.1f},{ya + h*0.1:.1f} Q{(x0+x1)/2:.1f},{ya + h*0.55:.1f} {x1:.1f},{ya + h*0.9:.1f}", sw, op=0.7))
    return "".join(out)


def bell(cx, cy, r=4.2, brass="#D4A23F", shade="#9C7228", hi="#F4D58E"):
    """Small brass bell-bead."""
    return (C(cx, cy, r, fill=brass, sw=1.3)
            + S(f"M{cx - r*0.2:.1f},{cy - r*0.9:.1f} A{r},{r} 0 0 1 {cx + r*0.95:.1f},{cy + r*0.3:.1f} A{r},{r} 0 0 1 {cx - r*0.2:.1f},{cy + r*0.95:.1f} Z", shade, 0.6)
            + L(f"M{cx - r*0.55:.1f},{cy + r*0.25:.1f} L{cx + r*0.55:.1f},{cy + r*0.25:.1f}", 1.0)
            + C(cx - r * 0.35, cy - r * 0.35, r * 0.28, fill=hi, stroke=None))


def crystal(cx, cy, s=1.0, fill="#3FD6C9", light="#A9F5EC", glow=True):
    """Wellglass shard."""
    pts = [(0, -14), (6, -4), (4, 10), (0, 14), (-5, 8), (-6, -5)]
    d = "M" + " L".join(f"{cx + x*s:.1f},{cy + y*s:.1f}" for x, y in pts) + " Z"
    g = C(cx, cy, 13 * s, fill=fill, stroke=None, op=0.45) if glow else ""
    g = f'<g filter="url(#glow)">{g}</g>' if glow else ""
    return (g + P(d, fill=fill, sw=1.4)
            + S(f"M{cx:.1f},{cy - 14*s:.1f} L{cx + 6*s:.1f},{cy - 4*s:.1f} L{cx + 4*s:.1f},{cy + 10*s:.1f} L{cx:.1f},{cy + 14*s:.1f} Z", "#1E8F88", 0.45)
            + L(f"M{cx - 3*s:.1f},{cy - 7*s:.1f} L{cx - 3.5*s:.1f},{cy + 4*s:.1f}", 1.4, stroke=light))
