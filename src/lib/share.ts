/**
 * Card para compartilhar (Stories/WhatsApp): desenhado no próprio aparelho com <canvas>, sem servidor.
 * Usa só título, seção e fonte — não copia imagem de terceiros (direitos autorais).
 */
function wrap(ctx: CanvasRenderingContext2D, text: string, max: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(t).width > max && cur) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}

export async function makeCard(opts: { kicker: string; title: string; footer: string; accent?: string }): Promise<Blob | null> {
  const W = 1080, H = 1350;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  await document.fonts?.ready;
  ctx.fillStyle = '#20152F'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#DCCBFF'; ctx.beginPath(); ctx.arc(W - 80, 120, 260, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = opts.accent ?? '#D8F38C'; ctx.fillRect(90, 150, 140, 14);
  ctx.fillStyle = '#FAF8F2';
  ctx.font = '700 40px "Inter Variable", sans-serif';
  ctx.fillText(opts.kicker.toUpperCase(), 90, 250);
  ctx.font = '800 76px "Bricolage Grotesque Variable", sans-serif';
  const lines = wrap(ctx, opts.title, W - 180).slice(0, 9);
  lines.forEach((l, i) => ctx.fillText(l, 90, 380 + i * 92));
  ctx.font = '500 34px "Inter Variable", sans-serif';
  ctx.fillStyle = '#B3A8C7';
  ctx.fillText(opts.footer, 90, H - 170);
  ctx.fillStyle = '#D8F38C';
  ctx.font = '800 54px "Bricolage Grotesque Variable", sans-serif';
  ctx.fillText('tô sabendo.', 90, H - 90);
  return new Promise((res) => c.toBlob((b) => res(b), 'image/png'));
}

export async function shareCard(opts: { kicker: string; title: string; footer: string; url?: string }): Promise<'shared' | 'downloaded' | 'failed'> {
  const blob = await makeCard(opts);
  if (!blob) return 'failed';
  const file = new File([blob], 'to-sabendo.png', { type: 'image/png' });
  const data: ShareData = { files: [file], title: opts.title, text: `${opts.title}${opts.url ? `\n${opts.url}` : ''}` };
  if (navigator.canShare?.(data)) {
    try { await navigator.share(data); return 'shared'; } catch { return 'failed'; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'to-sabendo.png';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return 'downloaded';
}
