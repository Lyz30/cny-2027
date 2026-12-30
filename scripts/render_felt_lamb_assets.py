#!/usr/bin/env python3
"""
2027 丁未羊年「绒福小羊」毛毡潮玩风视觉全家桶生成器
- 使用本地 Edge 无头浏览器将高精度分层矢量 + 毛毡颗粒滤镜 + 潮玩光影 SVG 渲染为真透明 PNG
- 自动按微信红包封面/挂件/气泡/状态图规范输出尺寸与压缩体积
- 自动合成 4 款逐帧关节动态 GIF 表情包，并同步轻量优化资源到 web/public/assets/
"""

import http.server
import io
import json
import os
import shutil
import socketserver
import subprocess
import sys
import tempfile
import threading
import time
import urllib.parse
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
ASSETS_DIR = ROOT / "assets-pack"
STICKERS_DIR = ASSETS_DIR / "stickers"
STICKERS_PNG_DIR = STICKERS_DIR / "png"
WEB_ASSETS_DIR = ROOT / "web" / "public" / "assets"

BROWSER_CANDIDATES = [
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
]

RENDER_HTML = r"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<title>2027 Woolly Fortune Lamb Renderer</title>
</head>
<body style="margin:0;background:transparent;">
<div id="status">init</div>
<script>
const SVG_DEFS = `
  <defs>
    <!-- Soft felt wool procedural grain -->
    <filter id="feltGrain" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="17" result="noise"/>
      <feColorMatrix type="matrix" values="
        0 0 0 0 0.88
        0 0 0 0 0.78
        0 0 0 0 0.65
        0 0 0 0.11 0" in="noise" result="warmNoise"/>
      <feComposite in="warmNoise" in2="SourceAlpha" operator="in" result="clippedNoise"/>
      <feBlend in="SourceGraphic" in2="clippedNoise" mode="multiply"/>
    </filter>

    <filter id="softShadow" x="-25%" y="-25%" width="150%" height="150%">
      <feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#4A090E" flood-opacity="0.28"/>
    </filter>

    <filter id="gentleShadow" x="-25%" y="-25%" width="150%" height="150%">
      <feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="#5A1E15" flood-opacity="0.20"/>
    </filter>

    <filter id="goldGlow" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="8" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>

    <filter id="blushBlur" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="7"/>
    </filter>

    <filter id="bokehBlur" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="14"/>
    </filter>

    <!-- Wool puff shading -->
    <radialGradient id="woolGrad" cx="38%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#FFFDF9"/>
      <stop offset="58%" stop-color="#FBF1E1"/>
      <stop offset="88%" stop-color="#EBD7BE"/>
      <stop offset="100%" stop-color="#D9BE9E"/>
    </radialGradient>

    <radialGradient id="woolTopGrad" cx="42%" cy="24%" r="72%">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="52%" stop-color="#FDF4E7"/>
      <stop offset="85%" stop-color="#EFDCC3"/>
      <stop offset="100%" stop-color="#DFC4A3"/>
    </radialGradient>

    <!-- Smooth blind-box vinyl face -->
    <radialGradient id="faceGrad" cx="45%" cy="35%" r="68%">
      <stop offset="0%" stop-color="#FFF9F0"/>
      <stop offset="62%" stop-color="#FCEAD6"/>
      <stop offset="92%" stop-color="#F2D2B4"/>
      <stop offset="100%" stop-color="#E6BE9B"/>
    </radialGradient>

    <!-- Inner ear felt -->
    <linearGradient id="earInnerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F9C1B9"/>
      <stop offset="100%" stop-color="#E58B84"/>
    </linearGradient>

    <!-- Pearlescent champagne gold horns -->
    <linearGradient id="hornGrad" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#FFF2C2"/>
      <stop offset="38%" stop-color="#F0C66E"/>
      <stop offset="78%" stop-color="#C98E36"/>
      <stop offset="100%" stop-color="#9A641E"/>
    </linearGradient>

    <!-- Glossy blind-box eyes -->
    <radialGradient id="eyeGrad" cx="40%" cy="35%" r="65%">
      <stop offset="0%" stop-color="#4A2A22"/>
      <stop offset="55%" stop-color="#281410"/>
      <stop offset="100%" stop-color="#170B09"/>
    </radialGradient>

    <!-- Festive crimson Tang vest -->
    <radialGradient id="vestGrad" cx="38%" cy="22%" r="78%">
      <stop offset="0%" stop-color="#E4373E"/>
      <stop offset="52%" stop-color="#BE1D26"/>
      <stop offset="88%" stop-color="#8F1018"/>
      <stop offset="100%" stop-color="#6F0A11"/>
    </radialGradient>

    <!-- Rich gold metal (ingot, bell, embroidery) -->
    <linearGradient id="goldMetal" x1="15%" y1="0%" x2="85%" y2="100%">
      <stop offset="0%" stop-color="#FFF6CC"/>
      <stop offset="28%" stop-color="#F9D56E"/>
      <stop offset="65%" stop-color="#DF9E2E"/>
      <stop offset="100%" stop-color="#A86913"/>
    </linearGradient>

    <radialGradient id="ingotDome" cx="40%" cy="28%" r="68%">
      <stop offset="0%" stop-color="#FFFBE0"/>
      <stop offset="40%" stop-color="#FBD974"/>
      <stop offset="82%" stop-color="#DB9728"/>
      <stop offset="100%" stop-color="#A66510"/>
    </radialGradient>

    <!-- Hooves -->
    <radialGradient id="hoofGrad" cx="38%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#9B7261"/>
      <stop offset="60%" stop-color="#6E4B3E"/>
      <stop offset="100%" stop-color="#4A3027"/>
    </radialGradient>

    <!-- Crimson backdrop gradients -->
    <radialGradient id="bgCrimson" cx="50%" cy="42%" r="76%">
      <stop offset="0%" stop-color="#C9262E"/>
      <stop offset="48%" stop-color="#9E151E"/>
      <stop offset="85%" stop-color="#750B13"/>
      <stop offset="100%" stop-color="#58060D"/>
    </radialGradient>

    <radialGradient id="bgWarmGlow" cx="50%" cy="56%" r="52%">
      <stop offset="0%" stop-color="#FFBE6B" stop-opacity="0.34"/>
      <stop offset="55%" stop-color="#F06A3E" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="#9E151E" stop-opacity="0"/>
    </radialGradient>

    <!-- Lantern glow -->
    <radialGradient id="lanternGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#FFE699" stop-opacity="0.88"/>
      <stop offset="45%" stop-color="#FF8C42" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="#FF5E2B" stop-opacity="0"/>
    </radialGradient>

    <radialGradient id="lanternBody" cx="38%" cy="35%" r="68%">
      <stop offset="0%" stop-color="#FF784E"/>
      <stop offset="45%" stop-color="#DC2326"/>
      <stop offset="88%" stop-color="#9A0E16"/>
      <stop offset="100%" stop-color="#74070E"/>
    </radialGradient>

    <!-- Cushion & tangerine -->
    <radialGradient id="cushionGrad" cx="45%" cy="25%" r="70%">
      <stop offset="0%" stop-color="#D92D36"/>
      <stop offset="65%" stop-color="#9B131B"/>
      <stop offset="100%" stop-color="#650910"/>
    </radialGradient>

    <radialGradient id="orangeGrad" cx="36%" cy="30%" r="68%">
      <stop offset="0%" stop-color="#FFBE55"/>
      <stop offset="52%" stop-color="#F57F20"/>
      <stop offset="100%" stop-color="#C84E0A"/>
    </radialGradient>

    <!-- WeChat Blue Packet gift box -->
    <linearGradient id="blueBoxBody" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4AA3FF"/>
      <stop offset="45%" stop-color="#1E73E8"/>
      <stop offset="100%" stop-color="#0F47A6"/>
    </linearGradient>
    <linearGradient id="blueBoxLid" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#6BB8FF"/>
      <stop offset="50%" stop-color="#2882F5"/>
      <stop offset="100%" stop-color="#1557C0"/>
    </linearGradient>
    <linearGradient id="stickerBgWarm" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFF9EE"/>
      <stop offset="100%" stop-color="#FCEAD2"/>
    </linearGradient>
    <linearGradient id="bannerRed" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#DC2B33"/>
      <stop offset="100%" stop-color="#A6141C"/>
    </linearGradient>
  </defs>
`;

