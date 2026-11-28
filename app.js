// FinanFlow - Controle Financeiro Pessoal
const STORAGE_KEY = "finanflow_transactions_v1";
const THEME_KEY = "finanflow_theme_v1";

const CATEGORY_COLORS = {
  "Alimentação": "#2563eb",
  "Moradia": "#7c3aed",
  "Transporte": "#0891b2",
  "Educação": "#059669",
  "Saúde": "#dc2626",
  "Lazer": "#d97706",
  "Salário": "#16a34a",
  "Renda Extra": "#0d9488",
  "Outros": "#64748b"
};

let transactions = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

// Elementos DOM
const form = document.getElementById("transactionForm");
const descriptionEl = document.getElementById("description");
const amountEl = document.getElementById("amount");
const typeEl = document.getElementById("type");
const categoryEl = document.getElementById("category");
const dateEl = document.getElementById("date");

const totalBalanceEl = document.getElementById("totalBalance");
const totalIncomeEl = document.getElementById("totalIncome");
const totalExpenseEl = document.getElementById("totalExpense");
const balanceStatusEl = document.getElementById("balanceStatus");
const incomeCountEl = document.getElementById("incomeCount");
const expenseCountEl = document.getElementById("expenseCount");

const searchInputEl = document.getElementById("searchInput");
const filterTypeEl = document.getElementById("filterType");
const filterCategoryEl = document.getElementById("filterCategory");
const transactionListEl = document.getElementById("transactionList");
const emptyListMsgEl = document.getElementById("emptyListMsg");

const canvas = document.getElementById("expenseChart");
const ctx = canvas.getContext("2d");
const chartEmptyEl = document.getElementById("chartEmpty");
const chartLegendEl = document.getElementById("chartLegend");
const chartTotalLabelEl = document.getElementById("chartTotalLabel");

const btnDemo = document.getElementById("btnDemo");
const btnExport = document.getElementById("btnExport");
const btnClearAll = document.getElementById("btnClearAll");
const btnTheme = document.getElementById("btnTheme");
const toastEl = document.getElementById("toast");

// Utilitários
const formatCurrency = (value) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);

const formatDateBR = (isoDate) => {
  if (!isoDate) return "-";
  const [y, m, d] = isoDate.split("-");
  return `${d}/${m}/${y}`;
};

let toastTimer;
function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

// Renderização principal
function renderApp() {
  renderSummary();
  renderTable();
  renderChart();
}

function renderSummary() {
  const incomes = transactions.filter((t) => t.type === "income");
  const expenses = transactions.filter((t) => t.type === "expense");

  const totalIncome = incomes.reduce((acc, t) => acc + t.amount, 0);
  const totalExpense = expenses.reduce((acc, t) => acc + t.amount, 0);
  const balance = totalIncome - totalExpense;

  totalBalanceEl.textContent = formatCurrency(balance);
  totalIncomeEl.textContent = formatCurrency(totalIncome);
  totalExpenseEl.textContent = formatCurrency(totalExpense);

  incomeCountEl.textContent = `${incomes.length} ${incomes.length === 1 ? "entrada" : "entradas"}`;
  expenseCountEl.textContent = `${expenses.length} ${expenses.length === 1 ? "saída" : "saídas"}`;

  if (transactions.length === 0) {
    balanceStatusEl.textContent = "Nenhum lançamento registrado";
  } else if (balance > 0) {
    balanceStatusEl.textContent = "Saldo positivo no período";
  } else if (balance < 0) {
    balanceStatusEl.textContent = "Atenção: despesas superam receitas";
  } else {
    balanceStatusEl.textContent = "Contas equilibradas (R$ 0,00)";
  }
}

