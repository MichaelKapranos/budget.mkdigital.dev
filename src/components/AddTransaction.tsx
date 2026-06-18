import { useState } from "react";
import type { Budget, TransactionType } from "../types";

interface AddTransactionProps {
  budgets: Budget[];
  onSave: (data: {
    description: string;
    amount: number;
    date: string;
    type: TransactionType;
    budgetId?: string;
  }) => Promise<void>;
  onCancel: () => void;
}

export default function AddTransaction({
  budgets,
  onSave,
  onCancel,
}: AddTransactionProps) {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [type, setType] = useState<TransactionType>("EXPENSE");
  const [budgetId, setBudgetId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!description.trim()) {
      setError("Description is required.");
      return;
    }
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError("Please enter a valid positive amount.");
      return;
    }
    if (!date) {
      setError("Date is required.");
      return;
    }

    try {
      setLoading(true);
      await onSave({
        description: description.trim(),
        amount: parsedAmount,
        date,
        type,
        budgetId: budgetId || undefined,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save transaction.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="modal">
        <div className="modal-header">
          <h2>Add Transaction</h2>
          <button
            className="modal-close"
            onClick={onCancel}
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <form className="form" onSubmit={handleSubmit}>
          {error && <div className="form-error">{error}</div>}

          <div className="form-group">
            <label htmlFor="tx-description">Description</label>
            <input
              id="tx-description"
              type="text"
              className="form-input"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Weekly groceries"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="tx-amount">Amount (AUD)</label>
              <input
                id="tx-amount"
                type="number"
                className="form-input"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                min="0.01"
                step="0.01"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="tx-date">Date</label>
              <input
                id="tx-date"
                type="date"
                className="form-input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Type</label>
            <div className="radio-group">
              {(["EXPENSE", "INCOME"] as TransactionType[]).map((t) => (
                <label key={t} className="radio-label">
                  <input
                    type="radio"
                    name="type"
                    value={t}
                    checked={type === t}
                    onChange={() => setType(t)}
                  />
                  {t === "INCOME" ? "Income" : "Expense"}
                </label>
              ))}
            </div>
          </div>

          {budgets.length > 0 && type === "EXPENSE" && (
            <div className="form-group">
              <label htmlFor="tx-budget">Assign to Budget (optional)</label>
              <select
                id="tx-budget"
                className="form-select"
                value={budgetId}
                onChange={(e) => setBudgetId(e.target.value)}
              >
                <option value="">— None —</option>
                {budgets.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="form-actions">
            <button
              type="button"
              className="btn btn--outline"
              onClick={onCancel}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn--primary"
              disabled={loading}
            >
              {loading ? "Saving…" : "Save Transaction"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