function drawSparkle(x, y, size, opacity = 0.95, color = "#FFF0B3", rot = 0) {
  return `
    <g transform="translate(${x},${y}) rotate(${rot})" opacity="${opacity}">
      <path d="M0,${-size} Q${size*0.18},${-size*0.18} ${size},0 Q${size*0.18},${size*0.18} 0,${size} Q${-size*0.18},${size*0.18} ${-size},0 Q${-size*0.18},${-size*0.18} 0,${-size} Z" fill="${color}"/>
    </g>`;
}

function drawCloud(x, y, scale = 1, opacity = 0.25) {
  return `
    <g transform="translate(${x},${y}) scale(${scale})" opacity="${opacity}">
      <path d="M-75,16 C-88,16 -96,6 -92,-5 C-88,-16 -74,-18 -64,-12 C-58,-28 -36,-34 -20,-24 C-8,-40 22,-42 36,-24 C52,-30 70,-20 72,-4 C86,-2 94,10 86,20 C80,28 66,28 52,24 L-58,24 C-66,24 -70,18 -75,16 Z"
            fill="none" stroke="#F8D27C" stroke-width="4" stroke-linecap="round"/>
      <path d="M-56,12 C-42,-2 -18,-4 -4,8 C10,-6 34,-4 48,10" fill="none" stroke="#F8D27C" stroke-width="3" stroke-linecap="round" opacity="0.7"/>
    </g>`;
}

function drawLantern(x, y, scale = 1, swayDeg = 0, cordLen = 90) {
  return `
    <g transform="translate(${x},${y}) rotate(${swayDeg}) scale(${scale})">
      <line x1="0" y1="${-cordLen}" x2="0" y2="0" stroke="#F5C968" stroke-width="4" stroke-linecap="round"/>
      <circle cx="0" cy="48" r="78" fill="url(#lanternGlow)"/>
      <!-- Top cap -->
      <rect x="-18" y="0" width="36" height="12" rx="4" fill="url(#goldMetal)"/>
      <!-- Lantern body -->
      <ellipse cx="0" cy="48" rx="44" ry="38" fill="url(#lanternBody)" stroke="#F6C868" stroke-width="1.6"/>
      <ellipse cx="0" cy="48" rx="28" ry="37" fill="none" stroke="#F8C868" stroke-width="1.4" opacity="0.55"/>
      <ellipse cx="0" cy="48" rx="12" ry="37" fill="none" stroke="#F8C868" stroke-width="1.3" opacity="0.45"/>
      <!-- Warm inner sheen -->
      <ellipse cx="-14" cy="36" rx="11" ry="16" fill="#FFE09C" opacity="0.28"/>
      <!-- Bottom cap -->
      <rect x="-16" y="84" width="32" height="10" rx="3" fill="url(#goldMetal)"/>
      <!-- Tassel -->
      <circle cx="0" cy="100" r="6" fill="url(#goldMetal)"/>
      <path d="M-4,106 L-7,138 M0,106 L0,142 M4,106 L7,138" stroke="#E53935" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M-2,106 L-3,132 M2,106 L3,132" stroke="#F6C868" stroke-width="1.4" stroke-linecap="round" opacity="0.75"/>
    </g>`;
}

function drawTangerine(x, y, scale = 1) {
  return `
    <g transform="translate(${x},${y}) scale(${scale})" filter="url(#gentleShadow)">
      <ellipse cx="0" cy="6" rx="26" ry="22" fill="url(#orangeGrad)"/>
      <ellipse cx="-9" cy="-2" rx="8" ry="5" fill="#FFE3A8" opacity="0.48" transform="rotate(-22 -9 -2)"/>
      <path d="M0,-15 C-1,-22 5,-27 12,-28" fill="none" stroke="#4F772D" stroke-width="3" stroke-linecap="round"/>
      <path d="M2,-18 C14,-28 28,-22 24,-12 C18,-8 7,-11 2,-18 Z" fill="#5A9336"/>
      <path d="M0,-17 C-10,-26 -22,-22 -18,-13 C-12,-10 -5,-12 0,-17 Z" fill="#70A842"/>
    </g>`;
}

function drawGoldCoin(x, y, r = 18, rot = 0) {
  return `
    <g transform="translate(${x},${y}) rotate(${rot})" filter="url(#gentleShadow)">
      <circle cx="0" cy="0" r="${r}" fill="url(#goldMetal)" stroke="#FFF2B8" stroke-width="1.5"/>
      <circle cx="0" cy="0" r="${r*0.76}" fill="none" stroke="#B67617" stroke-width="1.4" opacity="0.65"/>
      <rect x="${-r*0.26}" y="${-r*0.26}" width="${r*0.52}" height="${r*0.52}" rx="1.5" fill="#8E141B" stroke="#B67617" stroke-width="1.2"/>
    </g>`;
}

function drawIngot(x, y, scale = 1, rot = 0) {
  return `
    <g transform="translate(${x},${y}) rotate(${rot}) scale(${scale})" filter="url(#gentleShadow)">
      <!-- Center dome -->
      <ellipse cx="0" cy="-14" rx="34" ry="26" fill="url(#ingotDome)"/>
      <ellipse cx="-10" cy="-22" rx="12" ry="6" fill="#FFFFFF" opacity="0.55" transform="rotate(-14 -10 -22)"/>
      <!-- Boat body -->
      <path d="M-64,-12 C-52,-18 -26,-6 0,-6 C26,-6 52,-18 64,-12 C62,18 42,34 0,34 C-42,34 -62,18 -64,-12 Z"
            fill="url(#goldMetal)" stroke="#FFF3BC" stroke-width="1.8"/>
      <!-- Boat rim highlight -->
      <path d="M-54,-8 C-34,4 34,4 54,-8" fill="none" stroke="#FFF9D6" stroke-width="4" stroke-linecap="round" opacity="0.72"/>
      <!-- Subtle shadow band -->
      <path d="M-46,16 C-24,26 24,26 46,16" fill="none" stroke="#9E5E0E" stroke-width="3" stroke-linecap="round" opacity="0.35"/>
    </g>`;
}

/**
 * Core Character: 2027 「绒福小羊」 (Woolly Fortune Lamb)
 * Drawn centered at (0, 0), approx width 340, height 380.
 */
