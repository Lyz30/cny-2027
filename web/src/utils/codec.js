import LZString from 'lz-string';
import { DEFAULT_GREETING_CONFIG, NAMED_PRESETS } from '../data/presets';

/**
 * 将配置压缩编码为紧凑的 URL Hash 参数（纯静态零后端实现「一人一版」）
 */
export function encodeGreetingConfig(config) {
  const compact = {
    r: config.recipient || '',
    s: config.sender || '',
    rt: config.relationTag || '',
    l: config.lambId || 'gongxi',
    gt: config.greetingTitle || '',
    gb: config.greetingBody || '',
    p: config.passcode || '',
    ph: config.passcodeHint || '',
    m: Array.isArray(config.memories)
      ? config.memories.slice(0, 4).map((item) => ({
          t: item.tag || '',
          h: item.title || '',
          d: item.desc || '',
          e: item.emoji || '✨',
        }))
      : [],
    fm: config.fortuneMode || 'random',
    fi: config.fortuneId || 'deyi',
    gty: config.giftType || 'both',
    rc: config.redPacketCode || '',
    rn: config.redPacketNote || '',
    bn: config.blueBoxName || '',
    bt: config.blueBoxTeaser || '',
    bb: config.blueBoxBadge || '',
    ab: config.showAssetBonus !== false ? 1 : 0,
    ce: config.showCreatorEntry !== false ? 1 : 0,
  };

  const json = JSON.stringify(compact);
  const compressed = LZString.compressToEncodedURIComponent(json);
  return `v1.${compressed}`;
}

export function decodeGreetingConfig(encoded) {
  if (!encoded || typeof encoded !== 'string') return null;
  try {
    const payload = encoded.startsWith('v1.') ? encoded.slice(3) : encoded;
    const json = LZString.decompressFromEncodedURIComponent(payload);
    if (!json) return null;
    const c = JSON.parse(json);
    return {
      ...DEFAULT_GREETING_CONFIG,
      recipient: c.r ?? DEFAULT_GREETING_CONFIG.recipient,
      sender: c.s ?? DEFAULT_GREETING_CONFIG.sender,
      relationTag: c.rt ?? DEFAULT_GREETING_CONFIG.relationTag,
      lambId: c.l ?? DEFAULT_GREETING_CONFIG.lambId,
      greetingTitle: c.gt ?? DEFAULT_GREETING_CONFIG.greetingTitle,
      greetingBody: c.gb ?? DEFAULT_GREETING_CONFIG.greetingBody,
      passcode: c.p ?? '',
      passcodeHint: c.ph ?? DEFAULT_GREETING_CONFIG.passcodeHint,
      memories: Array.isArray(c.m)
        ? c.m.map((item) => ({
            tag: item.t || '',
            title: item.h || '',
            desc: item.d || '',
            emoji: item.e || '✨',
          }))
        : [],
      fortuneMode: c.fm ?? 'random',
      fortuneId: c.fi ?? 'deyi',
      giftType: c.gty ?? 'both',
      redPacketCode: c.rc ?? '',
      redPacketNote: c.rn ?? DEFAULT_GREETING_CONFIG.redPacketNote,
      blueBoxName: c.bn ?? DEFAULT_GREETING_CONFIG.blueBoxName,
      blueBoxTeaser: c.bt ?? DEFAULT_GREETING_CONFIG.blueBoxTeaser,
      blueBoxBadge: c.bb ?? DEFAULT_GREETING_CONFIG.blueBoxBadge,
      showAssetBonus: c.ab !== 0,
      showCreatorEntry: c.ce !== 0,
    };
  } catch {
    return null;
  }
}

/**
 * 解析当前 URL 路由：
 * - #studio -> 进入本地可视化配置器
 * - #g=<encoded> -> 一人一版专属拜年页
 * - #p=<presetId> 或 ?to=<presetId> -> 预设好友示例
 */
export function parseLocationRoute() {
  const hash = (window.location.hash || '').replace(/^#/, '');
  const searchParams = new URLSearchParams(window.location.search);

  if (hash === 'studio' || hash.startsWith('studio/')) {
    return { mode: 'studio', tab: hash.split('/')[1] || 'editor', config: DEFAULT_GREETING_CONFIG };
  }

  if (hash.startsWith('g=')) {
    const raw = hash.slice(2);
    const decoded = decodeGreetingConfig(raw);
    if (decoded) {
      return { mode: 'greeting', isCustom: true, config: decoded };
    }
  }

  const presetKey = hash.startsWith('p=') ? hash.slice(2) : searchParams.get('to');
  if (presetKey && NAMED_PRESETS[presetKey]) {
    return { mode: 'greeting', isCustom: false, config: NAMED_PRESETS[presetKey] };
  }

  return { mode: 'greeting', isCustom: false, config: DEFAULT_GREETING_CONFIG };
}

export function buildShareUrl(config, baseOverride) {
  const base =
    (baseOverride && baseOverride.trim()) ||
    `${window.location.origin}${window.location.pathname}`;
  const cleanBase = base.split('#')[0];
  return `${cleanBase}#g=${encodeGreetingConfig(config)}`;
}
