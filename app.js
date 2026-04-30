const STORAGE_KEY = "daily-budget-tracker-v1";
const FREE_EXPENSE_LIMIT = 5;
const FREE_BUDGET_LIMIT = 1;
const categories = ["Food", "Transport", "Bills", "Shopping", "Health", "Education", "Entertainment", "Other"];

const state = loadState();
const els = {
  monthPicker: document.querySelector("#monthPicker"),
  prevMonth: document.querySelector("#prevMonth"),
  nextMonth: document.querySelector("#nextMonth"),
  authButton: document.querySelector("#authButton"),
  upgradeButton: document.querySelector("#upgradeButton"),
  accountName: document.querySelector("#accountName"),
  planStatus: document.querySelector("#planStatus"),
  usageStatus: document.querySelector("#usageStatus"),
  environmentStatus: document.querySelector("#environmentStatus"),
  budgetInput: document.querySelector("#budgetInput"),
  saveBudget: document.querySelector("#saveBudget"),
  budgetLimitMessage: document.querySelector("#budgetLimitMessage"),
  expenseForm: document.querySelector("#expenseForm"),
  amountInput: document.querySelector("#amountInput"),
  categoryInput: document.querySelector("#categoryInput"),
  dateInput: document.querySelector("#dateInput"),
  noteInput: document.querySelector("#noteInput"),
  searchInput: document.querySelector("#searchInput"),
  filterCategory: document.querySelector("#filterCategory"),
  expenseList: document.querySelector("#expenseList"),
  categoryList: document.querySelector("#categoryList"),
  spentTotal: document.querySelector("#spentTotal"),
  budgetTotal: document.querySelector("#budgetTotal"),
  remainingTotal: document.querySelector("#remainingTotal"),
  transactionCount: document.querySelector("#transactionCount"),
  dailyAverage: document.querySelector("#dailyAverage"),
  topCategory: document.querySelector("#topCategory"),
  topCategoryAmount: document.querySelector("#topCategoryAmount"),
  budgetBar: document.querySelector("#budgetBar"),
  budgetStatus: document.querySelector("#budgetStatus"),
  categoryCount: document.querySelector("#categoryCount"),
  todayLabel: document.querySelector("#todayLabel"),
  exportData: document.querySelector("#exportData"),
  importData: document.querySelector("#importData"),
  template: document.querySelector("#expenseItemTemplate"),
  expenseLimitMessage: document.querySelector("#expenseLimitMessage"),
  authDialog: document.querySelector("#authDialog"),
  upgradeDialog: document.querySelector("#upgradeDialog"),
  googleLogin: document.querySelector("#googleLogin"),
  appleLogin: document.querySelector("#appleLogin"),
  weeklyPlan: document.querySelector("#weeklyPlan"),
  monthlyPlan: document.querySelector("#monthlyPlan"),
};

