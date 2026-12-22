import * as React from "react";

export interface HalftonePalette {
  background: string;
  ink: string;
  warm: string;
}

export type HalftonePreset = "night" | "paper" | "ember" | "cobalt";

export interface FooterLink {
  label: string;
  href?: string;
}

export interface FooterColumn {
  title: string;
  links: FooterLink[];
}

export interface HalftoneWordmarkFooterProps {
  wordmark?: string;
  label?: string;
  meta?: string;
  columns?: FooterColumn[];
  backToTop?: boolean;
  preset?: HalftonePreset;
  palette?: { background?: string; ink?: string; warm?: string };
  dotGap?: number;
  radius?: number;
  crop?: number;
  grain?: number;
  interactive?: boolean;
  fontFamily?: string;
  fontWeight?: number;
  monoFamily?: string;
  height?: string;
  className?: string;
  /** Existing AM DEVS logo from the public folder. */
  logoSrc?: string;
  /** Accessible name for the logo image. */
  logoAlt?: string;
  /** Destination when the logo is clicked. */
  logoHref?: string;
}

const PRESETS: Record<HalftonePreset, HalftonePalette> = {
  night: { background: "#0c0c0b", ink: "#e9e4da", warm: "#e9762b" },
  paper: { background: "#efebe3", ink: "#17150f", warm: "#c2361c" },
  ember: { background: "#160a06", ink: "#f2c48c", warm: "#ff5a1f" },
  cobalt: { background: "#0d1b4d", ink: "#dfe7ff", warm: "#ffcd3c" },
};

const SANS_STACK = '"Inter Tight", "Inter Variable", "Inter", "Helvetica Neue", Arial, system-ui, sans-serif';
const MONO_STACK = '"JetBrains Mono", "SF Mono", ui-monospace, Menlo, Consolas, monospace';

/** Convert #rgb / #rrggbb to RGB values. */
export function hwfHex(hex: string): [number, number, number] | null {
  const match = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec((hex || "").trim());
  if (!match) return null;
  const value = match[1].length === 3
    ? match[1].split("").map((char) => char + char).join("")
    : match[1];
  return [
    parseInt(value.slice(0, 2), 16),
    parseInt(value.slice(2, 4), 16),
    parseInt(value.slice(4, 6), 16),
  ];
}

/** Dot radius based on cell coverage. */
export function hwfRadius(coverage: number, gap: number): number {
  const clamped = Math.max(0, Math.min(1, coverage));
  return Math.sqrt(clamped) * gap * 0.56;
}

/** One spring step for a dot moving away from and returning to its home point. */
export function hwfStep(
  x: number,
  y: number,
  vx: number,
  vy: number,
  homeX: number,
  homeY: number,
  pointerX: number,
  pointerY: number,
  radius: number,
): [number, number, number, number] {
  const dx = x - pointerX;
  const dy = y - pointerY;
  const distanceSquared = dx * dx + dy * dy;

  if (radius > 0 && distanceSquared < radius * radius) {
    const distance = Math.sqrt(distanceSquared) + 0.001;
    const force = (1 - distance / radius) * 2.6;
    vx += (dx / distance) * force;
    vy += (dy / distance) * force;
  }

  vx = (vx + (homeX - x) * 0.05) * 0.84;
  vy = (vy + (homeY - y) * 0.05) * 0.84;
  return [x + vx, y + vy, vx, vy];
}

export function hwfWarmth(
  x: number,
  y: number,
  homeX: number,
  homeY: number,
  span: number,
): number {
  const distance = Math.hypot(x - homeX, y - homeY);
  return span > 0 ? Math.min(1, distance / span) : 0;
}

export function hwfFitSize(measured: number, width: number): number {
  return measured > 0 ? (width / measured) * 100 : 0;
}

