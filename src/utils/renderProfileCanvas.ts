import {
  CardThemeId,
  CoachProfile,
  CuratedResult,
  FontSizePreset,
  InterviewerToken,
  RenderMetrics,
  RenderSettings,
} from '../types/coach';
import { shouldShowInterviewerInCard } from './companyCurator';

export const CARD_LOGICAL_WIDTH = 1200;
export const CARD_LOGICAL_HEIGHT = 500;

export function getCardLogicalHeight(settings: RenderSettings): number {
  const count = Math.min(50, Math.max(12, settings.maxCompanies));
  const baseH = settings.fontSizePreset === 'xlarge' ? 540 : 500;
  if (count <= 30) {
    return baseH;
  }
  const extraItems = count - 30;
  const perExtraItemPx =
    settings.fontSizePreset === 'xlarge'
      ? 11
      : settings.fontSizePreset === 'normal'
      ? 7.5
      : 9;
  return Math.round((baseH + extraItems * perExtraItemPx) / 10) * 10;
}

const FONT_FAMILY =
  "'Pretendard', 'Noto Sans KR', 'Plus Jakarta Sans', -apple-system, sans-serif";

interface CardThemePalette {
  leftStart: string;
  leftEnd: string;
  leftGlow: string;
  accentBar: string;
  nameText: string;
  roleText: string;
  introText: string;
  leftDivider: string;
  interviewerBg: string;
  interviewerMatchBorder: string;
  outerBorder: string;
  bannerBg: string;
  bannerText: string;
  rightDivider: string;
  bodyText: string;
  suffixText: string;
  markerRed: string;
  markerRedSoft: string;
  markerBoldText: string;
  darkMarkerRed: string;
  darkMarkerRedSoft: string;
  darkMarkerAccent: string;
}

export const CARD_THEMES: Record<CardThemeId, CardThemePalette> = {
  navy: {
    leftStart: '#0F1B33',
    leftEnd: '#1A2E54',
    leftGlow: 'rgba(147, 197, 253, 0.07)',
    accentBar: '#60A5FA',
    nameText: '#FFFFFF',
    roleText: '#93C5FD',
    introText: '#F1F5F9',
    leftDivider: 'rgba(255, 255, 255, 0.16)',
    interviewerBg: 'rgba(255, 255, 255, 0.07)',
    interviewerMatchBorder: 'rgba(255, 92, 110, 0.48)',
    outerBorder: '#CBD5E1',
    bannerBg: '#0F1B33',
    bannerText: '#FFFFFF',
    rightDivider: '#E2E8F0',
    bodyText: '#1E293B',
    suffixText: '#64748B',
    markerRed: 'rgba(225, 29, 72, 0.94)',
    markerRedSoft: 'rgba(190, 18, 60, 0.34)',
    markerBoldText: '#BE123C',
    darkMarkerRed: 'rgba(255, 68, 88, 0.98)',
    darkMarkerRedSoft: 'rgba(255, 130, 145, 0.42)',
    darkMarkerAccent: '#FF7A8A',
  },
  charcoal: {
    leftStart: '#18181B',
    leftEnd: '#27272A',
    leftGlow: 'rgba(250, 204, 21, 0.05)',
    accentBar: '#EAB308',
    nameText: '#FFFFFF',
    roleText: '#F3C95B',
    introText: '#F4F4F5',
    leftDivider: 'rgba(255, 255, 255, 0.15)',
    interviewerBg: 'rgba(255, 255, 255, 0.06)',
    interviewerMatchBorder: 'rgba(255, 92, 110, 0.46)',
    outerBorder: '#D4D4D8',
    bannerBg: '#18181B',
    bannerText: '#FFFFFF',
    rightDivider: '#E4E4E7',
    bodyText: '#18181B',
    suffixText: '#71717A',
    markerRed: 'rgba(220, 38, 38, 0.94)',
    markerRedSoft: 'rgba(185, 28, 28, 0.34)',
    markerBoldText: '#B91C1C',
    darkMarkerRed: 'rgba(255, 68, 88, 0.98)',
    darkMarkerRedSoft: 'rgba(255, 130, 145, 0.42)',
    darkMarkerAccent: '#FF7A8A',
  },
  forest: {
    leftStart: '#0E2922',
    leftEnd: '#174036',
    leftGlow: 'rgba(110, 231, 183, 0.06)',
    accentBar: '#34D399',
    nameText: '#FFFFFF',
    roleText: '#A7F3D0',
    introText: '#ECFDF5',
    leftDivider: 'rgba(255, 255, 255, 0.16)',
    interviewerBg: 'rgba(255, 255, 255, 0.07)',
    interviewerMatchBorder: 'rgba(255, 92, 110, 0.48)',
    outerBorder: '#CBD5E1',
    bannerBg: '#0E2922',
    bannerText: '#FFFFFF',
    rightDivider: '#E2E8F0',
    bodyText: '#1E293B',
    suffixText: '#64748B',
    markerRed: 'rgba(225, 29, 72, 0.94)',
    markerRedSoft: 'rgba(190, 18, 60, 0.34)',
    markerBoldText: '#BE123C',
    darkMarkerRed: 'rgba(255, 68, 88, 0.98)',
    darkMarkerRedSoft: 'rgba(255, 130, 145, 0.42)',
    darkMarkerAccent: '#FF7A8A',
  },
};

