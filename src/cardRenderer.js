import { SCORE_CATEGORIES } from './score.js';

export const CARD = {
  width: 1080,
  height: 1350,
  photoHeight: 1006,
  bandHeight: 344,
  ink: '#211B17',
  cream: '#FFF7EA',
  coral: '#FF6B45',
  coralDeep: '#E9552F',
  muted: '#7B6B5D',
  nameHighlight: '#FFD2C2',
};

const BUBBLE = {
  x: 50,
  width: 902,
  padX: 46,
  padTop: 36,
  padBottom: 34,
  border: 7,
  radius: 36,
  shadow: 10,
  // 말풍선 꼬리 (버블 왼쪽 기준 좌표)
  tailStart: 44,
  tailWidth: 68,
  tailTip: 74,
  tailHeight: 38,
};

const BUBBLE_SIZES = [
  { max: 28, size: 56 },
  { max: 40, size: 50 },
  { max: 52, size: 46 },
  { max: Infinity, size: 42 },
];

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('사진을 불러오지 못했어요. 다른 사진으로 다시 시도해 주세요.'));
    image.src = src;
  });
}

async function ensureFonts(text) {
  if (!document.fonts) return;
  try {
    await Promise.all([
      document.fonts.load('400 56px Jua', text || '돌발톡'),
      document.fonts.load('800 23px "Noto Sans KR"', '오늘의 돌발행동'),
      document.fonts.load('700 32px "Noto Sans KR"', text || '돌발행동 포착'),
      document.fonts.load('500 21px "Noto Sans KR"', '2026. 12. 23'),
      document.fonts.load('700 27px "Noto Sans KR"', '돌발력 심쿵력 표정 연기 포즈 집사 조종력 칭호'),
      document.fonts.load('800 30px "Noto Sans KR"', '간식 협상가 돌발 천재 심쿵 장인 표정 연기파 포즈 모델'),
    ]);
    await document.fonts.ready;
  } catch {
    // 폰트 로딩이 실패해도 기본 폰트로 카드를 만들 수 있게 둡니다.
  }
}

