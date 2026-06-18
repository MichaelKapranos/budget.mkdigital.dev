import { useState } from "react";
import type { Transaction } from "../types";

interface TransactionListProps {
  transactions: Transaction[];
  onAddTransaction: () => void;
  onDeleteTransaction: (id: string) => void;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency: "AUD",
  }).format(amount);
}

type FilterType = "ALL" | "INCOME" | "EXPENSE";

export default function TransactionList({
  transactions,
  onAddTransaction,
  onDeleteTransaction,
}: TransactionListProps) {
  const [filter, setFilter] = useState<FilterType>("ALL");
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const filtered =
    filter === "ALL"
      ? transactions
      : transactions.filter((t) => t.type === filter);

  const sorted = [...filtered].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );

  const handleDelete = (id: string) => {
    if (confirmDelete === id) {
      onDeleteTransaction(id);
      setConfirmDelete(null);
    } else {
      setConfirmDelete(id);
    }
  };

  return (
    <div className="transaction-list-page">
      <div className="page-header">
        <h2>Transactions</h2>
        <button className="btn btn--primary" onClick={onAddTransaction}>
          + Add Transaction
        </button>
      </div>

      <div className="filter-tabs">
        {(["ALL", "INCOME", "EXPENSE"] as FilterType[]).map((f) => (
          <button
            key={f}
            className={`filter-tab ${filter === f ? "filter-tab--active" : ""}`}
            onClick={() => setFilter(f)}
          >
            {f === "ALL" ? "All" : f === "INCOME" ? "Income" : "Expenses"}
          </button>
        ))}
      </div>

      {sorted.length === 0 ? (
        <div className="empty-state-container">
          <p>No transactions found.</p>
          <button className="btn btn--primary" onClick={onAddTransaction}>
            Add your first transaction
          </button>
        </div>
      ) : (
        <div className="transaction-table-wrapper">
          <table className="transaction-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Description</th>
                <th>Type</th>
                <th>Amount</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((t) => (
                <tr key={t.id} className="transaction-row">
                  <td className="transaction-date">{t.date}</td>
                  <td>{t.description}</td>
                  <td>
                    <span
                      className={`badge badge--${t.type.toLowerCase()}`}
                    >
                      {t.type === "INCOME" ? "Income" : "Expense"}
                    </span>
                  </td>
                  <td
                    className={`transaction-amount transaction-amount--${t.type.toLowerCase()}`}
                  >
                    {t.type === "INCOME" ? "+" : "-"}
                    {formatCurrency(t.amount)}
                  </td>
                  <td>
                    <button
                      className={`btn btn--sm btn--danger-outline ${confirmDelete === t.id ? "btn--confirm" : ""}`}
                      onClick={() => handleDelete(t.id)}
                      onBlur={() => setConfirmDelete(null)}
                    >
                      {confirmDelete === t.id ? "Confirm?" : "Delete"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