interface FontConfig {
  fontSize: number;
  lineHeight: number;
}

function getCompanyFontConfig(preset: FontSizePreset): FontConfig {
  switch (preset) {
    case 'normal':
      return { fontSize: 23.5, lineHeight: 43 };
    case 'xlarge':
      return { fontSize: 28.5, lineHeight: 52 };
    case 'large':
    default:
      return { fontSize: 26, lineHeight: 47 };
  }
}

function getIntroCandidateSizes(preset: FontSizePreset): number[] {
  switch (preset) {
    case 'normal':
      return [19, 18, 17, 16, 15, 14];
    case 'xlarge':
      return [23.5, 22, 20.5, 19, 17.5, 16, 15];
    case 'large':
    default:
      return [21.5, 20, 19, 18, 17, 16, 15];
  }
}

function drawPortraitPhoto(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cx: number,
  cy: number,
  radius: number,
  zoom: number,
  offsetY: number
) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

  const diameter = radius * 2;
  const imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
  let drawW = diameter;
  let drawH = diameter;
  if (imgAspect > 1) {
    drawH = diameter * zoom;
    drawW = drawH * imgAspect;
  } else {
    drawW = diameter * zoom;
    drawH = drawW / Math.max(0.01, imgAspect);
  }

  const dx = cx - drawW / 2;
  const dy = cy - drawH / 2 + offsetY * radius * 0.6;
  ctx.drawImage(img, dx, dy, drawW, drawH);

  ctx.restore();
}

interface WrappedIntroLine {
  text: string;
  indent: number;
  isNewBullet: boolean;
}

function wrapKoreanLine(
  ctx: CanvasRenderingContext2D,
  rawText: string,
  maxWidth: number
): WrappedIntroLine[] {
  const text = rawText.trim();
  if (!text) return [];

  let prefix = '';
  const prefixMatch = text.match(/^(現\s+|前\s+|\(수상\)\s*|\(자격증\)\s*|•\s*|-\s*)/);
  if (prefixMatch) {
    prefix = prefixMatch[0];
  }
  const hangIndent = prefix ? Math.min(ctx.measureText(prefix).width, 52) : 0;

  const result: WrappedIntroLine[] = [];
  let current = '';
  let isFirst = true;

  for (const ch of Array.from(text)) {
    const limitWidth = isFirst ? maxWidth : maxWidth - hangIndent;
    const candidate = current + ch;
    if (ctx.measureText(candidate).width > limitWidth && current.length > 0) {
      const lastSpace = current.lastIndexOf(' ');
      if (lastSpace > current.length * 0.55 && ch !== ' ') {
        result.push({
          text: current.slice(0, lastSpace).trimEnd(),
          indent: isFirst ? 0 : hangIndent,
          isNewBullet: isFirst,
        });
        current = current.slice(lastSpace + 1) + ch;
      } else {
        result.push({
          text: current.trimEnd(),
          indent: isFirst ? 0 : hangIndent,
          isNewBullet: isFirst,
        });
        current = ch === ' ' ? '' : ch;
      }
      isFirst = false;
    } else {
      current = candidate;
    }
  }

  if (current.trim().length > 0) {
    result.push({
      text: current.trimEnd(),
      indent: isFirst ? 0 : hangIndent,
      isNewBullet: isFirst,
    });
  }

  return result;
}

interface PlacedInterviewerToken {
  text: string;
  separator: string;
  x: number;
  lineIndex: number;
  textWidth: number;
  isHighlighted: boolean;
}

interface InterviewerLayoutResult {
  placed: PlacedInterviewerToken[];
  lineCount: number;
  truncated: boolean;
}

function groupInterviewerTokens(tokens: InterviewerToken[]): InterviewerToken[][] {
  const groups: InterviewerToken[][] = [];
  for (let i = 0; i < tokens.length; i++) {
    const cur = tokens[i];
    const next = tokens[i + 1];
    if (next && next.isSuffix) {
      groups.push([cur, next]);
      i++;
    } else {
      groups.push([cur]);
    }
  }
  return groups;
}