function drawFortuneLamb(opts = {}) {
  const {
    pose = "ingot",      // "ingot" | "gongxi" | "cheer" | "peek" | "bust" | "lanbao"
    eyeStyle = "glossy", // "glossy" | "happy" | "starry"
    headTilt = 0,
    earBounce = 0,
    armLift = 0,
    bellSwing = 0,
    bodyScaleY = 1,
    bodyOffsetY = 0,
    lanternSway = 0,
    showShadow = true,
  } = opts;

  const isPeek = pose === "peek";
  const isBust = pose === "bust";

  // Ears
  const leftEarRot = -16 - earBounce;
  const rightEarRot = 16 + earBounce;

  // Eyes markup
  let eyesSvg = "";
  if (eyeStyle === "happy") {
    eyesSvg = `
      <path d="M-56,-30 Q-40,-46 -24,-30" fill="none" stroke="#3B201A" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M24,-30 Q40,-46 56,-30" fill="none" stroke="#3B201A" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M-60,-28 L-66,-34 M60,-28 L66,-34" stroke="#3B201A" stroke-width="3.2" stroke-linecap="round"/>
    `;
  } else if (eyeStyle === "starry") {
    eyesSvg = `
      <g>
        <ellipse cx="-41" cy="-32" rx="18" ry="20" fill="url(#eyeGrad)"/>
        <ellipse cx="-41" cy="-22" rx="11" ry="6" fill="#A65E2E" opacity="0.65"/>
        <path d="M-46,-42 L-43,-36 L-37,-35 L-42,-31 L-41,-25 L-46,-28 L-51,-25 L-50,-31 L-55,-35 L-49,-36 Z" fill="#FFF7C8"/>
        <circle cx="-33" cy="-24" r="3.2" fill="#FFFFFF" opacity="0.9"/>

        <ellipse cx="41" cy="-32" rx="18" ry="20" fill="url(#eyeGrad)"/>
        <ellipse cx="41" cy="-22" rx="11" ry="6" fill="#A65E2E" opacity="0.65"/>
        <path d="M36,-42 L39,-36 L45,-35 L40,-31 L41,-25 L36,-28 L31,-25 L32,-31 L27,-35 L33,-36 Z" fill="#FFF7C8"/>
        <circle cx="49" cy="-24" r="3.2" fill="#FFFFFF" opacity="0.9"/>
      </g>
    `;
  } else {
    eyesSvg = `
      <g>
        <ellipse cx="-41" cy="-32" rx="17" ry="19.5" fill="url(#eyeGrad)"/>
        <ellipse cx="-41" cy="-21" rx="10" ry="5.5" fill="#9A5328" opacity="0.58"/>
        <ellipse cx="-47" cy="-40" rx="6.2" ry="7.4" fill="#FFFFFF" transform="rotate(-18 -47 -40)"/>
        <circle cx="-34" cy="-25" r="3.2" fill="#FFFFFF" opacity="0.92"/>

        <ellipse cx="41" cy="-32" rx="17" ry="19.5" fill="url(#eyeGrad)"/>
        <ellipse cx="41" cy="-21" rx="10" ry="5.5" fill="#9A5328" opacity="0.58"/>
        <ellipse cx="35" cy="-40" rx="6.2" ry="7.4" fill="#FFFFFF" transform="rotate(-18 35 -40)"/>
        <circle cx="48" cy="-25" r="3.2" fill="#FFFFFF" opacity="0.92"/>
      </g>
    `;
  }

  // Body & outfit (hidden for pure peek or shortened for bust)
  let bodySvg = "";
  if (!isPeek) {
    const legSection = isBust ? "" : `
      <!-- Cute seated legs / hooves -->
      <g transform="translate(-48, 134)">
        <ellipse cx="0" cy="0" rx="26" ry="22" fill="url(#woolGrad)" filter="url(#feltGrain)"/>
        <ellipse cx="0" cy="14" rx="18" ry="12" fill="url(#hoofGrad)"/>
        <ellipse cx="-5" cy="11" rx="5" ry="2.5" fill="#C49A88" opacity="0.45"/>
      </g>
      <g transform="translate(48, 134)">
        <ellipse cx="0" cy="0" rx="26" ry="22" fill="url(#woolGrad)" filter="url(#feltGrain)"/>
        <ellipse cx="0" cy="14" rx="18" ry="12" fill="url(#hoofGrad)"/>
        <ellipse cx="-5" cy="11" rx="5" ry="2.5" fill="#C49A88" opacity="0.45"/>
      </g>
    `;

    // Arms & props based on pose
    let armsAndPropSvg = "";
    if (pose === "ingot") {
      armsAndPropSvg = `
        <!-- Raised hugging arms -->
        <g transform="translate(-74, ${68 - armLift*0.4}) rotate(${28 - armLift*0.5})">
          <ellipse cx="0" cy="0" rx="24" ry="34" fill="url(#woolGrad)" filter="url(#feltGrain)"/>
          <ellipse cx="4" cy="26" rx="14" ry="11" fill="url(#hoofGrad)"/>
        </g>
        <g transform="translate(74, ${68 - armLift*0.4}) rotate(${-28 + armLift*0.5})">
          <ellipse cx="0" cy="0" rx="24" ry="34" fill="url(#woolGrad)" filter="url(#feltGrain)"/>
          <ellipse cx="-4" cy="26" rx="14" ry="11" fill="url(#hoofGrad)"/>
        </g>
        ${drawIngot(0, 96 - armLift, 0.92, 0)}
      `;
    } else if (pose === "gongxi") {
      // Clasped hooves in front (拱手拜年)
      armsAndPropSvg = `
        <g transform="translate(0, ${-armLift})">
          <!-- Left crimson sleeve + wool cuff -->
          <g transform="translate(-52, 74) rotate(-32)">
            <ellipse cx="0" cy="0" rx="24" ry="36" fill="url(#vestGrad)"/>
            <ellipse cx="0" cy="22" rx="22" ry="12" fill="url(#woolTopGrad)"/>
          </g>
          <!-- Right crimson sleeve + wool cuff -->
          <g transform="translate(52, 74) rotate(32)">
            <ellipse cx="0" cy="0" rx="24" ry="36" fill="url(#vestGrad)"/>
            <ellipse cx="0" cy="22" rx="22" ry="12" fill="url(#woolTopGrad)"/>
          </g>
          <!-- Clasped little hooves -->
          <g transform="translate(0, 88)">
            <ellipse cx="-12" cy="0" rx="17" ry="14" fill="url(#woolTopGrad)" stroke="#E3C8A8" stroke-width="1.5"/>
            <ellipse cx="12" cy="0" rx="17" ry="14" fill="url(#woolTopGrad)" stroke="#E3C8A8" stroke-width="1.5"/>
            <ellipse cx="-6" cy="4" rx="11" ry="9" fill="url(#hoofGrad)"/>
            <ellipse cx="8" cy="2" rx="12" ry="10" fill="url(#hoofGrad)"/>
            <ellipse cx="5" cy="-1" rx="4" ry="2.2" fill="#C49A88" opacity="0.45"/>
          </g>
        </g>
      `;
    } else if (pose === "cheer") {
      // Left arm up holding glowing mini lantern, right arm cheering up
      armsAndPropSvg = `
        <g transform="translate(-84, ${48 - armLift*0.6}) rotate(${132 - armLift*1.1})">
          <ellipse cx="0" cy="0" rx="21" ry="34" fill="url(#woolGrad)" filter="url(#feltGrain)"/>
          <ellipse cx="0" cy="26" rx="13" ry="10" fill="url(#hoofGrad)"/>
        </g>
        <g transform="translate(86, ${54 - armLift*0.5}) rotate(${-128 + armLift*1.2})">
          <ellipse cx="0" cy="0" rx="21" ry="34" fill="url(#woolGrad)" filter="url(#feltGrain)"/>
          <ellipse cx="0" cy="26" rx="13" ry="10" fill="url(#hoofGrad)"/>
        </g>
        <!-- Mini lantern held in left hoof -->
        <g transform="translate(-124, ${24 - armLift*0.7})">
          <line x1="0" y1="0" x2="22" y2="10" stroke="#F5C968" stroke-width="4" stroke-linecap="round"/>
          ${drawLantern(-2, 16, 0.44, lanternSway, 18)}
        </g>
      `;
    } else if (pose === "lanbao") {
      // Popping joyfully with both arms wide open
      armsAndPropSvg = `
        <g transform="translate(-86, ${48 - armLift*0.7}) rotate(${124 - armLift*1.2})">
          <ellipse cx="0" cy="0" rx="21" ry="33" fill="url(#woolGrad)" filter="url(#feltGrain)"/>
          <ellipse cx="0" cy="26" rx="13" ry="10" fill="url(#hoofGrad)"/>
        </g>
        <g transform="translate(86, ${48 - armLift*0.7}) rotate(${-124 + armLift*1.2})">
          <ellipse cx="0" cy="0" rx="21" ry="33" fill="url(#woolGrad)" filter="url(#feltGrain)"/>
          <ellipse cx="0" cy="26" rx="13" ry="10" fill="url(#hoofGrad)"/>
        </g>
      `;
    } else if (pose === "bust") {
      armsAndPropSvg = `
        <g transform="translate(-72, 74) rotate(32)">
          <ellipse cx="0" cy="0" rx="22" ry="30" fill="url(#woolGrad)" filter="url(#feltGrain)"/>
          <ellipse cx="4" cy="22" rx="13" ry="10" fill="url(#hoofGrad)"/>
        </g>
        <g transform="translate(72, 74) rotate(-32)">
          <ellipse cx="0" cy="0" rx="22" ry="30" fill="url(#woolGrad)" filter="url(#feltGrain)"/>
          <ellipse cx="-4" cy="22" rx="13" ry="10" fill="url(#hoofGrad)"/>
        </g>
        ${drawIngot(0, 114, 0.70, 0)}
      `;
    }

    bodySvg = `
      <g transform="translate(0, ${bodyOffsetY}) scale(1, ${bodyScaleY})">
        ${legSection}
        <!-- Plump torso in crimson Tang vest -->
        <g filter="url(#gentleShadow)">
          <path d="M-76,34 C-90,76 -84,132 -54,144 L54,144 C84,132 90,76 76,34 Z" fill="url(#vestGrad)"/>
          <!-- Subtle embroidered golden clouds on vest -->
          <path d="M-56,96 C-50,86 -38,86 -34,94 C-26,90 -18,98 -24,106 L-56,106 Z" fill="none" stroke="#F8D27A" stroke-width="2.4" opacity="0.65"/>
          <path d="M56,96 C50,86 38,86 34,94 C26,90 18,98 24,106 L56,106 Z" fill="none" stroke="#F8D27A" stroke-width="2.4" opacity="0.65"/>
          <!-- Center golden placket & frog buttons -->
          <line x1="0" y1="36" x2="0" y2="142" stroke="#F5C968" stroke-width="3.2" opacity="0.88"/>
          <path d="M-14,68 C-6,64 6,64 14,68" fill="none" stroke="#F9D882" stroke-width="3.4" stroke-linecap="round"/>
          <circle cx="0" cy="66" r="4.2" fill="url(#goldMetal)"/>
          <path d="M-14,96 C-6,92 6,92 14,96" fill="none" stroke="#F9D882" stroke-width="3.4" stroke-linecap="round"/>
          <circle cx="0" cy="94" r="4.2" fill="url(#goldMetal)"/>
          <!-- Fluffy white wool hem trim -->
          ${isBust ? "" : `
            <g fill="url(#woolTopGrad)" filter="url(#feltGrain)">
              <circle cx="-54" cy="138" r="14"/><circle cx="-36" cy="142" r="15"/>
              <circle cx="-18" cy="144" r="15"/><circle cx="0" cy="145" r="16"/>
              <circle cx="18" cy="144" r="15"/><circle cx="36" cy="142" r="15"/>
              <circle cx="54" cy="138" r="14"/>
            </g>
          `}
          <!-- Fluffy wool collar trim -->
          <g fill="url(#woolTopGrad)" filter="url(#feltGrain)">
            <circle cx="-56" cy="36" r="16"/><circle cx="-36" cy="43" r="17"/>
            <circle cx="-14" cy="47" r="17"/><circle cx="14" cy="47" r="17"/>
            <circle cx="36" cy="43" r="17"/><circle cx="56" cy="36" r="16"/>
          </g>
        </g>

        <!-- Red braided collar cord + swinging golden bell -->
        <path d="M-54,36 Q0,58 54,36" fill="none" stroke="#D7262E" stroke-width="6.5" stroke-linecap="round"/>
        <g transform="translate(0, 50) rotate(${bellSwing})">
          <circle cx="0" cy="12" r="14" fill="url(#goldMetal)" stroke="#FFF5C4" stroke-width="1.4" filter="url(#gentleShadow)"/>
          <ellipse cx="-4.5" cy="7" rx="4.5" ry="3" fill="#FFFFFF" opacity="0.72" transform="rotate(-24 -4.5 7)"/>
          <line x1="-8" y1="16" x2="8" y2="16" stroke="#8C520C" stroke-width="2.4" stroke-linecap="round"/>
          <circle cx="0" cy="16" r="2.8" fill="#8C520C"/>
        </g>

        ${armsAndPropSvg}
      </g>
    `;
  }

  // Peek hooves gripping the top edge of red packet
  const peekHoovesSvg = isPeek ? `
    <g transform="translate(-82, 46) rotate(-8)" filter="url(#gentleShadow)">
      <ellipse cx="0" cy="0" rx="28" ry="22" fill="url(#woolTopGrad)" filter="url(#feltGrain)"/>
      <ellipse cx="0" cy="12" rx="18" ry="11" fill="url(#hoofGrad)"/>
      <ellipse cx="-5" cy="9" rx="5" ry="2.5" fill="#C49A88" opacity="0.45"/>
    </g>
    <g transform="translate(82, 46) rotate(8)" filter="url(#gentleShadow)">
      <ellipse cx="0" cy="0" rx="28" ry="22" fill="url(#woolTopGrad)" filter="url(#feltGrain)"/>
      <ellipse cx="0" cy="12" rx="18" ry="11" fill="url(#hoofGrad)"/>
      <ellipse cx="-5" cy="9" rx="5" ry="2.5" fill="#C49A88" opacity="0.45"/>
    </g>
    <!-- Mini collar peek -->
    <path d="M-54,36 Q0,54 54,36" fill="none" stroke="#D7262E" stroke-width="6.5" stroke-linecap="round"/>
    <g transform="translate(0, 48)">
      <circle cx="0" cy="10" r="13" fill="url(#goldMetal)" stroke="#FFF5C4" stroke-width="1.3" filter="url(#gentleShadow)"/>
      <ellipse cx="-4" cy="5.5" rx="4" ry="2.5" fill="#FFFFFF" opacity="0.72" transform="rotate(-24 -4 5.5)"/>
      <circle cx="0" cy="14" r="2.6" fill="#8C520C"/>
    </g>
  ` : "";

  return `
    <g ${showShadow ? 'filter="url(#softShadow)"' : ''}>
      ${bodySvg}

      <!-- Head group -->
      <g transform="translate(0, ${-18 + bodyOffsetY*0.6}) rotate(${headTilt})">
        <!-- Back fluffy wool aura -->
        <g fill="url(#woolGrad)" filter="url(#feltGrain)">
          <circle cx="-86" cy="-20" r="34"/>
          <circle cx="86" cy="-20" r="34"/>
          <circle cx="-78" cy="14" r="30"/>
          <circle cx="78" cy="14" r="30"/>
          <circle cx="-64" cy="-64" r="38"/>
          <circle cx="64" cy="-64" r="38"/>
          <circle cx="-26" cy="-86" r="42"/>
          <circle cx="26" cy="-86" r="42"/>
          <circle cx="0" cy="-94" r="40"/>
        </g>

        <!-- Drooping ears -->
        <g transform="translate(-96, -34) rotate(${leftEarRot})" filter="url(#gentleShadow)">
          <ellipse cx="-18" cy="14" rx="34" ry="18" fill="url(#woolTopGrad)" filter="url(#feltGrain)"/>
          <ellipse cx="-18" cy="16" rx="22" ry="10" fill="url(#earInnerGrad)"/>
        </g>
        <g transform="translate(96, -34) rotate(${rightEarRot})" filter="url(#gentleShadow)">
          <ellipse cx="18" cy="14" rx="34" ry="18" fill="url(#woolTopGrad)" filter="url(#feltGrain)"/>
          <ellipse cx="18" cy="16" rx="22" ry="10" fill="url(#earInnerGrad)"/>
        </g>

        <!-- Curved pearlescent champagne-gold horns -->
        <g filter="url(#gentleShadow)">
          <path d="M-54,-82 C-86,-96 -104,-72 -92,-48 C-84,-34 -68,-40 -68,-54 C-68,-64 -54,-66 -46,-68 Z"
                fill="url(#hornGrad)" stroke="#FFF5CA" stroke-width="1.6"/>
          <path d="M-74,-82 C-72,-74 -66,-68 -58,-66" fill="none" stroke="#FFF6D1" stroke-width="2.2" opacity="0.65"/>
          <path d="M-86,-70 C-82,-64 -76,-60 -70,-59" fill="none" stroke="#FFF6D1" stroke-width="2" opacity="0.55"/>

          <path d="M54,-82 C86,-96 104,-72 92,-48 C84,-34 68,-40 68,-54 C68,-64 54,-66 46,-68 Z"
                fill="url(#hornGrad)" stroke="#FFF5CA" stroke-width="1.6"/>
          <path d="M74,-82 C72,-74 66,-68 58,-66" fill="none" stroke="#FFF6D1" stroke-width="2.2" opacity="0.65"/>
          <path d="M86,-70 C82,-64 76,-60 70,-59" fill="none" stroke="#FFF6D1" stroke-width="2" opacity="0.55"/>
        </g>

        <!-- Smooth matte blind-box vinyl face -->
        <path d="M-84,-32 C-84,-76 -48,-94 0,-94 C48,-94 84,-76 84,-32 C84,18 52,44 0,44 C-52,44 -84,18 -84,-32 Z"
              fill="url(#faceGrad)" stroke="#F4D7BA" stroke-width="1.4"/>

        <!-- Front curly wool bangs (cozy cloud crown) -->
        <g fill="url(#woolTopGrad)" filter="url(#feltGrain)">
          <circle cx="-62" cy="-70" r="26"/>
          <circle cx="-30" cy="-84" r="28"/>
          <circle cx="4" cy="-88" r="30"/>
          <circle cx="38" cy="-82" r="27"/>
          <circle cx="64" cy="-68" r="24"/>
          <circle cx="-14" cy="-70" r="19"/>
          <circle cx="20" cy="-72" r="18"/>
        </g>
        <!-- Soft top highlight on wool -->
        <ellipse cx="-12" cy="-98" rx="22" ry="9" fill="#FFFFFF" opacity="0.52"/>

        <!-- Airbrushed rosy blush cheeks -->
        <ellipse cx="-58" cy="-6" rx="19" ry="12" fill="#FF857B" opacity="0.56" filter="url(#blushBlur)"/>
        <ellipse cx="58" cy="-6" rx="19" ry="12" fill="#FF857B" opacity="0.56" filter="url(#blushBlur)"/>

        <!-- Eyes -->
        ${eyesSvg}

        <!-- Cute button nose & warm ω smile -->
        <ellipse cx="0" cy="-12" rx="7.5" ry="5.2" fill="#D58678"/>
        <ellipse cx="-2" cy="-13.5" rx="2.6" ry="1.4" fill="#FFDCD4" opacity="0.72"/>
        <path d="M-14,-2 Q-7,7 0,0 Q7,7 14,-2" fill="none" stroke="#6E3B30" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
      </g>

      ${peekHoovesSvg}
    </g>
  `;
}

