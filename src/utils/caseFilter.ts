export type CaseFilterTag = 'all' | 'site-traffic' | 'calltracking' | 'b2b';

export interface CaseItem {
  id: string;
  tags: Exclude<CaseFilterTag, 'all'>[];
}

export function filterCasesByTag<T extends CaseItem>(cases: T[], activeTag: CaseFilterTag): T[] {
  if (activeTag === 'all') {
    return cases;
  }
  return cases.filter((item) => item.tags.includes(activeTag));
}