function layoutInterviewerTokens(
  ctx: CanvasRenderingContext2D,
  tokens: InterviewerToken[],
  maxWidth: number,
  fontSize: number,
  maxLines?: number
): InterviewerLayoutResult {
  if (tokens.length === 0) {
    return { placed: [], lineCount: 0, truncated: false };
  }

  const runPass = (orderedTokens: InterviewerToken[]): InterviewerLayoutResult => {
    const placed: PlacedInterviewerToken[] = [];
    let cursorX = 0;
    let lineIndex = 0;
    let truncated = false;

    for (let i = 0; i < orderedTokens.length; i++) {
      const tok = orderedTokens[i];
      const weight = tok.isHighlighted ? 700 : 500;
      ctx.font = `${weight} ${fontSize}px ${FONT_FAMILY}`;
      const wordW = ctx.measureText(tok.text).width;

      ctx.font = `500 ${fontSize}px ${FONT_FAMILY}`;
      const sepW = tok.separator ? ctx.measureText(tok.separator).width : 0;

      const leftClear = tok.isHighlighted && cursorX === 0 ? 7 : tok.isHighlighted ? 5 : 0;
      const rightClear = tok.isHighlighted ? 9 : 0;

      // If a non-highlighted token is wider than a single line, wrap by character cleanly
      if (!tok.isHighlighted && wordW > maxWidth) {
        const chars = Array.from(tok.text + tok.separator);
        let buf = '';
        for (const ch of chars) {
          const cand = buf + ch;
          if (cursorX + ctx.measureText(cand).width > maxWidth && (buf.length > 0 || cursorX > 0)) {
            if (buf.length > 0) {
              if (maxLines !== undefined && lineIndex >= maxLines) {
                truncated = true;
                break;
              }
              placed.push({
                text: buf,
                separator: '',
                x: cursorX,
                lineIndex,
                textWidth: ctx.measureText(buf).width,
                isHighlighted: false,
              });
              buf = '';
            }
            lineIndex++;
            cursorX = 0;
            if (maxLines !== undefined && lineIndex >= maxLines) {
              truncated = true;
              break;
            }
            if (ch !== ' ') buf = ch;
          } else {
            buf = cand;
          }
        }
        if (truncated) break;
        if (buf.length > 0) {
          if (maxLines !== undefined && lineIndex >= maxLines) {
            truncated = true;
            break;
          }
          const bw = ctx.measureText(buf).width;
          placed.push({
            text: buf,
            separator: '',
            x: cursorX,
            lineIndex,
            textWidth: bw,
            isHighlighted: false,
          });
          cursorX += bw;
        }
        continue;
      }

      if (cursorX > 0 && cursorX + leftClear + wordW + rightClear + sepW > maxWidth) {
        lineIndex++;
        cursorX = 0;
      }

      if (maxLines !== undefined && lineIndex >= maxLines) {
        truncated = true;
        break;
      }

      const tokenX = cursorX + (tok.isHighlighted && cursorX === 0 ? 7 : tok.isHighlighted ? 5 : 0);
      placed.push({
        text: tok.text,
        separator: tok.separator,
        x: tokenX,
        lineIndex,
        textWidth: wordW,
        isHighlighted: tok.isHighlighted,
      });

      cursorX = tokenX + wordW + sepW + (tok.isHighlighted ? 5 : 0);
    }

    if (placed.length > 0 && truncated) {
      placed[placed.length - 1].separator = '';
    }

    const usedLines = placed.length > 0 ? placed[placed.length - 1].lineIndex + 1 : 0;
    return { placed, lineCount: usedLines, truncated };
  };

  const firstPass = runPass(tokens);

  // If truncated and any highlighted token was dropped, hoist highlighted groups first so
  // the red-circled organization is guaranteed visible inside the box.
  if (firstPass.truncated) {
    const totalHighlights = tokens.filter((t) => t.isHighlighted).length;
    const placedHighlights = firstPass.placed.filter((p) => p.isHighlighted).length;
    if (totalHighlights > placedHighlights) {
      const groups = groupInterviewerTokens(tokens);
      const matchedGroups = groups.filter((g) => g.some((t) => t.isHighlighted));
      const otherGroups = groups.filter((g) => !g.some((t) => t.isHighlighted));
      const reorderedGroups = [...matchedGroups, ...otherGroups];
      const flattened: InterviewerToken[] = reorderedGroups.flatMap((g, gIdx) => {
        const isLastGroup = gIdx === reorderedGroups.length - 1;
        return g.map((tok, tIdx) => {
          const isLastInGroup = tIdx === g.length - 1;
          return {
            ...tok,
            separator: isLastInGroup ? (isLastGroup ? '' : ', ') : tok.separator,
          };
        });
      });
      return runPass(flattened);
    }
  }

  return firstPass;
}

/**
 * Draws an organic hand-drawn red marker loop around the target bounding box.
 */
function drawHandDrawnRedCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  primaryStroke: string,
  softStroke: string,
  lineWidth = 4.4,
  padScale = 1.0
) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const padX = Math.max(16 * padScale, Math.min(26 * padScale, w * 0.24 * padScale));
  const padY = Math.max(8 * padScale, h * 0.30 * padScale);
  const rx = w / 2 + padX;
  const ry = h / 2 + padY;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.028);

  const traceOrganicLoop = (jitterX: number, jitterY: number) => {
    const steps = 64;
    const startAngle = -Math.PI * 0.22;
    const endAngle = startAngle + Math.PI * 2 + Math.PI * 0.22;

    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const angle = startAngle + (endAngle - startAngle) * t;

      const wobbleR =
        1 +
        0.04 * Math.sin(angle * 2 + 0.6) +
        0.022 * Math.cos(angle * 3 - 0.8);

      const tailLift = t > 0.86 ? ((t - 0.86) / 0.14) * (4.2 * padScale) : 0;
      const entryDip = t < 0.08 ? ((0.08 - t) / 0.08) * (2.2 * padScale) : 0;

      const px = Math.cos(angle) * (rx * wobbleR + tailLift) + jitterX;
      const py =
        Math.sin(angle) * (ry * wobbleR - entryDip + tailLift * 0.42) + jitterY;

      if (i === 0) {
        ctx.moveTo(px, py);
      } else {
        ctx.lineTo(px, py);
      }
    }
    ctx.stroke();
  };

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.strokeStyle = primaryStroke;
  ctx.lineWidth = lineWidth;
  traceOrganicLoop(0, 0);

  ctx.strokeStyle = softStroke;
  ctx.lineWidth = Math.max(1.5, lineWidth * 0.5);
  traceOrganicLoop(0.9 * padScale, 0.7 * padScale);

  ctx.restore();
}

function drawHandDrawnRedUnderline(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  strokeColor: string,
  lineWidth = 4.2,
  fillHighlight = 'rgba(225, 29, 72, 0.10)'
) {
  ctx.save();
  ctx.fillStyle = fillHighlight;
  ctx.beginPath();
  ctx.roundRect(x - 5, y - 2, w + 10, h + 4, 5);
  ctx.fill();

  const uy = y + h + 3;
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 3, uy + 1);
  ctx.quadraticCurveTo(x + w * 0.45, uy - 1.8, x + w + 4, uy + 0.5);
  ctx.stroke();

  ctx.restore();
}

