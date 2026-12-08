import { ANCHOR_LAYOUTS, type ParticleAnchorVariant } from '../utils/directionParticleEngine';

export type DirectionBackdropVariant = ParticleAnchorVariant;

interface DirectionBackdropArtProps {
  direction: 'sites' | 'marketing';
  variant: DirectionBackdropVariant;
}

/**
 * Lightweight spatial anchor defining where the unified DirectionParticleCanvas
 * crystallizes each vertical screen's unique 3D particle silhouette and tracks
 * surface tone boundaries (dark obsidian vs warm stone). Zero per-band SVG overhead.
 */
export function DirectionBackdropArt({
  direction,
  variant,
}: DirectionBackdropArtProps) {
  const spec = ANCHOR_LAYOUTS[variant];

  return (
    <div
      data-testid={`direction-backdrop-${direction}-${variant}`}
      data-particle-anchor={variant}
      data-surface-tone={spec.tone}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-full max-h-[860px] select-none"
    />
  );
}
