import type { ComputedOrderSummary, OrderItem } from '../types/order';

const rubIntFormatter = new Intl.NumberFormat('ru-RU', {
  maximumFractionDigits: 0,
});

const rubFracFormatter = new Intl.NumberFormat('ru-RU', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Formats an integer amount in kopecks into a Russian Ruble string.
 * Hides fractional kopecks when exact whole rubles (e.g. 13178600 -> "131 786 ₽"),
 * unless forceDecimals is true.
 */
export function formatRubFromKopecks(
  kopecks: number,
  options?: { forceDecimals?: boolean }
): string {
  const rubles = kopecks / 100;
  const hasFraction = kopecks % 100 !== 0;
  const formatted =
    options?.forceDecimals || hasFraction
      ? rubFracFormatter.format(rubles)
      : rubIntFormatter.format(rubles);
  return `${formatted}\u00A0₽`;
}

export function pluralize(
  count: number,
  one: string,
  few: string,
  many: string
): string {
  const mod100 = Math.abs(count) % 100;
  const mod10 = mod100 % 10;
  if (mod100 > 10 && mod100 < 20) return many;
  if (mod10 > 1 && mod10 < 5) return few;
  if (mod10 === 1) return one;
  return many;
}

export function formatPositionsCount(count: number): string {
  return `${count} ${pluralize(count, 'позиция', 'позиции', 'позиций')}`;
}

export function computeOrderSummary(items: OrderItem[]): ComputedOrderSummary {
  let matchedCount = 0;
  let pendingCount = 0;
  let matchedTotalKopecks = 0;
  const etaMap = new Map<string, { count: number; isPending: boolean }>();

  for (const item of items) {
    if (item.status === 'matched' && item.lineTotalKopecks !== null) {
      matchedCount += 1;
      matchedTotalKopecks += item.lineTotalKopecks;
      const etaKey = item.shippingEta ?? 'Срок уточняется';
      const existing = etaMap.get(etaKey);
      etaMap.set(etaKey, {
        count: (existing?.count ?? 0) + 1,
        isPending: false,
      });
    } else {
      pendingCount += 1;
      const pendingKey = 'Срок уточняется (в подборе)';
      const existing = etaMap.get(pendingKey);
      etaMap.set(pendingKey, {
        count: (existing?.count ?? 0) + 1,
        isPending: true,
      });
    }
  }

  const totalCount = items.length;
  const progressPercent =
    totalCount > 0 ? Math.round((matchedCount / totalCount) * 100) : 0;

  const shippingGroups = Array.from(etaMap.entries())
    .map(([eta, meta]) => ({ eta, count: meta.count, isPending: meta.isPending }))
    .sort((a, b) => {
      if (a.isPending !== b.isPending) return a.isPending ? 1 : -1;
      return a.eta.localeCompare(b.eta, 'ru');
    });

  return {
    matchedCount,
    pendingCount,
    totalCount,
    matchedTotalKopecks,
    progressPercent,
    isFinalTotal: pendingCount === 0 && totalCount > 0,
    shippingGroups,
  };
}
