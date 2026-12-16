import { beforeEach, describe, expect, it } from 'vitest';
import { calculateBudgetSummary, normalizeBudgetTracker, readBudgetTracker, readBudgetTrackerResult, removeBudgetExpense, upsertBudgetExpense, validateExpenseDraft, writeBudgetTracker } from '../utils/budgetTracker';
import { BUDGET_TRACKER_STORAGE_KEY } from '../utils/storage';

beforeEach(() => window.localStorage.clear());

const expense = {
  id: 'expense-1',
  title: 'Tàu điện',
  amount: 3000,
  category: 'transport' as const,
  kind: 'actual' as const,
  date: '2027-04-10',
};

describe('budget tracker', () => {
  it('validates required fields, positive whole KRW amounts, categories, and dates', () => {
    expect(validateExpenseDraft({ title: '', amount: '0', category: '', kind: '', date: '2027-02-31' })).toMatchObject({
      title: expect.any(String),
      amount: expect.any(String),
      category: expect.any(String),
      kind: expect.any(String),
      date: expect.any(String),
    });
    expect(validateExpenseDraft({ title: 'Coffee', amount: '2500.5', category: 'food', kind: 'actual', date: '' })).toHaveProperty('amount');
    expect(validateExpenseDraft({ title: 'Coffee', amount: '1000000001', category: 'food', kind: 'actual', date: '' })).toHaveProperty('amount');
    expect(validateExpenseDraft({ title: 'Coffee', amount: '2500', category: 'food', kind: 'estimated', date: '' })).toEqual({});
  });

  it('calculates category totals, estimated versus actual spending, and per-person averages', () => {
    const summary = calculateBudgetSummary([
      expense,
      { ...expense, id: 'expense-2', title: 'Hotel', amount: 90_000, category: 'accommodation', kind: 'estimated' },
      { ...expense, id: 'expense-3', title: 'Lunch', amount: 12_000, category: 'food' },
    ], 2, 3);

    expect(summary).toMatchObject({
      total: 105_000,
      estimatedTotal: 90_000,
      actualTotal: 15_000,
      dailyAverage: 35_000,
      perPersonTotal: 52_500,
      perPersonDailyAverage: 17_500,
      categoryTotals: { accommodation: 90_000, food: 12_000, transport: 3_000, attractions: 0, shopping: 0 },
    });
  });

  it('persists valid expenses and discards malformed saved entries', () => {
    expect(writeBudgetTracker({ travelerCount: 2, expenses: [expense] })).toBe(true);
    expect(readBudgetTracker()).toEqual({ travelerCount: 2, expenses: [expense] });

    expect(normalizeBudgetTracker({ travelerCount: 0, expenses: [expense, { ...expense, id: 'bad', amount: -1 }] })).toEqual({
      travelerCount: 1,
      expenses: [expense],
    });
  });

  it('reports unreadable saved data instead of treating it as an empty ledger', () => {
    window.localStorage.setItem(BUDGET_TRACKER_STORAGE_KEY, '{broken');
    expect(readBudgetTrackerResult()).toEqual({
      tracker: { travelerCount: 1, expenses: [] },
      error: true,
    });
  });

  it('updates an expense without duplicating it and removes it by id', () => {
    const updated = { ...expense, amount: 4500 };
    expect(upsertBudgetExpense([expense], updated)).toEqual([updated]);
    expect(removeBudgetExpense([expense], expense.id)).toEqual([]);
  });
});
