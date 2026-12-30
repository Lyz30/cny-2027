import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Lock, Sparkles, Volume2, VolumeX, Wand2 } from 'lucide-react';
import { LAMB_THEMES } from '../data/presets';
import { festiveAudio } from '../utils/sound';
import FireworksCanvas from './FireworksCanvas';
import GiftEggPanel from './GiftEggPanel';
import ScratchFortuneCard from './ScratchFortuneCard';

export default function GreetingExperience({
  config,
  previewMode = false,
  startOpened = false,
  onOpenStudio,
}) {
  const [opened, setOpened] = useState(startOpened);
  const [unsealing, setUnsealing] = useState(false);
  const [passInput, setPassInput] = useState('');
  const [passError, setPassError] = useState(false);
  const [muted, setMuted] = useState(false);
  const [flippedCards, setFlippedCards] = useState({});
  const fwRef = useRef(null);

  useEffect(() => {
    setOpened(startOpened);
    setPassInput('');
    setPassError(false);
  }, [startOpened, config.passcode]);

  const activeLamb = useMemo(() => {
    return LAMB_THEMES.find((t) => t.id === config.lambId) || LAMB_THEMES[0];
  }, [config.lambId]);

  const needsPasscode = Boolean((config.passcode || '').trim());

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    festiveAudio.setMuted(next);
  };

  const handleUnseal = (e) => {
    if (e) e.preventDefault();
    if (needsPasscode) {
      const expected = config.passcode.trim().toLowerCase();
      if (passInput.trim().toLowerCase() !== expected) {
        setPassError(true);
        setTimeout(() => setPassError(false), 520);
        return;
      }
    }
    setUnsealing(true);
    festiveAudio.playEnvelopeOpen();
    setTimeout(() => {
      setOpened(true);
      setUnsealing(false);
      setTimeout(() => fwRef.current?.launchSalvo(4), 160);
    }, 420);
  };

  const handleSkyTap = (e) => {
    if (e.target.closest('button, a, input, canvas.scratch-canvas')) return;
    fwRef.current?.burstAt(e.clientX, e.clientY, true);
  };

  const toggleMemory = (idx) => {
    setFlippedCards((prev) => ({ ...prev, [idx]: !prev[idx] }));
    festiveAudio.playBoxTap(1);
  };

  return (
    <div
      className={`greeting-shell ${previewMode ? 'is-preview' : ''} ${
        opened ? 'is-opened' : 'is-sealed'
      }`}
      onClick={opened ? handleSkyTap : undefined}
    >
      {/* Background Interactive Fireworks Canvas */}
      <FireworksCanvas ref={fwRef} active={opened} />

      {/* Decorative Swaying Corner Lanterns */}
      <div className="ambient-lanterns" aria-hidden="true">
        <div className="lantern-swing left">🏮</div>
        <div className="lantern-swing right">🏮</div>
      </div>

      {/* Top Utility Floating Bar */}
      {!previewMode && (
        <header className="top-float-bar">
          <button
            type="button"
            className="float-pill-btn"
            onClick={handleToggleMute}
            aria-label={muted ? '开启新春音效' : '静音'}
          >
            {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
            <span>{muted ? '静音' : '音效'}</span>
          </button>

          <div className="top-float-right">
            {opened && (
              <button
                type="button"
                className="float-pill-btn gold-pill"
                onClick={() => fwRef.current?.launchSalvo(5)}
              >
                <Sparkles size={14} />
                <span>放烟花</span>
              </button>
            )}
            {config.showCreatorEntry && onOpenStudio && (
              <button
                type="button"
                className="float-pill-btn studio-pill"
                onClick={onOpenStudio}
              >
                <Wand2 size={14} />
                <span>做我的一人一版</span>
              </button>
            )}
          </div>
        </header>
      )}

      {/* STAGE 1: Sealed Festive Envelope */}
      {!opened ? (
        <main className="sealed-stage">
          <div className={`envelope-card ${unsealing ? 'is-unsealing' : ''}`}>
            <div className="envelope-flap" />

            <div className="envelope-badge">{config.relationTag || '2027 丁未羊年限定'}</div>

            <div className="envelope-lamb-peek">
              <img src="./assets/bubble-pendant.png" alt="绒福小羊" />
            </div>

            <p className="envelope-to">
              致 <strong>{config.recipient || '亲爱的朋友'}</strong>
            </p>
            <h1 className="envelope-headline">你有一份 2027 羊年专属彩蛋</h1>
            <p className="envelope-from">来自 {config.sender || '你的老友'} 的亲启祝福</p>

            {needsPasscode ? (
              <form className={`passcode-form ${passError ? 'is-shake' : ''}`} onSubmit={handleUnseal}>
                <label className="passcode-hint">
                  <Lock size={13} />
                  <span>{config.passcodeHint || '输入口令解锁专属彩蛋'}</span>
                </label>
                <div className="passcode-row">
                  <input
                    type="text"
                    value={passInput}
                    onChange={(e) => setPassInput(e.target.value)}
                    placeholder="输入暗号..."
                    className="passcode-input"
                  />
                  <button type="submit" className="wax-seal-btn mini">
                    開
                  </button>
                </div>
                {passError && <span className="passcode-error">暗号不太对哦，再想想提示～</span>}
              </form>
            ) : (
              <div className="seal-btn-wrap">
                <button
                  type="button"
                  className="wax-seal-btn"
                  onClick={handleUnseal}
                  aria-label="点击拆封新年彩蛋"
                >
                  <span className="wax-seal-char">開</span>
                </button>
                <span className="seal-hint">轻点金印，启封 2027 好运</span>
              </div>
            )}
          </div>
        </main>
      ) : (
        /* STAGES 2–5: Unsealed Storybook Experience */
        <main className="storybook-flow">
          {/* STAGE 2: Fireworks Hero & Personalized Letter */}
          <section className="hero-greeting-stage">
            <div className="hero-year-tag">丁未羊年 · 二〇二七 · {config.relationTag || '专属限定'}</div>

            <div className="hero-lamb-medallion">
              <div className="medallion-ring" />
              <img src={activeLamb.gif} alt={activeLamb.name} className="hero-lamb-gif" />
            </div>

            <p className="sky-tap-tip">✨ 轻点屏幕空白处，随时为你放一朵 2027 烟花</p>

            <article className="story-card letter-card">
              <div className="letter-salutation">
                致 <span>{config.recipient || '亲爱的朋友'}</span>：
              </div>
              <h2 className="letter-title">{config.greetingTitle || '2027 丁未羊年 · 喜气洋洋'}</h2>
              <div className="letter-paragraphs">
                {(config.greetingBody || '').split('\n').map((line, i) =>
                  line.trim() ? <p key={i}>{line}</p> : <div key={i} className="para-gap" />
                )}
              </div>
              <div className="letter-sign">
                <span>—— {config.sender || '你的老友'}</span>
                <small>2027 丁未春 · 绒福小羊代贺</small>
              </div>
            </article>
          </section>

          {/* STAGE 3: Annual Memories Polaroid Cards */}
          {Array.isArray(config.memories) && config.memories.length > 0 && (
            <section className="story-card memories-section">
              <div className="section-eyebrow">
                <Sparkles size={15} />
                <span>2026 → 2027 · 我们的年度回忆彩蛋</span>
              </div>
              <h3 className="section-title">轻点卡片，翻开这一年的闪光碎片</h3>

              <div className="memory-cards-list">
                {config.memories.map((mem, idx) => {
                  const isOpen = Boolean(flippedCards[idx]);
                  return (
                    <button
                      key={idx}
                      type="button"
                      className={`memory-polaroid ${isOpen ? 'is-expanded' : ''}`}
                      onClick={() => toggleMemory(idx)}
                    >
                      <div className="memory-head">
                        <span className="memory-emoji">{mem.emoji || '🏮'}</span>
                        <div className="memory-meta">
                          <span className="memory-tag">{mem.tag || `回忆 #${idx + 1}`}</span>
                          <strong className="memory-heading">{mem.title}</strong>
                        </div>
                        <span className="memory-pill">{isOpen ? '已展开' : '轻点查看'}</span>
                      </div>
                      <p className="memory-desc">{mem.desc}</p>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* STAGE 4: Scratch-off 2027 Fortune Card */}
          <ScratchFortuneCard
            recipient={config.recipient}
            sender={config.sender}
            fortuneMode={config.fortuneMode}
            fortuneId={config.fortuneId}
            lambId={config.lambId}
            onReveal={() => fwRef.current?.launchSalvo(3)}
          />

          {/* STAGE 5: Red Packet Cover / Blue Packet Blind-Box / Visual Bonus */}
          <GiftEggPanel config={config} onCelebrate={() => fwRef.current?.launchSalvo(5)} />

          {/* Warm Footer */}
          <footer className="storybook-footer">
            <div className="footer-crest">丁未羊年 · 绒福小羊 · 岁岁安康</div>
            {!previewMode && config.showCreatorEntry && onOpenStudio && (
              <button type="button" className="btn-footer-studio" onClick={onOpenStudio}>
                <Wand2 size={15} />
                <span>我也想定制一版送朋友 / 下载全套羊年素材</span>
              </button>
            )}
          </footer>
        </main>
      )}
    </div>
  );
}