const HWF_CSS = `
.hwf-root {
  position: relative;
  width: 100%;
  min-width: 0;
  overflow: hidden;
  isolation: isolate;
  background: var(--hwf-bg);
  color: var(--hwf-ink);
  -webkit-font-smoothing: antialiased;
}
.hwf-root canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  max-width: none;
  pointer-events: auto;
}
.hwf-top {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) repeat(3, minmax(0, 1fr));
  gap: clamp(18px, 2.5vw, 34px);
  padding: clamp(25px, 3.5vw, 48px) clamp(20px, 4vw, 58px) 0;
  font-family: var(--hwf-mono);
  font-size: clamp(11px, 0.82vw, 13px);
  letter-spacing: 0.13em;
  text-transform: uppercase;
  line-height: 1.9;
}
.hwf-brand-lockup {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}
.hwf-logo-link {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: clamp(44px, 4.4vw, 58px);
  height: clamp(44px, 4.4vw, 58px);
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--hwf-ink) 20%, transparent);
  border-radius: 14px;
  background: color-mix(in srgb, var(--hwf-ink) 7%, transparent);
  transition: border-color .2s ease, background .2s ease, transform .2s ease;
}
.hwf-logo-link:hover {
  transform: translateY(-2px);
  border-color: color-mix(in srgb, var(--hwf-ink) 42%, transparent);
  background: color-mix(in srgb, var(--hwf-ink) 12%, transparent);
}
.hwf-logo-link:focus-visible {
  outline: 2px solid var(--hwf-ink);
  outline-offset: 4px;
}
.hwf-logo {
  display: block;
  width: 100%;
  height: 100%;
  padding: 6px;
  object-fit: contain;
}
.hwf-brand-copy { min-width: 0; }
.hwf-brand strong {
  display: block;
  font-size: clamp(14px, 1vw, 16px);
  font-weight: 700;
  letter-spacing: 0.16em;
}
.hwf-brand span {
  display: block;
  margin-top: 5px;
  opacity: 0.56;
  font-size: clamp(10px, 0.76vw, 12px);
}
.hwf-col h3 {
  margin: 0 0 8px;
  font: inherit;
  opacity: 0.52;
  font-weight: 700;
}
.hwf-col ul {
  list-style: none;
  margin: 0;
  padding: 0;
}
.hwf-col li + li { margin-top: 3px; }
.hwf-col a,
.hwf-up {
  color: inherit;
  text-decoration: none;
  opacity: 0.82;
  background: none;
  border: 0;
  padding: 0;
  font: inherit;
  letter-spacing: inherit;
  text-transform: inherit;
  cursor: pointer;
  background-image: linear-gradient(currentColor, currentColor);
  background-size: 0% 1px;
  background-repeat: no-repeat;
  background-position: 0 100%;
  transition: opacity 0.25s ease, background-size 0.35s cubic-bezier(.2,.7,.1,1);
}
.hwf-col a:hover,
.hwf-up:hover { opacity: 1; background-size: 100% 1px; }
.hwf-col a:focus-visible,
.hwf-up:focus-visible { outline: 1px solid currentColor; outline-offset: 4px; opacity: 1; }
.hwf-rule {
  position: relative;
  z-index: 1;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 16px;
  margin: clamp(20px, 2.8vw, 36px) clamp(20px, 4vw, 58px) 0;
  padding-top: 14px;
  border-top: 1px solid color-mix(in srgb, var(--hwf-ink) 20%, transparent);
  font-family: var(--hwf-mono);
  font-size: clamp(11px, 0.82vw, 13px);
  letter-spacing: 0.13em;
  text-transform: uppercase;
}
.hwf-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
@media (max-width: 760px) {
  .hwf-top {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 20px 22px;
    padding: 26px 22px 0;
    font-size: 11px;
    line-height: 1.85;
  }
  .hwf-brand { grid-column: 1 / -1; }
  .hwf-brand strong { font-size: 14px; }
  .hwf-brand span { font-size: 10px; }
  .hwf-rule { margin: 22px 22px 0; font-size: 11px; }
}
@media (max-width: 390px) {
  .hwf-top { gap: 16px 14px; padding-inline: 18px; font-size: 10px; letter-spacing: 0.1em; }
  .hwf-brand strong { font-size: 13px; }
  .hwf-rule { margin-inline: 18px; }
}
@media (prefers-reduced-motion: reduce) {
  .hwf-col a, .hwf-up { transition: none; }
}
`;

interface DotCanvasState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  homeX: number;
  homeY: number;
  radius: number;
}

