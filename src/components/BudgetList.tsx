import { useState } from "react";
import type { Budget, Transaction } from "../types";

interface BudgetListProps {
  budgets: Budget[];
  transactions: Transaction[];
  onAddBudget: () => void;
  onDeleteBudget: (id: string) => void;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency: "AUD",
  }).format(amount);
}

export default function BudgetList({
  budgets,
  transactions,
  onAddBudget,
  onDeleteBudget,
}: BudgetListProps) {
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const handleDelete = (id: string) => {
    if (confirmDelete === id) {
      onDeleteBudget(id);
      setConfirmDelete(null);
    } else {
      setConfirmDelete(id);
    }
  };

  return (
    <div className="budget-list-page">
      <div className="page-header">
        <h2>Budgets</h2>
        <button className="btn btn--primary" onClick={onAddBudget}>
          + Add Budget
        </button>
      </div>

      {budgets.length === 0 ? (
        <div className="empty-state-container">
          <p>You haven't created any budgets yet.</p>
          <button className="btn btn--primary" onClick={onAddBudget}>
            Create your first budget
          </button>
        </div>
      ) : (
        <div className="budget-cards">
          {budgets.map((budget) => {
            const spent = transactions
              .filter(
                (t) => t.budgetId === budget.id && t.type === "EXPENSE",
              )
              .reduce((sum, t) => sum + t.amount, 0);
            const remaining = budget.amount - spent;
            const pct = Math.min((spent / budget.amount) * 100, 100);

            return (
              <div key={budget.id} className="budget-card">
                <div className="budget-card-header">
                  <div>
                    <h3 className="budget-card-name">{budget.name}</h3>
                    <span className="budget-card-period">
                      {budget.period?.toLowerCase() ?? "monthly"}
                    </span>
                  </div>
                  <button
                    className={`btn btn--danger-outline ${confirmDelete === budget.id ? "btn--confirm" : ""}`}
                    onClick={() => handleDelete(budget.id)}
                    onBlur={() => setConfirmDelete(null)}
                  >
                    {confirmDelete === budget.id ? "Confirm?" : "Delete"}
                  </button>
                </div>

                <div className="budget-card-amounts">
                  <div>
                    <span className="amount-label">Budget</span>
                    <span className="amount-value">
                      {formatCurrency(budget.amount)}
                    </span>
                  </div>
                  <div>
                    <span className="amount-label">Spent</span>
                    <span className="amount-value amount-value--spent">
                      {formatCurrency(spent)}
                    </span>
                  </div>
                  <div>
                    <span className="amount-label">Remaining</span>
                    <span
                      className={`amount-value ${remaining < 0 ? "amount-value--over" : "amount-value--remaining"}`}
                    >
                      {formatCurrency(remaining)}
                    </span>
                  </div>
                </div>

                <div className="progress-bar">
                  <div
                    className={`progress-fill ${pct >= 90 ? "progress-fill--danger" : pct >= 70 ? "progress-fill--warning" : ""}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="progress-label">{Math.round(pct)}% used</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