// 1. WeChat Red Packet Cover (957 x 1278)
function buildRedPacketCoverSvg() {
  const W = 957, H = 1278;
  return `
  <svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    ${SVG_DEFS}
    <!-- Rich lacquer crimson backdrop -->
    <rect width="${W}" height="${H}" fill="url(#bgCrimson)"/>
    <rect width="${W}" height="${H}" fill="url(#bgWarmGlow)"/>
    <!-- Subtle warm paper texture overlay -->
    <rect width="${W}" height="${H}" fill="#9B151D" opacity="0.16" filter="url(#feltGrain)"/>

    <!-- Subtle decorative inner thin gold border -->
    <rect x="34" y="34" width="${W-68}" height="${H-68}" rx="32" fill="none" stroke="#F6CE7B" stroke-width="1.8" opacity="0.32"/>
    <rect x="44" y="44" width="${W-88}" height="${H-88}" rx="26" fill="none" stroke="#F6CE7B" stroke-width="0.9" opacity="0.22"/>

    <!-- Warm bokeh orbs -->
    <g filter="url(#bokehBlur)">
      <circle cx="170" cy="280" r="46" fill="#FFD782" opacity="0.22"/>
      <circle cx="790" cy="320" r="56" fill="#FFB957" opacity="0.18"/>
      <circle cx="230" cy="540" r="32" fill="#FFE8A8" opacity="0.18"/>
      <circle cx="730" cy="580" r="38" fill="#FFD07A" opacity="0.20"/>
      <circle cx="480" cy="460" r="140" fill="#FFBE6B" opacity="0.18"/>
      <circle cx="130" cy="860" r="42" fill="#FFAD4D" opacity="0.16"/>
      <circle cx="840" cy="840" r="48" fill="#FFD479" opacity="0.17"/>
    </g>

    <!-- Golden halo ring behind the lamb -->
    <circle cx="${W/2}" cy="740" r="272" fill="#FFE199" opacity="0.09"/>
    <circle cx="${W/2}" cy="740" r="248" fill="none" stroke="#F9D582" stroke-width="2" stroke-dasharray="6 10" opacity="0.38"/>

    <!-- Auspicious golden clouds -->
    ${drawCloud(150, 440, 1.05, 0.28)}
    ${drawCloud(815, 470, 0.95, 0.25)}
    ${drawCloud(130, 1020, 1.15, 0.26)}
    ${drawCloud(835, 1040, 1.15, 0.26)}

    <!-- Hanging vermilion lanterns (framing upper corners cleanly) -->
    ${drawLantern(122, 118, 1.08, -4, 140)}
    ${drawLantern(835, 136, 0.98, 5, 155)}

    <!-- Velvety fortune cushion -->
    <g transform="translate(${W/2}, 1030)" filter="url(#softShadow)">
      <ellipse cx="0" cy="24" rx="285" ry="74" fill="#460509" opacity="0.46"/>
      <ellipse cx="0" cy="0" rx="270" ry="66" fill="url(#cushionGrad)" stroke="#F6C96E" stroke-width="3.2"/>
      <ellipse cx="0" cy="-6" rx="236" ry="48" fill="none" stroke="#F8D88B" stroke-width="1.8" stroke-dasharray="10 8" opacity="0.58"/>
    </g>

    <!-- Main Hero: 2027 绒福小羊 -->
    <g transform="translate(${W/2}, 775) scale(1.72)">
      ${drawFortuneLamb({ pose: "ingot", eyeStyle: "glossy", headTilt: -2, bellSwing: 3 })}
    </g>

    <!-- Lucky tangerines & gold coins beside cushion -->
    ${drawTangerine(212, 1044, 1.48)}
    ${drawTangerine(758, 1054, 1.28)}
    ${drawGoldCoin(296, 1094, 24, -18)}
    ${drawGoldCoin(672, 1086, 22, 22)}
    ${drawGoldCoin(724, 1114, 17, -10)}

    <!-- Twinkling gold sparkles -->
    ${drawSparkle(245, 365, 16, 0.92)}
    ${drawSparkle(724, 395, 14, 0.85)}
    ${drawSparkle(190, 690, 12, 0.82)}
    ${drawSparkle(775, 710, 18, 0.9)}
    ${drawSparkle(305, 515, 10, 0.75)}
    ${drawSparkle(655, 530, 11, 0.78)}
    ${drawSparkle(480, 395, 14, 0.7)}

    <!-- Tiny subtle bottom gold seal stamp (pure ornamental, clean) -->
    <g transform="translate(${W/2}, 1192)" opacity="0.86">
      <line x1="-220" y1="0" x2="-152" y2="0" stroke="#F7D37E" stroke-width="1.6" opacity="0.62"/>
      <line x1="152" y1="0" x2="220" y2="0" stroke="#F7D37E" stroke-width="1.6" opacity="0.62"/>
      <text x="0" y="7" text-anchor="middle" fill="#FBE1A0" font-family="'KaiTi','STKaiti','SimSun',serif" font-size="23" letter-spacing="8">丁未 · 二〇二七</text>
    </g>
  </svg>`;
}

