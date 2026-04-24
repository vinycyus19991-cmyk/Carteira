import React from 'react';
import { TrendingUp, TrendingDown, Wallet, CreditCard } from 'lucide-react';
import { formatCurrency, cn } from '../lib/utils';
import { PaymentMethod } from '../types';

interface Props {
  records: any[];
  currentMonth: Date;
  paymentMethods: PaymentMethod[];
  previousBalance?: number;
}

export function SummaryCards({ records, currentMonth, paymentMethods, previousBalance = 0 }: Props) {
  const activeRecords = records.filter(r => !r.isDeleted && r.status !== 'deleted');

  const income = activeRecords
    .filter(r => r.type === 'income')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const expenses = activeRecords
    .filter(r => r.type === 'expense')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const monthlyBalance = income - expenses;
  const totalBalance = previousBalance + monthlyBalance;

  const creditMethods = paymentMethods.filter(m => m.type === 'credit').map(m => m.id);
  const currentBill = activeRecords
    .filter(r => r.type === 'expense' && r.paymentMethodId && creditMethods.includes(r.paymentMethodId))
    .reduce((acc, curr) => acc + curr.amount, 0);

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
      <Card 
        title="Receitas" 
        value={formatCurrency(income)} 
        label="+12% vs Outubro"
        icon={<TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400" />} 
        textColor="text-emerald-400"
      />
      <Card 
        title="Despesas" 
        value={formatCurrency(expenses)} 
        label="Total mensal"
        icon={<TrendingDown className="w-4 h-4 sm:w-5 sm:h-5 text-rose-400" />} 
        textColor="text-rose-400"
      />
      <Card 
        title="Saldo Líquido" 
        value={formatCurrency(totalBalance)} 
        label={monthlyBalance >= 0 ? `+${formatCurrency(monthlyBalance)} este mês` : `${formatCurrency(monthlyBalance)} este mês`}
        icon={<Wallet className="w-4 h-4 sm:w-5 sm:h-5 text-white" />} 
        textColor="text-white"
        highlight
      />
      <Card 
        title="Faturas" 
        value={formatCurrency(currentBill)} 
        label="Crédito pendente"
        icon={<CreditCard className="w-4 h-4 sm:w-5 sm:h-5 text-brand" />} 
        textColor="text-white"
        variant="gradient"
      />
    </div>
  );
}

function Card({ title, value, label, icon, textColor, highlight, variant }: { 
  title: string, value: string, label?: string, icon: React.ReactNode, textColor: string, highlight?: boolean, variant?: 'gradient' 
}) {
  return (
    <div className={cn(
      "p-4 sm:p-5 rounded-2xl border transition-all",
      variant === 'gradient' 
        ? "bg-gradient-to-br from-brand/20 to-indigo-900/20 border-brand/20" 
        : "bg-bg-card border-border-card"
    )}>
      <div className="flex items-center justify-between mb-2 sm:mb-3">
        <p className={cn(
          "text-[9px] sm:text-[10px] uppercase font-bold tracking-[0.2em]",
          variant === 'gradient' ? "text-brand" : "text-slate-500"
        )}>{title}</p>
        <div className="shrink-0">{icon}</div>
      </div>
      <h3 className={cn("text-lg sm:text-2xl font-bold tracking-tight mb-0.5 sm:mb-1", textColor)}>{value}</h3>
      {label && <p className={cn(
        "text-[9px] sm:text-[10px] font-medium truncate",
        variant === 'gradient' ? "text-brand/70" : "text-slate-600"
      )}>{label}</p>}
    </div>
  );
}
