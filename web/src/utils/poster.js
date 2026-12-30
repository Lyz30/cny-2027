import { LAMB_THEMES } from '../data/presets';

function drawRoundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/**
 * 纯前端 Canvas 绘制高清「2027 丁未羊年上上签」可保存分享海报（1080 × 1520）
 */
export async function generateFortunePoster({ recipient, sender, fortune, lambId }) {
  const W = 1080;
  const H = 1520;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // 1. Lacquer crimson backdrop
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.35, 80, W * 0.5, H * 0.5, H * 0.85);
  bg.addColorStop(0, '#C4232B');
  bg.addColorStop(0.55, '#96121B');
  bg.addColorStop(1, '#640810');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Outer gold frames
  ctx.strokeStyle = 'rgba(248, 211, 128, 0.45)';
  ctx.lineWidth = 3;
  drawRoundRect(ctx, 42, 42, W - 84, H - 84, 38);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(248, 211, 128, 0.25)';
  ctx.lineWidth = 1.5;
  drawRoundRect(ctx, 58, 58, W - 116, H - 116, 30);
  ctx.stroke();

  // Header badge
  ctx.fillStyle = 'rgba(255, 240, 200, 0.14)';
  drawRoundRect(ctx, W / 2 - 220, 96, 440, 56, 28);
  ctx.fill();
  ctx.strokeStyle = 'rgba(248, 211, 128, 0.58)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = '#FCE4A6';
  ctx.font = '600 26px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('2027 丁未羊年 · 专属上上签', W / 2, 134);

  // Recipient header
  ctx.fillStyle = '#FFF5DF';
  ctx.font = '700 40px "Noto Serif SC", "Songti SC", "SimSun", serif';
  ctx.fillText(`致 ${recipient || '亲爱的朋友'}`, W / 2, 218);

  // Warm rice-paper inner fortune slip card
  const cardX = 96;
  const cardY = 264;
  const cardW = W - 192;
  const cardH = 1040;
  const paperGrad = ctx.createLinearGradient(0, cardY, 0, cardY + cardH);
  paperGrad.addColorStop(0, '#FFFDF7');
  paperGrad.addColorStop(1, '#F9EBD2');
  ctx.fillStyle = paperGrad;
  drawRoundRect(ctx, cardX, cardY, cardW, cardH, 36);
  ctx.fill();

  ctx.strokeStyle = '#DFAD5A';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(205, 145, 58, 0.35)';
  ctx.lineWidth = 1.5;
  drawRoundRect(ctx, cardX + 18, cardY + 18, cardW - 36, cardH - 36, 24);
  ctx.stroke();

  // Rank stamp pill
  ctx.fillStyle = '#B81B22';
  drawRoundRect(ctx, W / 2 - 110, cardY + 56, 220, 58, 29);
  ctx.fill();
  ctx.fillStyle = '#FFF2C6';
  ctx.font = '700 30px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(fortune.rank || '上上签', W / 2, cardY + 95);

  // Big Fortune Title
  ctx.fillStyle = '#8F1219';
  ctx.font = '800 84px "Noto Serif SC", "KaiTi", "SimSun", serif';
  ctx.fillText(fortune.title, W / 2, cardY + 218);

  // Divider line
  ctx.strokeStyle = 'rgba(184, 27, 34, 0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 180, cardY + 258);
  ctx.lineTo(W / 2 + 180, cardY + 258);
  ctx.stroke();

  // Draw lamb illustration
  const theme = LAMB_THEMES.find((t) => t.id === (fortune.lambId || lambId)) || LAMB_THEMES[0];
  try {
    const lambImg = await loadImage(theme.png);
    const imgSize = 350;
    ctx.drawImage(lambImg, (W - imgSize) / 2, cardY + 278, imgSize, imgSize);
  } catch {
    // Fallback gracefully if image fails
  }

  // Poem lines
  const lines = (fortune.poem || '').split('\n').filter(Boolean);
  ctx.fillStyle = '#4A1D1B';
  ctx.font = '600 38px "Noto Serif SC", "KaiTi", "SimSun", serif';
  lines.forEach((line, idx) => {
    ctx.fillText(line, W / 2, cardY + 690 + idx * 58);
  });

  // Keyword badge
  ctx.fillStyle = 'rgba(184, 27, 34, 0.08)';
  drawRoundRect(ctx, cardX + 90, cardY + 914, cardW - 180, 68, 34);
  ctx.fill();
  ctx.fillStyle = '#A61820';
  ctx.font = '700 30px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(`✦ ${fortune.keyword} ✦`, W / 2, cardY + 958);

  // Bottom signature
  ctx.fillStyle = '#FCE1A1';
  ctx.font = '500 28px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(`来自 ${sender || '你的老友'} 的 2027 羊年祝福`, W / 2, 1384);

  ctx.fillStyle = 'rgba(252, 225, 161, 0.68)';
  ctx.font = '400 22px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('丁未羊年 · 绒福小羊一人一版拜年彩蛋', W / 2, 1432);

  return canvas.toDataURL('image/png');
}
