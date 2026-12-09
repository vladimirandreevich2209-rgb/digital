export interface RevenueLeakInput {
  monthlyLeads: number;
  avgDealCheck: number;
  missedCallRatePct: number;
  mobileLoadSec: number;
}

export interface RevenueLeakEstimate {
  missedCallLossRub: number;
  slowSpeedLossRub: number;
  totalMonthlyLeakRub: number;
  annualLeakRub: number;
  recoverableLeadsPerMonth: number;
  paybackLabel: string;
  summaryText: string;
}

const TARGET_MISSED_RATE_PCT = 6; // Calltracking + 2-min callback benchmark (<6%)
const TARGET_LOAD_SEC = 0.35; // Static Zero-CDN mobile benchmark (0.28-0.35s)
const CONSERVATIVE_CLOSE_RATE = 0.25; // Conservative 25% lead-to-deal conversion
const BASE_INFRASTRUCTURE_COST = 130_000;

export function estimateRevenueLeak(input: RevenueLeakInput): RevenueLeakEstimate {
  const leads = Math.max(5, Math.min(500, Math.round(input.monthlyLeads)));
  const check = Math.max(3_000, Math.min(1_000_000, Math.round(input.avgDealCheck)));
  const missedPct = Math.max(0, Math.min(70, input.missedCallRatePct));
  const loadSec = Math.max(0.25, Math.min(8, input.mobileLoadSec));

  const extraMissedFrac = Math.max(0, missedPct - TARGET_MISSED_RATE_PCT) / 100;
  const recoverableFromCalls = leads * extraMissedFrac;

  // Industry mobile bounce curve: ~4.2% lost conversion per extra second past 0.35s, capped at 30%
  const speedDropFrac = Math.min(0.3, Math.max(0, loadSec - TARGET_LOAD_SEC) * 0.042);
  const recoverableFromSpeed = leads * speedDropFrac;

  const missedCallLossRaw = recoverableFromCalls * CONSERVATIVE_CLOSE_RATE * check;
  const slowSpeedLossRaw = recoverableFromSpeed * CONSERVATIVE_CLOSE_RATE * check;

  const roundThousand = (v: number) => Math.max(0, Math.round(v / 1000) * 1000);

  const missedCallLossRub = roundThousand(missedCallLossRaw);
  const slowSpeedLossRub = roundThousand(slowSpeedLossRaw);
  const totalMonthlyLeakRub = missedCallLossRub + slowSpeedLossRub;
  const annualLeakRub = totalMonthlyLeakRub * 12;
  const recoverableLeadsPerMonth = Math.max(
    0,
    Math.round(recoverableFromCalls + recoverableFromSpeed)
  );

  let paybackLabel = 'индивидуально';
  if (totalMonthlyLeakRub >= BASE_INFRASTRUCTURE_COST) {
    paybackLabel = '< 1 месяца';
  } else if (totalMonthlyLeakRub > 0) {
    const months = Math.min(12, Math.max(1, BASE_INFRASTRUCTURE_COST / totalMonthlyLeakRub));
    paybackLabel = `~${months.toFixed(1).replace('.0', '')} мес.`;
  }

  const formattedMonthly = new Intl.NumberFormat('ru-RU').format(totalMonthlyLeakRub);
  const summaryText = `Расчёт потерь выручки: ~${formattedMonthly} ₽/мес (${leads} заявок, чек ${new Intl.NumberFormat('ru-RU').format(check)} ₽, недозвон ${missedPct}%, загрузка ${loadSec.toFixed(1)} с).`;

  return {
    missedCallLossRub,
    slowSpeedLossRub,
    totalMonthlyLeakRub,
    annualLeakRub,
    recoverableLeadsPerMonth,
    paybackLabel,
    summaryText,
  };
}

export function formatRubAmount(amount: number): string {
  return `${new Intl.NumberFormat('ru-RU').format(Math.max(0, Math.round(amount)))} ₽`;
}
