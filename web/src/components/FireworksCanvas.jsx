import React, { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { festiveAudio } from '../utils/sound';

const PALETTES = [
  ['#FFF2B2', '#FFD166', '#F4A236', '#FFE8A3'],
  ['#FFE4B5', '#FF6B6B', '#FF9F68', '#FFD97D'],
  ['#FFF6D6', '#FF85A1', '#FFD166', '#FFB5A7'],
  ['#FFF0B3', '#6CC4FF', '#FFD166', '#A8E0FF'],
];

const FireworksCanvas = forwardRef(function FireworksCanvas({ active = true, className = '' }, ref) {
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const rafRef = useRef(null);

  const spawnBurst = (x, y, count = 42, withSound = true) => {
    const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
      const speed = 1.6 + Math.random() * 4.4;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.8,
        alpha: 1,
        decay: 0.013 + Math.random() * 0.014,
        radius: 1.8 + Math.random() * 2.5,
        color: palette[Math.floor(Math.random() * palette.length)],
        sparkle: Math.random() > 0.45,
      });
    }
    // Inner golden core ring
    for (let i = 0; i < 12; i++) {
      const angle = (Math.PI * 2 * i) / 12;
      const speed = 0.8 + Math.random() * 1.4;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: 0.022,
        radius: 2.2,
        color: '#FFF9DE',
        sparkle: true,
      });
    }
    if (withSound) {
      festiveAudio.playFireworkPop();
    }
  };

  useImperativeHandle(ref, () => ({
    burstAt(clientX, clientY, withSound = true) {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      spawnBurst(clientX - rect.left, clientY - rect.top, 44, withSound);
    },
    launchSalvo(count = 4) {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      for (let i = 0; i < count; i++) {
        setTimeout(() => {
          const x = rect.width * (0.18 + Math.random() * 0.64);
          const y = rect.height * (0.14 + Math.random() * 0.34);
          spawnBurst(x, y, 40, i < 2);
        }, i * 240);
      }
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const loop = () => {
      ctx.clearRect(0, 0, width, height);
      const list = particlesRef.current;
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.975;
        p.vy = p.vy * 0.975 + 0.055;
        p.alpha -= p.decay;
        if (p.alpha <= 0.02) {
          list.splice(i, 1);
          continue;
        }
        const twinkle = p.sparkle ? 0.65 + 0.35 * Math.sin(p.alpha * 26) : 1;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha * twinkle);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);

    let ambientTimer = null;
    if (active) {
      ambientTimer = setInterval(() => {
        if (document.hidden || particlesRef.current.length > 140) return;
        const x = width * (0.16 + Math.random() * 0.68);
        const y = height * (0.1 + Math.random() * 0.32);
        spawnBurst(x, y, 26, false);
      }, 3600);
    }

    return () => {
      window.removeEventListener('resize', resize);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (ambientTimer) clearInterval(ambientTimer);
    };
  }, [active]);

  return <canvas ref={canvasRef} className={`fireworks-canvas ${className}`} aria-hidden="true" />;
});

export default FireworksCanvas;
