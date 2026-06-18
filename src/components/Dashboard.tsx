import type { Budget, Transaction } from "../types";

interface DashboardProps {
  budgets: Budget[];
  transactions: Transaction[];
  onNavigate: (view: "budgets" | "transactions") => void;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency: "AUD",
  }).format(amount);
}

export default function Dashboard({
  budgets,
  transactions,
  onNavigate,
}: DashboardProps) {
  const totalIncome = transactions
    .filter((t) => t.type === "INCOME")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = transactions
    .filter((t) => t.type === "EXPENSE")
    .reduce((sum, t) => sum + t.amount, 0);

  const netBalance = totalIncome - totalExpenses;

  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  return (
    <div className="dashboard">
      <h2>Dashboard</h2>

      <div className="stats-grid">
        <div className="stat-card stat-card--income">
          <span className="stat-label">Total Income</span>
          <span className="stat-value">{formatCurrency(totalIncome)}</span>
        </div>
        <div className="stat-card stat-card--expense">
          <span className="stat-label">Total Expenses</span>
          <span className="stat-value">{formatCurrency(totalExpenses)}</span>
        </div>
        <div
          className={`stat-card ${netBalance >= 0 ? "stat-card--positive" : "stat-card--negative"}`}
        >
          <span className="stat-label">Net Balance</span>
          <span className="stat-value">{formatCurrency(netBalance)}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Active Budgets</span>
          <span className="stat-value">{budgets.length}</span>
        </div>
      </div>

      <div className="dashboard-sections">
        <div className="dashboard-section">
          <div className="section-header">
            <h3>Recent Transactions</h3>
            <button
              className="btn btn--link"
              onClick={() => onNavigate("transactions")}
            >
              View all
            </button>
          </div>
          {recentTransactions.length === 0 ? (
            <p className="empty-state">No transactions yet.</p>
          ) : (
            <ul className="transaction-list">
              {recentTransactions.map((t) => (
                <li key={t.id} className="transaction-item">
                  <div className="transaction-info">
                    <span className="transaction-description">
                      {t.description}
                    </span>
                    <span className="transaction-date">{t.date}</span>
                  </div>
                  <span
                    className={`transaction-amount transaction-amount--${t.type.toLowerCase()}`}
                  >
                    {t.type === "INCOME" ? "+" : "-"}
                    {formatCurrency(t.amount)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="dashboard-section">
          <div className="section-header">
            <h3>Budgets</h3>
            <button
              className="btn btn--link"
              onClick={() => onNavigate("budgets")}
            >
              View all
            </button>
          </div>
          {budgets.length === 0 ? (
            <p className="empty-state">No budgets yet.</p>
          ) : (
            <ul className="budget-summary-list">
              {budgets.slice(0, 4).map((b) => {
                const spent = transactions
                  .filter((t) => t.budgetId === b.id && t.type === "EXPENSE")
                  .reduce((sum, t) => sum + t.amount, 0);
                const pct = Math.min((spent / b.amount) * 100, 100);
                return (
                  <li key={b.id} className="budget-summary-item">
                    <div className="budget-summary-header">
                      <span>{b.name}</span>
                      <span>
                        {formatCurrency(spent)} / {formatCurrency(b.amount)}
                      </span>
                    </div>
                    <div className="progress-bar">
                      <div
                        className={`progress-fill ${pct >= 90 ? "progress-fill--danger" : pct >= 70 ? "progress-fill--warning" : ""}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
