export type SiteDirectionView = 'overview' | 'sites' | 'marketing';

const SECTION_HASHES = new Set([
  'top',
  'cases',
  'capabilities',
  'standards',
  'faq',
  'lead-form',
]);

export function parseDirectionFromHash(hash: string): SiteDirectionView {
  const normalized = hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (normalized === 'sites' || normalized.startsWith('sites/')) {
    return 'sites';
  }
  if (normalized === 'marketing' || normalized.startsWith('marketing/')) {
    return 'marketing';
  }
  return 'overview';
}

export function isSectionAnchorHash(hash: string): boolean {
  const normalized = hash.replace(/^#\/?/, '').trim().toLowerCase();
  return SECTION_HASHES.has(normalized);
}

export function getDirectionHash(view: SiteDirectionView): string {
  if (view === 'sites') return '#sites';
  if (view === 'marketing') return '#marketing';
  return '#top';
}