function loadState() {
  const fallback = {
    selectedMonth: monthKey(new Date()),
    budgets: {},
    expenses: [],
    user: null,
    subscription: { tier: "free", plan: null, activatedAt: null },
  };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return {
      ...fallback,
      ...saved,
      subscription: { ...fallback.subscription, ...(saved.subscription || {}) },
    };
  } catch {
    return fallback;
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function monthKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

function todayKey() {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function formatMoney(value) {
  return new Intl.NumberFormat("en-LK", {
    style: "currency",
    currency: "LKR",
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value || 0);
}

function parseLocalDate(value) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function monthExpenses() {
  return state.expenses.filter((expense) => expense.date.startsWith(state.selectedMonth));
}

function isPremium() {
  return state.subscription.tier === "premium";
}

function usedBudgets() {
  return Object.values(state.budgets).filter((value) => Number(value) > 0).length;
}

function canAddExpense() {
  return isPremium() || monthExpenses().length < FREE_EXPENSE_LIMIT;
}

function canSaveBudget() {
  const currentBudgetExists = Number(state.budgets[state.selectedMonth] || 0) > 0;
  return isPremium() || currentBudgetExists || usedBudgets() < FREE_BUDGET_LIMIT;
}

function filteredExpenses() {
  const query = els.searchInput.value.trim().toLowerCase();
  const selectedCategory = els.filterCategory.value;
  return monthExpenses()
    .filter((expense) => selectedCategory === "All" || expense.category === selectedCategory)
    .filter((expense) => {
      const haystack = `${expense.note} ${expense.category}`.toLowerCase();
      return !query || haystack.includes(query);
    })
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
}

function getBudget() {
  return Number(state.budgets[state.selectedMonth] || 0);
}

function setMonth(offset) {
  const [year, month] = state.selectedMonth.split("-").map(Number);
  const next = new Date(year, month - 1 + offset, 1);
  state.selectedMonth = monthKey(next);
  saveState();
  render();
}

function addExpense(event) {
  event.preventDefault();
  if (!state.user) {
    openAuth();
    return;
  }

  if (!canAddExpense()) {
    openUpgrade("Free users can add 5 expenses each month. Upgrade for unlimited expenses.");
    return;
  }

  const amount = Number(els.amountInput.value);
  if (!amount || amount <= 0) return;

  state.expenses.push({
    id: crypto.randomUUID(),
    amount,
    category: els.categoryInput.value,
    date: els.dateInput.value,
    note: els.noteInput.value.trim() || els.categoryInput.value,
    createdAt: Date.now(),
  });

  saveState();
  els.expenseForm.reset();
  els.dateInput.value = todayKey();
  els.amountInput.focus();
  render();
}

function deleteExpense(id) {
  state.expenses = state.expenses.filter((expense) => expense.id !== id);
  saveState();
  render();
}

function saveBudget() {
  if (!state.user) {
    openAuth();
    return;
  }

  if (!canSaveBudget()) {
    openUpgrade("Free users can save 1 budget. Upgrade for unlimited monthly budgets.");
    return;
  }

  const budget = Math.max(0, Number(els.budgetInput.value || 0));
  state.budgets[state.selectedMonth] = budget;
  saveState();
  render();
}

function renderSummary(expenses) {
  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const budget = getBudget();
  const remaining = budget - total;
  const selectedDate = new Date(`${state.selectedMonth}-01T00:00:00`);
  const isCurrentMonth = state.selectedMonth === monthKey(new Date());
  const daysElapsed = isCurrentMonth ? new Date().getDate() : new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 0).getDate();
  const dailyAverage = total / Math.max(daysElapsed, 1);
  const categoryTotals = categoryTotalsFor(expenses);
  const top = [...categoryTotals.entries()].sort((a, b) => b[1] - a[1])[0];

  els.spentTotal.textContent = formatMoney(total);
  els.budgetTotal.textContent = formatMoney(budget);
  els.remainingTotal.textContent = `Remaining: ${formatMoney(remaining)}`;
  els.transactionCount.textContent = expenses.length;
  els.dailyAverage.textContent = `Daily average: ${formatMoney(dailyAverage)}`;
  els.topCategory.textContent = top ? top[0] : "None";
  els.topCategoryAmount.textContent = formatMoney(top ? top[1] : 0);

  const percent = budget > 0 ? Math.min((total / budget) * 100, 100) : 0;
  els.budgetBar.style.width = `${percent}%`;
  els.budgetBar.style.background = total > budget && budget > 0 ? "var(--warning)" : "var(--gold)";
  els.budgetStatus.textContent = budget > 0
    ? `${Math.round((total / budget) * 100)}% used for ${state.selectedMonth}`
    : "Set a monthly budget to start tracking.";
}

function renderAccount() {
  const expensesUsed = monthExpenses().length;
  const premium = isPremium();
  const services = window.BudgetTrackerServices;
  els.accountName.textContent = state.user ? state.user.name : "Guest user";
  els.authButton.textContent = state.user ? "Account" : "Sign In";
  els.upgradeButton.textContent = premium ? "Premium" : "Upgrade";
  els.environmentStatus.textContent = services ? services.environmentLabel() : "Sandbox mode";
  els.planStatus.textContent = premium
    ? `Premium ${state.subscription.plan || "plan"}: unlimited expenses and budgets.`
    : `Free plan: ${FREE_EXPENSE_LIMIT} expenses per month and ${FREE_BUDGET_LIMIT} saved budget.`;
  els.usageStatus.textContent = premium
    ? "Unlimited use active"
    : `${Math.min(expensesUsed, FREE_EXPENSE_LIMIT)} of ${FREE_EXPENSE_LIMIT} expenses used`;
  els.expenseLimitMessage.textContent = premium || expensesUsed < FREE_EXPENSE_LIMIT
    ? ""
    : "Free limit reached for this month.";
  els.budgetLimitMessage.textContent = premium || canSaveBudget()
    ? ""
    : "Free budget limit reached.";
}

function categoryTotalsFor(expenses) {
  const totals = new Map(categories.map((category) => [category, 0]));
  expenses.forEach((expense) => totals.set(expense.category, (totals.get(expense.category) || 0) + expense.amount));
  return totals;
}

function renderCategories(expenses) {
  const totals = categoryTotalsFor(expenses);
  const active = [...totals.entries()].filter(([, amount]) => amount > 0);
  els.categoryCount.textContent = active.length;
  els.categoryList.innerHTML = "";

  if (!active.length) {
    els.categoryList.innerHTML = `<div class="empty-state">No spending categories yet.</div>`;
    return;
  }

  active.sort((a, b) => b[1] - a[1]).forEach(([category, amount]) => {
    const item = document.createElement("div");
    item.className = "category-pill";
    item.innerHTML = `<strong>${category}</strong><span>${formatMoney(amount)}</span>`;
    els.categoryList.appendChild(item);
  });
}

function renderExpenses() {
  const expenses = filteredExpenses();
  els.expenseList.innerHTML = "";

  if (!expenses.length) {
    els.expenseList.innerHTML = `<div class="empty-state">No expenses match this view.</div>`;
    return;
  }

  expenses.forEach((expense) => {
    const item = els.template.content.firstElementChild.cloneNode(true);
    const date = parseLocalDate(expense.date).toLocaleDateString("en-LK", { month: "short", day: "numeric", year: "numeric" });
    item.querySelector(".expense-note").textContent = expense.note;
    item.querySelector(".expense-meta").textContent = `${expense.category} - ${date}`;
    item.querySelector(".expense-amount").textContent = formatMoney(expense.amount);
    item.querySelector(".delete-button").addEventListener("click", () => deleteExpense(expense.id));
    els.expenseList.appendChild(item);
  });
}

function exportData() {
  if (!isPremium()) {
    openUpgrade("Export and backup are premium features.");
    return;
  }

  const payload = JSON.stringify(state, null, 2);
  const blob = new Blob([payload], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `budget-tracker-${todayKey()}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

function importData(event) {
  if (!isPremium()) {
    event.target.value = "";
    openUpgrade("Import and restore are premium features.");
    return;
  }

  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const imported = JSON.parse(reader.result);
      state.selectedMonth = imported.selectedMonth || state.selectedMonth;
      state.budgets = imported.budgets || {};
      state.expenses = Array.isArray(imported.expenses) ? imported.expenses : [];
      saveState();
      render();
    } catch {
      alert("That file could not be imported.");
    }
  };
  reader.readAsText(file);
  event.target.value = "";
}

function openAuth() {
  if (typeof els.authDialog.showModal === "function") {
    els.authDialog.showModal();
  }
}

function openUpgrade(message) {
  if (message) {
    els.upgradeDialog.querySelector(".modal-copy").textContent = message;
  }
  if (typeof els.upgradeDialog.showModal === "function") {
    els.upgradeDialog.showModal();
  }
}

async function socialLogin(provider) {
  try {
    const result = await window.BudgetTrackerServices.signIn(provider);
    state.user = result.user;
    saveState();
    els.authDialog.close();
    render();
  } catch (error) {
    alert(error.message || "Sign in is not configured yet.");
  }
}

async function activatePremium(plan) {
  try {
    const result = await window.BudgetTrackerServices.purchase(plan);
    state.subscription = result.subscription;
    saveState();
    els.upgradeDialog.close();
    render();
  } catch (error) {
    alert(error.message || "Premium purchase is not configured yet.");
  }
}

function render() {
  const expenses = monthExpenses();
  els.monthPicker.value = state.selectedMonth;
  els.budgetInput.value = getBudget() || "";
  renderAccount();
  renderSummary(expenses);
  renderCategories(expenses);
  renderExpenses();
}

function bindEvents() {
  els.monthPicker.addEventListener("change", () => {
    state.selectedMonth = els.monthPicker.value || monthKey(new Date());
    saveState();
    render();
  });
  els.prevMonth.addEventListener("click", () => setMonth(-1));
  els.nextMonth.addEventListener("click", () => setMonth(1));
  els.authButton.addEventListener("click", openAuth);
  els.upgradeButton.addEventListener("click", () => openUpgrade("Premium unlocks unlimited expenses, unlimited budgets, export/import, and future cloud sync."));
  els.saveBudget.addEventListener("click", saveBudget);
  els.expenseForm.addEventListener("submit", addExpense);
  els.searchInput.addEventListener("input", renderExpenses);
  els.filterCategory.addEventListener("change", renderExpenses);
  els.exportData.addEventListener("click", exportData);
  els.importData.addEventListener("change", importData);
  els.googleLogin.addEventListener("click", () => socialLogin("Google"));
  els.appleLogin.addEventListener("click", () => socialLogin("Apple"));
  els.weeklyPlan.addEventListener("click", () => activatePremium("weekly"));
  els.monthlyPlan.addEventListener("click", () => activatePremium("monthly"));
}

els.dateInput.value = todayKey();
els.todayLabel.textContent = new Date().toLocaleDateString("en-LK", { weekday: "short", month: "short", day: "numeric" });
bindEvents();
render();
