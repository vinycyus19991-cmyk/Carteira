/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Wallet, 
  ArrowUpCircle, 
  ArrowDownCircle, 
  PieChart as PieChartIcon, 
  List, 
  CreditCard, 
  Settings,
  Search,
  Download,
  Filter,
  Calendar,
  ChevronLeft,
  ChevronRight,
  TrendingDown,
  TrendingUp,
  DollarSign
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useFinance } from './hooks/useFinance';
import { 
  formatCurrency, 
  formatDate, 
  getBillingMonth, 
  cn 
} from './lib/utils';
import { 
  startOfMonth, 
  endOfMonth, 
  isWithinInterval, 
  parseISO, 
  format, 
  addMonths, 
  subMonths,
  isSameMonth
} from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { CATEGORIES, INCOME_SOURCES } from './constants';

// Internal Components
import { TransactionForm } from './components/TransactionForm';
import { TransactionList } from './components/TransactionList';
import { DashboardCharts } from './components/DashboardCharts';
import { SummaryCards } from './components/SummaryCards';
import { PaymentMethodManager } from './components/PaymentMethodManager';
import { CategoryManager } from './components/CategoryManager';
import { ExportBackup } from './components/ExportBackup';

export default function App() {
  const { 
    data, 
    addTransaction, 
    deleteTransaction, 
    restoreTransaction,
    deleteInstallment,
    deleteFutureInstallments,
    restoreInstallment,
    updateTransaction, 
    addPaymentMethod, 
    deletePaymentMethod,
    addCategory,
    deleteCategory,
    setData
  } = useFinance();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [view, setView] = useState<'dashboard' | 'transactions' | 'config'>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);

  const monthRange = {
    start: startOfMonth(currentMonth),
    end: endOfMonth(currentMonth)
  };

  // Filtered data for the current month view
  const currentMonthTransactions = useMemo(() => {
    const monthYear = currentMonth.getMonth() + '-' + currentMonth.getFullYear();

    return data.transactions.filter(t => {
      if (t.isDeleted) return false;
      if (t.isInstallment && t.type === 'expense') return false; 
      
      const purchaseDate = parseISO(t.date);
      let billingDate = purchaseDate;

      // Handle credit card closing day
      if (t.paymentMethodId) {
        const method = data.paymentMethods.find(pm => pm.id === t.paymentMethodId);
        if (method?.type === 'credit' && method.closingDay && purchaseDate.getDate() > method.closingDay) {
          billingDate = addMonths(purchaseDate, 1);
        }
      }

      return billingDate.getMonth() + '-' + billingDate.getFullYear() === monthYear;
    });
  }, [data.transactions, data.paymentMethods, currentMonth]);

  const currentMonthInstallments = useMemo(() => {
    const monthYear = currentMonth.getMonth() + '-' + currentMonth.getFullYear();
    return data.installments.filter(i => {
      if (i.status === 'deleted') return false;
      const date = parseISO(i.date);
      return date.getMonth() + '-' + date.getFullYear() === monthYear;
    });
  }, [data.installments, currentMonth]);

  // Cumulative balance calculation (everything before this month)
  const previousBalance = useMemo(() => {
    const transactionsBefore = data.transactions.filter(t => {
      if (t.isDeleted) return false;
      if (t.isInstallment && t.type === 'expense') return false;
      return parseISO(t.date) < monthRange.start;
    });

    const installmentsBefore = data.installments.filter(i => {
      if (i.status === 'deleted') return false;
      return parseISO(i.date) < monthRange.start;
    });

    const income = transactionsBefore.filter(t => t.type === 'income').reduce((acc, curr) => acc + curr.amount, 0);
    const expenses = transactionsBefore.filter(t => t.type === 'expense').reduce((acc, curr) => acc + curr.amount, 0);
    const instExpenses = installmentsBefore.reduce((acc, curr) => acc + curr.amount, 0);

    return income - expenses - instExpenses;
  }, [data, currentMonth]);

  // Combined records (Income + Installments)
  const allMonthlyRecords = useMemo(() => {
    const income = currentMonthTransactions.filter(t => t.type === 'income');
    const expenses = currentMonthTransactions.filter(t => t.type === 'expense' && !t.isInstallment);
    
    // Ensure installments have required fields for records list (description, categoryId, etc.)
    const enrichedInstallments = currentMonthInstallments.map(i => {
      const parent = data.transactions.find(t => t.id === i.transactionId);
      return {
        ...i,
        description: parent?.description || 'Parcela',
        categoryId: parent?.categoryId || 'Outros',
        type: 'expense' as const,
        recordType: 'installment' as const
      };
    });

    return [...income, ...expenses.map(t => ({...t, recordType: 'transaction' as const})), ...enrichedInstallments].sort((a: any, b: any) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }, [currentMonthTransactions, currentMonthInstallments, data.transactions]);

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  return (
    <div className="min-h-screen bg-bg-main text-text-main font-sans selection:bg-brand selection:text-white">
      {/* Sidebar Navigation */}
      <aside className="fixed bottom-0 left-0 right-0 lg:top-0 lg:left-0 lg:bottom-0 lg:w-64 bg-bg-main border-t lg:border-t-0 lg:border-r border-border-card z-50 flex lg:flex-col items-center lg:items-stretch lg:py-8 lg:px-6 transition-all">
        <div className="hidden lg:flex mb-10 items-center gap-3 px-2">
          <div className="w-8 h-8 bg-brand rounded-lg flex items-center justify-center font-bold text-white shadow-lg shadow-brand/20">
            $
          </div>
          <span className="text-xl font-bold tracking-tight text-white">Finansia</span>
        </div>
        
        <div className="flex lg:flex-col items-center lg:items-stretch justify-around lg:justify-start lg:gap-1 flex-1 w-full max-w-md mx-auto lg:max-w-none px-2 lg:px-0">
          <NavButton icon={<PieChartIcon className="w-5 h-5"/>} label="Resumo" active={view === 'dashboard'} onClick={() => setView('dashboard')} />
          <NavButton icon={<List className="w-5 h-5"/>} label="Extrato" active={view === 'transactions'} onClick={() => setView('transactions')} />
          <NavButton icon={<Settings className="w-5 h-5"/>} label="Ajustes" active={view === 'config'} onClick={() => setView('config')} />
        </div>

        <div className="hidden lg:block mt-auto">
          <div className="p-3 bg-white/5 rounded-lg border border-white/5">
            <p className="text-[10px] uppercase tracking-widest text-slate-500 mb-1">Exportação</p>
            <p className="text-xs text-slate-300 font-medium">Backup Mensal pronto.</p>
            <ExportBackup data={data} currentMonth={currentMonth} onImport={setData} variant="link" />
          </div>
        </div>
      </aside>

      <main className="pb-32 lg:pb-8 lg:pl-72 px-4 md:px-8 pt-6 lg:pt-10 max-w-[1400px] mx-auto">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-10">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.2em] font-bold text-slate-500 mb-1 lg:hidden">
              <Calendar className="w-3 h-3" />
              Período
            </div>
            <div className="flex items-center justify-center sm:justify-start gap-4 p-1.5 bg-bg-card rounded-2xl border border-border-card shadow-sm w-fit mx-auto sm:mx-0">
              <button onClick={prevMonth} className="p-2 hover:bg-white/5 rounded-xl text-slate-400 hover:text-white transition-colors"><ChevronLeft className="w-5 h-5"/></button>
              <h1 className="text-xl font-bold text-white min-w-[160px] text-center tracking-tight capitalize">
                {format(currentMonth, "MMMM 'de' yyyy", { locale: ptBR })}
              </h1>
              <button onClick={nextMonth} className="p-2 hover:bg-white/5 rounded-xl text-slate-400 hover:text-white transition-colors"><ChevronRight className="w-5 h-5"/></button>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3">
            <ExportBackup data={data} currentMonth={currentMonth} onImport={setData} variant="compact" />
            <button 
              onClick={() => setIsFormOpen(true)}
              className="bg-brand text-white px-6 py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-brand-dark transition-all font-bold text-sm shadow-xl shadow-brand/20 active:scale-[0.98] flex-1 sm:flex-none"
            >
              <Plus className="w-5 h-5" />
              <span>Novo</span>
            </button>
          </div>
        </header>

        {/* Content Area */}
        <div className="space-y-8">
          <AnimatePresence mode="wait">
            {view === 'dashboard' && (
              <motion.div 
                key="dashboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
              >
                <SummaryCards 
                  records={allMonthlyRecords} 
                  currentMonth={currentMonth}
                  paymentMethods={data.paymentMethods}
                  previousBalance={previousBalance}
                />
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <DashboardCharts records={allMonthlyRecords} categories={data.categories} />
                  <div className="bg-bg-card p-6 rounded-2xl border border-border-card shadow-sm">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-bold text-white tracking-tight">Atividades Recentes</h3>
                      <button onClick={() => setView('transactions')} className="text-xs text-brand hover:underline font-medium">Ver todas</button>
                    </div>
                    <div className="space-y-3">
                      {allMonthlyRecords.slice(0, 5).map(record => (
                        <div key={record.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-white/[0.02] border border-transparent hover:border-white/5 transition-all">
                          <div className="flex items-center gap-4">
                            <div className={cn(
                              "w-10 h-10 rounded-xl flex items-center justify-center shadow-inner",
                              'transactionNumber' in record 
                                ? "bg-brand/10 text-brand" 
                                : (record.type === 'income' ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400")
                            )}>
                              {'transactionNumber' in record ? <CreditCard className="w-5 h-5"/> : (record.type === 'income' ? <TrendingUp className="w-5 h-5"/> : <ArrowDownCircle className="w-5 h-5"/>)}
                            </div>
                            <div>
                              <p className="font-bold text-sm text-white tracking-tight">
                                {'description' in record ? record.description : `Parcela ${record.installmentNumber}/${record.totalInstallments}`}
                              </p>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                                  {(data.categories || []).find(c => c.id === record.categoryId)?.name || record.categoryId}
                                </span>
                                <span className="text-slate-700">•</span>
                                <p className="text-[10px] text-slate-500 font-medium">{formatDate(record.date)}</p>
                              </div>
                            </div>
                          </div>
                          <span className={cn(
                            "font-mono font-bold text-sm tracking-tighter",
                            record.type === 'income' ? "text-emerald-400" : "text-rose-400"
                          )}>
                            {record.type === 'income' ? '+' : '-'}{formatCurrency(record.amount)}
                          </span>
                        </div>
                      ))}
                      {allMonthlyRecords.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-12 text-slate-600">
                          <List className="w-8 h-8 mb-3 opacity-20" />
                          <p className="text-sm font-medium">Nenhuma transação este mês.</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {view === 'transactions' && (
              <motion.div 
                key="transactions"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <TransactionList 
                  transactions={data.transactions}
                  installments={data.installments}
                  paymentMethods={data.paymentMethods}
                  categories={data.categories}
                  onDelete={deleteTransaction}
                  onRestore={restoreTransaction}
                  onDeleteInstallment={deleteInstallment}
                  onDeleteFutureInstallments={deleteFutureInstallments}
                  onRestoreInstallment={restoreInstallment}
                  currentMonth={currentMonth}
                />
              </motion.div>
            )}

            {view === 'config' && (
              <motion.div 
                key="config"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
              >
                <PaymentMethodManager 
                  methods={data.paymentMethods}
                  onAdd={addPaymentMethod}
                  onDelete={deletePaymentMethod}
                />
                <CategoryManager 
                  categories={data.categories}
                  onAdd={addCategory}
                  onDelete={deleteCategory}
                />
                <ExportBackup 
                  data={data}
                  currentMonth={currentMonth}
                  onImport={setData}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Modal Form */}
        <AnimatePresence>
          {isFormOpen && (
            <TransactionForm 
              onClose={() => setIsFormOpen(false)}
              onSave={(t) => {
                addTransaction(t);
                setIsFormOpen(false);
              }}
              paymentMethods={data.paymentMethods}
              categories={data.categories}
            />
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

function NavButton({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex flex-col lg:flex-row items-center gap-1 lg:gap-3 p-3 lg:w-full lg:px-4 lg:py-2.5 rounded-xl transition-all",
        active 
          ? "bg-white/10 text-white shadow-xl shadow-black/20" 
          : "text-slate-500 hover:text-white hover:bg-white/5"
      )}
    >
      <div className="shrink-0">{icon}</div>
      <span className="text-[10px] lg:text-sm font-bold lg:tracking-tight">{label}</span>
      {active && <div className="hidden lg:block ml-auto w-1.5 h-1.5 bg-brand rounded-full shadow-[0_0_8px_rgba(37,99,235,0.8)]" />}
    </button>
  );
}