function getFilteredTransactions() {
  const query = searchInputEl.value.trim().toLowerCase();
  const typeFilter = filterTypeEl.value;
  const catFilter = filterCategoryEl.value;

  return transactions
    .filter((t) => {
      const matchQuery = t.description.toLowerCase().includes(query);
      const matchType = typeFilter === "all" || t.type === typeFilter;
      const matchCat = catFilter === "all" || t.category === catFilter;
      return matchQuery && matchType && matchCat;
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

function renderTable() {
  const filtered = getFilteredTransactions();
  transactionListEl.innerHTML = "";

  if (filtered.length === 0) {
    emptyListMsgEl.classList.remove("hidden");
    return;
  }

  emptyListMsgEl.classList.add("hidden");

  filtered.forEach((t) => {
    const tr = document.createElement("tr");
    const isIncome = t.type === "income";

    tr.innerHTML = `
      <td>${formatDateBR(t.date)}</td>
      <td>${escapeHtml(t.description)}</td>
      <td>${escapeHtml(t.category)}</td>
      <td><span class="pill ${isIncome ? "pill-income" : "pill-expense"}">${isIncome ? "Receita" : "Despesa"}</span></td>
      <td class="text-right ${isIncome ? "amount-income" : "amount-expense"}">
        ${isIncome ? "+" : "-"} ${formatCurrency(t.amount)}
      </td>
      <td class="text-center">
        <button class="btn-delete" data-id="${t.id}" type="button">Excluir</button>
      </td>
    `;
    transactionListEl.appendChild(tr);
  });
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// Gráfico de Rosca (Canvas HTML5 nativo)
function renderChart() {
  const expenses = transactions.filter((t) => t.type === "expense");
  const totalExpense = expenses.reduce((acc, t) => acc + t.amount, 0);
  chartTotalLabelEl.textContent = formatCurrency(totalExpense);

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  chartLegendEl.innerHTML = "";

  if (expenses.length === 0 || totalExpense === 0) {
    canvas.classList.add("hidden");
    chartEmptyEl.classList.remove("hidden");
    return;
  }

  canvas.classList.remove("hidden");
  chartEmptyEl.classList.add("hidden");

  const totalsByCategory = {};
  expenses.forEach((t) => {
    totalsByCategory[t.category] = (totalsByCategory[t.category] || 0) + t.amount;
  });

  const entries = Object.entries(totalsByCategory).sort((a, b) => b[1] - a[1]);

  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  const radius = 92;
  const innerRadius = 56;
  let startAngle = -Math.PI / 2;

  entries.forEach(([category, value]) => {
    const sliceAngle = (value / totalExpense) * Math.PI * 2;
    const color = CATEGORY_COLORS[category] || "#64748b";

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, startAngle, startAngle + sliceAngle);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();

    startAngle += sliceAngle;

    // Legenda
    const pct = ((value / totalExpense) * 100).toFixed(1).replace(".", ",");
    const li = document.createElement("li");
    li.innerHTML = `
      <span class="legend-left">
        <span class="legend-dot" style="background:${color}"></span>
        <span>${escapeHtml(category)}</span>
      </span>
      <strong>${pct}%</strong>
    `;
    chartLegendEl.appendChild(li);
  });

  // Centro da rosca
  const surfaceColor = getComputedStyle(document.body).getPropertyValue("--surface").trim() || "#ffffff";
  ctx.beginPath();
  ctx.arc(cx, cy, innerRadius, 0, Math.PI * 2);
  ctx.fillStyle = surfaceColor;
  ctx.fill();

  const textColor = getComputedStyle(document.body).getPropertyValue("--text").trim() || "#1e293b";
  ctx.fillStyle = textColor;
  ctx.font = "bold 13px Segoe UI, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Despesas", cx, cy - 8);
  ctx.font = "600 12px Segoe UI, sans-serif";
  ctx.fillText(formatCurrency(totalExpense), cx, cy + 10);
}

// Eventos
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const description = descriptionEl.value.trim();
  const amount = parseFloat(amountEl.value);
  const type = typeEl.value;
  const category = categoryEl.value;
  const date = dateEl.value;

  if (!description) {
    showToast("Informe uma descrição para o lançamento.");
    descriptionEl.focus();
    return;
  }
  if (isNaN(amount) || amount <= 0) {
    showToast("Informe um valor maior que zero.");
    amountEl.focus();
    return;
  }
  if (!date) {
    showToast("Selecione a data do lançamento.");
    dateEl.focus();
    return;
  }

  transactions.push({
    id: Date.now().toString(),
    description,
    amount,
    type,
    category,
    date
  });

  saveData();
  renderApp();
  form.reset();
  dateEl.value = new Date().toISOString().split("T")[0];
  showToast("Lançamento adicionado com sucesso!");
});

