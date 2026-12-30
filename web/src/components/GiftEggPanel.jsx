import React, { useState } from 'react';
import { Check, Copy, Download, Gift, Sparkles, X } from 'lucide-react';
import { ASSET_PACK_ITEMS } from '../data/presets';
import { festiveAudio } from '../utils/sound';

export default function GiftEggPanel({ config, onCelebrate }) {
  const [copied, setCopied] = useState(false);
  const [tapCount, setTapCount] = useState(0);
  const [boxOpened, setBoxOpened] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [activeAsset, setActiveAsset] = useState(null);

  const showRedPacket = config.giftType === 'redpacket' || config.giftType === 'both';
  const showBlueBox = config.giftType === 'bluebox' || config.giftType === 'both';
  const showAssets = config.showAssetBonus || config.giftType === 'assets';

  const handleCopyCode = async () => {
    const code = (config.redPacketCode || '').trim();
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = code;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    festiveAudio.playFortuneReveal();
    setTimeout(() => setCopied(false), 2400);
  };

  const handleBlueBoxTap = () => {
    if (boxOpened) return;
    const next = tapCount + 1;
    setTapCount(next);
    setShaking(true);
    setTimeout(() => setShaking(false), 380);

    if (next < 3) {
      festiveAudio.playBoxTap(next);
    } else {
      setBoxOpened(true);
      festiveAudio.playBoxOpen();
      if (onCelebrate) onCelebrate();
    }
  };

  const bonusAssets = ASSET_PACK_ITEMS.filter((item) =>
    ['wallpaper', 'sticker-gongxi', 'sticker-baofu', 'sticker-yanhua', 'sticker-lanbao'].includes(
      item.id
    )
  );

  return (
    <div className="gift-egg-stack">
      {/* Mode A: WeChat Red Packet Cover Redemption */}
      {showRedPacket && (
        <section className="story-card redpacket-egg-card">
          <div className="section-eyebrow">
            <Sparkles size={15} />
            <span>压轴彩蛋 · 2027 专属红包封面</span>
          </div>
          <h3 className="section-title">领一只「绒福小羊」微信红包封面</h3>

          <div className="rp-showcase">
            <div className="rp-card-mockup">
              <img
                src="./assets/cover-pendant.png"
                alt="红包封面挂件"
                className="rp-pendant-overlay"
              />
              <img
                src="./assets/red-packet-cover.jpg"
                alt="2027 绒福小羊红包封面"
                className="rp-cover-img"
              />
              <div className="rp-open-circle">開</div>
            </div>
          </div>

          {config.redPacketCode ? (
            <div className="redeem-box">
              <div className="redeem-label">专属领取序列号</div>
              <div className="redeem-code-row">
                <code className="redeem-code">{config.redPacketCode}</code>
                <button type="button" className="btn-copy-gold" onClick={handleCopyCode}>
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                  <span>{copied ? '已复制' : '复制码'}</span>
                </button>
              </div>
              <p className="redeem-note">
                {config.redPacketNote ||
                  '微信聊天发红包 → 红包封面 → 领取红包封面 → 输入序列号即可领取。'}
              </p>
            </div>
          ) : (
            <p className="redeem-note">
              点击上方封面可欣赏全套 2027 绒福小羊视觉设计，红包封面序列号待发送者补充。
            </p>
          )}
        </section>
      )}

      {/* Mode B: WeChat Blue Packet Blind-Box Unboxing */}
      {showBlueBox && (
        <section className="story-card bluebox-egg-card">
          <div className="section-eyebrow blue-eyebrow">
            <Gift size={15} />
            <span>{config.blueBoxBadge || '微信蓝包 · 拆礼盲盒彩蛋'}</span>
          </div>
          <h3 className="section-title">
            {boxOpened ? '惊喜揭晓！你的新年礼物来啦' : '轻点三下，拆开你的微信蓝包彩蛋'}
          </h3>

          {!boxOpened ? (
            <div className="bluebox-closed-stage">
              <button
                type="button"
                className={`bluebox-button ${shaking ? 'is-shaking' : ''}`}
                onClick={handleBlueBoxTap}
                aria-label="轻点拆开微信蓝包盲盒"
              >
                <div className={`bluebox-lid step-${tapCount}`}>
                  <div className="bluebox-bow" />
                  <div className="bluebox-ribbon-h" />
                </div>
                <div className="bluebox-body">
                  <div className="bluebox-ribbon-v" />
                  <span className="bluebox-seal">蓝包</span>
                </div>
              </button>
              <div className="bluebox-tap-meter">
                <div className="tap-dots">
                  {[1, 2, 3].map((idx) => (
                    <span key={idx} className={`tap-dot ${tapCount >= idx ? 'active' : ''}`} />
                  ))}
                </div>
                <span>
                  {tapCount === 0
                    ? '点一下礼盒摇一摇（0/3）'
                    : tapCount === 1
                    ? '丝带松开一点啦！再点 2 下（1/3）'
                    : '盖子要弹开啦！最后 1 下！（2/3）'}
                </span>
              </div>
            </div>
          ) : (
            <div className="bluebox-opened-stage">
              <img
                src="./assets/sticker-lanbao.gif"
                alt="蓝包拆开好运小羊"
                className="bluebox-lamb-gif"
              />
              <div className="bluebox-reveal-name">{config.blueBoxName || '一份神秘的新年暖心好礼'}</div>
              <p className="bluebox-reveal-note">{config.blueBoxTeaser}</p>
            </div>
          )}
        </section>
      )}

      {/* Bonus: Downloadable WeChat Wallpaper & Animated Stickers */}
      {showAssets && (
        <section className="story-card bonus-assets-card">
          <div className="section-eyebrow">
            <Sparkles size={15} />
            <span>顺手带走 · 2027 绒福小羊伴手礼</span>
          </div>
          <h3 className="section-title">微信状态壁纸 & 动态表情红包素材</h3>
          <p className="section-sub">点击任一素材放大，微信内长按保存即可设状态或添加到表情</p>

          <div className="bonus-grid">
            {bonusAssets.map((item) => (
              <button
                key={item.id}
                type="button"
                className="bonus-thumb-btn"
                onClick={() => setActiveAsset(item)}
              >
                <div className="bonus-thumb-frame">
                  <img src={item.preview} alt={item.title} loading="lazy" />
                </div>
                <span className="bonus-thumb-label">
                  {item.title.replace('动图表情：', '').replace('微信状态图 / ', '')}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {activeAsset && (
        <div className="lightbox-backdrop" onClick={() => setActiveAsset(null)}>
          <div className="lightbox-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="lightbox-close"
              onClick={() => setActiveAsset(null)}
              aria-label="关闭素材预览"
            >
              <X size={18} />
            </button>
            <h4>{activeAsset.title}</h4>
            <p className="lightbox-sub">{activeAsset.spec} · 手机长按保存，电脑点击下载</p>
            <img
              src={activeAsset.preview}
              alt={activeAsset.title}
              className="asset-lightbox-img"
            />
            <a
              href={activeAsset.preview}
              download={activeAsset.downloadName}
              className="btn-gold-solid"
            >
              <Download size={16} />
              <span>下载原文件</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