// 2. WeChat Status & Phone Wallpaper (1080 x 1920)
function buildWallpaperSvg() {
  const W = 1080, H = 1920;
  return `
  <svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    ${SVG_DEFS}
    <rect width="${W}" height="${H}" fill="url(#bgCrimson)"/>
    <rect width="${W}" height="${H}" fill="url(#bgWarmGlow)"/>
    <rect width="${W}" height="${H}" fill="#9B151D" opacity="0.16" filter="url(#feltGrain)"/>

    <!-- Airy festive upper sky with soft golden dust & lanterns -->
    <g filter="url(#bokehBlur)">
      <circle cx="200" cy="340" r="70" fill="#FFE096" opacity="0.18"/>
      <circle cx="880" cy="420" r="85" fill="#FFC366" opacity="0.16"/>
      <circle cx="540" cy="1080" r="240" fill="#FFCA75" opacity="0.20"/>
      <circle cx="170" cy="1460" r="65" fill="#FFB957" opacity="0.16"/>
      <circle cx="910" cy="1420" r="75" fill="#FFE096" opacity="0.16"/>
    </g>

    ${drawLantern(135, 195, 1.15, -4, 215)}
    ${drawLantern(945, 240, 1.05, 5, 260)}

    ${drawCloud(160, 680, 1.25, 0.25)}
    ${drawCloud(920, 760, 1.15, 0.22)}
    ${drawCloud(150, 1520, 1.35, 0.24)}
    ${drawCloud(930, 1550, 1.3, 0.24)}

    <!-- Subtle ornamental medallion behind lamb -->
    <circle cx="${W/2}" cy="1165" r="335" fill="#FFE3A3" opacity="0.09"/>
    <circle cx="${W/2}" cy="1165" r="306" fill="none" stroke="#F8D482" stroke-width="2.2" stroke-dasharray="7 11" opacity="0.38"/>

    <!-- Minimal tasteful festive calligraphy crest in upper-middle (below iOS clock) -->
    <g transform="translate(${W/2}, 625)">
      <rect x="-226" y="-36" width="452" height="68" rx="34" fill="#7D0C14" fill-opacity="0.52" stroke="#F6CE7B" stroke-width="1.8" stroke-opacity="0.72"/>
      <text x="0" y="10" text-anchor="middle" fill="#FCE5AD" font-family="'KaiTi','STKaiti','SimSun',serif" font-size="34" letter-spacing="10">喜气洋洋 · 2027</text>
    </g>

    <!-- Velvety cushion -->
    <g transform="translate(${W/2}, 1525)" filter="url(#softShadow)">
      <ellipse cx="0" cy="28" rx="330" ry="86" fill="#440409" opacity="0.48"/>
      <ellipse cx="0" cy="0" rx="315" ry="76" fill="url(#cushionGrad)" stroke="#F6C96E" stroke-width="3.6"/>
      <ellipse cx="0" cy="-8" rx="276" ry="56" fill="none" stroke="#F8D88B" stroke-width="2" stroke-dasharray="12 8" opacity="0.58"/>
    </g>

    <!-- Hero Lamb -->
    <g transform="translate(${W/2}, 1225) scale(1.98)">
      ${drawFortuneLamb({ pose: "ingot", eyeStyle: "glossy", headTilt: -2, bellSwing: 2 })}
    </g>

    ${drawTangerine(216, 1544, 1.72)}
    ${drawTangerine(864, 1554, 1.48)}
    ${drawGoldCoin(318, 1606, 28, -16)}
    ${drawGoldCoin(768, 1598, 25, 20)}
    ${drawGoldCoin(824, 1632, 19, -12)}

    ${drawSparkle(240, 560, 18, 0.85)}
    ${drawSparkle(845, 590, 16, 0.82)}
    ${drawSparkle(210, 980, 15, 0.84)}
    ${drawSparkle(870, 1020, 20, 0.9)}
    ${drawSparkle(320, 840, 12, 0.72)}
    ${drawSparkle(755, 860, 13, 0.74)}

    <g transform="translate(${W/2}, 1780)" opacity="0.88">
      <line x1="-290" y1="0" x2="-218" y2="0" stroke="#F7D37E" stroke-width="1.6" opacity="0.62"/>
      <line x1="218" y1="0" x2="290" y2="0" stroke="#F7D37E" stroke-width="1.6" opacity="0.62"/>
      <text x="0" y="8" text-anchor="middle" fill="#FBE1A0" font-family="'KaiTi','STKaiti','SimSun',serif" font-size="26" letter-spacing="10">丁未羊年 · 岁岁安康</text>
    </g>
  </svg>`;
}

