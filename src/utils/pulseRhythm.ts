import {
  evaluateBackgroundRingProgress,
  evaluateHeartbeatEnvelope,
  HEARTBEAT_PERIOD_SEC,
} from './pulseSphereMath';
import type { SiteDirectionView } from './directionRouting';

export interface SitePulseState {
  beat: number;
  ringProgress: number;
  ambientHueMix: number;
  auraOpacity: number;
  lineGlowAlpha: number;
  accentRgb: string;
}

export interface StaggeredCaseLayout {
  colSpanClass: string;
  aspectClass: string;
  offsetClass: string;
}

export interface DirectionNextPreview {
  targetView: 'sites' | 'marketing';
  kicker: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp01(t);
}

/**
 * Computes synchronized site-wide heartbeat pulse telemetry (1.8s cadence matching HeroPulseSphere).
 * Smoothly blends accent color from Steel-Sky (sites / engineering) to Emerald (marketing / growth).
 */
export function evaluateSitePulseState(
  timeSeconds: number,
  scrollRatio: number,
  activeDirection: SiteDirectionView
): SitePulseState {
  const beat = evaluateHeartbeatEnvelope(timeSeconds);
  const ringProgress = evaluateBackgroundRingProgress(timeSeconds);
  const clampedScroll = clamp01(scrollRatio);

  let ambientHueMix: number;
  if (activeDirection === 'sites') {
    ambientHueMix = 0.14;
  } else if (activeDirection === 'marketing') {
    ambientHueMix = 0.92;
  } else {
    // Overview shifts rhythmically between engineering steel/sky and growth emerald across scroll chapters
    ambientHueMix = clamp01(0.25 + Math.sin(clampedScroll * Math.PI) * 0.6);
  }

  // Interpolate RGB between Pacific Sky (56, 189, 248) and Pulse Emerald (16, 185, 129)
  const r = Math.round(lerp(56, 16, ambientHueMix));
  const g = Math.round(lerp(189, 185, ambientHueMix));
  const b = Math.round(lerp(248, 129, ambientHueMix));

  return {
    beat,
    ringProgress,
    ambientHueMix,
    auraOpacity: Number((0.045 + beat * 0.085).toFixed(3)),
    lineGlowAlpha: Number((0.18 + beat * 0.42).toFixed(3)),
    accentRgb: `${r}, ${g}, ${b}`,
  };
}

/**
 * Evaluates a single normalized P-Q-R-S-T cardiac impulse value for wrapped delta d in [-0.5, 0.5].
 */
export function evaluateEkgSignal(d: number): number {
  const pWave = 0.18 * Math.exp(-Math.pow((d + 0.075) / 0.022, 2));
  const qDip = -0.22 * Math.exp(-Math.pow((d + 0.022) / 0.011, 2));
  const rPeak = 1.0 * Math.exp(-Math.pow(d / 0.013, 2));
  const sDip = -0.34 * Math.exp(-Math.pow((d - 0.024) / 0.012, 2));
  const tWave = 0.26 * Math.exp(-Math.pow((d - 0.085) / 0.032, 2));
  return pWave + qDip + rPeak + sDip + tWave;
}

/**
 * Generates an organic P-Q-R-S-T pulse waveform string (`x,y ...`) whose traveling QRS spike
 * glides smoothly across the horizontal ribbon with normalized phase [0, 1).
 */
export function buildEkgWaveformPoints(
  phaseNorm: number,
  width = 320,
  height = 36,
  sampleCount = 64
): string {
  const count = Math.max(16, sampleCount);
  const baseline = height * 0.56;
  const amp = height * 0.38;
  const center = ((phaseNorm % 1) + 1) % 1;
  const points: string[] = [];

  for (let i = 0; i <= count; i++) {
    const u = i / count;
    const x = Number((u * width).toFixed(1));

    // Distance from traveling pulse wave packet (wrapping seamlessly across width)
    let d = u - center;
    if (d > 0.5) d -= 1;
    if (d < -0.5) d += 1;

    const signal = evaluateEkgSignal(d);
    const y = Number((baseline - signal * amp).toFixed(1));
    points.push(`${x},${y}`);
  }

  return points.join(' ');
}

/**
 * Emotion-inspired staggered asymmetric portfolio rhythm:
 * alternates wide editorial frames with compact vertical/offset anchors without uniform grid clones.
 */
export function getStaggeredCaseLayout(
  total: number,
  index: number
): StaggeredCaseLayout {
  if (total <= 1) {
    return {
      colSpanClass: 'lg:col-span-8',
      aspectClass: 'aspect-[16/10]',
      offsetClass: '',
    };
  }

  if (total === 2) {
    return index === 0
      ? {
          colSpanClass: 'lg:col-span-7',
          aspectClass: 'aspect-[16/11]',
          offsetClass: '',
        }
      : {
          colSpanClass: 'lg:col-span-5',
          aspectClass: 'aspect-[4/4.3]',
          offsetClass: 'lg:mt-16',
        };
  }

  const slot = index % 4;
  if (slot === 0) {
    return {
      colSpanClass: 'lg:col-span-7',
      aspectClass: 'aspect-[16/10]',
      offsetClass: '',
    };
  }
  if (slot === 1) {
    return {
      colSpanClass: 'lg:col-span-5',
      aspectClass: 'aspect-[4/4.2]',
      offsetClass: 'lg:mt-16',
    };
  }
  if (slot === 2) {
    return {
      colSpanClass: 'lg:col-span-5',
      aspectClass: 'aspect-[4/4.1]',
      offsetClass: 'lg:-mt-4',
    };
  }
  return {
    colSpanClass: 'lg:col-span-7',
    aspectClass: 'aspect-[16/10]',
    offsetClass: 'lg:mt-12',
  };
}

/**
 * Formats case capability tags as unboxed slash-separated metadata (`UI/UX / WEBGL / 152-ФЗ`).
 */
export function formatCaseSlashTags(tags: readonly string[]): string {
  return tags
    .map((tag) => tag.trim())
    .filter(Boolean)
    .join(' / ');
}

/**
 * Returns metadata for the seamless bottom direction transition banner ("Продолжить → ...").
 */
export function getNextDirectionTransition(
  current: 'sites' | 'marketing'
): DirectionNextPreview {
  if (current === 'sites') {
    return {
      targetView: 'marketing',
      kicker: 'СЛЕДУЮЩЕЕ НАПРАВЛЕНИЕ · 02',
      title: 'Системный маркетинг',
      subtitle:
        'Яндекс Директ по Приморью, ТОП-3 2ГИС, FarPost и коллтрекинг +7 (423) с контролем звонков.',
      ctaLabel: 'Открыть маркетинг',
    };
  }
  return {
    targetView: 'sites',
    kicker: 'СЛЕДУЮЩЕЕ НАПРАВЛЕНИЕ · 01',
    title: 'Разработка сайтов',
    subtitle:
      'Быстрая статика без CMS за 0.28 сек, стандарты А и Б по 152-ФЗ, калькуляторы и ЭДО.',
    ctaLabel: 'Открыть разработку',
  };
}

export { HEARTBEAT_PERIOD_SEC };
