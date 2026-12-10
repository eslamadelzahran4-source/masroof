import { useEffect, useMemo, useState } from 'react';
import {
  CATEGORIES,
  formatDay,
  formatMonth,
  loadBudgets,
  loadExpenses,
  loadLang,
  money,
  monthKey,
  saveBudgets,
  saveExpenses,
  saveLang,
  shiftMonth,
  toCsv,
  todayIso,
  totalsByCategory,
} from './data';

const TEXT = {
  ar: {
    app: 'مصروفي',
    tagline: 'ميزانية الشهر، مصاريفك بالفئة، والباقي قدام عينك.',
    budget: 'ميزانية الشهر',
    setBudget: 'اكتب ميزانية الشهر',
    save: 'حفظ',
    change: 'تغيير',
    spent: 'اتصرف',
    left: 'الباقي',
    over: 'زيادة',
    add: 'أضف مصروف',
    amount: 'المبلغ',
    category: 'الفئة',
    note: 'ملاحظة (اختياري)',
    notePlaceholder: 'مثال: عشاء بره',
    addBtn: 'ضيف',
    empty: 'مفيش مصاريف الشهر ده لسه.',
    demo: 'جرّب ببيانات تجريبية',
    breakdown: 'التقسيم بالفئة',
    export: 'تحميل CSV',
    delete: 'مسح',
    egp: 'ج.م',
    percent: 'من الميزانية',
    privacy: 'بياناتك محفوظة على جهازك بس.',
    lang: 'EN',
    needAmount: 'اكتب مبلغ صحيح',
    days: 'يوم',
    daysLeftLabel: 'باقي أيام',
  },
  en: {
    app: 'Masroof',
    tagline: 'Set the month, log what you spend, see what is left.',
    budget: 'Monthly budget',
    setBudget: 'Enter this month\u2019s budget',
    save: 'Save',
    change: 'Change',
    spent: 'Spent',
    left: 'Left',
    over: 'Over',
    add: 'Add expense',
    amount: 'Amount',
    category: 'Category',
    note: 'Note (optional)',
    notePlaceholder: 'e.g. dinner out',
    addBtn: 'Add',
    empty: 'No expenses this month yet.',
    demo: 'Load sample data',
    breakdown: 'By category',
    export: 'Download CSV',
    delete: 'Delete',
    egp: 'EGP',
    percent: 'of budget',
    privacy: 'Your data stays on this device.',
    lang: 'AR',
    needAmount: 'Enter a valid amount',
    days: 'days',
    daysLeftLabel: 'Days left',
  },
};

const CIRC = 2 * Math.PI * 54;