// 3. WeChat Cover Pendant (1053 x 1746, TRUE TRANSPARENT PNG)
// Top ~420px peeks over the top edge of the red packet card!
function buildCoverPendantSvg() {
  const W = 1053, H = 1746;
  return `
  <svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    ${SVG_DEFS}
    <!-- Cute lamb peeking over top edge around y=340 -->
    <g transform="translate(${W/2}, 325) scale(1.62)">
      ${drawFortuneLamb({ pose: "peek", eyeStyle: "happy", headTilt: -3 })}
    </g>
    <!-- Floating gold ingots, tangerines, sparkles flanking the peeking lamb -->
    ${drawTangerine(215, 342, 1.25)}
    ${drawIngot(845, 348, 0.85, 8)}
    ${drawSparkle(165, 195, 22, 0.96, "#FFE88E")}
    ${drawSparkle(895, 185, 24, 0.96, "#FFE88E")}
    ${drawSparkle(305, 125, 15, 0.88, "#FFF4C2")}
    ${drawSparkle(752, 128, 16, 0.88, "#FFF4C2")}
    <!-- Delicate dangling corner tassel ornaments on lower sides (outside central cover card) -->
    ${drawSparkle(92, 690, 18, 0.82, "#FFE594")}
    ${drawSparkle(960, 740, 20, 0.85, "#FFE594")}
    ${drawSparkle(84, 1480, 16, 0.78, "#FFE594")}
    ${drawSparkle(968, 1510, 18, 0.82, "#FFE594")}
  </svg>`;
}

// 4. WeChat Bubble Pendant (480 x 384, TRUE TRANSPARENT PNG)
function buildBubblePendantSvg() {
  const W = 480, H = 384;
  return `
  <svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    ${SVG_DEFS}
    <!-- Soft subtle festive halo behind bust -->
    <circle cx="240" cy="196" r="142" fill="#FFE6A3" opacity="0.22"/>
    <g transform="translate(240, 204) scale(1.12)">
      ${drawFortuneLamb({ pose: "bust", eyeStyle: "glossy", headTilt: -3, bellSwing: 4 })}
    </g>
    ${drawSparkle(82, 92, 20, 0.96, "#FFE484")}
    ${drawSparkle(404, 88, 18, 0.94, "#FFE484")}
    ${drawSparkle(418, 250, 13, 0.88, "#FFF3BD")}
    ${drawGoldCoin(84, 272, 20, -14)}
  </svg>`;
}