export default function HalftoneWordmarkFooter({
  wordmark = "amdevs",
  label = "AM DEVS ",
  meta = "Web design · Development · Digital experiences",
  columns = [],
  backToTop = true,
  preset = "cobalt",
  palette,
  dotGap = 6,
  radius = 86,
  crop = 0.2,
  grain = 0.28,
  interactive = true,
  fontFamily = SANS_STACK,
  fontWeight = 850,
  monoFamily = MONO_STACK,
  height = "clamp(450px, 48vw, 570px)",
  className = "",
  logoSrc = "/logo.png",
  logoAlt = "AM DEVS logo",
  logoHref = "#top",
}: HalftoneWordmarkFooterProps) {
  const colors = { ...(PRESETS[preset] || PRESETS.cobalt), ...(palette || {}) };
  const rootRef = React.useRef<HTMLElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const options = React.useRef({
    colors,
    dotGap,
    radius,
    crop,
    grain,
    interactive,
    fontFamily,
    fontWeight,
    wordmark,
  });

  options.current = {
    colors,
    dotGap,
    radius,
    crop,
    grain,
    interactive,
    fontFamily,
    fontWeight,
    wordmark,
  };

  const effectKey = [
    wordmark,
    dotGap,
    crop,
    grain,
    fontFamily,
    fontWeight,
    colors.background,
    colors.ink,
    colors.warm,
  ].join("|");

  React.useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let heightPx = 0;
    let dpr = 1;
    let pointerX = -1e5;
    let pointerY = -1e5;
    let raf = 0;
    let visible = true;
    let awake = true;
    let ring = { x: 0, y: 0, time: -1 };
    let dots: DotCanvasState[] = [];
    let grainTile: HTMLCanvasElement | null = null;

    const layout = () => {
      const current = options.current;
      const rect = root.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      heightPx = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(heightPx * dpr);

      const mask = document.createElement("canvas");
      mask.width = width;
      mask.height = heightPx;
      const maskContext = mask.getContext("2d", { willReadFrequently: true });
      if (!maskContext) return;

      const word = current.wordmark || " ";
      maskContext.font = `${current.fontWeight} 100px ${current.fontFamily}`;
      const fit = hwfFitSize(maskContext.measureText(word).width, width * 1.02);
      maskContext.font = `${current.fontWeight} ${fit}px ${current.fontFamily}`;

      const metrics = maskContext.measureText(word);
      const capHeight = metrics.actualBoundingBoxAscent || fit * 0.72;
      const cropAmount = Math.max(0, Math.min(0.6, current.crop));
      maskContext.fillStyle = "#000";
      maskContext.textBaseline = "alphabetic";
      maskContext.fillText(word, (width - metrics.width) / 2, heightPx + capHeight * cropAmount);

      const imageData = maskContext.getImageData(0, 0, width, heightPx).data;
      const gap = Math.max(3, current.dotGap);
      const cols = Math.ceil(width / gap);
      const rows = Math.ceil(heightPx / gap);
      const nextDots: DotCanvasState[] = [];

      for (let gy = 0; gy < rows; gy += 1) {
        for (let gx = 0; gx < cols; gx += 1) {
          let sum = 0;
          for (let sy = 0; sy < 3; sy += 1) {
            for (let sx = 0; sx < 3; sx += 1) {
              const x = Math.min(width - 1, Math.floor(gx * gap + ((sx + 0.5) * gap) / 3));
              const y = Math.min(heightPx - 1, Math.floor(gy * gap + ((sy + 0.5) * gap) / 3));
              sum += imageData[(y * width + x) * 4 + 3];
            }
          }
          const coverage = sum / (9 * 255);
          if (coverage < 0.06) continue;
          const homeX = gx * gap + gap / 2;
          const homeY = gy * gap + gap / 2;
          nextDots.push({
            x: homeX,
            y: homeY,
            vx: 0,
            vy: 0,
            homeX,
            homeY,
            radius: hwfRadius(coverage, gap),
          });
        }
      }
      dots = nextDots;

      grainTile = document.createElement("canvas");
      grainTile.width = 256;
      grainTile.height = 256;
      const grainContext = grainTile.getContext("2d");
      if (grainContext) {
        const data = grainContext.createImageData(256, 256);
        for (let i = 0; i < data.data.length; i += 4) {
          const value = Math.random() * 255;
          data.data[i] = value;
          data.data[i + 1] = value;
          data.data[i + 2] = value;
          data.data[i + 3] = Math.random() < 0.5 ? 0 : 255;
        }
        grainContext.putImageData(data, 0, 0);
      }
      awake = true;
    };

    const draw = (now: number) => {
      const current = options.current;
      const ink = hwfHex(current.colors.ink) || [223, 231, 255];
      const warm = hwfHex(current.colors.warm) || [96, 165, 250];
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.fillStyle = current.colors.background;
      context.fillRect(0, 0, width, heightPx);

      const pushRadius = current.interactive && !reducedMotion ? Math.max(0, current.radius) : 0;
      const ringAge = ring.time < 0 ? 1e9 : now - ring.time;
      const ringRadius = ringAge * 0.9;
      let moving = false;

      for (const dot of dots) {
        if (!reducedMotion) {
          if (ringAge < 900) {
            const dx = dot.homeX - ring.x;
            const dy = dot.homeY - ring.y;
            const distance = Math.hypot(dx, dy) + 0.001;
            const band = 1 - Math.min(1, Math.abs(distance - ringRadius) / 26);
            if (band > 0) {
              const force = band * 3.2 * (1 - ringAge / 900);
              dot.vx += (dx / distance) * force;
              dot.vy += (dy / distance) * force;
            }
          }

          const [x, y, vx, vy] = hwfStep(
            dot.x,
            dot.y,
            dot.vx,
            dot.vy,
            dot.homeX,
            dot.homeY,
            pointerX,
            pointerY,
            pushRadius,
          );
          dot.x = x;
          dot.y = y;
          dot.vx = vx;
          dot.vy = vy;

          if (Math.abs(vx) + Math.abs(vy) > 0.02 || Math.abs(x - dot.homeX) + Math.abs(y - dot.homeY) > 0.05) {
            moving = true;
          } else {
            dot.x = dot.homeX;
            dot.y = dot.homeY;
            dot.vx = 0;
            dot.vy = 0;
          }
        }

        const warmth = hwfWarmth(dot.x, dot.y, dot.homeX, dot.homeY, 28);
        context.fillStyle = warmth > 0.02
          ? `rgb(${Math.round(ink[0] + (warm[0] - ink[0]) * warmth)},${Math.round(ink[1] + (warm[1] - ink[1]) * warmth)},${Math.round(ink[2] + (warm[2] - ink[2]) * warmth)})`
          : current.colors.ink;
        context.beginPath();
        context.arc(dot.x, dot.y, dot.radius, 0, Math.PI * 2);
        context.fill();
      }

      if (grainTile && current.grain > 0) {
        context.globalAlpha = Math.min(1, current.grain) * 0.09;
        context.globalCompositeOperation = "overlay";
        const pattern = context.createPattern(grainTile, "repeat");
        if (pattern) {
          context.fillStyle = pattern;
          context.fillRect(0, 0, width, heightPx);
        }
        context.globalAlpha = 1;
        context.globalCompositeOperation = "source-over";
      }

      // Keep animating while the pointer is over the dot field, or while dots/ring settle.
      awake = moving || ringAge < 900 || (current.interactive && pointerX > -1e4);
    };

    const loop = (now: number) => {
      raf = 0;
      if (!visible) return;
      draw(now);
      if (awake) raf = window.requestAnimationFrame(loop);
    };

    const wake = () => {
      awake = true;
      if (!raf && visible) raf = window.requestAnimationFrame(loop);
    };

    const localPoint = (event: PointerEvent): [number, number] => {
      const bounds = canvas.getBoundingClientRect();
      return [event.clientX - bounds.left, event.clientY - bounds.top];
    };

    const onMove = (event: PointerEvent) => {
      if (!options.current.interactive) return;
      [pointerX, pointerY] = localPoint(event);
      wake();
    };
    const onLeave = () => {
      pointerX = -1e5;
      pointerY = -1e5;
      wake();
    };
    const onDown = (event: PointerEvent) => {
      if (!options.current.interactive || reducedMotion) return;
      if ((event.target as HTMLElement).closest("a,button")) return;
      const [x, y] = localPoint(event);
      ring = { x, y, time: performance.now() };
      wake();
    };

    layout();
    draw(performance.now());
    wake();

    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("pointerdown", onDown);

    const resizeObserver = new ResizeObserver(() => {
      layout();
      wake();
    });
    resizeObserver.observe(root);

    const intersectionObserver = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
      if (visible) wake();
      else if (raf) {
        window.cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    intersectionObserver.observe(root);

    let alive = true;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!alive) return;
        layout();
        wake();
      });
    }

    return () => {
      alive = false;
      window.cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("pointerdown", onDown);
    };
  }, [effectKey]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer
      ref={rootRef}
      className={`hwf-root ${className}`.trim()}
      style={{
        height,
        "--hwf-bg": colors.background,
        "--hwf-ink": colors.ink,
        "--hwf-mono": monoFamily,
      } as React.CSSProperties}
    >
      <style>{HWF_CSS}</style>
      <canvas ref={canvasRef} aria-hidden="true" />
      <span className="hwf-sr">{wordmark}</span>

      <div className="hwf-top">
        <div className="hwf-brand">
          <div className="hwf-brand-lockup">
            {logoSrc ? (
              <a className="hwf-logo-link" href={logoHref} aria-label="AM DEVS home">
                <img
                  className="hwf-logo"
                  src={logoSrc}
                  alt={logoAlt}
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
              </a>
            ) : null}
            <div className="hwf-brand-copy">
              <strong>{label}</strong>
              <span>{meta}</span>
            </div>
          </div>
        </div>

        {columns.map((column) => (
          <nav className="hwf-col" key={column.title} aria-label={column.title}>
            <h3>{column.title}</h3>
            <ul>
              {column.links.map((link) => (
                <li key={`${column.title}-${link.label}`}>
                  <a href={link.href || "#top"}>{link.label}</a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="hwf-rule">
        {backToTop ? (
          <button type="button" className="hwf-up" onClick={scrollToTop}>
            Back to top ↑
          </button>
        ) : null}
      </div>
    </footer>
  );
}
