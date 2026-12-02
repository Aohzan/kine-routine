const COLORS = ['#ff5a48', '#c42f22', '#f3efeb', '#9db2c6', '#ffc93c'];
const DURATION_MS = 4500;

/** Two bursts of confetti from the bottom corners; nothing when motion is reduced. */
export function launchConfetti(canvas: HTMLCanvasElement) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const context = canvas.getContext('2d');
  if (!context) return;
  const width = innerWidth;
  const height = innerHeight;
  canvas.width = width;
  canvas.height = height;
  let seed = 7;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const pieces = Array.from({ length: 220 }, (_, k) => {
    const fromRight = k % 2 === 1;
    const angle = -Math.PI / 2 + (fromRight ? -0.5 : 0.5) * random() - (fromRight ? 0.2 : -0.2);
    const speed = 9 + random() * 9;
    return {
      x: fromRight ? width : 0,
      y: height * 0.75,
      vx: (fromRight ? -1 : 1) * Math.abs(Math.cos(angle)) * speed,
      vy: -Math.abs(Math.sin(angle)) * speed - 4,
      r: random() * 6.28,
      vr: (random() - 0.5) * 0.3,
      w: 6 + random() * 6,
      h: 4 + random() * 4,
      color: COLORS[k % COLORS.length] as string,
    };
  });
  const started = performance.now();
  const frame = (now: number) => {
    context.clearRect(0, 0, width, height);
    for (const p of pieces) {
      p.vy += 0.25;
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.r += p.vr;
      context.save();
      context.translate(p.x, p.y);
      context.rotate(p.r);
      context.fillStyle = p.color;
      context.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2)));
      context.restore();
    }
    if (now - started < DURATION_MS) requestAnimationFrame(frame);
    else context.clearRect(0, 0, width, height);
  };
  requestAnimationFrame(frame);
}
