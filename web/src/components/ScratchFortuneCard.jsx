import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, RefreshCw, Sparkles, X } from 'lucide-react';
import { FORTUNE_POOL, LAMB_THEMES } from '../data/presets';
import { generateFortunePoster } from '../utils/poster';
import { festiveAudio } from '../utils/sound';

export default function ScratchFortuneCard({
  recipient,
  sender,
  fortuneMode = 'random',
  fortuneId = 'deyi',
  lambId = 'gongxi',
  onReveal,
}) {
  const pickFortune = useCallback(
    (excludeId = null) => {
      if (fortuneMode === 'fixed') {
        return FORTUNE_POOL.find((f) => f.id === fortuneId) || FORTUNE_POOL[0];
      }
      const candidates = FORTUNE_POOL.filter((f) => f.id !== excludeId);
      return candidates[Math.floor(Math.random() * candidates.length)] || FORTUNE_POOL[0];
    },
    [fortuneMode, fortuneId]
  );

  const [fortune, setFortune] = useState(() => pickFortune());
  const [revealed, setRevealed] = useState(false);
  const [scratchPct, setScratchPct] = useState(0);
  const [posterUrl, setPosterUrl] = useState(null);
  const [generatingPoster, setGeneratingPoster] = useState(false);

  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const lastPointRef = useRef(null);
  const revealedRef = useRef(false);

  useEffect(() => {
    setFortune(pickFortune());
    setRevealed(false);
    revealedRef.current = false;
    setScratchPct(0);
  }, [fortuneMode, fortuneId, pickFortune]);

  const paintFoil = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(260, Math.floor(rect.width));
    const h = Math.max(220, Math.floor(rect.height));
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.globalCompositeOperation = 'source-over';

    // Metallic champagne-gold foil gradient
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#F5D68B');
    grad.addColorStop(0.28, '#E4B150');
    grad.addColorStop(0.54, '#FBE3A1');
    grad.addColorStop(0.78, '#D79E3B');
    grad.addColorStop(1, '#F1CB78');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle diagonal foil sheen bands
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 250, 232, 0.25)';
    ctx.lineWidth = 14;
    for (let x = -h; x < w + h; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + h * 0.65, h);
      ctx.stroke();
    }
    ctx.restore();

    // Fine foil grain dots
    ctx.fillStyle = 'rgba(138, 84, 16, 0.08)';
    for (let i = 0; i < 180; i++) {
      ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }

    // Inner dashed gold frame
    ctx.strokeStyle = 'rgba(136, 74, 14, 0.34)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.setLineDash([]);

    // Embossed instructions
    ctx.textAlign = 'center';
    ctx.fillStyle = '#7A3D0B';
    ctx.font = '700 22px "Noto Serif SC", "PingFang SC", "Microsoft YaHei", serif';
    ctx.fillText('✦ 刮开 2027 羊年上上签 ✦', w / 2, h / 2 - 12);

    ctx.fillStyle = 'rgba(122, 61, 11, 0.78)';
    ctx.font = '500 14px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('用手指或鼠标涂抹金箔，揭晓今年专属好运', w / 2, h / 2 + 22);
  }, []);

  useEffect(() => {
    if (!revealed) {
      const id = requestAnimationFrame(paintFoil);
      return () => cancelAnimationFrame(id);
    }
  }, [revealed, fortune.id, paintFoil]);

  const triggerReveal = useCallback(() => {
    if (revealedRef.current) return;
    revealedRef.current = true;
    setRevealed(true);
    setScratchPct(100);
    festiveAudio.playFortuneReveal();
    if (onReveal) onReveal();
  }, [onReveal]);

  const checkProgress = () => {
    const canvas = canvasRef.current;
    if (!canvas || revealedRef.current) return;
    const ctx = canvas.getContext('2d');
    const { width, height } = canvas;
    const data = ctx.getImageData(0, 0, width, height).data;
    let cleared = 0;
    let total = 0;
    const step = 12;
    for (let y = 0; y < height; y += step) {
      for (let x = 0; x < width; x += step) {
        const idx = (y * width + x) * 4 + 3;
        total++;
        if (data[idx] < 64) cleared++;
      }
    }
    const pct = Math.round((cleared / Math.max(1, total)) * 100);
    setScratchPct(pct);
    if (pct >= 42) {
      triggerReveal();
    }
  };

  const scratchAt = (clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas || revealedRef.current) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    const ctx = canvas.getContext('2d');

    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 38;

    ctx.beginPath();
    if (lastPointRef.current) {
      ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    } else {
      ctx.arc(x, y, 20, 0, Math.PI * 2);
      ctx.fill();
    }
    lastPointRef.current = { x, y };
    festiveAudio.playScratchTick();
  };

  const handlePointerDown = (e) => {
    if (revealedRef.current) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    drawingRef.current = true;
    lastPointRef.current = null;
    scratchAt(e.clientX, e.clientY);
  };

  const handlePointerMove = (e) => {
    if (!drawingRef.current || revealedRef.current) return;
    scratchAt(e.clientX, e.clientY);
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    lastPointRef.current = null;
    checkProgress();
  };

  const handleRedraw = () => {
    const next = pickFortune(fortune.id);
    setFortune(next);
    setRevealed(false);
    revealedRef.current = false;
    setScratchPct(0);
  };

  const handleMakePoster = async () => {
    setGeneratingPoster(true);
    try {
      const url = await generateFortunePoster({ recipient, sender, fortune, lambId });
      setPosterUrl(url);
    } finally {
      setGeneratingPoster(false);
    }
  };

  const fortuneLamb = useMemo(() => {
    return LAMB_THEMES.find((t) => t.id === (fortune.lambId || lambId)) || LAMB_THEMES[0];
  }, [fortune.lambId, lambId]);

  return (
    <section className="story-card fortune-section">
      <div className="section-eyebrow">
        <Sparkles size={15} />
        <span>2027 丁未羊年 · 刮刮乐上上签</span>
      </div>
      <h3 className="section-title">刮开金箔，领取你的新年头彩签</h3>

      <div className={`scratch-stage ${revealed ? 'is-revealed' : ''}`}>
        {/* Revealed Fortune Content */}
        <div className="fortune-slip">
          <div className="fortune-slip-head">
            <span className="fortune-rank-pill">{fortune.rank}</span>
            <h4 className="fortune-title">{fortune.title}</h4>
          </div>
          <div className="fortune-body-grid">
            <img
              src={fortuneLamb.png}
              alt={fortune.title}
              className="fortune-lamb-thumb"
              loading="lazy"
            />
            <div className="fortune-poem">
              {fortune.poem.split('\n').map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
          </div>
          <div className="fortune-keyword">✦ {fortune.keyword} ✦</div>
          <p className="fortune-tip">{fortune.luckyTip}</p>
        </div>

        {/* Interactive Gold Foil Scratch Canvas */}
        {!revealed && (
          <canvas
            ref={canvasRef}
            className="scratch-canvas"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          />
        )}
      </div>

      <div className="fortune-actions">
        {!revealed ? (
          <div className="scratch-hint-row">
            <span className="scratch-progress">已刮开 {scratchPct}%</span>
            <button type="button" className="btn-ghost-warm" onClick={triggerReveal}>
              一键直接刮开
            </button>
          </div>
        ) : (
          <div className="revealed-btn-row">
            <button
              type="button"
              className="btn-gold-solid"
              onClick={handleMakePoster}
              disabled={generatingPoster}
            >
              <Download size={16} />
              <span>{generatingPoster ? '正在绘制签文海报...' : '保存专属签文海报'}</span>
            </button>
            {fortuneMode === 'random' && (
              <button type="button" className="btn-ghost-warm" onClick={handleRedraw}>
                <RefreshCw size={15} />
                <span>再刮一签</span>
              </button>
            )}
          </div>
        )}
      </div>

      {posterUrl && (
        <div className="lightbox-backdrop" onClick={() => setPosterUrl(null)}>
          <div className="lightbox-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="lightbox-close"
              onClick={() => setPosterUrl(null)}
              aria-label="关闭海报预览"
            >
              <X size={18} />
            </button>
            <h4>你的 2027 羊年签文海报</h4>
            <p className="lightbox-sub">手机微信内可长按图片直接保存，电脑端可点击下方下载</p>
            <img src={posterUrl} alt="2027 羊年上上签海报" className="poster-preview-img" />
            <a
              href={posterUrl}
              download={`2027羊年上上签-${recipient || '好友'}-${fortune.title}.png`}
              className="btn-gold-solid"
            >
              <Download size={16} />
              <span>下载高清 PNG 海报</span>
            </a>
          </div>
        </div>
      )}
    </section>
  );
}