export default function App() {
  const [lang, setLang] = useState(loadLang);
  const [monthOffset, setMonthOffset] = useState(0);
  const [expenses, setExpenses] = useState(loadExpenses);
  const [budgets, setBudgets] = useState(loadBudgets);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('food');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [editingBudget, setEditingBudget] = useState(false);
  const t = TEXT[lang];

  const monthDate = useMemo(() => shiftMonth(new Date(), monthOffset), [monthOffset]);
  const mKey = monthKey(monthDate);
  const budget = Number(budgets[mKey] || 0);

  const monthExpenses = useMemo(
    () => expenses.filter((e) => e.date && e.date.startsWith(mKey)).sort((a, b) => (a.date < b.date ? 1 : -1)),
    [expenses, mKey]
  );
  const spent = monthExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const left = budget - spent;
  const pct = budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : 0;
  const byCategory = totalsByCategory(monthExpenses);

  const daysLeft = useMemo(() => {
    const now = new Date();
    if (monthOffset !== 0) return null;
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    return end - now.getDate();
  }, [monthOffset]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = lang === 'ar' ? 'مصروفي' : 'Masroof';
    saveLang(lang);
  }, [lang]);

  useEffect(() => {
    saveExpenses(expenses);
  }, [expenses]);

  useEffect(() => {
    saveBudgets(budgets);
  }, [budgets]);

  function addExpense(event) {
    event.preventDefault();
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) {
      setError(t.needAmount);
      return;
    }
    setError('');
    setExpenses((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
        amount: value,
        category,
        note: note.trim().slice(0, 80),
        date: todayIso(),
      },
      ...prev,
    ]);
    setAmount('');
    setNote('');
  }

  function seedDemo() {
    const day = (n) => {
      const d = new Date();
      d.setDate(Math.max(1, d.getDate() - n));
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    };
    const samples = [
      { amount: 85, category: 'food', note: lang === 'ar' ? 'فطار بره' : 'breakfast out', date: day(1) },
      { amount: 240, category: 'transport', note: lang === 'ar' ? 'بنزين' : 'fuel', date: day(2) },
      { amount: 1200, category: 'bills', note: lang === 'ar' ? 'كهربا' : 'electricity', date: day(4) },
      { amount: 320, category: 'fun', note: lang === 'ar' ? 'سنيما' : 'cinema', date: day(5) },
    ].map((e, i) => ({ ...e, id: `demo-${Date.now()}-${i}` }));
    setExpenses((prev) => [...samples, ...prev]);
  }

  function removeExpense(id) {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  }

  function saveBudgetValue(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = Number(form.get('budget'));
    setBudgets((prev) => ({ ...prev, [mKey]: Number.isFinite(value) && value > 0 ? value : 0 }));
    setEditingBudget(false);
  }

  function downloadCsv() {
    const blob = new Blob([toCsv(monthExpenses)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `masroof-${mKey}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  let offset = 0;
  const segments = CATEGORIES.filter((c) => byCategory[c.key] > 0).map((c) => {
    const share = spent > 0 ? byCategory[c.key] / spent : 0;
    const seg = { ...c, value: byCategory[c.key], dash: share * CIRC, offset };
    offset += share * CIRC;
    return seg;
  });

  return (
    <div className="shell">
      <header className="top">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <rect x="3" y="6" width="18" height="13" rx="3" />
              <path d="M3 10.5h18" />
              <circle cx="16.5" cy="14.8" r="1.2" fill="currentColor" stroke="none" />
            </svg>
          </span>
          <div>
            <h1>{t.app}</h1>
            <p className="tagline">{t.tagline}</p>
          </div>
        </div>
        <button className="ghost lang" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>
          {t.lang}
        </button>
      </header>

      <section className="card month-card">
        <div className="month-head">
          <button className="ghost icon" onClick={() => setMonthOffset(monthOffset - 1)} aria-label="previous month">
            {lang === 'ar' ? '›' : '‹'}
          </button>
          <strong>{formatMonth(monthDate, lang)}</strong>
          <button
            className="ghost icon"
            onClick={() => setMonthOffset(monthOffset + 1)}
            aria-label="next month"
            disabled={monthOffset >= 0}
          >
            {lang === 'ar' ? '‹' : '›'}
          </button>
        </div>

        {editingBudget || budget === 0 ? (
          <form className="budget-form" onSubmit={saveBudgetValue}>
            <label>
              {t.setBudget}
              <input
                name="budget"
                type="number"
                min="0"
                step="50"
                inputMode="decimal"
                defaultValue={budget || ''}
                placeholder="15000"
                autoFocus={editingBudget}
              />
            </label>
            <button className="primary" type="submit">
              {t.save}
            </button>
          </form>
        ) : (
          <div className="budget-row">
            <div className="numbers">
              <span className="label">{t.budget}</span>
              <span className="big">
                {money(budget, lang)} <small>{t.egp}</small>
              </span>
            </div>
            <button className="ghost small" onClick={() => setEditingBudget(true)}>
              {t.change}
            </button>
          </div>
        )}

        {budget > 0 && (
          <>
            <div className="bar" role="img" aria-label={`${pct}% ${t.percent}`}>
              <span className={pct >= 100 ? 'fill over' : 'fill'} style={{ width: `${pct}%` }} />
            </div>
            <div className="stats">
              <div>
                <span className="label">{t.spent}</span>
                <strong>
                  {money(spent, lang)} <small>{t.egp}</small>
                </strong>
              </div>
              <div>
                <span className="label">{left >= 0 ? t.left : t.over}</span>
                <strong className={left < 0 ? 'neg' : 'pos'}>
                  {money(Math.abs(left), lang)} <small>{t.egp}</small>
                </strong>
              </div>
              <div>
                <span className="label">{t.percent}</span>
                <strong>{pct}%</strong>
              </div>
              {daysLeft !== null && (
                <div>
                  <span className="label">{t.daysLeftLabel}</span>
                  <strong>
                    {daysLeft} <small>{t.days}</small>
                  </strong>
                </div>
              )}
            </div>
          </>
        )}
      </section>

      <section className="card">
        <h2>{t.add}</h2>
        <form className="expense-form" onSubmit={addExpense}>
          <label className="amount-field">
            {t.amount}
            <input
              type="number"
              min="0"
              step="0.5"
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="120"
            />
          </label>
          <label>
            {t.category}
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map((c) => (
                <option key={c.key} value={c.key}>
                  {c[lang]}
                </option>
              ))}
            </select>
          </label>
          <label className="note-field">
            {t.note}
            <input
              type="text"
              maxLength={80}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t.notePlaceholder}
            />
          </label>
          <button className="primary" type="submit">
            {t.addBtn}
          </button>
        </form>
        {error && <p className="error">{error}</p>}
      </section>

      <section className="card">
        <div className="list-head">
          <h2>{t.breakdown}</h2>
          {monthExpenses.length > 0 && (
            <button className="ghost small" onClick={downloadCsv}>
              {t.export}
            </button>
          )}
        </div>

        {spent > 0 && (
          <div className="donut-wrap">
            <svg viewBox="0 0 140 140" className="donut" role="img" aria-label={t.breakdown}>
              <circle cx="70" cy="70" r="54" className="ring" />
              {segments.map((s) => (
                <circle
                  key={s.key}
                  cx="70"
                  cy="70"
                  r="54"
                  fill="none"
                  stroke={s.color}
                  strokeWidth="16"
                  strokeDasharray={`${s.dash} ${CIRC - s.dash}`}
                  strokeDashoffset={-s.offset}
                  transform="rotate(-90 70 70)"
                />
              ))}
            </svg>
            <ul className="legend">
              {segments.map((s) => (
                <li key={s.key}>
                  <span className="swatch" style={{ background: s.color }} />
                  <span className="legend-name">{s[lang]}</span>
                  <span className="legend-value">{money(s.value, lang)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {monthExpenses.length === 0 ? (
          <div className="empty">
            <p>{t.empty}</p>
            <button className="ghost small" onClick={seedDemo}>
              {t.demo}
            </button>
          </div>
        ) : (
          <ul className="expenses">
            {monthExpenses.map((e) => {
              const cat = CATEGORIES.find((c) => c.key === e.category) || CATEGORIES[CATEGORIES.length - 1];
              return (
                <li key={e.id}>
                  <span className="swatch" style={{ background: cat.color }} />
                  <div className="exp-main">
                    <span className="exp-cat">{cat[lang]}</span>
                    {e.note && <span className="exp-note">{e.note}</span>}
                  </div>
                  <span className="exp-date">{formatDay(e.date, lang)}</span>
                  <span className="exp-amount">{money(e.amount, lang)}</span>
                  <button className="del" onClick={() => removeExpense(e.id)} aria-label={t.delete}>
                    ✕
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <footer className="foot">{t.privacy}</footer>
    </div>
  );
}
