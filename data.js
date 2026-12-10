export const CATEGORIES = [
  { key: 'food', ar: 'أكل وشرب', en: 'Food', color: '#f0883e' },
  { key: 'transport', ar: 'مواصلات', en: 'Transport', color: '#4d9cf5' },
  { key: 'bills', ar: 'فواتير', en: 'Bills', color: '#c084fc' },
  { key: 'rent', ar: 'إيجار', en: 'Rent', color: '#f472b6' },
  { key: 'health', ar: 'صحة', en: 'Health', color: '#2dd4bf' },
  { key: 'fun', ar: 'ترفيه', en: 'Fun', color: '#facc15' },
  { key: 'other', ar: 'أخرى', en: 'Other', color: '#94a3b8' },
];

const EXPENSES_KEY = 'masroof.expenses.v1';
const BUDGETS_KEY = 'masroof.budgets.v1';
const LANG_KEY = 'masroof.lang.v1';

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore quota / private mode */
  }
}

export const loadExpenses = () => read(EXPENSES_KEY, []);
export const saveExpenses = (list) => write(EXPENSES_KEY, list);
export const loadBudgets = () => read(BUDGETS_KEY, {});
export const saveBudgets = (map) => write(BUDGETS_KEY, map);

export const loadLang = () => {
  try {
    return localStorage.getItem(LANG_KEY) || 'ar';
  } catch {
    return 'ar';
  }
};
export const saveLang = (lang) => {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    /* ignore */
  }
};

export function monthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function shiftMonth(date, delta) {
  return new Date(date.getFullYear(), date.getMonth() + delta, 1);
}

export function formatMonth(date, lang) {
  return date.toLocaleDateString(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { month: 'long', year: 'numeric' });
}

export function formatDay(iso, lang) {
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
}

export function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function money(value, lang) {
  const n = Number(value) || 0;
  return n.toLocaleString(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', {
    maximumFractionDigits: n % 1 === 0 ? 0 : 2,
    minimumFractionDigits: 0,
  });
}

export function totalsByCategory(expenses) {
  const map = {};
  for (const e of expenses) map[e.category] = (map[e.category] || 0) + Number(e.amount || 0);
  return map;
}

export function toCsv(expenses) {
  const rows = [['date', 'category', 'amount', 'note']];
  for (const e of expenses) rows.push([e.date, e.category, e.amount, (e.note || '').replace(/"/g, '""')]);
  return rows.map((r) => r.map((cell) => `"${cell}"`).join(',')).join('\n');
}
