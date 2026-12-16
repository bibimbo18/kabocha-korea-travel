import { BudgetExpense, BudgetTrackerState, ExpenseCategory, ExpenseKind } from '../types';
import { BUDGET_TRACKER_STORAGE_KEY, readStoredJSONResult, writeStoredJSON } from './storage';
import { isValidDateInput } from './itinerary';

export const expenseCategories: { id: ExpenseCategory; label: string }[] = [
  { id: 'accommodation', label: 'Lưu trú' },
  { id: 'food', label: 'Ăn uống' },
  { id: 'transport', label: 'Di chuyển' },
  { id: 'attractions', label: 'Tham quan' },
  { id: 'shopping', label: 'Mua sắm' },
];

export const expenseKinds: { id: ExpenseKind; label: string }[] = [
  { id: 'estimated', label: 'Dự kiến' },
  { id: 'actual', label: 'Thực chi' },
];

export type ExpenseDraft = { title: string; amount: string; category: string; kind: string; date: string };

export type ExpenseErrors = Partial<Record<keyof ExpenseDraft, string>>;

export const validateExpenseDraft = (draft: ExpenseDraft): ExpenseErrors => {
  const errors: ExpenseErrors = {};
  const title = draft.title.trim();
  const amount = Number(draft.amount);
  if (!title) errors.title = 'Nhập tên khoản chi.';
  else if (title.length > 80) errors.title = 'Tên khoản chi tối đa 80 ký tự.';
  if (!draft.amount.trim() || !Number.isFinite(amount) || !Number.isInteger(amount) || amount <= 0) {
    errors.amount = 'Nhập số tiền KRW nguyên lớn hơn 0.';
  } else if (amount > 1_000_000_000) {
    errors.amount = 'Số tiền vượt giới hạn 1.000.000.000 KRW.';
  }
  if (!expenseCategories.some((category) => category.id === draft.category)) errors.category = 'Chọn một nhóm chi phí.';
  if (!expenseKinds.some((kind) => kind.id === draft.kind)) errors.kind = 'Chọn dự kiến hoặc thực chi.';
  if (draft.date && !isValidDateInput(draft.date)) errors.date = 'Ngày chi không hợp lệ.';
  return errors;
};

export const normalizeBudgetTracker = (value: unknown): BudgetTrackerState => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return { travelerCount: 1, expenses: [] };
  const record = value as Record<string, unknown>;
  const travelerCount = Number.isInteger(record.travelerCount) && Number(record.travelerCount) >= 1 && Number(record.travelerCount) <= 30
    ? Number(record.travelerCount)
    : 1;
  const expenses: BudgetExpense[] = [];
  if (Array.isArray(record.expenses)) {
    for (const candidate of record.expenses.slice(0, 1000)) {
      if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) continue;
      const item = candidate as Record<string, unknown>;
      if (typeof item.id !== 'string' || !item.id || typeof item.title !== 'string') continue;
      const draft: ExpenseDraft = {
        title: item.title,
        amount: typeof item.amount === 'number' ? String(item.amount) : '',
        category: typeof item.category === 'string' ? item.category : '',
        kind: typeof item.kind === 'string' ? item.kind : '',
        date: typeof item.date === 'string' ? item.date : '',
      };
      if (Object.keys(validateExpenseDraft(draft)).length > 0) continue;
      const category = expenseCategories.find((item) => item.id === draft.category);
      const kind = expenseKinds.find((item) => item.id === draft.kind);
      if (!category || !kind) continue;
      expenses.push({
        id: item.id,
        title: draft.title.trim(),
        amount: Number(draft.amount),
        category: category.id,
        kind: kind.id,
        date: draft.date,
      });
    }
  }
  return { travelerCount, expenses };
};

export const readBudgetTrackerResult = (): { tracker: BudgetTrackerState; error: boolean } => {
  const result = readStoredJSONResult<unknown>(BUDGET_TRACKER_STORAGE_KEY, null);
  return { tracker: normalizeBudgetTracker(result.value), error: result.error };
};

export const readBudgetTracker = (): BudgetTrackerState => readBudgetTrackerResult().tracker;

export const writeBudgetTracker = (value: BudgetTrackerState): boolean =>
  writeStoredJSON(BUDGET_TRACKER_STORAGE_KEY, value);

export const upsertBudgetExpense = (expenses: BudgetExpense[], expense: BudgetExpense): BudgetExpense[] =>
  expenses.some((item) => item.id === expense.id)
    ? expenses.map((item) => item.id === expense.id ? expense : item)
    : [...expenses, expense];

export const removeBudgetExpense = (expenses: BudgetExpense[], expenseId: string): BudgetExpense[] =>
  expenses.filter((item) => item.id !== expenseId);

export const calculateBudgetSummary = (expenses: BudgetExpense[], travelerCount: number, travelDays: number) => {
  const categoryTotals = Object.fromEntries(expenseCategories.map(({ id }) => [id, 0])) as Record<ExpenseCategory, number>;
  let estimatedTotal = 0;
  let actualTotal = 0;
  for (const expense of expenses) {
    categoryTotals[expense.category] += expense.amount;
    if (expense.kind === 'estimated') estimatedTotal += expense.amount;
    else actualTotal += expense.amount;
  }
  const total = estimatedTotal + actualTotal;
  const people = Number.isInteger(travelerCount) && travelerCount > 0 ? travelerCount : 1;
  const days = Number.isInteger(travelDays) && travelDays > 0 ? travelDays : 0;
  const dailyAverage = days ? Math.round(total / days) : null;
  return {
    categoryTotals,
    estimatedTotal,
    actualTotal,
    total,
    dailyAverage,
    perPersonTotal: Math.round(total / people),
    perPersonDailyAverage: dailyAverage === null ? null : Math.round(dailyAverage / people),
  };
};