export function renderProfileCardToCanvas(
  canvas: HTMLCanvasElement,
  coach: CoachProfile,
  curated: CuratedResult,
  settings: RenderSettings,
  portraitImg: HTMLImageElement | null,
  scaleOverride?: number
): RenderMetrics {
  const scale = scaleOverride ?? settings.exportScale;
  const logicalHeight = getCardLogicalHeight(settings);
  canvas.width = CARD_LOGICAL_WIDTH * scale;
  canvas.height = logicalHeight * scale;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return {
      overflowed: false,
      displayedCount: 0,
      matchedTerms: [],
      linesUsed: 0,
      maxLines: 0,
    };
  }

  const theme = CARD_THEMES[settings.cardTheme] ?? CARD_THEMES.navy;

  ctx.save();
  ctx.scale(scale, scale);
  ctx.textBaseline = 'alphabetic';

  // 1. Clean white canvas background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, CARD_LOGICAL_WIDTH, logicalHeight);

  // 2. Modern rounded outer card container
  const cardInset = 2;
  const cardW = CARD_LOGICAL_WIDTH - cardInset * 2;
  const cardH = logicalHeight - cardInset * 2;
  const cardRadius = 14;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(cardInset, cardInset, cardW, cardH, cardRadius);
  ctx.clip();

  // 3. Left Modern Colored Panel (widened to 424px so detailed profile text is big & super legible)
  const leftW = 424;
  const leftGrad = ctx.createLinearGradient(0, 0, leftW, logicalHeight);
  leftGrad.addColorStop(0, theme.leftStart);
  leftGrad.addColorStop(1, theme.leftEnd);
  ctx.fillStyle = leftGrad;
  ctx.fillRect(cardInset, cardInset, leftW, cardH);

  // Subtle architectural light highlight in upper-right corner of dark panel
  const glowGrad = ctx.createRadialGradient(
    leftW * 0.9,
    40,
    10,
    leftW * 0.85,
    60,
    280
  );
  glowGrad.addColorStop(0, theme.leftGlow);
  glowGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = glowGrad;
  ctx.fillRect(cardInset, cardInset, leftW, cardH);

  // Right Crisp White Panel
  const rightX = cardInset + leftW;
  const rightW = cardW - leftW;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(rightX, cardInset, rightW, cardH);

  // 4. Left Panel Header (Compact single-row lockup when no photo, maximizing vertical room for big profile text)
  const leftPadX = 28;
  const leftInnerW = leftW - leftPadX * 2; // 368px
  const hasRealPhoto = Boolean(
    portraitImg && portraitImg.complete && portraitImg.naturalWidth > 0
  );

  let dividerY = 98;

  if (hasRealPhoto && portraitImg) {
    const photoRadius = 36;
    const photoCx = leftPadX + photoRadius;
    const photoCy = 64;
    drawPortraitPhoto(
      ctx,
      portraitImg,
      photoCx,
      photoCy,
      photoRadius,
      coach.photoZoom,
      coach.photoOffsetY
    );
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(photoCx, photoCy, photoRadius, 0, Math.PI * 2);
    ctx.stroke();

    const textStartX = leftPadX + photoRadius * 2 + 16;
    const maxHeaderTextW = leftW - textStartX - 24;

    ctx.fillStyle = theme.nameText;
    ctx.font = `800 32px ${FONT_FAMILY}`;
    ctx.textAlign = 'left';
    ctx.fillText(coach.name.trim() || '코치명', textStartX, 62, maxHeaderTextW);

    ctx.fillStyle = theme.roleText;
    ctx.font = `600 17.5px ${FONT_FAMILY}`;
    ctx.fillText(
      coach.title.trim() || '대기업 대표코치',
      textStartX,
      90,
      maxHeaderTextW
    );
    dividerY = 114;
  } else {
    // Sleek accent bar + inline Name & Title lockup
    ctx.fillStyle = theme.accentBar;
    ctx.beginPath();
    ctx.roundRect(leftPadX, 26, 34, 4, 2);
    ctx.fill();

    const coachName = coach.name.trim() || '코치명';
    const coachTitle = coach.title.trim() || '대기업 대표코치';

    ctx.font = `800 36px ${FONT_FAMILY}`;
    const nameW = ctx.measureText(coachName).width;
    ctx.font = `600 18.5px ${FONT_FAMILY}`;
    const titleW = ctx.measureText(coachTitle).width;

    if (nameW + 14 + titleW <= leftInnerW) {
      // Crisp single-line editorial header
      ctx.fillStyle = theme.nameText;
      ctx.font = `800 36px ${FONT_FAMILY}`;
      ctx.textAlign = 'left';
      ctx.fillText(coachName, leftPadX, 76);

      ctx.fillStyle = theme.roleText;
      ctx.font = `600 18.5px ${FONT_FAMILY}`;
      ctx.fillText(coachTitle, leftPadX + nameW + 14, 75);
      dividerY = 96;
    } else {
      // Graceful 2-line fallback if name + title is very long
      ctx.fillStyle = theme.nameText;
      ctx.font = `800 34px ${FONT_FAMILY}`;
      ctx.textAlign = 'left';
      ctx.fillText(coachName, leftPadX, 72, leftInnerW);

      ctx.fillStyle = theme.roleText;
      ctx.font = `600 18px ${FONT_FAMILY}`;
      ctx.fillText(coachTitle, leftPadX, 102, leftInnerW);
      dividerY = 118;
    }
  }

  // Subtle horizontal divider inside left panel
  ctx.fillStyle = theme.leftDivider;
  ctx.fillRect(leftPadX, dividerY, leftInnerW, 1);

  // 5. Personal Profile Intro Lines + Optional/Auto-Matched Interviewer History Block
  const cleanIntroLines = coach.introLines.filter((l) => l.trim().length > 0);
  const showInterviewerBlock =
    shouldShowInterviewerInCard(coach, curated, settings) &&
    curated.interviewerTokens.length > 0;
  const hasInterviewerMatch = curated.matchedInterviewerTerms.length > 0;

  const introStartY = dividerY + 30;
  const introBottomLimit = logicalHeight - 20;
  const availableIntroH = introBottomLimit - introStartY;

  const candidateSizes = getIntroCandidateSizes(settings.introFontPreset ?? 'large');

  let chosenFontSize = candidateSizes[candidateSizes.length - 1];
  let chosenLineStep = Math.round(chosenFontSize * 1.42);
  let chosenBulletGap = 6;
  let wrappedIntro: WrappedIntroLine[] = [];
  let interviewerLayout: InterviewerLayoutResult = {
    placed: [],
    lineCount: 0,
    truncated: false,
  };
  let interviewerLabelSize = 14;
  let interviewerBodySize = 15.5;
  let interviewerLineStep = 24;
  let interviewerBoxH = 0;

  const ivInnerWidth = leftInnerW - 26;

  for (const candidateSize of candidateSizes) {
    const lineStep = Math.round(candidateSize * 1.42);
    const bulletGap = candidateSize >= 19 ? 7 : 5;
    ctx.font = `500 ${candidateSize}px ${FONT_FAMILY}`;

    const introBuf: WrappedIntroLine[] = [];
    for (const line of cleanIntroLines) {
      introBuf.push(...wrapKoreanLine(ctx, line, leftInnerW));
    }

    const extraGaps = Math.max(
      0,
      introBuf.filter((l) => l.isNewBullet).length - 1
    );
    const introHeight = introBuf.length * lineStep + extraGaps * bulletGap;

    let ivLayout: InterviewerLayoutResult = {
      placed: [],
      lineCount: 0,
      truncated: false,
    };
    let ivBoxHeight = 0;
    const ivBodySize = Math.max(14, candidateSize - 2);
    const ivLabelSize = Math.max(13, candidateSize - 4);
    const ivLineStep = Math.round(
      ivBodySize * (hasInterviewerMatch ? 1.56 : 1.42)
    );

    if (showInterviewerBlock) {
      ivLayout = layoutInterviewerTokens(
        ctx,
        curated.interviewerTokens,
        ivInnerWidth,
        ivBodySize
      );
      // Top spacing (12) + box padding (24) + label row (ivLabelSize + 10) + body lines
      ivBoxHeight = 12 + 24 + ivLabelSize + 10 + ivLayout.lineCount * ivLineStep;
    }

    chosenFontSize = candidateSize;
    chosenLineStep = lineStep;
    chosenBulletGap = bulletGap;
    wrappedIntro = introBuf;
    interviewerLayout = ivLayout;
    interviewerLabelSize = ivLabelSize;
    interviewerBodySize = ivBodySize;
    interviewerLineStep = ivLineStep;
    interviewerBoxH = ivBoxHeight;

    if (introHeight + ivBoxHeight <= availableIntroH) {
      break;
    }
  }

  // If the combined height still exceeds availableIntroH (very long intro + very long interviewer history),
  // cap interviewer lines gracefully while guaranteeing highlighted interviewer tokens are hoisted & visible.
  let finalInterviewerLayout = interviewerLayout;
  let finalInterviewerBoxH = interviewerBoxH;
  if (showInterviewerBlock) {
    const extraGaps = Math.max(
      0,
      wrappedIntro.filter((l) => l.isNewBullet).length - 1
    );
    const actualIntroH = wrappedIntro.length * chosenLineStep + extraGaps * chosenBulletGap;
    const maxIvBoxBudget = Math.max(
      12 + 24 + interviewerLabelSize + 10 + interviewerLineStep * 2,
      availableIntroH - Math.min(actualIntroH, availableIntroH * 0.62)
    );
    const maxIvLines = Math.max(
      2,
      Math.floor((maxIvBoxBudget - (12 + 24 + interviewerLabelSize + 10)) / interviewerLineStep)
    );
    if (interviewerLayout.lineCount > maxIvLines) {
      finalInterviewerLayout = layoutInterviewerTokens(
        ctx,
        curated.interviewerTokens,
        ivInnerWidth,
        interviewerBodySize,
        maxIvLines
      );
      finalInterviewerBoxH =
        12 + 24 + interviewerLabelSize + 10 + finalInterviewerLayout.lineCount * interviewerLineStep;
    }
  }

  ctx.fillStyle = theme.introText;
  ctx.font = `500 ${chosenFontSize}px ${FONT_FAMILY}`;
  ctx.textAlign = 'left';

  let introY = introStartY;
  const maxIntroDrawY = showInterviewerBlock
    ? introBottomLimit - finalInterviewerBoxH + 8
    : introBottomLimit;

  wrappedIntro.forEach((line, index) => {
    if (index > 0 && line.isNewBullet) {
      introY += chosenBulletGap;
    }
    if (introY <= maxIntroDrawY) {
      ctx.fillText(line.text, leftPadX + line.indent, introY);
    }
    introY += chosenLineStep;
  });

  // Render Interviewer History block with red hand-drawn circle on matched organizations
  if (showInterviewerBlock && finalInterviewerLayout.placed.length > 0) {
    const boxInnerH = finalInterviewerBoxH - 12;
    const boxY = Math.min(
      introBottomLimit - boxInnerH,
      Math.max(introY - chosenLineStep + 14, introStartY + 20)
    );

    ctx.fillStyle = theme.interviewerBg;
    ctx.beginPath();
    ctx.roundRect(leftPadX, boxY, leftInnerW, boxInnerH, 8);
    ctx.fill();

    if (hasInterviewerMatch) {
      ctx.strokeStyle = theme.interviewerMatchBorder;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(leftPadX, boxY, leftInnerW, boxInnerH, 8);
      ctx.stroke();
    }

    const labelY = boxY + 12 + interviewerLabelSize;
    ctx.fillStyle = theme.roleText;
    ctx.font = `700 ${interviewerLabelSize}px ${FONT_FAMILY}`;
    ctx.textAlign = 'left';
    ctx.fillText('면접관 이력', leftPadX + 13, labelY);

    if (hasInterviewerMatch) {
      ctx.fillStyle = theme.darkMarkerAccent;
      ctx.font = `700 ${Math.max(12, interviewerLabelSize - 1)}px ${FONT_FAMILY}`;
      ctx.textAlign = 'right';
      ctx.fillText('해당 기업 면접관', leftPadX + leftInnerW - 13, labelY);
      ctx.textAlign = 'left';
    }

    const ivContentX = leftPadX + 13;
    const ivStartY = labelY + 10 + interviewerBodySize;

    // 1. Draw red underline (if underline style) & token text
    for (const tok of finalInterviewerLayout.placed) {
      const tx = ivContentX + tok.x;
      const ty = ivStartY + tok.lineIndex * interviewerLineStep;
      if (ty > boxY + boxInnerH - 4) continue;

      if (tok.isHighlighted && settings.highlightStyle === 'red-underline') {
        drawHandDrawnRedUnderline(
          ctx,
          tx,
          ty - interviewerBodySize * 0.85,
          tok.textWidth,
          interviewerBodySize * 0.98,
          theme.darkMarkerRed,
          3.2,
          'rgba(255, 68, 88, 0.22)'
        );
      }

      ctx.font = `${tok.isHighlighted ? 700 : 500} ${interviewerBodySize}px ${FONT_FAMILY}`;
      ctx.fillStyle = tok.isHighlighted ? '#FFFFFF' : theme.introText;
      ctx.textAlign = 'left';
      ctx.fillText(tok.text, tx, ty);

      if (tok.separator) {
        ctx.font = `500 ${interviewerBodySize}px ${FONT_FAMILY}`;
        ctx.fillStyle = theme.introText;
        ctx.fillText(tok.separator, tx + tok.textWidth, ty);
      }
    }

    // 2. Append subtle " 등" if truncated
    if (finalInterviewerLayout.truncated && finalInterviewerLayout.placed.length > 0) {
      const lastTok =
        finalInterviewerLayout.placed[finalInterviewerLayout.placed.length - 1];
      const lx = ivContentX + lastTok.x + lastTok.textWidth;
      const ly = ivStartY + lastTok.lineIndex * interviewerLineStep;
      ctx.font = `500 ${interviewerBodySize}px ${FONT_FAMILY}`;
      const etcText = ' 등';
      if (lx + ctx.measureText(etcText).width <= ivContentX + ivInnerWidth) {
        ctx.fillStyle = theme.roleText;
        ctx.fillText(etcText, lx, ly);
      }
    }

    // 3. Draw organic hand-drawn red circle over highlighted interviewer organizations
    if (
      settings.highlightStyle === 'hand-circle' ||
      settings.highlightStyle === 'hand-circle-bold'
    ) {
      for (const tok of finalInterviewerLayout.placed) {
        if (!tok.isHighlighted) continue;
        const tx = ivContentX + tok.x;
        const ty = ivStartY + tok.lineIndex * interviewerLineStep;
        if (ty > boxY + boxInnerH - 4) continue;
        drawHandDrawnRedCircle(
          ctx,
          tx,
          ty - interviewerBodySize * 0.84,
          tok.textWidth,
          interviewerBodySize * 0.96,
          theme.darkMarkerRed,
          theme.darkMarkerRedSoft,
          3.2,
          0.62
        );
      }
    }
  }

  // 6. Right Panel Header Bar
  const rightPadX = 34;
  const contentX = rightX + rightPadX;
  const contentMaxW = rightW - rightPadX * 2; // 704px
  const bannerY = 26;
  const bannerH = 46;
  const bannerTitle = coach.bannerTitle.trim() || '합격자 배출 및 코칭기업';

  ctx.font = `700 24px ${FONT_FAMILY}`;
  const bannerTitleW = ctx.measureText(bannerTitle).width;
  const bannerW = Math.min(contentMaxW, Math.max(296, bannerTitleW + 44));

  ctx.fillStyle = theme.bannerBg;
  ctx.beginPath();
  ctx.roundRect(contentX, bannerY, bannerW, bannerH, 8);
  ctx.fill();

  ctx.fillStyle = theme.bannerText;
  ctx.textAlign = 'left';
  ctx.fillText(bannerTitle, contentX + 22, bannerY + 31);

  if (settings.showFocusSubtitle && curated.matchedKeywords.length > 0) {
    const focusLabel = `${curated.matchedKeywords[0]} 외 주요·유관 기업 선별`;
    ctx.font = `500 15px ${FONT_FAMILY}`;
    ctx.fillStyle = theme.suffixText;
    ctx.textAlign = 'right';
    ctx.fillText(focusLabel, contentX + contentMaxW, bannerY + 29);
    ctx.textAlign = 'left';
  }

  // Subtle horizontal editorial divider below header
  ctx.fillStyle = theme.rightDivider;
  ctx.fillRect(contentX, bannerY + bannerH + 14, contentMaxW, 1);

  // 7. Company List Flow Layout (height dynamically adapts for up to 50 companies)
  const { fontSize, lineHeight } = getCompanyFontConfig(settings.fontSizePreset);
  const listStartY = bannerY + bannerH + 56; // 128
  const listBottomLimit = logicalHeight - 24;
  const maxLines = Math.max(
    1,
    Math.floor((listBottomLimit - listStartY) / lineHeight) + 1
  );

  const items = curated.items;
  const suffix = coach.endingSuffix.trim();

  interface PlacedToken {
    text: string;
    separator: string;
    x: number;
    baselineY: number;
    textWidth: number;
    isHighlighted: boolean;
  }

  const placed: PlacedToken[] = [];
  const matchedTerms: string[] = [];

  let cursorX = contentX;
  let lineIndex = 0;
  let overflowed = false;
  let displayedCount = 0;

  ctx.font = `600 ${fontSize}px ${FONT_FAMILY}`;
  const commaSpaceW = ctx.measureText(', ').width;
  const suffixText = suffix ? ` ${suffix}` : '';
  const suffixW = suffixText ? ctx.measureText(suffixText).width : 0;

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const isLast = i === items.length - 1;
    const isBoldHighlight =
      item.isHighlighted && settings.highlightStyle === 'hand-circle-bold';

    ctx.font = `${isBoldHighlight ? 800 : 600} ${fontSize}px ${FONT_FAMILY}`;
    const wordW = ctx.measureText(item.name).width;
    const sep = isLast ? '' : ', ';
    const sepW = isLast ? 0 : commaSpaceW;

    const highlightRightClearance = item.isHighlighted ? 18 : 0;
    const highlightLeftClearance =
      item.isHighlighted && cursorX === contentX ? 12 : 0;

    const isOnFinalLine = lineIndex === maxLines - 1;
    const neededRightW =
      wordW +
      sepW +
      highlightRightClearance +
      (isLast || isOnFinalLine ? suffixW : 0);

    if (cursorX > contentX && cursorX + neededRightW > contentX + contentMaxW) {
      lineIndex++;
      cursorX = contentX;
    }

    if (lineIndex >= maxLines) {
      overflowed = true;
      break;
    }

    const tokenX = cursorX + highlightLeftClearance;
    const baselineY = listStartY + lineIndex * lineHeight;

    placed.push({
      text: item.name,
      separator: sep,
      x: tokenX,
      baselineY,
      textWidth: wordW,
      isHighlighted: item.isHighlighted,
    });

    if (item.isHighlighted) {
      matchedTerms.push(item.name);
    }
    displayedCount++;

    cursorX = tokenX + wordW + sepW + (item.isHighlighted ? 4 : 0);
  }

  if (placed.length > 0 && overflowed) {
    placed[placed.length - 1].separator = '';
  }

  for (const token of placed) {
    const isBoldHighlight =
      token.isHighlighted && settings.highlightStyle === 'hand-circle-bold';

    if (token.isHighlighted && settings.highlightStyle === 'red-underline') {
      drawHandDrawnRedUnderline(
        ctx,
        token.x,
        token.baselineY - fontSize * 0.86,
        token.textWidth,
        fontSize * 1.0,
        theme.markerRed
      );
    }

    ctx.font = `${isBoldHighlight ? 800 : 600} ${fontSize}px ${FONT_FAMILY}`;
    ctx.fillStyle =
      token.isHighlighted && settings.highlightStyle === 'hand-circle-bold'
        ? theme.markerBoldText
        : theme.bodyText;
    ctx.textAlign = 'left';
    ctx.fillText(token.text, token.x, token.baselineY);

    if (token.separator) {
      ctx.font = `600 ${fontSize}px ${FONT_FAMILY}`;
      ctx.fillStyle = theme.bodyText;
      ctx.fillText(token.separator, token.x + token.textWidth, token.baselineY);
    }
  }

  if (suffix && placed.length > 0) {
    const last = placed[placed.length - 1];
    ctx.font = `600 ${fontSize}px ${FONT_FAMILY}`;
    ctx.fillStyle = theme.suffixText;
    const afterX = last.x + last.textWidth + (last.separator ? commaSpaceW : 0);
    if (afterX + suffixW <= contentX + contentMaxW) {
      ctx.fillText(suffixText, afterX, last.baselineY);
    } else if (lineIndex + 1 < maxLines) {
      ctx.fillText(suffix, contentX, listStartY + (lineIndex + 1) * lineHeight);
    }
  }

  if (
    settings.highlightStyle === 'hand-circle' ||
    settings.highlightStyle === 'hand-circle-bold'
  ) {
    for (const token of placed) {
      if (!token.isHighlighted) continue;
      drawHandDrawnRedCircle(
        ctx,
        token.x,
        token.baselineY - fontSize * 0.84,
        token.textWidth,
        fontSize * 0.96,
        theme.markerRed,
        theme.markerRedSoft
      );
    }
  }

  ctx.restore(); // end rounded clip

  // Crisp subtle outer card stroke
  ctx.strokeStyle = theme.outerBorder;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(cardInset, cardInset, cardW, cardH, cardRadius);
  ctx.stroke();

  ctx.restore();

  return {
    overflowed,
    displayedCount,
    matchedTerms,
    linesUsed: placed.length > 0 ? Math.min(maxLines, lineIndex + 1) : 0,
    maxLines,
  };
}

export async function exportCoachCardPng(
  coach: CoachProfile,
  curated: CuratedResult,
  settings: RenderSettings
): Promise<void> {
  await document.fonts.ready;

  let portraitImg: HTMLImageElement | null = null;
  if (coach.photoDataUrl) {
    portraitImg = await loadImage(coach.photoDataUrl);
  }

  const offscreen = document.createElement('canvas');
  renderProfileCardToCanvas(
    offscreen,
    coach,
    curated,
    settings,
    portraitImg,
    settings.exportScale
  );

  const blob = await new Promise<Blob | null>((resolve) =>
    offscreen.toBlob((b) => resolve(b), 'image/png')
  );
  if (!blob) return;

  const primaryKeyword =
    curated.matchedKeywords[0] ||
    curated.matchedInterviewerTerms[0] ||
    settings.highlightKeywords.split(/[,/\n]+/)[0]?.trim() ||
    '프로필';
  const safeCoachName = coach.name.replace(/[^\w가-힣-]/g, '') || '코치';
  const safeKeyword = primaryKeyword.replace(/[^\w가-힣-]/g, '') || '프로필';
  const filename = `${safeCoachName}_${safeKeyword}_프로필.png`;

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}
