'use client';

import { useState, useRef, useMemo, useSyncExternalStore } from 'react';
import { motion } from 'motion/react';
import { Download, Share2, Copy, Check, AlertCircle, Sparkles } from 'lucide-react';
import { CHARACTERS } from '@/data/haikyuuData';
import BlobButton from './BlobButton';
import DecodedImage from './DecodedImage';
import { MOTION_TOKENS, usePrefersReducedMotion } from './MotionSystem';

export const FLIGHT_PASS_SCHOOLS = [
  {
    id: 'karasuno',
    name: 'Karasuno High',
    shortName: 'Karasuno',
    jp: '烏野高校',
    banner: '飛べ · Fly',
    accentVar: 'var(--team-karasuno)',
    textVar: 'var(--team-karasuno-text)',
    softVar: 'var(--team-karasuno-soft)',
    rimVar: 'var(--team-karasuno-rim)',
    canvasLight: '#D94E1F',
    canvasDark: '#FF6E40',
  },
  {
    id: 'nekoma',
    name: 'Nekoma High',
    shortName: 'Nekoma',
    jp: '音駒高校',
    banner: '繋げ · Connect',
    accentVar: 'var(--rival-nekoma)',
    textVar: 'var(--rival-nekoma-text)',
    softVar: 'var(--rival-nekoma-soft)',
    rimVar: 'var(--rival-nekoma-rim)',
    canvasLight: '#C82834',
    canvasDark: '#E03E4A',
  },
  {
    id: 'aobajohsai',
    name: 'Aoba Johsai High',
    shortName: 'Aoba Johsai',
    jp: '青葉城西高校',
    banner: 'コートを制す · Rule the Court',
    accentVar: 'var(--rival-aobajohsai)',
    textVar: 'var(--rival-aobajohsai-text)',
    softVar: 'var(--rival-aobajohsai-soft)',
    rimVar: 'var(--rival-aobajohsai-rim)',
    canvasLight: '#0E8581',
    canvasDark: '#1FB3AB',
  },
  {
    id: 'shiratorizawa',
    name: 'Shiratorizawa Academy',
    shortName: 'Shiratorizawa',
    jp: '白鳥沢学園',
    banner: '強者であれ · Be Undefeated',
    accentVar: 'var(--rival-shiratorizawa)',
    textVar: 'var(--rival-shiratorizawa-text)',
    softVar: 'var(--rival-shiratorizawa-soft)',
    rimVar: 'var(--rival-shiratorizawa-rim)',
    canvasLight: '#7E2C8A',
    canvasDark: '#9D54C7',
  },
  {
    id: 'inarizaki',
    name: 'Inarizaki High',
    shortName: 'Inarizaki',
    jp: '稲荷崎高校',
    banner: '思い出なんかいらん · Today Only',
    accentVar: 'var(--rival-inarizaki)',
    textVar: 'var(--rival-inarizaki-text)',
    softVar: 'var(--rival-inarizaki-soft)',
    rimVar: 'var(--rival-inarizaki-rim)',
    canvasLight: '#A87200',
    canvasDark: '#D69E1F',
  },
];

function subscribeTheme(callback) {
  if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') {
    return () => {};
  }
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme', 'class'],
  });
  return () => observer.disconnect();
}

function getThemeIsDark() {
  if (typeof document === 'undefined') return false;
  return (
    document.documentElement.getAttribute('data-theme') === 'dark' ||
    document.documentElement.classList.contains('dark')
  );
}

function subscribeClientCapabilities() {
  return () => {};
}

function getNativeShareSupport() {
  return typeof navigator !== 'undefined' && typeof navigator.share === 'function';
}

