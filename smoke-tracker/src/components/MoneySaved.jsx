import { PiggyBank } from "lucide-react";

export default function MoneySaved({ money, currency }) {
  if (!money || money.days === 0) return null;

  const fmt = (n) =>
    `${currency}${n.toFixed(2)}`;

  return (
    <div className="money-card">
      <div className="money-header">
        <PiggyBank size={18} />
        <h3>Money Saved</h3>
      </div>
      <div className="money-amount">{fmt(money.saved)}</div>
      <div className="money-detail">
        <span>Spent: {fmt(money.spent)}</span>
        <span className="separator">·</span>
        <span>Baseline would be: {fmt(money.baselineSpent)}</span>
      </div>
      <div className="money-days">over {money.days} tracked {money.days === 1 ? "day" : "days"}</div>
    </div>
  );
}
