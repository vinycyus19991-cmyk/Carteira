import React, { useState, useMemo } from 'react';
import { RefreshCcw, Search, Filter, Trash2, Edit3, CreditCard, ArrowUpCircle, ArrowDownCircle, ChevronDown, Lock } from 'lucide-react';
import { Transaction, Installment, PaymentMethod, Category } from '../types';
import { formatCurrency, formatDate, cn } from '../lib/utils';
import { ConfirmModal } from './ConfirmModal';

interface Props {
  transactions: Transaction[];
  installments: Installment[];
  paymentMethods: PaymentMethod[];
  categories: Category[];
  onDelete: (id: string) => void;
  onRestore: (id: string) => void;
  onDeleteInstallment: (id: string) => void;
  onDeleteFutureInstallments: (id: string) => void;
  onRestoreInstallment: (id: string) => void;
  currentMonth: Date;
}

export function TransactionList({ 
  transactions, 
  installments, 
  paymentMethods, 
  categories,
  onDelete, 
  onRestore,
  onDeleteInstallment,
  onDeleteFutureInstallments,
  onRestoreInstallment,
  currentMonth 
}: Props) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [methodFilter, setMethodFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [showDeleted, setShowDeleted] = useState(false);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<{id: string, type: 'transaction' | 'installment'} | null>(null);

  // We show both standalone transactions (non-installment expenses + all income)
  // AND monthly installments.
  const filteredRecords = useMemo(() => {
    // 1. Get all monthly occurrences
    const monthYear = currentMonth.getMonth() + '-' + currentMonth.getFullYear();
    
    const monthlyInstallments = installments.filter(i => {
      const d = new Date(i.date);
      const isMonth = d.getMonth() + '-' + d.getFullYear() === monthYear;
      return isMonth && (showDeleted ? i.status === 'deleted' : i.status !== 'deleted');
    });

    const monthlyTransactions = transactions.filter(t => {
      if (t.isInstallment && t.type === 'expense') return false; // Handled by installments list
      const d = new Date(t.date);
      const isMonth = d.getMonth() + '-' + d.getFullYear() === monthYear;
      return isMonth && (showDeleted ? t.isDeleted : !t.isDeleted);
    });

    const combined = [...monthlyTransactions.map(t => ({ ...t, recordType: 'transaction' })), 
                      ...monthlyInstallments.map(i => {
                        const parent = transactions.find(t => t.id === i.transactionId);
                        return {
                          ...i,
                          recordType: 'installment',
                          description: parent?.description || 'Parcela',
                          categoryId: parent?.categoryId || 'Outros',
                          paymentMethodId: parent?.paymentMethodId,
                          type: 'expense' as const
                        };
                      })];

    return combined.filter(r => {
      const category = (categories || []).find(c => c.id === r.categoryId);
      const categoryName = category?.name || r.categoryId;
      const matchesSearch = r.description.toLowerCase().includes(search.toLowerCase()) ||
                          categoryName.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = categoryFilter === 'all' || r.categoryId === categoryFilter;
      const matchesType = typeFilter === 'all' || r.type === typeFilter;
      
      const methodId = (r as any).paymentMethodId;
      const matchesMethod = methodFilter === 'all' || methodId === methodFilter;

      return matchesSearch && matchesCategory && matchesType && matchesMethod;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  }, [transactions, installments, paymentMethods, currentMonth, search, categoryFilter, methodFilter, typeFilter, showDeleted]);

  // Aggregate by category
  const categorySummary = useMemo(() => {
    const summary: Record<string, number> = {};
    filteredRecords.forEach(r => {
      if (r.type === 'expense') {
        summary[r.categoryId] = (summary[r.categoryId] || 0) + r.amount;
      }
    });
    return Object.entries(summary).sort((a, b) => b[1] - a[1]);
  }, [filteredRecords]);

  const handleDeleteRequest = (id: string, type: 'transaction' | 'installment') => {
    setSelectedItem({ id, type });
    setConfirmOpen(true);
  };

  const handleConfirmAction = () => {
    if (!selectedItem) return;
    if (showDeleted) {
      if (selectedItem.type === 'transaction') onRestore(selectedItem.id);
      else onRestoreInstallment(selectedItem.id);
    } else {
      if (selectedItem.type === 'transaction') onDelete(selectedItem.id);
      else onDeleteInstallment(selectedItem.id);
    }
  };

  return (
    <div className="space-y-6">
      <ConfirmModal 
        isOpen={confirmOpen}
        title={showDeleted ? "Restaurar Lançamento?" : "Excluir Lançamento?"}
        message={showDeleted ? "O registro voltará a aparecer nos seus relatórios mensais." : "O registro será movido para a lixeira e poderá ser restaurado depois."}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmOpen(false)}
        secondaryAction={(!showDeleted && selectedItem?.type === 'installment') ? {
          label: "Excluir este e os próximos",
          onClick: () => selectedItem && onDeleteFutureInstallments(selectedItem.id)
        } : undefined}
      />

      {/* Filters Bar */}
      <div className="bg-bg-card p-5 rounded-2xl border border-border-card shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input 
              type="text"
              placeholder="Buscar por descrição ou categoria..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-brand transition-all text-sm text-white"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0">
             <button 
              onClick={() => setShowDeleted(!showDeleted)}
              className={cn(
                "px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all",
                showDeleted ? "bg-brand text-white" : "bg-white/5 text-slate-500 border border-white/10 hover:text-slate-300"
              )}
            >
              {showDeleted ? "Lixeira Ativa" : "Lixeira"}
            </button>
             <select 
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-xs font-bold text-slate-400 outline-none focus:border-brand"
            >
              <option value="all">TODAS CATEGORIAS</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name.toUpperCase()}</option>)}
            </select>
            <select 
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-xs font-bold text-slate-400 outline-none focus:border-brand"
            >
              <option value="all">TODOS MEIOS</option>
              {paymentMethods.map(m => <option key={m.id} value={m.id}>{m.name.toUpperCase()}</option>)}
            </select>
          </div>
        </div>
        
        {/* Category Summary Bar */}
        <div className="pt-4 border-t border-white/5">
           <div className="flex flex-wrap gap-3">
             {categorySummary.length > 0 ? (
               categorySummary.map(([cat, total]) => {
                 const category = (categories || []).find(c => c.id === cat);
                 return (
                  <div key={cat} className="bg-white/[0.03] border border-white/5 px-3 py-1.5 rounded-lg flex items-center gap-2">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">{category?.name || cat}</span>
                    <span className="text-xs font-bold text-rose-400 font-mono tracking-tighter">{formatCurrency(total)}</span>
                  </div>
                 );
               })
             ) : (
               <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">Nenhum gasto registrado nos filtros atuais</p>
             )}
           </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-white/5">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{filteredRecords.length} lançamentos {showDeleted ? 'na lixeira' : 'encontrados'}</span>
          <div className="flex items-center gap-4">
             <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Total Gastos:</span>
             <span className="text-sm font-bold text-rose-400 font-mono tracking-tighter">
               {formatCurrency(filteredRecords.filter(r => r.type === 'expense').reduce((acc, curr) => acc + curr.amount, 0))}
             </span>
          </div>
        </div>
      </div>

      {/* List */}
      <div className="bg-bg-card rounded-2xl border border-border-card shadow-sm overflow-hidden">
        {/* Desktop Table - Hidden on Mobile */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5">
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">Data</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">Descrição</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">Categoria</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">Meio</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 text-right">Valor</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredRecords.map((record: any) => {
                const method = paymentMethods.find(m => m.id === record.paymentMethodId);
                return (
                  <tr key={record.id} className={cn("transition-colors group", showDeleted ? "opacity-60 grayscale-[0.5]" : "hover:bg-white/[0.02]")}>
                    <td className="px-6 py-4 text-xs font-medium text-slate-400 whitespace-nowrap uppercase tracking-tighter">{formatDate(record.date)}</td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-white tracking-tight">{record.description}</span>
                        {record.recordType === 'installment' && (
                          <span className="text-[10px] text-brand font-bold uppercase tracking-widest mt-0.5">
                            Parcela {record.installmentNumber}/{record.totalInstallments}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "px-2 py-0.5 rounded text-[10px] font-bold tracking-wider",
                        record.type === 'income' ? "bg-emerald-500/10 text-emerald-400" : "bg-brand/10 text-brand"
                      )}>
                        {((categories || []).find(c => c.id === record.categoryId)?.name || record.categoryId).toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs font-medium text-slate-400">
                      {method ? (
                        <div className="flex items-center gap-2">
                          <CreditCard className="w-3.5 h-3.5 opacity-50" />
                          {method.name}
                        </div>
                      ) : '-'}
                    </td>
                    <td className={cn(
                      "px-6 py-4 text-sm font-bold font-mono text-right tracking-tighter",
                      record.type === 'income' ? "text-emerald-400" : "text-rose-400"
                    )}>
                      {record.type === 'income' ? '+' : '-'}{formatCurrency(record.amount)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => handleDeleteRequest(record.id, record.recordType)}
                        className={cn(
                          "p-2 transition-all",
                          showDeleted ? "text-emerald-400 hover:text-emerald-300" : "text-slate-600 hover:text-rose-400"
                        )}
                        title={showDeleted ? "Restaurar" : "Excluir"}
                      >
                        {showDeleted ? <RefreshCcw className="w-4 h-4" /> : <Trash2 className="w-4 h-4" />}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile View - Cards */}
        <div className="md:hidden divide-y divide-white/5">
          {filteredRecords.map((record: any) => {
            const method = paymentMethods.find(m => m.id === record.paymentMethodId);
            return (
              <div key={record.id} className={cn("p-4 space-y-3", showDeleted && "opacity-60")}>
                <div className="flex justify-between items-start">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{formatDate(record.date)}</span>
                    <span className="text-sm font-bold text-white mt-1">{record.description}</span>
                    {record.recordType === 'installment' && (
                       <span className="text-[10px] text-brand font-bold uppercase tracking-widest mt-1">
                        Parcela {record.installmentNumber}/{record.totalInstallments}
                      </span>
                    )}
                  </div>
                  <div className={cn(
                    "text-sm font-bold font-mono tracking-tighter",
                    record.type === 'income' ? "text-emerald-400" : "text-rose-400"
                  )}>
                    {record.type === 'income' ? '+' : '-'}{formatCurrency(record.amount)}
                  </div>
                </div>
                
                <div className="flex items-center justify-between pt-2">
                  <div className="flex gap-2">
                    <span className={cn(
                      "px-2 py-0.5 rounded text-[8px] font-bold tracking-wider",
                      record.type === 'income' ? "bg-emerald-500/10 text-emerald-400" : "bg-brand/10 text-brand"
                    )}>
                      {((categories || []).find(c => c.id === record.categoryId)?.name || record.categoryId).toUpperCase()}
                    </span>
                    {method && (
                      <span className="flex items-center gap-1 text-[8px] font-bold text-slate-500 uppercase">
                        <CreditCard className="w-2.5 h-2.5" />
                        {method.name}
                      </span>
                    )}
                  </div>
                  <button 
                    onClick={() => handleDeleteRequest(record.id, record.recordType)}
                    className={cn(
                      "p-1 px-3 rounded-lg text-[10px] font-bold uppercase transition-all",
                      showDeleted ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"
                    )}
                  >
                    {showDeleted ? 'Restaurar' : 'Excluir'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {filteredRecords.length === 0 && (
          <div className="px-6 py-16 text-center text-slate-600">
            <Search className="w-10 h-10 mx-auto mb-4 opacity-10" />
            <p className="text-sm font-medium">{showDeleted ? 'Lixeira vazia' : 'Nenhum registro encontrado.'}</p>
          </div>
        )}
      </div>

    </div>
  );

  function handleRestoreRequest(record: any) {
    setSelectedItem({ id: record.id, type: record.recordType });
    setConfirmOpen(true);
  }
}