function loadLocalImage(src) {
  return new Promise((resolve) => {
    if (!src || typeof Image === 'undefined') {
      resolve(null);
      return;
    }
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        resolve(img);
      } else {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function wrapAndFitText(ctx, text, maxWidth, fontWeight, fontFamily, sizes, maxLines = 2) {
  for (let s = 0; s < sizes.length; s += 1) {
    const fontSize = sizes[s];
    ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;

    const words = text.trim().split(/\s+/).filter(Boolean);
    const lines = [];
    let currentLine = '';

    for (let i = 0; i < words.length; i += 1) {
      const word = words[i];
      const candidate = currentLine ? `${currentLine} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        currentLine = candidate;
      } else if (!currentLine) {
        // Single long token without spaces: allow on current size only if it fits cleanly,
        // otherwise shrink on next iteration or truncate gracefully on smallest size.
        if (ctx.measureText(word).width <= maxWidth) {
          currentLine = word;
        } else if (s < sizes.length - 1) {
          currentLine = null;
          break;
        } else {
          let clipped = word;
          while (clipped.length > 1 && ctx.measureText(`${clipped}…`).width > maxWidth) {
            clipped = clipped.slice(0, -1);
          }
          currentLine = `${clipped}…`;
        }
      } else {
        lines.push(currentLine);
        currentLine = '';
        i -= 1;
      }

      if (lines.length >= maxLines) break;
    }

    if (currentLine === null) continue;
    if (currentLine && lines.length < maxLines) {
      lines.push(currentLine);
    }

    const didCoverAllWords = (() => {
      if (lines.length === 0) return false;
      const joinedCount = lines.join(' ').split(/\s+/).length;
      if (words.length === 1) return true;
      return joinedCount >= words.length || s === sizes.length - 1;
    })();

    if (didCoverAllWords) {
      if (words.length > 1 && lines.length === maxLines) {
        const usedWords = lines.slice(0, maxLines - 1).join(' ').split(/\s+/).filter(Boolean);
        const remainingCount = lines[0] === '' ? words.length : usedWords.length;
        const leftoverWords = words.slice(remainingCount).join(' ');
        let lastLine = leftoverWords || lines[maxLines - 1];
        if (ctx.measureText(lastLine).width > maxWidth) {
          if (s < sizes.length - 1) continue;
          while (lastLine.length > 1 && ctx.measureText(`${lastLine}…`).width > maxWidth) {
            lastLine = lastLine.slice(0, -1);
          }
          lastLine = `${lastLine}…`;
        }
        lines[maxLines - 1] = lastLine;
      }
      return { fontSize, lines };
    }
  }

  return {
    fontSize: sizes[sizes.length - 1],
    lines: [text],
  };
}

export default function FlightPass({
  score,
  totalQuestions,
  percentage,
  rankTitle,
  rankMessage,
}) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const isDarkTheme = useSyncExternalStore(subscribeTheme, getThemeIsDark, () => false);
  const canUseNativeShare = useSyncExternalStore(
    subscribeClientCapabilities,
    getNativeShareSupport,
    () => false
  );

  const [fanName, setFanName] = useState('');
  const [schoolId, setSchoolId] = useState('karasuno');
  const [playerId, setPlayerId] = useState('');
  const [exportStatus, setExportStatus] = useState({ type: 'idle', message: '' });
  const [shareStatus, setShareStatus] = useState({ type: 'idle', message: '' });
  const [isExporting, setIsExporting] = useState(false);

  const displayProbeRef = useRef(null);
  const serifProbeRef = useRef(null);
  const monoProbeRef = useRef(null);

  const selectedSchool = useMemo(
    () => FLIGHT_PASS_SCHOOLS.find((s) => s.id === schoolId) || FLIGHT_PASS_SCHOOLS[0],
    [schoolId]
  );

  const selectedPlayer = useMemo(
    () => CHARACTERS.find((c) => c.id === playerId) || null,
    [playerId]
  );

  const resolvedFanName = fanName.trim() || 'Haikyuu Fan';
  const formattedScore = `${String(score).padStart(2, '0')} / ${String(totalQuestions).padStart(2, '0')}`;

  const shareSummaryText = useMemo(() => {
    const playerClause = selectedPlayer
      ? ` · Favourite Player: ${selectedPlayer.name} (#${selectedPlayer.number})`
      : '';
    return `I scored ${score}/${totalQuestions} (${percentage}%) on The Volleyball IQ Challenge — Fan Rank: ${rankTitle}! School: ${selectedSchool.name}${playerClause}. (Haikyuu!! Unofficial Fan Pass)`;
  }, [score, totalQuestions, percentage, rankTitle, selectedSchool.name, selectedPlayer]);

  const buildPassPngBlob = async () => {
    if (typeof document === 'undefined') {
      throw new Error('Canvas export requires a browser environment.');
    }

    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }

    const width = 1600;
    const height = 920;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Unable to initialize 2D canvas context.');
    }

    const displayFont =
      (displayProbeRef.current && window.getComputedStyle(displayProbeRef.current).fontFamily) ||
      'system-ui, sans-serif';
    const serifFont =
      (serifProbeRef.current && window.getComputedStyle(serifProbeRef.current).fontFamily) ||
      'Georgia, serif';
    const monoFont =
      (monoProbeRef.current && window.getComputedStyle(monoProbeRef.current).fontFamily) ||
      'monospace';
    const jpFont = `'Noto Sans JP', 'Hiragino Sans', 'Yu Gothic', 'Meiryo', system-ui, sans-serif`;

    const schoolAccent = isDarkTheme ? selectedSchool.canvasDark : selectedSchool.canvasLight;
    const palette = isDarkTheme
      ? {
          bgOuter: '#121212',
          bgCard: '#191918',
          bgPanel: '#21201E',
          inkPrimary: '#ECE9E1',
          inkSecondary: '#D4D0C6',
          inkMuted: '#96928A',
          borderSubtle: 'rgba(236, 233, 225, 0.14)',
          borderStrong: 'rgba(236, 233, 225, 0.28)',
          dotFill: 'rgba(236, 233, 225, 0.055)',
          watermark: 'rgba(236, 233, 225, 0.04)',
          courtLine: 'rgba(236, 233, 225, 0.08)',
        }
      : {
          bgOuter: '#ECE9E1',
          bgCard: '#FAF8F3',
          bgPanel: '#F1EDE3',
          inkPrimary: '#121212',
          inkSecondary: '#30302E',
          inkMuted: '#585753',
          borderSubtle: 'rgba(18, 18, 18, 0.14)',
          borderStrong: 'rgba(18, 18, 18, 0.30)',
          dotFill: 'rgba(18, 18, 18, 0.055)',
          watermark: 'rgba(18, 18, 18, 0.038)',
          courtLine: 'rgba(18, 18, 18, 0.07)',
        };

    // Background outer paper
    ctx.fillStyle = palette.bgOuter;
    ctx.fillRect(0, 0, width, height);

    // Subtle paper dot grid across canvas
    ctx.fillStyle = palette.dotFill;
    for (let dx = 24; dx < width; dx += 32) {
      for (let dy = 24; dy < height; dy += 32) {
        ctx.beginPath();
        ctx.arc(dx, dy, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Inner credential card surface
    const pad = 44;
    const cardW = width - pad * 2;
    const cardH = height - pad * 2;
    ctx.save();
    drawRoundedRect(ctx, pad, pad, cardW, cardH, 28);
    ctx.fillStyle = palette.bgCard;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = palette.borderStrong;
    ctx.stroke();
    ctx.clip();

    // Left vertical school accent stripe
    ctx.fillStyle = schoolAccent;
    ctx.fillRect(pad, pad, 16, cardH);

    // Faint volleyball court geometry on right half
    ctx.strokeStyle = palette.courtLine;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(pad + cardW - 120, pad + cardH * 0.52, 260, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(pad + 995, pad + 60);
    ctx.lineTo(pad + 995, pad + cardH - 60);
    ctx.stroke();

    // Subtle Kanji watermark
    ctx.fillStyle = palette.watermark;
    ctx.font = `700 220px ${jpFont}`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('飛べ', pad + cardW - 76, pad + cardH * 0.54);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    // Top-right archival score panel block
    const panelX = pad + 1015;
    const panelY = pad + 56;
    const panelW = cardW - 1015 - 56;
    const panelH = cardH - 170;
    drawRoundedRect(ctx, panelX, panelY, panelW, panelH, 20);
    ctx.fillStyle = palette.bgPanel;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = palette.borderSubtle;
    ctx.stroke();

    // Corner registration marks inside main left column
    const contentX = pad + 72;
    const leftColWidth = 885;

    // Header bar
    ctx.fillStyle = schoolAccent;
    drawRoundedRect(ctx, contentX, pad + 56, 44, 44, 9);
    ctx.fill();

    ctx.fillStyle = isDarkTheme ? '#121212' : '#FAF8F3';
    ctx.font = `700 23px ${jpFont}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('烏', contentX + 22, pad + 78);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = palette.inkPrimary;
    ctx.font = `800 32px ${displayFont}`;
    ctx.fillText('Haikyuu!!', contentX + 60, pad + 88);

    // Top divider & Flight Pass designation
    ctx.fillStyle = palette.inkMuted;
    ctx.font = `600 17px ${monoFont}`;
    ctx.fillText('VOLLEYBALL IQ CHALLENGE · FLIGHT PASS', contentX + 240, pad + 86);

    ctx.strokeStyle = palette.borderSubtle;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(contentX, pad + 124);
    ctx.lineTo(contentX + leftColWidth, pad + 124);
    ctx.stroke();

    // School header line
    ctx.fillStyle = schoolAccent;
    ctx.font = `600 18px ${monoFont}`;
    ctx.fillText(`REPRESENTING SCHOOL · ${selectedSchool.jp}`, contentX, pad + 178);

    ctx.fillStyle = palette.inkPrimary;
    ctx.font = `700 36px ${displayFont}`;
    ctx.fillText(selectedSchool.name, contentX, pad + 224);

    ctx.fillStyle = palette.inkSecondary;
    ctx.font = `italic 22px ${serifFont}`;
    ctx.fillText(selectedSchool.banner, contentX, pad + 260);

    // Fan Name
    ctx.fillStyle = palette.inkMuted;
    ctx.font = `600 17px ${monoFont}`;
    ctx.fillText('FAN PASS HOLDER', contentX, pad + 332);

    const fittedName = wrapAndFitText(
      ctx,
      resolvedFanName,
      leftColWidth - 20,
      '800',
      displayFont,
      [78, 66, 54, 44, 36],
      2
    );

    ctx.fillStyle = palette.inkPrimary;
    ctx.font = `800 ${fittedName.fontSize}px ${displayFont}`;
    const lineHeight = Math.round(fittedName.fontSize * 1.12);
    fittedName.lines.forEach((line, idx) => {
      ctx.fillText(line, contentX, pad + 408 + idx * lineHeight);
    });

    const afterNameY = pad + 408 + (fittedName.lines.length - 1) * lineHeight + 52;

    // Optional Favourite Player row
    if (selectedPlayer) {
      const playerImg = await loadLocalImage(selectedPlayer.previewImage);
      const boxY = Math.max(afterNameY, pad + 492);
      drawRoundedRect(ctx, contentX, boxY, leftColWidth - 18, 128, 16);
      ctx.fillStyle = palette.bgPanel;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = palette.borderSubtle;
      ctx.stroke();

      let textOffsetX = contentX + 24;
      if (playerImg) {
        const avatarSize = 84;
        const ax = contentX + 22;
        const ay = boxY + 22;
        ctx.save();
        drawRoundedRect(ctx, ax, ay, avatarSize, avatarSize, 12);
        ctx.clip();
        ctx.drawImage(playerImg, ax, ay, avatarSize, avatarSize);
        ctx.restore();
        textOffsetX = ax + avatarSize + 22;
      }

      ctx.fillStyle = palette.inkMuted;
      ctx.font = `600 15px ${monoFont}`;
      ctx.fillText('FAVOURITE PLAYER', textOffsetX, boxY + 42);

      ctx.fillStyle = palette.inkPrimary;
      ctx.font = `700 30px ${displayFont}`;
      ctx.fillText(`${selectedPlayer.name}  #${selectedPlayer.number}`, textOffsetX, boxY + 80);

      ctx.fillStyle = palette.inkSecondary;
      ctx.font = `500 19px ${displayFont}`;
      ctx.fillText(`${selectedPlayer.school} · ${selectedPlayer.position}`, textOffsetX, boxY + 109);
    } else {
      const boxY = Math.max(afterNameY, pad + 492);
      ctx.fillStyle = palette.inkMuted;
      ctx.font = `600 16px ${monoFont}`;
      ctx.fillText('FAN CHALLENGE RANK', contentX, boxY + 34);

      ctx.fillStyle = schoolAccent;
      ctx.font = `italic 42px ${serifFont}`;
      ctx.fillText(rankTitle, contentX, boxY + 86);
    }

    // Right panel: Score + Rank details
    const rightCenterX = panelX + panelW / 2;
    ctx.textAlign = 'center';

    ctx.fillStyle = palette.inkMuted;
    ctx.font = `600 16px ${monoFont}`;
    ctx.fillText('CHALLENGE SCORE', rightCenterX, panelY + 58);

    ctx.fillStyle = palette.inkPrimary;
    ctx.font = `800 84px ${displayFont}`;
    const scoreText = `${score}`;
    const slashTotalText = `/ ${totalQuestions}`;
    const scoreW = ctx.measureText(scoreText).width;
    ctx.font = `600 34px ${monoFont}`;
    const totalW = ctx.measureText(slashTotalText).width;
    const gap = 14;
    const startX = rightCenterX - (scoreW + gap + totalW) / 2;

    ctx.textAlign = 'left';
    ctx.fillStyle = palette.inkPrimary;
    ctx.font = `800 84px ${displayFont}`;
    ctx.fillText(scoreText, startX, panelY + 158);

    ctx.fillStyle = palette.inkMuted;
    ctx.font = `600 34px ${monoFont}`;
    ctx.fillText(slashTotalText, startX + scoreW + gap, panelY + 154);
    ctx.textAlign = 'center';

    // Percentage pill
    const pctLabel = `${percentage}% ACCURACY`;
    drawRoundedRect(ctx, rightCenterX - 108, panelY + 188, 216, 40, 20);
    ctx.fillStyle = schoolAccent;
    ctx.fill();
    ctx.fillStyle = isDarkTheme ? '#121212' : '#FAF8F3';
    ctx.font = `700 17px ${monoFont}`;
    ctx.fillText(pctLabel, rightCenterX, panelY + 214);

    // Divider inside right panel
    ctx.strokeStyle = palette.borderSubtle;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(panelX + 34, panelY + 264);
    ctx.lineTo(panelX + panelW - 34, panelY + 264);
    ctx.stroke();

    ctx.fillStyle = palette.inkMuted;
    ctx.font = `600 15px ${monoFont}`;
    ctx.fillText('FAN CHALLENGE RANK', rightCenterX, panelY + 312);

    const fittedRank = wrapAndFitText(
      ctx,
      rankTitle,
      panelW - 48,
      'italic',
      serifFont,
      [40, 34, 28],
      2
    );
    ctx.fillStyle = schoolAccent;
    ctx.font = `italic ${fittedRank.fontSize}px ${serifFont}`;
    fittedRank.lines.forEach((line, idx) => {
      ctx.fillText(line, rightCenterX, panelY + 368 + idx * Math.round(fittedRank.fontSize * 1.15));
    });

    // Brief rank summary lines in right panel
    const fittedMsg = wrapAndFitText(
      ctx,
      rankMessage,
      panelW - 60,
      '500',
      displayFont,
      [19, 17],
      3
    );
    ctx.fillStyle = palette.inkSecondary;
    ctx.font = `500 ${fittedMsg.fontSize}px ${displayFont}`;
    fittedMsg.lines.forEach((line, idx) => {
      ctx.fillText(line, rightCenterX, panelY + 478 + idx * 27);
    });

    ctx.fillStyle = palette.inkMuted;
    ctx.font = `500 14px ${monoFont}`;
    ctx.fillText('NOT AN OFFICIAL FRANCHISE RANK', rightCenterX, panelY + panelH - 30);

    // Bottom disclaimer bar across pass
    ctx.textAlign = 'left';
    ctx.strokeStyle = palette.borderSubtle;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(contentX, pad + cardH - 86);
    ctx.lineTo(pad + cardW - 56, pad + cardH - 86);
    ctx.stroke();

    ctx.fillStyle = palette.inkMuted;
    ctx.font = `500 15px ${monoFont}`;
    ctx.fillText(
      'UNOFFICIAL FAN EXHIBITION PASS · GENERATED LOCALLY ON DEVICE',
      contentX,
      pad + cardH - 42
    );

    ctx.textAlign = 'right';
    ctx.fillStyle = schoolAccent;
    ctx.font = `600 16px ${monoFont}`;
    ctx.fillText('HAIKYUU!! FAN MONOGRAPH · 飛べ', pad + cardW - 56, pad + cardH - 42);
    ctx.textAlign = 'left';
    ctx.restore();

    return await new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob && blob.size > 0) {
            resolve(blob);
          } else {
            reject(new Error('PNG export returned empty output.'));
          }
        },
        'image/png',
        1
      );
    });
  };

  const handleDownloadPng = async () => {
    if (isExporting) return;
    setIsExporting(true);
    setExportStatus({ type: 'idle', message: '' });

    try {
      const blob = await buildPassPngBlob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const slug = resolvedFanName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 28);
      link.href = url;
      link.download = `haikyuu-flight-pass-${slug || 'fan'}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);

      setExportStatus({
        type: 'success',
        message: 'Flight Pass PNG downloaded to your device.',
      });
    } catch {
      setExportStatus({
        type: 'error',
        message:
          'Unable to export the PNG image in this browser. You can copy your result below instead.',
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyResult = async () => {
    setShareStatus({ type: 'idle', message: '' });
    let copied = false;

    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(shareSummaryText);
        copied = true;
      } catch {
        copied = false;
      }
    }

    if (!copied && typeof document !== 'undefined' && typeof document.execCommand === 'function') {
      try {
        const helper = document.createElement('textarea');
        helper.value = shareSummaryText;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.top = '-9999px';
        helper.style.left = '-9999px';
        document.body.appendChild(helper);
        helper.select();
        copied = document.execCommand('copy');
        document.body.removeChild(helper);
      } catch {
        copied = false;
      }
    }

    if (copied) {
      setShareStatus({
        type: 'success',
        message: 'Quiz result copied to your clipboard.',
      });
    } else {
      setShareStatus({
        type: 'error',
        message: 'Could not copy automatically. Your browser may block clipboard access.',
      });
    }
  };

  const handleNativeShare = async () => {
    setShareStatus({ type: 'idle', message: '' });
    if (!canUseNativeShare) {
      await handleCopyResult();
      return;
    }

    try {
      let sharedWithFile = false;
      if (typeof navigator.canShare === 'function' && typeof File !== 'undefined') {
        try {
          const blob = await buildPassPngBlob();
          const file = new File([blob], 'haikyuu-flight-pass.png', { type: 'image/png' });
          if (navigator.canShare({ files: [file] })) {
            await navigator.share({
              title: 'Haikyuu!! — Flight Pass',
              text: shareSummaryText,
              files: [file],
            });
            sharedWithFile = true;
          }
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }

      if (!sharedWithFile) {
        await navigator.share({
          title: 'Haikyuu!! — Flight Pass',
          text: shareSummaryText,
        });
      }

      setShareStatus({
        type: 'success',
        message: 'Result shared.',
      });
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      await handleCopyResult();
    }
  };

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.36, ease: MOTION_TOKENS.ease.editorial }}
      className="mt-8 pt-8 border-t border-[var(--border-subtle)] text-left"
      style={{
        '--pass-accent': selectedSchool.accentVar,
        '--pass-text': selectedSchool.textVar,
        '--pass-soft': selectedSchool.softVar,
        '--pass-rim': selectedSchool.rimVar,
      }}
    >
      {/* Hidden font-family probes so Canvas PNG export matches resolved next/font/local families */}
      <span ref={displayProbeRef} aria-hidden="true" className="font-display sr-only">
        Font
      </span>
      <span ref={serifProbeRef} aria-hidden="true" className="font-serif-accent sr-only">
        Font
      </span>
      <span ref={monoProbeRef} aria-hidden="true" className="font-mono sr-only">
        Font
      </span>

      <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--pass-text)] mb-1 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Personalize Your Keepsake</span>
          </p>
          <h4 className="font-display text-2xl sm:text-[1.65rem] text-[var(--text-primary)] leading-tight">
            Haikyuu!! — Flight Pass
          </h4>
        </div>
        <span className="text-[11px] font-mono text-[var(--text-muted)]">
          Client-side PNG Export
        </span>
      </div>

      {/* Personalization Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div>
          <label
            htmlFor="flight-pass-name"
            className="block text-xs font-mono uppercase tracking-[0.1em] text-[var(--text-muted)] mb-1.5"
          >
            Fan Name <span className="normal-case opacity-75">(optional)</span>
          </label>
          <input
            id="flight-pass-name"
            type="text"
            maxLength={40}
            value={fanName}
            onChange={(e) => {
              setFanName(e.target.value);
              if (exportStatus.type !== 'idle') setExportStatus({ type: 'idle', message: '' });
            }}
            placeholder="Haikyuu Fan"
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/70 focus:outline-none focus:border-[var(--pass-accent)] focus-visible:ring-2 focus-visible:ring-[var(--pass-accent)] transition-colors"
          />
        </div>

        <div>
          <label
            htmlFor="flight-pass-player"
            className="block text-xs font-mono uppercase tracking-[0.1em] text-[var(--text-muted)] mb-1.5"
          >
            Favourite Player <span className="normal-case opacity-75">(optional)</span>
          </label>
          <select
            id="flight-pass-player"
            value={playerId}
            onChange={(e) => {
              setPlayerId(e.target.value);
              if (exportStatus.type !== 'idle') setExportStatus({ type: 'idle', message: '' });
            }}
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--pass-accent)] focus-visible:ring-2 focus-visible:ring-[var(--pass-accent)] transition-colors cursor-pointer"
          >
            <option value="" className="bg-[var(--bg-card)] text-[var(--text-primary)]">
              None selected (show challenge rank)
            </option>
            {CHARACTERS.map((char) => (
              <option
                key={char.id}
                value={char.id}
                className="bg-[var(--bg-card)] text-[var(--text-primary)]"
              >
                #{char.number} {char.name} — {char.school}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <span
            id="flight-pass-school-label"
            className="block text-xs font-mono uppercase tracking-[0.1em] text-[var(--text-muted)] mb-2"
          >
            Favourite School Theme
          </span>
          <div
            role="radiogroup"
            aria-labelledby="flight-pass-school-label"
            className="flex flex-wrap gap-2"
          >
            {FLIGHT_PASS_SCHOOLS.map((school) => {
              const isActive = school.id === schoolId;
              return (
                <button
                  key={school.id}
                  type="button"
                  role="radio"
                  aria-checked={isActive}
                  onClick={() => {
                    setSchoolId(school.id);
                    if (exportStatus.type !== 'idle') {
                      setExportStatus({ type: 'idle', message: '' });
                    }
                  }}
                  style={{
                    borderColor: isActive ? school.accentVar : 'var(--border-subtle)',
                    backgroundColor: isActive ? school.softVar : 'transparent',
                    color: isActive ? school.textVar : 'var(--text-secondary)',
                  }}
                  className="min-h-[44px] px-3.5 py-2 rounded-full border text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                >
                  <span
                    aria-hidden="true"
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: school.accentVar }}
                  />
                  <span>{school.shortName}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Preview — Collectible Sports Exhibition Credential */}
      <div
        aria-label="Flight Pass preview"
        style={{
          borderColor: 'var(--pass-rim)',
          borderLeftColor: 'var(--pass-accent)',
        }}
        className="relative rounded-2xl border border-l-[6px] bg-[var(--bg-card-elevated)] shadow-[var(--shadow-card)] p-5 sm:p-7 overflow-hidden mb-5"
      >
        {/* Subtle low-contrast Kanji watermark */}
        <span
          aria-hidden="true"
          className="pointer-events-none select-none font-jp font-bold text-[6.5rem] sm:text-[8.5rem] leading-none absolute -right-2 top-1/2 -translate-y-1/2 text-[var(--text-primary)] opacity-[0.035]"
        >
          飛べ
        </span>

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-6 items-stretch">
          {/* Primary Identity Column */}
          <div className="md:col-span-7 flex flex-col justify-between gap-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: 'var(--pass-accent)' }}
                  className="w-7 h-7 rounded-md text-[var(--accent-on-primary)] flex items-center justify-center font-jp text-xs font-bold"
                >
                  烏
                </span>
                <span className="font-display text-lg text-[var(--text-primary)] leading-none">
                  Haikyuu!!
                </span>
              </div>
              <span className="text-[11px] font-mono uppercase tracking-[0.12em] text-[var(--text-muted)]">
                Flight Pass
              </span>
            </div>

            <div>
              <p
                style={{ color: 'var(--pass-text)' }}
                className="text-[11px] font-mono uppercase tracking-[0.12em] mb-1"
              >
                {selectedSchool.name} · <span className="font-jp">{selectedSchool.jp}</span>
              </p>
              <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-[var(--text-muted)] mt-3 mb-1">
                Pass Holder
              </p>
              <p className="font-display text-2xl sm:text-3xl leading-[1.08] text-[var(--text-primary)] break-words">
                {resolvedFanName}
              </p>
              <p className="font-serif-accent text-sm sm:text-base text-[var(--text-secondary)] mt-1.5">
                {selectedSchool.banner}
              </p>
            </div>

            {selectedPlayer && (
              <div className="flex items-center gap-3 p-3 rounded-xl bg-[var(--bg-canvas)]/70 border border-[var(--border-subtle)]">
                <DecodedImage
                  src={selectedPlayer.previewImage}
                  alt={selectedPlayer.name}
                  width={48}
                  height={48}
                  className="w-12 h-12 rounded-lg object-cover shrink-0 border border-[var(--border-subtle)]"
                />
                <div className="min-w-0">
                  <div className="text-[10px] font-mono uppercase tracking-[0.12em] text-[var(--text-muted)]">
                    Favourite Player
                  </div>
                  <div className="font-display text-sm sm:text-base text-[var(--text-primary)] truncate">
                    {selectedPlayer.name} #{selectedPlayer.number}
                  </div>
                  <div className="text-xs text-[var(--text-secondary)] truncate">
                    {selectedPlayer.school} · {selectedPlayer.position}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Score & Fan Rank Panel */}
          <div className="md:col-span-5 rounded-xl bg-[var(--bg-canvas)]/80 border border-[var(--border-subtle)] p-4 sm:p-5 flex flex-col justify-between text-left md:text-center">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-[0.12em] text-[var(--text-muted)]">
                Challenge Score
              </span>
              <div className="mt-1.5 flex items-baseline md:justify-center gap-1.5 tabular-nums">
                <span className="font-display text-4xl sm:text-5xl text-[var(--text-primary)] leading-none">
                  {formattedScore}
                </span>
              </div>
              <span
                style={{
                  backgroundColor: 'var(--pass-accent)',
                }}
                className="inline-block mt-2.5 px-3 py-1 rounded-full text-[11px] font-mono font-semibold text-[var(--accent-on-primary)]"
              >
                {percentage}% Accuracy
              </span>
            </div>

            <div className="pt-4 mt-4 border-t border-[var(--border-subtle)]">
              <div className="text-[10px] font-mono uppercase tracking-[0.12em] text-[var(--text-muted)]">
                Fan Challenge Rank
              </div>
              <div
                style={{ color: 'var(--pass-text)' }}
                className="font-serif-accent text-xl sm:text-2xl leading-tight mt-1"
              >
                {rankTitle}
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed mt-2">
                {rankMessage}
              </p>
            </div>
          </div>
        </div>

        {/* Unofficial Pass Designation Footer */}
        <div className="relative z-10 mt-5 pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-[0.1em] text-[var(--text-muted)]">
          <span>Unofficial Fan Challenge Pass · Not an Official Credential</span>
          <span className="font-jp font-semibold text-[var(--pass-text)]">飛べ · KARASUNO MONOGRAPH</span>
        </div>
      </div>

      {/* Actions: Download PNG + Share / Copy */}
      <div className="flex flex-wrap items-center gap-3">
        <BlobButton
          type="button"
          variant="primary"
          onClick={handleDownloadPng}
          disabled={isExporting}
          className="min-h-[44px] px-5 py-2.5 text-sm font-medium inline-flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] disabled:opacity-60"
        >
          <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{isExporting ? 'Generating PNG…' : 'Download Pass (PNG)'}</span>
        </BlobButton>

        {canUseNativeShare && (
          <button
            type="button"
            onClick={handleNativeShare}
            className="min-h-[44px] px-4 py-2.5 rounded-full border border-[var(--border-strong)] bg-transparent text-[var(--text-primary)] hover:border-[var(--pass-accent)] hover:bg-[var(--pass-soft)] text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
          >
            <Share2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Share Pass</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleCopyResult}
          className="min-h-[44px] px-4 py-2.5 rounded-full border border-[var(--border-strong)] bg-transparent text-[var(--text-primary)] hover:border-[var(--pass-accent)] hover:bg-[var(--pass-soft)] text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
        >
          {shareStatus.type === 'success' ? (
            <Check className="w-4 h-4 text-[var(--accent-success)] shrink-0" aria-hidden="true" />
          ) : (
            <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
          <span>Copy Result</span>
        </button>
      </div>

      {/* Honest Feedback Messages */}
      {(exportStatus.type !== 'idle' || shareStatus.type !== 'idle') && (
        <div aria-live="polite" className="mt-3 space-y-1.5 text-xs">
          {exportStatus.type !== 'idle' && (
            <p
              className={`inline-flex items-center gap-1.5 mr-4 ${
                exportStatus.type === 'success'
                  ? 'text-[var(--accent-success)]'
                  : 'text-[var(--accent-error)]'
              }`}
            >
              {exportStatus.type === 'success' ? (
                <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>{exportStatus.message}</span>
            </p>
          )}
          {shareStatus.type !== 'idle' && (
            <p
              className={`inline-flex items-center gap-1.5 ${
                shareStatus.type === 'success'
                  ? 'text-[var(--accent-success)]'
                  : 'text-[var(--accent-error)]'
              }`}
            >
              {shareStatus.type === 'success' ? (
                <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>{shareStatus.message}</span>
            </p>
          )}
        </div>
      )}
    </motion.div>
  );
}
