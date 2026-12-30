import React, { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  ExternalLink,
  FolderDown,
  Gift,
  Image as ImageIcon,
  Plus,
  QrCode,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Upload,
  Users,
  Wand2,
} from 'lucide-react';
import {
  ASSET_PACK_ITEMS,
  DEFAULT_GREETING_CONFIG,
  FORTUNE_POOL,
  LAMB_THEMES,
  MESSAGE_TEMPLATES,
  NAMED_PRESETS,
} from '../data/presets';
import { buildShareUrl } from '../utils/codec';
import GreetingExperience from './GreetingExperience';

const STORAGE_KEY = 'cny2027_lucky_lamb_friends_v1';
const BASE_URL_KEY = 'cny2027_deploy_base_url';

function loadInitialFriends() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [
    {
      id: 'seed-bestie',
      updatedAt: '示例模板',
      config: NAMED_PRESETS.bestie,
    },
    {
      id: 'seed-family',
      updatedAt: '示例模板',
      config: NAMED_PRESETS.family,
    },
  ];
}

export default function CreatorStudio({ initialTab = 'editor', onBackToPreview }) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [config, setConfig] = useState(() => ({ ...DEFAULT_GREETING_CONFIG }));
  const [editingFriendId, setEditingFriendId] = useState(null);
  const [friends, setFriends] = useState(loadInitialFriends);
  const [baseUrl, setBaseUrl] = useState(() => localStorage.getItem(BASE_URL_KEY) || '');
  const [previewOpened, setPreviewOpened] = useState(true);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [toast, setToast] = useState('');
  const [assetFilter, setAssetFilter] = useState('全部');
  const fileInputRef = useRef(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2400);
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(friends));
    } catch {
      // ignore
    }
  }, [friends]);

  useEffect(() => {
    try {
      localStorage.setItem(BASE_URL_KEY, baseUrl);
    } catch {
      // ignore
    }
  }, [baseUrl]);

  const shareUrl = useMemo(() => buildShareUrl(config, baseUrl), [config, baseUrl]);
  const isLocalHost =
    !baseUrl.trim() &&
    (window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1' ||
      window.location.protocol === 'file:');

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(shareUrl, {
      width: 280,
      margin: 2,
      errorCorrectionLevel: 'L',
      color: { dark: '#7D1017', light: '#FFFBF3' },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [shareUrl]);

  const updateField = (key, value) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const applyTemplate = (tpl) => {
    setConfig((prev) => ({
      ...prev,
      relationTag: tpl.relationTag,
      greetingTitle: tpl.greetingTitle,
      greetingBody: tpl.greetingBody,
      memories: tpl.memories.map((m) => ({ ...m })),
      lambId: tpl.id === 'lanbao' ? 'lanbao' : tpl.id === 'family' ? 'yanhua' : prev.lambId,
      giftType: tpl.id === 'lanbao' ? 'bluebox' : prev.giftType,
    }));
    showToast(`已套用「${tpl.label}」模板`);
  };

  const updateMemory = (idx, field, val) => {
    setConfig((prev) => {
      const next = [...(prev.memories || [])];
      next[idx] = { ...next[idx], [field]: val };
      return { ...prev, memories: next };
    });
  };

  const addMemory = () => {
    if ((config.memories || []).length >= 4) {
      showToast('最多添加 4 条回忆卡片，保持链接精简好用');
      return;
    }
    setConfig((prev) => ({
      ...prev,
      memories: [
        ...(prev.memories || []),
        { tag: '2026 闪光时刻', title: '难忘的小瞬间', desc: '写下一句只有你们懂的回忆～', emoji: '✨' },
      ],
    }));
  };

  const removeMemory = (idx) => {
    setConfig((prev) => ({
      ...prev,
      memories: prev.memories.filter((_, i) => i !== idx),
    }));
  };

  const copyText = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    showToast(label);
  };

  const buildWeChatMessage = (cfg, url) => {
    const passLine = cfg.passcode?.trim()
      ? `\n🔐 解锁暗号提示：${cfg.passcodeHint || '我们之间的暗号'}`
      : '';
    const eggHint =
      cfg.giftType === 'bluebox'
        ? '里面藏了 2027 羊年烟花、刮刮乐上上签和你的蓝包拆礼盲盒～'
        : cfg.giftType === 'redpacket'
        ? '里面藏了 2027 羊年烟花、刮刮乐上上签和专属红包封面领取码～'
        : '里面藏了 2027 羊年烟花、刮刮乐上上签，还有红包封面与蓝包惊喜彩蛋～';
    return `🐑 ${cfg.recipient || '亲爱的朋友'}，2027 丁未羊年快乐！\n给你单独做了一页「一人一版」新年彩蛋，${eggHint}${passLine}\n👇 点开拆封：\n${url}`;
  };

  const handleSaveToFriends = () => {
    const nowStr = new Date().toLocaleString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
    const entry = {
      id: editingFriendId || `f-${Date.now()}`,
      updatedAt: nowStr,
      config: JSON.parse(JSON.stringify(config)),
    };
    setFriends((prev) => {
      const exists = prev.some((f) => f.id === entry.id);
      if (exists) return prev.map((f) => (f.id === entry.id ? entry : f));
      return [entry, ...prev];
    });
    setEditingFriendId(entry.id);
    showToast(`已保存「${config.recipient || '未命名好友'}」到好友名单`);
  };

  const handleEditFriend = (item) => {
    setConfig(JSON.parse(JSON.stringify(item.config)));
    setEditingFriendId(item.id);
    setActiveTab('editor');
    showToast(`正在编辑「${item.config.recipient}」的专属页`);
  };

  const handleDeleteFriend = (id) => {
    setFriends((prev) => prev.filter((f) => f.id !== id));
    if (editingFriendId === id) setEditingFriendId(null);
    showToast('已从名单中移除');
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(friends, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `2027羊年一人一版名单备份.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('名单 JSON 已导出备份');
  };

  const handleImportJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed)) {
          setFriends(parsed);
          showToast(`成功导入 ${parsed.length} 位好友配置`);
        }
      } catch {
        showToast('JSON 格式有误，未能导入');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const categories = ['全部', '封面套件', '状态与壁纸', '动态表情红包'];
  const filteredAssets =
    assetFilter === '全部'
      ? ASSET_PACK_ITEMS
      : ASSET_PACK_ITEMS.filter((a) => a.category === assetFilter);

  return (
    <div className="studio-shell">
      {/* Studio Top Bar */}
      <header className="studio-header">
        <div className="studio-brand">
          <img src="./assets/bubble-pendant.png" alt="绒福小羊" className="studio-brand-avatar" />
          <div>
            <h1>2027 丁未羊年 · 绒福小羊工坊</h1>
            <p>一人一版拜年彩蛋配置器 × 微信视觉全家桶中心（纯静态零后端）</p>
          </div>
        </div>

        <nav className="studio-tabs" aria-label="工坊功能切换">
          <button
            type="button"
            className={`studio-tab-btn ${activeTab === 'editor' ? 'active' : ''}`}
            onClick={() => setActiveTab('editor')}
          >
            <Wand2 size={16} />
            <span>一人一版配置</span>
          </button>
          <button
            type="button"
            className={`studio-tab-btn ${activeTab === 'friends' ? 'active' : ''}`}
            onClick={() => setActiveTab('friends')}
          >
            <Users size={16} />
            <span>好友名单 ({friends.length})</span>
          </button>
          <button
            type="button"
            className={`studio-tab-btn ${activeTab === 'assets' ? 'active' : ''}`}
            onClick={() => setActiveTab('assets')}
          >
            <ImageIcon size={16} />
            <span>2027 视觉全家桶</span>
          </button>
        </nav>

        <button
          type="button"
          className="btn-back-demo"
          onClick={() => onBackToPreview && onBackToPreview(config)}
        >
          <ArrowLeft size={15} />
          <span>全屏体验当前页</span>
        </button>
      </header>

      {/* TAB 1: Editor + Live Phone Preview */}
      {activeTab === 'editor' && (
        <div className="studio-workspace">
          {/* Left: Form Editor */}
          <div className="studio-editor-col">
            {/* Quick Templates */}
            <section className="editor-panel">
              <div className="panel-title-row">
                <h2>
                  <Sparkles size={16} /> 一键套用祝福模板
                </h2>
                {editingFriendId && (
                  <button
                    type="button"
                    className="btn-tiny-ghost"
                    onClick={() => {
                      setEditingFriendId(null);
                      setConfig({ ...DEFAULT_GREETING_CONFIG });
                      showToast('已新建空白配置');
                    }}
                  >
                    + 新建一位好友
                  </button>
                )}
              </div>
              <div className="template-chips">
                {MESSAGE_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    className="template-chip"
                    onClick={() => applyTemplate(tpl)}
                  >
                    {tpl.label}
                  </button>
                ))}
              </div>
            </section>

            {/* Basic Info & Lamb Character */}
            <section className="editor-panel">
              <h2>1. 专属对象与小羊造型</h2>
              <div className="form-grid-2">
                <label className="field">
                  <span>好友昵称（收件人）</span>
                  <input
                    type="text"
                    value={config.recipient}
                    onChange={(e) => updateField('recipient', e.target.value)}
                    placeholder="例如：阿明、爸爸妈妈、王老师"
                  />
                </label>
                <label className="field">
                  <span>我的署名（发件人）</span>
                  <input
                    type="text"
                    value={config.sender}
                    onChange={(e) => updateField('sender', e.target.value)}
                    placeholder="例如：你的老友"
                  />
                </label>
              </div>

              <label className="field">
                <span>关系标签 / 封面角标</span>
                <input
                  type="text"
                  value={config.relationTag}
                  onChange={(e) => updateField('relationTag', e.target.value)}
                  placeholder="例如：年度神仙搭子、阖家团圆版、蓝包拆礼预告"
                />
              </label>

              <div className="field">
                <span>选择主角「绒福小羊」动态造型</span>
                <div className="lamb-picker-grid">
                  {LAMB_THEMES.map((lamb) => (
                    <button
                      key={lamb.id}
                      type="button"
                      className={`lamb-pick-card ${config.lambId === lamb.id ? 'selected' : ''}`}
                      onClick={() => updateField('lambId', lamb.id)}
                    >
                      <img src={lamb.png} alt={lamb.name} />
                      <strong>{lamb.name.split('·')[1]?.trim() || lamb.name}</strong>
                      <small>{lamb.tag}</small>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Greeting Letter & Passcode */}
            <section className="editor-panel">
              <h2>2. 拜年信与可选口令锁</h2>
              <label className="field">
                <span>贺卡标题</span>
                <input
                  type="text"
                  value={config.greetingTitle}
                  onChange={(e) => updateField('greetingTitle', e.target.value)}
                />
              </label>
              <label className="field">
                <span>专属祝福正文（支持分段）</span>
                <textarea
                  rows={5}
                  value={config.greetingBody}
                  onChange={(e) => updateField('greetingBody', e.target.value)}
                />
              </label>

              <div className="form-grid-2">
                <label className="field">
                  <span>口令暗号（留空则直接点「開」拆封）</span>
                  <input
                    type="text"
                    value={config.passcode}
                    onChange={(e) => updateField('passcode', e.target.value)}
                    placeholder="如：火锅 / 2027 / 只有你们懂的词"
                  />
                </label>
                <label className="field">
                  <span>口令提示语</span>
                  <input
                    type="text"
                    value={config.passcodeHint}
                    onChange={(e) => updateField('passcodeHint', e.target.value)}
                    placeholder="例如：去年跨年我们吃的宵夜是？"
                  />
                </label>
              </div>
            </section>

            {/* Memories */}
            <section className="editor-panel">
              <div className="panel-title-row">
                <h2>3. 年度回忆彩蛋卡片（0~4 条）</h2>
                <button type="button" className="btn-tiny-gold" onClick={addMemory}>
                  <Plus size={14} /> 添加一条
                </button>
              </div>
              {(config.memories || []).length === 0 ? (
                <p className="muted-empty">当前未添加回忆卡片，拜年页会自动隐藏此板块。</p>
              ) : (
                <div className="memories-editor-list">
                  {config.memories.map((mem, idx) => (
                    <div key={idx} className="memory-edit-item">
                      <div className="memory-edit-row">
                        <input
                          type="text"
                          className="emoji-input"
                          value={mem.emoji}
                          onChange={(e) => updateMemory(idx, 'emoji', e.target.value)}
                          aria-label="图标"
                        />
                        <input
                          type="text"
                          value={mem.tag}
                          onChange={(e) => updateMemory(idx, 'tag', e.target.value)}
                          placeholder="时间/标签"
                        />
                        <input
                          type="text"
                          value={mem.title}
                          onChange={(e) => updateMemory(idx, 'title', e.target.value)}
                          placeholder="回忆小标题"
                        />
                        <button
                          type="button"
                          className="icon-del-btn"
                          onClick={() => removeMemory(idx)}
                          aria-label="删除此回忆"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={mem.desc}
                        onChange={(e) => updateMemory(idx, 'desc', e.target.value)}
                        placeholder="写下这段回忆的具体细节..."
                      />
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Scratch Fortune & Gift Eggs */}
            <section className="editor-panel">
              <h2>
                <Gift size={16} /> 4. 刮刮乐新年签 & 压轴彩蛋
              </h2>

              <div className="form-grid-2">
                <label className="field">
                  <span>刮刮乐签文模式</span>
                  <select
                    value={config.fortuneMode}
                    onChange={(e) => updateField('fortuneMode', e.target.value)}
                  >
                    <option value="random">随机抽取 2027 上上签（可重刮）</option>
                    <option value="fixed">为 TA 指定专属签文</option>
                  </select>
                </label>

                {config.fortuneMode === 'fixed' && (
                  <label className="field">
                    <span>指定签文</span>
                    <select
                      value={config.fortuneId}
                      onChange={(e) => updateField('fortuneId', e.target.value)}
                    >
                      {FORTUNE_POOL.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.rank} · {f.title}（{f.keyword}）
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>

              <label className="field">
                <span>压轴彩蛋类型</span>
                <div className="gift-mode-pills">
                  {[
                    { id: 'both', label: '红包封面 + 蓝包盲盒' },
                    { id: 'redpacket', label: '仅红包封面码' },
                    { id: 'bluebox', label: '仅微信蓝包盲盒' },
                    { id: 'assets', label: '纯壁纸/表情福利' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`mode-pill ${config.giftType === opt.id ? 'active' : ''}`}
                      onClick={() => updateField('giftType', opt.id)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </label>

              {(config.giftType === 'redpacket' || config.giftType === 'both') && (
                <div className="sub-card-box">
                  <label className="field">
                    <span>微信红包封面领取序列号</span>
                    <input
                      type="text"
                      value={config.redPacketCode}
                      onChange={(e) => updateField('redPacketCode', e.target.value)}
                      placeholder="粘贴你的红包封面序列号（留空则只展示封面图）"
                    />
                  </label>
                  <label className="field">
                    <span>领取指引说明</span>
                    <input
                      type="text"
                      value={config.redPacketNote}
                      onChange={(e) => updateField('redPacketNote', e.target.value)}
                    />
                  </label>
                </div>
              )}

              {(config.giftType === 'bluebox' || config.giftType === 'both') && (
                <div className="sub-card-box blue-tint">
                  <div className="form-grid-2">
                    <label className="field">
                      <span>蓝包礼物揭晓名称</span>
                      <input
                        type="text"
                        value={config.blueBoxName}
                        onChange={(e) => updateField('blueBoxName', e.target.value)}
                        placeholder="如：挂耳咖啡礼盒 / 羊绒围巾"
                      />
                    </label>
                    <label className="field">
                      <span>盲盒角标</span>
                      <input
                        type="text"
                        value={config.blueBoxBadge}
                        onChange={(e) => updateField('blueBoxBadge', e.target.value)}
                      />
                    </label>
                  </div>
                  <label className="field">
                    <span>拆礼提示 / 快递祝福语</span>
                    <textarea
                      rows={2}
                      value={config.blueBoxTeaser}
                      onChange={(e) => updateField('blueBoxTeaser', e.target.value)}
                    />
                  </label>
                </div>
              )}

              <div className="toggle-row">
                <label className="check-label">
                  <input
                    type="checkbox"
                    checked={config.showAssetBonus}
                    onChange={(e) => updateField('showAssetBonus', e.target.checked)}
                  />
                  <span>文末附赠「绒福小羊壁纸 & 动态表情」让好友自取</span>
                </label>
                <label className="check-label">
                  <input
                    type="checkbox"
                    checked={config.showCreatorEntry}
                    onChange={(e) => updateField('showCreatorEntry', e.target.checked)}
                  />
                  <span>页面保留「我也要做一版」入口</span>
                </label>
              </div>
            </section>
          </div>

          {/* Right: Sticky Live Phone Preview + Instant Link Generator */}
          <aside className="studio-preview-col">
            <div className="share-box-panel">
              <div className="panel-title-row">
                <h2>
                  <QrCode size={16} /> 专属链接 & 一键发微信
                </h2>
                <button type="button" className="btn-save-friend" onClick={handleSaveToFriends}>
                  <Save size={14} />
                  <span>{editingFriendId ? '更新好友名单' : '存入好友名单'}</span>
                </button>
              </div>

              <label className="field compact">
                <span>线上部署地址（可选，填了直接生成可外发微信的域名链接）</span>
                <input
                  type="url"
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                  placeholder="如 https://你的用户名.github.io/cny-2027/ （留空使用当前地址）"
                />
              </label>

              {isLocalHost && (
                <div className="local-tip-banner">
                  当前为本地预览地址。将 <code>web/dist</code> 部署到 GitHub Pages / Vercel / Cloudflare
                  Pages 后，把线上网址填到上方即可直接批量生成微信可打开的专属链接。
                </div>
              )}

              <div className="share-output-grid">
                <div className="share-url-controls">
                  <div className="url-pill" title={shareUrl}>
                    {shareUrl}
                  </div>
                  <div className="share-btn-group">
                    <button
                      type="button"
                      className="btn-gold-solid"
                      onClick={() => copyText(shareUrl, '已复制专属链接！')}
                    >
                      <Copy size={15} />
                      <span>复制专属链接</span>
                    </button>
                    <button
                      type="button"
                      className="btn-crimson-outline"
                      onClick={() =>
                        copyText(
                          buildWeChatMessage(config, shareUrl),
                          '已复制含祝福语的微信分享文案！'
                        )
                      }
                    >
                      <Check size={15} />
                      <span>复制微信分享文案</span>
                    </button>
                    <a
                      href={shareUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-tiny-ghost link-btn"
                    >
                      <ExternalLink size={14} />
                      <span>新标签打开</span>
                    </a>
                  </div>
                </div>

                {qrDataUrl && (
                  <div className="qr-card">
                    <img src={qrDataUrl} alt="专属拜年页二维码" />
                    <span>扫码直达</span>
                  </div>
                )}
              </div>
            </div>

            {/* Live Phone Mockup */}
            <div className="phone-preview-panel">
              <div className="preview-toolbar">
                <span>📱 实时手机效果预览</span>
                <button
                  type="button"
                  className="btn-tiny-ghost"
                  onClick={() => setPreviewOpened((v) => !v)}
                >
                  <RotateCcw size={13} />
                  <span>{previewOpened ? '切回拆封信封态' : '直接看展开正文'}</span>
                </button>
              </div>
              <div className="phone-bezel">
                <div className="phone-notch" />
                <div className="phone-screen">
                  <GreetingExperience
                    config={config}
                    previewMode
                    startOpened={previewOpened}
                  />
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* TAB 2: Batch Friends Manager */}
      {activeTab === 'friends' && (
        <main className="studio-container">
          <section className="editor-panel">
            <div className="panel-title-row wrap">
              <div>
                <h2>批量好友名单管理（本地存储，零隐私上传）</h2>
                <p className="panel-desc">
                  所有定制内容仅保存在你的浏览器本地。配置好每一位亲友后，可逐个一键复制微信分享文案发出。
                </p>
              </div>
              <div className="friends-toolbar-btns">
                <button
                  type="button"
                  className="btn-gold-solid"
                  onClick={() => {
                    setEditingFriendId(null);
                    setConfig({ ...DEFAULT_GREETING_CONFIG });
                    setActiveTab('editor');
                  }}
                >
                  <Plus size={15} />
                  <span>新建一位好友</span>
                </button>
                <button type="button" className="btn-crimson-outline" onClick={handleExportJson}>
                  <FolderDown size={15} />
                  <span>导出备份 JSON</span>
                </button>
                <button
                  type="button"
                  className="btn-crimson-outline"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload size={15} />
                  <span>导入 JSON</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json"
                  hidden
                  onChange={handleImportJson}
                />
              </div>
            </div>

            {friends.length === 0 ? (
              <div className="empty-state-box">
                还没有保存任何好友，去「一人一版配置」填好后点击「存入好友名单」吧！
              </div>
            ) : (
              <div className="friends-grid">
                {friends.map((item) => {
                  const lamb =
                    LAMB_THEMES.find((t) => t.id === item.config.lambId) || LAMB_THEMES[0];
                  const url = buildShareUrl(item.config, baseUrl);
                  return (
                    <article key={item.id} className="friend-card">
                      <div className="friend-card-head">
                        <img src={lamb.png} alt={lamb.name} className="friend-lamb-img" />
                        <div className="friend-meta">
                          <strong>{item.config.recipient || '未命名好友'}</strong>
                          <span>{item.config.relationTag || '2027 羊年限定'}</span>
                          <small>
                            更新：{item.updatedAt}
                            {item.config.passcode ? ` · 🔐有暗号` : ''}
                          </small>
                        </div>
                      </div>
                      <p className="friend-snippet">{item.config.greetingTitle}</p>
                      <div className="friend-actions">
                        <button
                          type="button"
                          className="btn-tiny-gold"
                          onClick={() =>
                            copyText(
                              buildWeChatMessage(item.config, url),
                              `已复制发给「${item.config.recipient}」的微信文案！`
                            )
                          }
                        >
                          <Copy size={13} /> 复制微信文案
                        </button>
                        <button
                          type="button"
                          className="btn-tiny-ghost"
                          onClick={() => copyText(url, `已复制「${item.config.recipient}」专属链接`)}
                        >
                          仅复制链接
                        </button>
                        <button
                          type="button"
                          className="btn-tiny-ghost"
                          onClick={() => handleEditFriend(item)}
                        >
                          编辑
                        </button>
                        <a href={url} target="_blank" rel="noreferrer" className="btn-tiny-ghost">
                          打开
                        </a>
                        <button
                          type="button"
                          className="icon-del-btn"
                          onClick={() => handleDeleteFriend(item.id)}
                          aria-label="删除"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </main>
      )}

      {/* TAB 3: Direction 1 Visual Asset Pack Center */}
      {activeTab === 'assets' && (
        <main className="studio-container">
          <section className="editor-panel">
            <div className="panel-title-row wrap">
              <div>
                <h2>2027 丁未羊年「绒福小羊」微信视觉全家桶</h2>
                <p className="panel-desc">
                  已严格按微信红包封面开放平台、微信状态图与表情红包体积上限（GIF &lt; 500KB）规范导出，原文件也已保存在本地
                  <code>assets-pack/</code> 目录。
                </p>
              </div>
              <div className="filter-pills">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`mode-pill ${assetFilter === cat ? 'active' : ''}`}
                    onClick={() => setAssetFilter(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="assets-gallery">
              {filteredAssets.map((asset) => (
                <article key={asset.id} className="asset-card">
                  <div
                    className={`asset-preview-stage ${asset.transparent ? 'is-checker' : ''}`}
                  >
                    <img src={asset.preview} alt={asset.title} loading="lazy" />
                  </div>
                  <div className="asset-card-body">
                    <span className="asset-cat-tag">{asset.category}</span>
                    <h3>{asset.title}</h3>
                    <div className="asset-spec">{asset.spec}</div>
                    <p>{asset.desc}</p>
                    <a
                      href={asset.preview}
                      download={asset.downloadName}
                      className="btn-gold-solid full-w"
                    >
                      <Download size={15} />
                      <span>下载素材文件</span>
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </main>
      )}

      {toast && <div className="studio-toast">{toast}</div>}
    </div>
  );
}