transactionListEl.addEventListener("click", (e) => {
  const btn = e.target.closest(".btn-delete");
  if (!btn) return;
  const id = btn.dataset.id;
  transactions = transactions.filter((t) => t.id !== id);
  saveData();
  renderApp();
  showToast("Lançamento removido.");
});

[searchInputEl, filterTypeEl, filterCategoryEl].forEach((el) => {
  el.addEventListener("input", renderTable);
  el.addEventListener("change", renderTable);
});

btnDemo.addEventListener("click", () => {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");

  transactions = [
    { id: "d1", description: "Salário Mensal", amount: 3500.00, type: "income", category: "Salário", date: `${yyyy}-${mm}-05` },
    { id: "d2", description: "Projeto Freelance de TI", amount: 850.00, type: "income", category: "Renda Extra", date: `${yyyy}-${mm}-12` },
    { id: "d3", description: "Aluguel e Condomínio", amount: 1250.00, type: "expense", category: "Moradia", date: `${yyyy}-${mm}-06` },
    { id: "d4", description: "Supermercado do Mês", amount: 640.50, type: "expense", category: "Alimentação", date: `${yyyy}-${mm}-08` },
    { id: "d5", description: "Transporte / Combustível", amount: 280.00, type: "expense", category: "Transporte", date: `${yyyy}-${mm}-10` },
    { id: "d6", description: "Livros e Curso Online", amount: 195.00, type: "expense", category: "Educação", date: `${yyyy}-${mm}-14` },
    { id: "d7", description: "Cinema e Jantar", amount: 165.00, type: "expense", category: "Lazer", date: `${yyyy}-${mm}-16` },
    { id: "d8", description: "Farmácia", amount: 98.40, type: "expense", category: "Saúde", date: `${yyyy}-${mm}-18` }
  ];

  saveData();
  renderApp();
  showToast("Dados de exemplo carregados!");
});

btnClearAll.addEventListener("click", () => {
  if (transactions.length === 0) {
    showToast("Não há lançamentos para limpar.");
    return;
  }
  if (confirm("Deseja realmente apagar todos os lançamentos?")) {
    transactions = [];
    saveData();
    renderApp();
    showToast("Todos os lançamentos foram apagados.");
  }
});

btnExport.addEventListener("click", () => {
  if (transactions.length === 0) {
    showToast("Adicione lançamentos antes de exportar.");
    return;
  }
  const header = "Data;Descricao;Categoria;Tipo;Valor\n";
  const rows = transactions
    .map((t) => `${formatDateBR(t.date)};"${t.description.replace(/"/g, '""')}";${t.category};${t.type === "income" ? "Receita" : "Despesa"};${t.amount.toFixed(2).replace(".", ",")}`)
    .join("\n");

  const blob = new Blob(["\uFEFF" + header + rows], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "finanflow_relatorio.csv";
  a.click();
  URL.revokeObjectURL(url);
  showToast("Arquivo CSV exportado!");
});

// Tema Claro / Escuro
function applyTheme(theme) {
  const isDark = theme === "dark";
  document.body.classList.toggle("dark", isDark);
  btnTheme.textContent = isDark ? "Modo Claro" : "Modo Escuro";
  localStorage.setItem(THEME_KEY, theme);
  renderChart();
}

btnTheme.addEventListener("click", () => {
  const next = document.body.classList.contains("dark") ? "light" : "dark";
  applyTheme(next);
});

// Inicialização
dateEl.value = new Date().toISOString().split("T")[0];
applyTheme(localStorage.getItem(THEME_KEY) || "light");
renderApp();