function roundedRectPath(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.arcTo(x + width, y, x + width, y + r, r);
  ctx.lineTo(x + width, y + height - r);
  ctx.arcTo(x + width, y + height, x + width - r, y + height, r);
  ctx.lineTo(x + r, y + height);
  ctx.arcTo(x, y + height, x, y + height - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

function bubblePath(ctx, x, y, width, height) {
  const r = BUBBLE.radius;
  const tailStartX = x + BUBBLE.tailStart;
  const tailEndX = tailStartX + BUBBLE.tailWidth;
  const tailTipX = x + BUBBLE.tailTip;
  const bottom = y + height;

  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.arcTo(x + width, y, x + width, y + r, r);
  ctx.lineTo(x + width, bottom - r);
  ctx.arcTo(x + width, bottom, x + width - r, bottom, r);
  ctx.lineTo(tailEndX, bottom);
  ctx.lineTo(tailTipX, bottom + BUBBLE.tailHeight);
  ctx.lineTo(tailStartX, bottom);
  ctx.lineTo(x + r, bottom);
  ctx.arcTo(x, bottom, x, bottom - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const lines = [];
  const paragraphs = String(text).replace(/\r/g, '').split('\n');

  for (const paragraph of paragraphs) {
    if (!paragraph.trim()) {
      lines.push('');
      continue;
    }

    const words = paragraph.trim().split(/\s+/);
    let line = '';

    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth || !line) {
        if (!line && ctx.measureText(word).width > maxWidth) {
          // 공백 없이 긴 단어는 글자 단위로 줄바꿈해요.
          let chunk = '';
          for (const char of [...word]) {
            if (chunk && ctx.measureText(chunk + char).width > maxWidth) {
              lines.push(chunk);
              chunk = char;
            } else {
              chunk += char;
            }
          }
          line = chunk;
        } else {
          line = candidate;
        }
      } else {
        lines.push(line);
        if (ctx.measureText(word).width > maxWidth) {
          let chunk = '';
          for (const char of [...word]) {
            if (chunk && ctx.measureText(chunk + char).width > maxWidth) {
              lines.push(chunk);
              chunk = char;
            } else {
              chunk += char;
            }
          }
          line = chunk;
        } else {
          line = word;
        }
      }
    }

    if (line) lines.push(line);
  }

  return lines.length ? lines : [''];
}

function drawPaw(ctx, cx, cy, radius, color) {
  ctx.save();
  ctx.fillStyle = color;
  // 볼록한 중앙 발바닥
  ctx.beginPath();
  ctx.ellipse(cx, cy + radius * 0.26, radius * 0.48, radius * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();
  // 네 개의 발가락
  const toes = [
    [-0.56, -0.14, -0.45],
    [-0.23, -0.5, -0.16],
    [0.23, -0.5, 0.16],
    [0.56, -0.14, 0.45],
  ];
  for (const [dx, dy, angle] of toes) {
    ctx.beginPath();
    ctx.ellipse(
      cx + radius * dx,
      cy + radius * dy,
      radius * 0.2,
      radius * 0.29,
      angle,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  ctx.restore();
}

function drawBrandMark(ctx, cx, cy, radius) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = CARD.coral;
  ctx.fill();
  ctx.lineWidth = Math.max(2.5, radius * 0.17);
  ctx.strokeStyle = CARD.ink;
  ctx.stroke();
  drawPaw(ctx, cx, cy + radius * 0.04, radius * 0.62, '#FFF8ED');
  ctx.restore();
}

function drawBrandPill(ctx) {
  const height = 68;
  const x = 48;
  const y = 42;
  const border = 5;
  const padLeft = 15;
  const padRight = 25;
  const markRadius = 18;
  const markCx = x + padLeft + markRadius;
  const markCy = y + height / 2;
  const text = '돌발톡';

  ctx.save();
  ctx.font = '400 34px Jua, "Noto Sans KR", sans-serif';
  ctx.letterSpacing = '0px';
  const textWidth = ctx.measureText(text).width;
  const width = padLeft + markRadius * 2 + 11 + textWidth + padRight;

  // 그림자
  roundedRectPath(ctx, x + 6, y + 6, width, height, height / 2);
  ctx.fillStyle = CARD.ink;
  ctx.fill();

  // 알약 본체
  roundedRectPath(ctx, x, y, width, height, height / 2);
  ctx.fillStyle = '#FFF9F0';
  ctx.fill();
  ctx.lineWidth = border;
  ctx.strokeStyle = CARD.ink;
  ctx.stroke();

  drawBrandMark(ctx, markCx, markCy, markRadius);

  ctx.fillStyle = CARD.ink;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + padLeft + markRadius * 2 + 11, markCy + 1);
  ctx.restore();

  return { width, height };
}

function drawPhoto(ctx, image, format) {
  const { width } = CARD; const photoHeight = format.height - format.bandHeight;
  const imageRatio = image.naturalWidth / image.naturalHeight;
  const targetRatio = width / photoHeight;

  let sx = 0;
  let sy = 0;
  let sw = image.naturalWidth;
  let sh = image.naturalHeight;

  if (imageRatio > targetRatio) {
    sw = sh * targetRatio;
    sx = (image.naturalWidth - sw) / 2;
  } else {
    sh = sw / targetRatio;
    sy = (image.naturalHeight - sh) / 2;
  }

  ctx.fillStyle = '#F4E7D6';
  ctx.fillRect(0, 0, width, photoHeight);
  ctx.drawImage(image, sx, sy, sw, sh, 0, 0, width, photoHeight);
}

function drawBubble(ctx, { caption, tone, position, format, bubbleScale = 1, bubbleOffsetX = 0 }) {
  const photoHeight = format.height - format.bandHeight;
  const text = caption.trim() || '한마디를 적어보세요';
  const length = [...text].length;
  const fontSize = Math.round(BUBBLE_SIZES.find((item) => length <= item.max).size * bubbleScale);
  const lineHeight = Math.round(fontSize * 1.32);
  const bubbleWidth = Math.min(980, Math.round(BUBBLE.width * (0.82 + bubbleScale * 0.18)));
  const textWidth = bubbleWidth - BUBBLE.border * 2 - BUBBLE.padX * 2;

  ctx.save();
  ctx.font = `400 ${fontSize}px Jua, "Noto Sans KR", sans-serif`;
  ctx.letterSpacing = '0px';
  const lines = wrapText(ctx, text, textWidth);

  const height =
    BUBBLE.border * 2 + BUBBLE.padTop + lines.length * lineHeight + BUBBLE.padBottom;

  let y;
  if (position === 'top') y = 160;
  else if (position === 'center') y = Math.round(photoHeight / 2 - height / 2);
  else y = photoHeight - 73 - height;

  const x = Math.max(24, Math.min(CARD.width - bubbleWidth - 24, BUBBLE.x + bubbleOffsetX));

  // 말풍선 그림자
  ctx.save();
  ctx.translate(BUBBLE.shadow, BUBBLE.shadow);
  bubblePath(ctx, x, y, bubbleWidth, height);
  ctx.fillStyle = CARD.ink;
  ctx.fill();
  ctx.lineWidth = BUBBLE.border;
  ctx.strokeStyle = CARD.ink;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();

  // 말풍선 본체
  bubblePath(ctx, x, y, bubbleWidth, height);
  ctx.fillStyle = tone.bubbleBg;
  ctx.fill();
  ctx.lineWidth = BUBBLE.border;
  ctx.strokeStyle = CARD.ink;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // 대사
  ctx.fillStyle = tone.bubbleText;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = `400 ${fontSize}px Jua, "Noto Sans KR", sans-serif`;
  ctx.letterSpacing = '0px';
  const textX = x + BUBBLE.border + BUBBLE.padX;
  const firstLineCenterY = y + BUBBLE.border + BUBBLE.padTop + lineHeight / 2;
  lines.forEach((line, index) => {
    ctx.fillText(line, textX, firstLineCenterY + index * lineHeight);
  });

  // 말투 태그
  const tagText = `${tone.name} 모드`;
  ctx.font = '400 27px Jua, "Noto Sans KR", sans-serif';
  const tagPaddingX = 19.5;
  const tagBorder = 3.5;
  const tagWidth = ctx.measureText(tagText).width + tagPaddingX * 2 + tagBorder * 2;
  const tagHeight = 47;
  const tagX = x + 46;
  const tagY = y - 26;

  roundedRectPath(ctx, tagX + 4, tagY + 4, tagWidth, tagHeight, tagHeight / 2);
  ctx.fillStyle = CARD.ink;
  ctx.fill();

  roundedRectPath(ctx, tagX, tagY, tagWidth, tagHeight, tagHeight / 2);
  ctx.fillStyle = tone.tagBg;
  ctx.fill();
  ctx.lineWidth = tagBorder;
  ctx.strokeStyle = CARD.ink;
  ctx.stroke();

  ctx.fillStyle = tone.tagText;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tagText, tagX + tagWidth / 2, tagY + tagHeight / 2 + 1);

  ctx.restore();
}

function drawBand(ctx, { petName, incidentTitle, episode, dateText, format, score }) {
  const { width } = CARD; const bandHeight = format.bandHeight; const photoHeight = format.height - bandHeight;
  const border = 7;
  const padX = 52;
  const padTop = 20;
  const contentTop = photoHeight + border + padTop;

  // 종이 띠 + 위쪽 구분선
  ctx.fillStyle = CARD.cream;
  ctx.fillRect(0, photoHeight, width, bandHeight);
  ctx.fillStyle = CARD.ink;
  ctx.fillRect(0, photoHeight, width, border);

  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.letterSpacing = '0px';

  // 왼쪽: 작은 라벨
  const kickerSize = 28;
  const kickerLine = kickerSize * 1.2;
  const kickerCenterY = contentTop + kickerLine / 2;
  ctx.font = `800 ${kickerSize}px "Noto Sans KR", sans-serif`;
  ctx.fillStyle = CARD.muted;
  ctx.textAlign = 'left';
  ctx.letterSpacing = '3.1px';
  ctx.fillText('오늘의 돌발행동', padX, kickerCenterY);

  // 왼쪽: 이름 + 상황
  const nameText = (petName || '').trim() || '우리 집 애';
  const titleText = incidentTitle;
  const nameSize = 54;
  const nameLine = nameSize * 1.1;
  const mainTop = contentTop + kickerLine + 3.8;
  const mainCenterY = mainTop + nameLine / 2;

  ctx.letterSpacing = '0px';
  ctx.font = `400 ${nameSize}px Jua, "Noto Sans KR", sans-serif`;
  const nameWidth = ctx.measureText(nameText).width;

  // 이름 뒤 형광펜 밑줄
  const highlightHeight = 22.1;
  const highlightY = mainTop + nameLine - 4.9 - highlightHeight;
  roundedRectPath(ctx, padX - 4.3, highlightY, nameWidth + 8.6, highlightHeight, 11);
  ctx.fillStyle = CARD.nameHighlight;
  ctx.fill();

  ctx.fillStyle = CARD.ink;
  ctx.fillText(nameText, padX, mainCenterY + 1);

  const titleSize = [...titleText].length > 8 ? 31 : 35;
  ctx.font = `700 ${titleSize}px "Noto Sans KR", sans-serif`;
  const titleWidth = ctx.measureText(titleText).width;
  const gap = 22.7;
  const dotRadius = 4.2;
  const dotX = padX + nameWidth + gap + dotRadius;
  const titleX = padX + nameWidth + gap * 2 + dotRadius * 2;

  ctx.fillStyle = CARD.nameHighlight;
  ctx.beginPath();
  ctx.arc(dotX, mainCenterY + 2, dotRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3B3028';
  ctx.fillText(titleText, titleX, mainCenterY + 2);

  // 오른쪽: 에피소드 번호 + 날짜
  ctx.textAlign = 'right';
  const noSize = 32;
  const noLine = noSize * 1.1;
  const rightTop = contentTop + 12.4;
  ctx.font = `400 ${noSize}px Jua, "Noto Sans KR", sans-serif`;
  ctx.fillStyle = CARD.coralDeep;
  ctx.fillText(`NO. ${String(episode).padStart(2, '0')}`, width - padX, rightTop + noLine / 2);

  const dateSize = 23;
  ctx.font = `500 ${dateSize}px "Noto Sans KR", sans-serif`;
  ctx.fillStyle = CARD.muted;
  ctx.fillText(dateText, width - padX, rightTop + noLine + 5.4 + (dateSize * 1.2) / 2);
  // 오늘의 돌발 점수 (재미용, 전부 칭찬 구간)
  if (score && Array.isArray(score.scores)) {
    const dividerY = photoHeight + 136;
    ctx.fillStyle = '#E8DACA';
    ctx.fillRect(padX, dividerY, width - padX * 2, 3);

    // 왼쪽: 총점 + 등급 + 칭호
    const totalCenterY = photoHeight + 192;
    ctx.textAlign = 'left';
    ctx.font = '400 92px Jua, "Noto Sans KR", sans-serif';
    ctx.fillStyle = CARD.ink;
    const totalText = String(score.total);
    ctx.fillText(totalText, padX, totalCenterY + 4);
    const totalWidth = ctx.measureText(totalText).width;

    ctx.font = '600 30px "Noto Sans KR", sans-serif';
    ctx.fillStyle = CARD.muted;
    ctx.fillText('/100', padX + totalWidth + 8, totalCenterY + 22);
    const slashWidth = ctx.measureText('/100').width;

    const gradeWidth = score.grade.length > 1 ? 88 : 68;
    const gradeX = padX + totalWidth + slashWidth + 24;
    const gradeY = totalCenterY - 30;
    roundedRectPath(ctx, gradeX, gradeY, gradeWidth, 56, 16);
    ctx.fillStyle = CARD.coral;
    ctx.fill();
    ctx.font = '400 36px Jua, "Noto Sans KR", sans-serif';
    ctx.fillStyle = '#FFF8ED';
    ctx.textAlign = 'center';
    ctx.fillText(score.grade, gradeX + gradeWidth / 2, totalCenterY + 2);

    ctx.textAlign = 'left';
    ctx.font = '800 27px "Noto Sans KR", sans-serif';
    ctx.fillStyle = CARD.ink;
    ctx.fillText(`칭호 ${score.title} LV.${score.level}`, padX, photoHeight + 262);

    // 오른쪽: 항목별 막대
    const labelX = 372;
    const trackX = 546;
    const trackWidth = 384;
    const trackHeight = 14;
    const rowStep = 33;
    const firstRowCenterY = photoHeight + 160;
    SCORE_CATEGORIES.forEach((category, index) => {
      const value = score.scores[index];
      const centerY = firstRowCenterY + index * rowStep;

      ctx.font = '700 27px "Noto Sans KR", sans-serif';
      ctx.fillStyle = '#3B3028';
      ctx.textAlign = 'left';
      ctx.fillText(category.label, labelX, centerY + 1);

      roundedRectPath(ctx, trackX, centerY - trackHeight / 2, trackWidth, trackHeight, trackHeight / 2);
      ctx.fillStyle = '#F0E2CE';
      ctx.fill();

      const fillWidth = Math.max(trackHeight, (trackWidth * value) / 100);
      const gradient = ctx.createLinearGradient(trackX, 0, trackX + trackWidth, 0);
      gradient.addColorStop(0, '#FFB35C');
      gradient.addColorStop(1, CARD.coral);
      roundedRectPath(ctx, trackX, centerY - trackHeight / 2, fillWidth, trackHeight, trackHeight / 2);
      ctx.fillStyle = gradient;
      ctx.fill();

      ctx.font = '800 28px "Noto Sans KR", sans-serif';
      ctx.fillStyle = CARD.ink;
      ctx.textAlign = 'right';
      ctx.fillText(String(value), width - padX, centerY + 1);
    });
  }

  ctx.font = '500 19px "Noto Sans KR", sans-serif';
  ctx.fillStyle = CARD.muted;
  ctx.textAlign = 'left';
  ctx.fillText(
    '돌발톡 · 오늘의 돌발 점수 · 재미용 점수예요 · AI가 각색한 엔터테인먼트예요',
    padX,
    photoHeight + bandHeight - 24,
  );

  ctx.restore();
}

/**
 * 공유 카드(1080 x 1350 PNG)를 만들어 Blob으로 돌려줍니다.
 */
export async function renderShareCard({
  imageSrc, caption, tone, position, petName, incidentTitle, episode, dateText,
  format = { width: 1080, height: 1350, bandHeight: 344 },
  bubbleScale = 1, bubbleOffsetX = 0, score = null,
}) {
  const image = await loadImage(imageSrc);
  await ensureFonts(caption);

  const canvas = document.createElement('canvas');
  canvas.width = format.width;
  canvas.height = format.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('이 브라우저에서는 이미지를 만들 수 없어요.');

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  drawPhoto(ctx, image, format);
  drawBubble(ctx, { caption, tone, position, format, bubbleScale, bubbleOffsetX });
  drawBrandPill(ctx);
  drawBand(ctx, { petName, incidentTitle, episode, dateText, format, score });

  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob((result) => {
      if (result) resolve(result);
      else reject(new Error('카드를 저장하는 데 실패했어요. 다시 시도해 주세요.'));
    }, 'image/png');
  });

  return blob;
}
