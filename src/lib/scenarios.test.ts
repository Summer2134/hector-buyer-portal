import { describe, expect, it } from 'vitest';
import rawOrder from '../data/order.json';
import type { RawOrderData } from '../types/order';
import { computeOrderSummary, formatRubFromKopecks } from './format';
import { buildItemsForStage, getCombinedActionGuidance, ORDER_STAGES } from './scenarios';

const order = rawOrder as RawOrderData;

describe('Order data & financial calculations', () => {
  it('matches the exact training dataset totals (9 matched, 1 pending, 131 786 ₽)', () => {
    const summary = computeOrderSummary(order.items);
    expect(summary.totalCount).toBe(10);
    expect(summary.matchedCount).toBe(9);
    expect(summary.pendingCount).toBe(1);
    expect(summary.matchedTotalKopecks).toBe(13178600);
    expect(summary.matchedTotalKopecks).toBe(order.totalKopecks);
    expect(summary.isFinalTotal).toBe(false);
    expect(formatRubFromKopecks(summary.matchedTotalKopecks)).toBe('131\u00A0786\u00A0₽');
  });

  it('verifies every matched line total equals quantity * unitPriceKopecks', () => {
    for (const item of order.items) {
      if (item.status === 'matched') {
        expect(item.unitPriceKopecks).not.toBeNull();
        expect(item.lineTotalKopecks).toBe(item.quantity * (item.unitPriceKopecks ?? 0));
      } else {
        expect(item.supplierName).toBeNull();
        expect(item.unitPriceKopecks).toBeNull();
        expect(item.lineTotalKopecks).toBeNull();
      }
    }
  });

  it('groups shipping ETAs correctly for the default dataset', () => {
    const summary = computeOrderSummary(order.items);
    expect(summary.shippingGroups).toHaveLength(3);
    const fast = summary.shippingGroups.find((g) => g.eta.includes('2-3'));
    const slow = summary.shippingGroups.find((g) => g.eta.includes('5-7'));
    const pending = summary.shippingGroups.find((g) => g.isPending);
    expect(fast?.count).toBe(7);
    expect(slow?.count).toBe(2);
    expect(pending?.count).toBe(1);
  });
});

describe('Order stage scenarios & orthogonal payment status', () => {
  it('keeps default partially_matched items identical to raw order.json', () => {
    const items = buildItemsForStage(order, 'partially_matched');
    expect(items).toEqual(order.items);
  });

  it('marks all 10 items as pending in received stage with zero matched total', () => {
    const items = buildItemsForStage(order, 'received');
    const summary = computeOrderSummary(items);
    expect(summary.matchedCount).toBe(0);
    expect(summary.pendingCount).toBe(10);
    expect(summary.matchedTotalKopecks).toBe(0);
    expect(summary.isFinalTotal).toBe(false);
  });

  it('simulates all 10 items matched in ready_for_approval stage and recalculates total', () => {
    const items = buildItemsForStage(order, 'ready_for_approval');
    const summary = computeOrderSummary(items);
    expect(summary.matchedCount).toBe(10);
    expect(summary.pendingCount).toBe(0);
    expect(summary.isFinalTotal).toBe(true);
    expect(summary.matchedTotalKopecks).toBe(13178600 + 4 * 164000);
  });

  it('provides distinct buyer action guidance for each stage and payment combination', () => {
    expect(ORDER_STAGES).toHaveLength(5);
    const unpaidPartial = getCombinedActionGuidance('partially_matched', 'unpaid', 1);
    const paidPartial = getCombinedActionGuidance('partially_matched', 'partially_paid', 1);
    expect(unpaidPartial.badge).not.toBe(paidPartial.badge);
  });
});