// 5. Animated & Static Stickers (480 x 480)
// mode: "gif" (warm die-cut cream sticker badge for zero jagged edges in WeChat light/dark mode)
//    or "png" (clean full alpha transparent sticker!)
function buildStickerSvg(type, t, mode = "gif") {
  const W = 480, H = 480;
  const phase = t * Math.PI * 2;
  const sin1 = Math.sin(phase);
  const sin2 = Math.sin(phase * 2);
  const cos1 = Math.cos(phase);

  const badgeBg = mode === "gif" ? `
    <!-- Clean die-cut circular-rounded festive sticker base (looks crisp on WeChat light & dark mode) -->
    <rect x="16" y="16" width="448" height="448" rx="92" fill="url(#stickerBgWarm)" stroke="#EBC48D" stroke-width="5"/>
    <rect x="28" y="28" width="424" height="424" rx="82" fill="none" stroke="#F6D59A" stroke-width="2" stroke-dasharray="8 8" opacity="0.72"/>
  ` : "";

  let label = "";
  let scene = "";

  if (type === "gongxi") {
    label = "喜气洋洋";
    const bob = Math.abs(sin1) * -10;
    const tilt = sin1 * 4.5;
    const arm = (sin2 * 0.5 + 0.5) * 14;
    const sp1 = 0.4 + 0.6 * (0.5 + 0.5 * sin1);
    const sp2 = 0.4 + 0.6 * (0.5 + 0.5 * cos1);
    scene = `
      <circle cx="240" cy="212" r="146" fill="#FCE2BD" opacity="${mode === 'gif' ? 0.55 : 0.25}"/>
      ${drawSparkle(92, 112 + sin1*6, 18, sp1, "#F5B841", sin1*20)}
      ${drawSparkle(388, 108 - sin1*6, 20, sp2, "#F5B841", -sin1*20)}
      ${drawSparkle(396, 240 + cos1*5, 13, sp1, "#E5483F", cos1*25)}
      ${drawSparkle(84, 246 - cos1*5, 12, sp2, "#E5483F", -cos1*25)}
      <g transform="translate(240, ${222 + bob}) scale(0.92)">
        ${drawFortuneLamb({
          pose: "gongxi",
          eyeStyle: "happy",
          headTilt: tilt,
          earBounce: sin2 * 6,
          armLift: arm,
          bellSwing: -tilt * 1.4,
          bodyScaleY: 1 - Math.abs(sin1) * 0.03,
        })}
      </g>
    `;
  } else if (type === "baofu") {
    label = "羊年暴富";
    const jump = Math.max(0, sin1) * -18;
    const sq = sin1 < 0 ? 1 + sin1 * 0.05 : 1 + sin1 * 0.03;
    const coinY1 = 76 + ((t * 140) % 140);
    const coinY2 = 76 + (((t + 0.5) * 140) % 140);
    const coinOp1 = Math.sin(((t) % 1) * Math.PI);
    const coinOp2 = Math.sin(((t + 0.5) % 1) * Math.PI);
    scene = `
      <circle cx="240" cy="216" r="148" fill="#FFE7A8" opacity="${mode === 'gif' ? 0.58 : 0.25}"/>
      <g opacity="${coinOp1.toFixed(2)}">${drawGoldCoin(92, coinY1, 18, t*360)}</g>
      <g opacity="${coinOp2.toFixed(2)}">${drawGoldCoin(388, coinY2, 17, -t*360)}</g>
      ${drawSparkle(116, 100, 18 + sin2*4, 0.95, "#F2A922", sin1*25)}
      ${drawSparkle(368, 96, 20 - sin2*4, 0.95, "#F2A922", -sin1*25)}
      <g transform="translate(240, ${224 + jump}) scale(0.92)">
        ${drawFortuneLamb({
          pose: "ingot",
          eyeStyle: "starry",
          headTilt: sin1 * 3.5,
          earBounce: Math.max(0, sin1) * 10,
          armLift: Math.max(0, sin1) * 14,
          bellSwing: sin1 * 10,
          bodyScaleY: sq,
        })}
      </g>
    `;
  } else if (type === "yanhua") {
    label = "岁岁平安";
    const fwR1 = 18 + ((t) % 1) * 44;
    const fwOp1 = Math.max(0, 1 - ((t) % 1) * 1.15);
    const fwR2 = 16 + (((t + 0.5) % 1)) * 40;
    const fwOp2 = Math.max(0, 1 - (((t + 0.5) % 1)) * 1.15);
    const fwRays = (cx, cy, r, op, col) => {
      let s = `<g opacity="${op.toFixed(2)}">`;
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const x1 = cx + Math.cos(a) * (r * 0.45);
        const y1 = cy + Math.sin(a) * (r * 0.45);
        const x2 = cx + Math.cos(a) * r;
        const y2 = cy + Math.sin(a) * r;
        s += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${col}" stroke-width="4" stroke-linecap="round"/>`;
      }
      s += `</g>`;
      return s;
    };
    scene = `
      <circle cx="240" cy="214" r="146" fill="#FFD9B8" opacity="${mode === 'gif' ? 0.5 : 0.22}"/>
      ${fwRays(372, 108, fwR1, fwOp1, "#E84A3C")}
      ${fwRays(112, 104, fwR2, fwOp2, "#F2A826")}
      ${drawSparkle(355, 190, 14, 0.75 + 0.25*sin1, "#F5B841")}
      <g transform="translate(254, ${224 + sin2 * -6}) scale(0.90)">
        ${drawFortuneLamb({
          pose: "cheer",
          eyeStyle: "happy",
          headTilt: sin1 * 5,
          earBounce: sin1 * 7,
          armLift: (sin1 * 0.5 + 0.5) * 14,
          bellSwing: -sin1 * 9,
          lanternSway: sin1 * 14,
        })}
      </g>
    `;
  } else if (type === "lanbao") {
    label = "拆开好运";
    // Pop-out from WeChat Blue Packet luxury gift box!
    const pop = Math.pow(0.5 - 0.5 * Math.cos(phase), 0.7); // 0 -> 1 -> 0 smooth pop
    const lambY = 220 - pop * 40;
    const lidRot = -14 - pop * 32;
    const lidX = -112 - pop * 24;
    const lidY = 178 - pop * 38;
    scene = `
      <circle cx="240" cy="214" r="148" fill="#D4E9FF" opacity="${mode === 'gif' ? 0.65 : 0.28}"/>
      <!-- Bursting confetti / sparkles -->
      ${drawSparkle(98, 128 - pop*22, 18, 0.4 + pop*0.6, "#F5B841", pop*30)}
      ${drawSparkle(386, 118 - pop*26, 20, 0.4 + pop*0.6, "#2882F5", -pop*30)}
      ${drawSparkle(240, 62 - pop*14, 15, 0.35 + pop*0.65, "#E84A3C", pop*45)}
      <circle cx="${140 - pop*18}" cy="${110 - pop*26}" r="6" fill="#FF7066" opacity="${(0.3+pop*0.7).toFixed(2)}"/>
      <circle cx="${344 + pop*16}" cy="${118 - pop*20}" r="6" fill="#F6C344" opacity="${(0.3+pop*0.7).toFixed(2)}"/>

      <!-- Back inside of Blue Box -->
      <rect x="130" y="232" width="220" height="130" rx="18" fill="#0B367D"/>

      <!-- Lamb popping joyfully out of Blue Box -->
      <g transform="translate(240, ${lambY}) scale(0.84)">
        ${drawFortuneLamb({
          pose: "lanbao",
          eyeStyle: "happy",
          headTilt: sin1 * 4,
          earBounce: pop * 12,
          armLift: pop * 18,
          bellSwing: sin1 * 8,
          showShadow: false,
        })}
      </g>

      <!-- Front of WeChat Blue Packet gift box -->
      <g filter="url(#gentleShadow)">
        <rect x="126" y="246" width="228" height="122" rx="20" fill="url(#blueBoxBody)" stroke="#8EC5FF" stroke-width="2"/>
        <!-- Champagne gold vertical ribbon -->
        <rect x="220" y="246" width="40" height="122" fill="url(#goldMetal)"/>
        <rect x="126" y="294" width="228" height="24" fill="url(#goldMetal)" opacity="0.92"/>
        <!-- Ribbon bow -->
        <path d="M240,256 C214,234 188,244 202,264 C212,276 232,266 240,258 Z" fill="url(#goldMetal)" stroke="#FFF3BF" stroke-width="1.4"/>
        <path d="M240,256 C266,234 292,244 278,264 C268,276 248,266 240,258 Z" fill="url(#goldMetal)" stroke="#FFF3BF" stroke-width="1.4"/>
        <circle cx="240" cy="258" r="10" fill="#FFF2B8" stroke="#C9881E" stroke-width="2"/>
      </g>

      <!-- Popped lid tilting cheerfully on left -->
      <g transform="translate(${240 + lidX}, ${lidY}) rotate(${lidRot})" filter="url(#gentleShadow)">
        <rect x="-78" y="-18" width="156" height="36" rx="12" fill="url(#blueBoxLid)" stroke="#A7D4FF" stroke-width="1.8"/>
        <rect x="-18" y="-18" width="36" height="36" fill="url(#goldMetal)"/>
      </g>
    `;
  }

  const pulse = 1 + Math.sin(phase) * 0.025;
  const labelBanner = `
    <g transform="translate(240, 412) scale(${pulse.toFixed(4)})" filter="url(#gentleShadow)">
      <rect x="-112" y="-30" width="224" height="58" rx="29" fill="url(#bannerRed)" stroke="#F9D57C" stroke-width="3.2"/>
      <text x="0" y="10" text-anchor="middle" fill="#FFF6D6" font-family="'Microsoft YaHei','PingFang SC','SimHei',sans-serif" font-weight="800" font-size="31" letter-spacing="5">${label}</text>
    </g>
  `;

  return `
  <svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    ${SVG_DEFS}
    ${badgeBg}
    ${scene}
    ${labelBanner}
  </svg>`;
}

async function svgToPngBlob(svgStr, width, height) {
  const blob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.width = width;
    img.height = height;
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);
    return await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function uploadBlob(name, blob) {
  const res = await fetch(`/upload?name=${encodeURIComponent(name)}`, {
    method: "POST",
    body: blob,
  });
  if (!res.ok) throw new Error(`Upload failed for ${name}: ${res.status}`);
}

async function run() {
  const statusEl = document.getElementById("status");
  try {
    // 1. Static master assets
    const staticJobs = [
      { name: "red-packet-cover.png", svg: buildRedPacketCoverSvg(), w: 957, h: 1278 },
      { name: "status-wallpaper.png", svg: buildWallpaperSvg(), w: 1080, h: 1920 },
      { name: "cover-pendant.png", svg: buildCoverPendantSvg(), w: 1053, h: 1746 },
      { name: "bubble-pendant.png", svg: buildBubblePendantSvg(), w: 480, h: 384 },
    ];
    for (const job of staticJobs) {
      statusEl.textContent = `rendering ${job.name}`;
      const png = await svgToPngBlob(job.svg, job.w, job.h);
      await uploadBlob(job.name, png);
    }

    // 2. 4 stickers: transparent static PNG + 12-frame articulated animation for GIF (<350KB)
    const stickerTypes = ["gongxi", "baofu", "yanhua", "lanbao"];
    const FRAMES = 12;
    for (const st of stickerTypes) {
      statusEl.textContent = `rendering sticker png ${st}`;
      const peakT = st === "lanbao" ? 0.5 : 0.25;
      const staticPng = await svgToPngBlob(buildStickerSvg(st, peakT, "png"), 480, 480);
      await uploadBlob(`sticker_png_${st}.png`, staticPng);

      for (let i = 0; i < FRAMES; i++) {
        const t = i / FRAMES;
        const framePng = await svgToPngBlob(buildStickerSvg(st, t, "gif"), 280, 280);
        await uploadBlob(`gif_${st}_${String(i).padStart(2, "0")}.png`, framePng);
      }
    }

    statusEl.textContent = "done";
    await fetch("/done", { method: "POST", body: "ok" });
  } catch (err) {
    statusEl.textContent = "error: " + String(err);
    await fetch("/error", { method: "POST", body: String(err && err.stack ? err.stack : err) });
  }
}

