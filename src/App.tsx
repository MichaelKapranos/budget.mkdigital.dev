import { useState, useEffect } from "react";
import { generateClient } from "aws-amplify/data";
import type { Schema } from "../amplify/data/resource";
import Dashboard from "./components/Dashboard";
import BudgetList from "./components/BudgetList";
import TransactionList from "./components/TransactionList";
import AddBudget from "./components/AddBudget";
import AddTransaction from "./components/AddTransaction";
import type { Budget, Transaction, ActiveView, BudgetPeriod, TransactionType } from "./types";
import "./App.css";

const client = generateClient<Schema>();

type ModalState = "none" | "addBudget" | "addTransaction";

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>("dashboard");
  const [modal, setModal] = useState<ModalState>("none");
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Fetch initial data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [budgetRes, txRes] = await Promise.all([
          client.models.Budget.list(),
          client.models.Transaction.list(),
        ]);
        setBudgets((budgetRes.data ?? []) as unknown as Budget[]);
        setTransactions((txRes.data ?? []) as unknown as Transaction[]);
      } catch (err) {
        setFetchError(
          err instanceof Error ? err.message : "Failed to load data.",
        );
      } finally {
        setLoading(false);
      }
    };
    void fetchData();
  }, []);

  const handleAddBudget = async (data: {
    name: string;
    amount: number;
    period: BudgetPeriod;
  }) => {
    const { data: created } = await client.models.Budget.create(data);
    if (created) setBudgets((prev) => [...prev, created as unknown as Budget]);
    setModal("none");
  };

  const handleDeleteBudget = async (id: string) => {
    await client.models.Budget.delete({ id });
    setBudgets((prev) => prev.filter((b) => b.id !== id));
  };

  const handleAddTransaction = async (data: {
    description: string;
    amount: number;
    date: string;
    type: TransactionType;
    budgetId?: string;
  }) => {
    const { data: created } = await client.models.Transaction.create(data);
    if (created) setTransactions((prev) => [...prev, created as unknown as Transaction]);
    setModal("none");
  };

  const handleDeleteTransaction = async (id: string) => {
    await client.models.Transaction.delete({ id });
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  const navItems: { view: ActiveView; label: string }[] = [
    { view: "dashboard", label: "Dashboard" },
    { view: "budgets", label: "Budgets" },
    { view: "transactions", label: "Transactions" },
  ];

  return (
    <div className="app-layout">
      <header className="app-header">
        <div className="app-header-inner">
          <span className="app-logo">💰 Budget</span>
          <nav className="app-nav">
            {navItems.map(({ view, label }) => (
              <button
                key={view}
                className={`nav-link ${activeView === view ? "nav-link--active" : ""}`}
                onClick={() => setActiveView(view)}
              >
                {label}
              </button>
            ))}
          </nav>
          <button
            className="btn btn--primary"
            onClick={() =>
              setModal(
                activeView === "budgets" ? "addBudget" : "addTransaction",
              )
            }
          >
            + Add{" "}
            {activeView === "budgets"
              ? "Budget"
              : activeView === "transactions"
                ? "Transaction"
                : ""}
          </button>
        </div>
      </header>

      <main className="app-main">
        {loading ? (
          <div className="loading-state">Loading your data…</div>
        ) : fetchError ? (
          <div className="error-state">
            <p>⚠️ {fetchError}</p>
            <p className="error-hint">
              Make sure you have run <code>npx ampx sandbox</code> and that{" "}
              <code>amplify_outputs.json</code> is up to date.
            </p>
          </div>
        ) : (
          <>
            {activeView === "dashboard" && (
              <Dashboard
                budgets={budgets}
                transactions={transactions}
                onNavigate={setActiveView}
              />
            )}
            {activeView === "budgets" && (
              <BudgetList
                budgets={budgets}
                transactions={transactions}
                onAddBudget={() => setModal("addBudget")}
                onDeleteBudget={(id) => void handleDeleteBudget(id)}
              />
            )}
            {activeView === "transactions" && (
              <TransactionList
                transactions={transactions}
                onAddTransaction={() => setModal("addTransaction")}
                onDeleteTransaction={(id) => void handleDeleteTransaction(id)}
              />
            )}
          </>
        )}
      </main>

      {modal === "addBudget" && (
        <AddBudget
          onSave={handleAddBudget}
          onCancel={() => setModal("none")}
        />
      )}
      {modal === "addTransaction" && (
        <AddTransaction
          budgets={budgets}
          onSave={handleAddTransaction}
          onCancel={() => setModal("none")}
        />
      )}
    </div>
  );
}