run();
</script>
</body>
</html>
"""


def find_browser() -> str:
    for p in BROWSER_CANDIDATES:
        if os.path.exists(p):
            return p
    raise FileNotFoundError("Cannot find msedge.exe or chrome.exe")


def save_jpg_under_limit(img: Image.Image, dst: Path, max_bytes: int = 480 * 1024):
    rgb = img.convert("RGB")
    for q in (94, 90, 86, 82, 78, 74):
        buf = io.BytesIO()
        rgb.save(buf, format="JPEG", quality=q, optimize=True, progressive=True)
        if buf.tell() <= max_bytes or q == 74:
            dst.write_bytes(buf.getvalue())
            return buf.tell(), q


def build_gif(frame_paths: list[Path], out_path: Path, duration_ms: int = 80):
    frames = []
    for p in frame_paths:
        im = Image.open(p).convert("RGBA")
        # Composite onto warm cream background matching sticker rounded border exterior?
        # Keep transparent corners crisp: create mask from alpha > 128
        alpha = im.split()[3]
        rgb = Image.new("RGB", im.size, (255, 249, 238))
        rgb.paste(im, mask=alpha)
        # Quantize to 224 colors with NONE dithering for silky smooth & compact WeChat GIF (<350KB)
        pal = rgb.quantize(colors=224, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
        mask = Image.eval(alpha, lambda a: 255 if a < 128 else 0)
        pal.paste(255, mask)
        frames.append(pal)

    frames[0].save(
        out_path,
        save_all=True,
        append_images=frames[1:],
        duration=duration_ms,
        loop=0,
        disposal=2,
        transparency=255,
        optimize=True,
    )
    return out_path.stat().st_size


def main():
    ASSETS_DIR.mkdir(parents=True, exist_ok=True)
    STICKERS_DIR.mkdir(parents=True, exist_ok=True)
    STICKERS_PNG_DIR.mkdir(parents=True, exist_ok=True)
    WEB_ASSETS_DIR.mkdir(parents=True, exist_ok=True)

    tmp_dir = Path(tempfile.mkdtemp(prefix="lamb_render_"))
    done_event = threading.Event()
    err_holder = []

    class Handler(http.server.BaseHTTPRequestHandler):
        def log_message(self, fmt, *args):
            pass

        def do_GET(self):
            if self.path == "/render.html":
                data = RENDER_HTML.encode("utf-8")
                self.send_response(200)
                self.send_header("Content-Type", "text/html; charset=utf-8")
                self.send_header("Content-Length", str(len(data)))
                self.end_headers()
                self.wfile.write(data)
            else:
                self.send_response(404)
                self.end_headers()

        def do_POST(self):
            parsed = urllib.parse.urlparse(self.path)
            length = int(self.headers.get("Content-Length", "0"))
            body = self.rfile.read(length)
            if parsed.path == "/upload":
                qs = urllib.parse.parse_qs(parsed.query)
                name = qs.get("name", ["unknown.png"])[0]
                (tmp_dir / name).write_bytes(body)
                self.send_response(200)
                self.end_headers()
                self.wfile.write(b"ok")
            elif parsed.path == "/done":
                self.send_response(200)
                self.end_headers()
                self.wfile.write(b"bye")
                done_event.set()
            elif parsed.path == "/error":
                err_holder.append(body.decode("utf-8", errors="replace"))
                self.send_response(200)
                self.end_headers()
                done_event.set()
            else:
                self.send_response(404)
                self.end_headers()

    httpd = socketserver.TCPServer(("127.0.0.1", 0), Handler)
    port = httpd.server_address[1]
    srv_thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    srv_thread.start()

    browser = find_browser()
    profile_dir = tmp_dir / "edge_profile"
    url = f"http://127.0.0.1:{port}/render.html"
    proc = subprocess.Popen(
        [
            browser,
            "--headless=new",
            "--disable-gpu",
            "--no-first-run",
            "--no-default-browser-check",
            f"--user-data-dir={profile_dir}",
            url,
        ],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    try:
        finished = done_event.wait(timeout=60)
        if not finished:
            raise TimeoutError("Headless browser render timed out after 60s")
        if err_holder:
            raise RuntimeError(f"Browser render error:\n{err_holder[0]}")
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=5)
        except subprocess.TimeoutExpired:
            proc.kill()
        httpd.shutdown()

    # Package WeChat-spec outputs
    cover_png = tmp_dir / "red-packet-cover.png"
    cover_im = Image.open(cover_png)
    shutil.copy2(cover_png, ASSETS_DIR / "01-红包封面主图_高清原图.png")
    jpg_bytes, jpg_q = save_jpg_under_limit(cover_im, ASSETS_DIR / "01-红包封面主图_957x1278.jpg", 460 * 1024)
    print(f"Red Packet Cover JPG: {jpg_bytes/1024:.1f} KB (q={jpg_q})")

    # Cover pendant & bubble pendant (true transparent PNG)
    shutil.copy2(tmp_dir / "cover-pendant.png", ASSETS_DIR / "02-红包封面挂件_1053x1746_透明.png")
    shutil.copy2(tmp_dir / "bubble-pendant.png", ASSETS_DIR / "03-红包气泡挂件_480x384_透明.png")

    # Wallpaper / WeChat status
    wall_png = tmp_dir / "status-wallpaper.png"
    shutil.copy2(wall_png, ASSETS_DIR / "04-微信状态图与锁屏壁纸_1080x1920.png")

    # 4 Animated GIF stickers + transparent static PNGs
    sticker_meta = [
        ("gongxi", "01-拱手拜年_喜气洋洋"),
        ("baofu", "02-招财元宝_羊年暴富"),
        ("yanhua", "03-烟花灯笼_岁岁平安"),
        ("lanbao", "04-蓝包拆礼_拆开好运"),
    ]
    for key, cn_name in sticker_meta:
        shutil.copy2(tmp_dir / f"sticker_png_{key}.png", STICKERS_PNG_DIR / f"{cn_name}_透明.png")
        frames = sorted(tmp_dir.glob(f"gif_{key}_*.png"))
        gif_path = STICKERS_DIR / f"{cn_name}.gif"
        gif_size = build_gif(frames, gif_path, duration_ms=85)
        print(f"Sticker GIF {cn_name}: {gif_size/1024:.1f} KB ({len(frames)} frames)")

    # Sync web-friendly clean English filenames to web/public/assets/
    shutil.copy2(ASSETS_DIR / "01-红包封面主图_957x1278.jpg", WEB_ASSETS_DIR / "red-packet-cover.jpg")
    shutil.copy2(ASSETS_DIR / "02-红包封面挂件_1053x1746_透明.png", WEB_ASSETS_DIR / "cover-pendant.png")
    shutil.copy2(ASSETS_DIR / "03-红包气泡挂件_480x384_透明.png", WEB_ASSETS_DIR / "bubble-pendant.png")
    # Save web-optimized wallpaper JPG alongside high-res PNG for fast preview & crisp download
    wall_im = Image.open(wall_png)
    save_jpg_under_limit(wall_im, WEB_ASSETS_DIR / "status-wallpaper.jpg", 420 * 1024)
    for key, cn_name in sticker_meta:
        shutil.copy2(STICKERS_DIR / f"{cn_name}.gif", WEB_ASSETS_DIR / f"sticker-{key}.gif")
        shutil.copy2(STICKERS_PNG_DIR / f"{cn_name}_透明.png", WEB_ASSETS_DIR / f"sticker-{key}.png")

    shutil.rmtree(tmp_dir, ignore_errors=True)
    print("ALL ASSETS GENERATED & SYNCED SUCCESSFULLY!")


if __name__ == "__main__":
    main()
