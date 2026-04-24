import React, { useState } from 'react';
import { X, Calendar, DollarSign, Tag, CreditCard, Type } from 'lucide-react';
import { motion } from 'motion/react';
import { PaymentMethod, Transaction, Category } from '../types';
import { CATEGORIES, INCOME_SOURCES } from '../constants';
import { cn } from '../lib/utils';

interface Props {
  onClose: () => void;
  onSave: (transaction: Omit<Transaction, 'id'>) => void;
  paymentMethods: PaymentMethod[];
  categories: Category[];
}

export function TransactionForm({ onClose, onSave, paymentMethods, categories }: Props) {
  const [type, setType] = useState<'expense' | 'income'>('expense');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [amount, setAmount] = useState('');
  const [paymentMethodId, setPaymentMethodId] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '');
  const [description, setDescription] = useState('');
  const [isInstallment, setIsInstallment] = useState(false);
  const [installmentsCount, setInstallmentsCount] = useState('2');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || (type === 'expense' && !paymentMethodId)) return;

    onSave({
      date: new Date(date + 'T12:00:00').toISOString(),
      amount: parseFloat(amount),
      paymentMethodId: type === 'expense' ? paymentMethodId : undefined,
      categoryId: categoryId,
      description: description || (type === 'income' ? 'Receita' : 'Gasto'),
      type,
      isInstallment: type === 'expense' ? isInstallment : false,
      totalInstallments: isInstallment ? parseInt(installmentsCount) : undefined
    });
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-md"
      />
      <motion.div 
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        className="relative bg-bg-card w-full max-w-lg rounded-3xl shadow-2xl border border-white/10 overflow-hidden max-h-[90vh] flex flex-col"
      >
        <div className="p-5 sm:p-6 border-b border-white/5 flex items-center justify-between shrink-0">
          <h2 className="text-xl font-bold text-white tracking-tight">Novo Lançamento</h2>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full transition-colors text-slate-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-8 space-y-5 sm:space-y-6 overflow-y-auto">
          {/* Type Toggle */}
          <div className="flex bg-white/5 p-1.5 rounded-2xl border border-white/5">
            <button 
              type="button"
              onClick={() => setType('expense')}
              className={cn(
                "flex-1 py-2.5 rounded-xl text-sm font-bold tracking-tight transition-all",
                type === 'expense' ? "bg-red-500 text-white shadow-xl shadow-red-900/20" : "text-slate-500 hover:text-slate-300"
              )}
            >
              Despesa
            </button>
            <button 
              type="button"
              onClick={() => setType('income')}
              className={cn(
                "flex-1 py-2.5 rounded-xl text-sm font-bold tracking-tight transition-all",
                type === 'income' ? "bg-emerald-500 text-white shadow-xl shadow-emerald-900/20" : "text-slate-500 hover:text-slate-300"
              )}
            >
              Receita
            </button>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 ml-1">Data</label>
              <div className="relative">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                <input 
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-2xl focus:outline-none focus:border-brand transition-all text-white text-sm"
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 ml-1">Valor</label>
              <div className="relative">
                <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                <input 
                  type="number"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0,00"
                  className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-2xl focus:outline-none focus:border-brand transition-all text-white text-sm font-mono"
                  required
                />
              </div>
            </div>
          </div>

          {type === 'expense' && (
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 ml-1">Meio de Pagamento</label>
              <div className="relative">
                <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                <select 
                  value={paymentMethodId}
                  onChange={(e) => setPaymentMethodId(e.target.value)}
                  className="w-full pl-12 pr-10 py-3 bg-white/5 border border-white/10 rounded-2xl focus:outline-none focus:border-brand transition-all appearance-none text-white text-sm font-medium"
                  required={type === 'expense'}
                >
                  <option value="" className="bg-bg-card">Selecionar Meio</option>
                  {paymentMethods.map(m => (
                    <option key={m.id} value={m.id} className="bg-bg-card">{m.name} ({m.type.toUpperCase()})</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 ml-1">Categoria / Fonte</label>
            <div className="relative">
              <Tag className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
              <select 
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full pl-12 pr-10 py-3 bg-white/5 border border-white/10 rounded-2xl focus:outline-none focus:border-brand transition-all appearance-none text-white text-sm font-medium"
              >
                {type === 'expense' ? (
                  categories.map(c => (
                    <option key={c.id} value={c.id} className="bg-bg-card">{c.name.toUpperCase()}</option>
                  ))
                ) : (
                  INCOME_SOURCES.map(c => (
                    <option key={c} value={c} className="bg-bg-card">{c.toUpperCase()}</option>
                  ))
                )}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 ml-1">Descrição</label>
            <div className="relative">
              <Type className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
              <input 
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ex: Almoço, Supermercado..."
                className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-2xl focus:outline-none focus:border-brand transition-all text-white text-sm font-medium"
              />
            </div>
          </div>

          {type === 'expense' && (
            <div className="flex items-center justify-between p-5 bg-white/[0.02] rounded-2xl border border-white/5">
              <div className="flex items-center gap-3">
                <input 
                  type="checkbox"
                  id="installment"
                  checked={isInstallment}
                  onChange={(e) => setIsInstallment(e.target.checked)}
                  className="w-5 h-5 rounded-lg border-white/10 bg-white/5 text-brand focus:ring-brand"
                />
                <label htmlFor="installment" className="text-sm font-bold text-slate-300 cursor-pointer">Compra Parcelada?</label>
              </div>
              {isInstallment && (
                <div className="flex items-center gap-3">
                  <input 
                    type="number"
                    min="2"
                    max="48"
                    value={installmentsCount}
                    onChange={(e) => setInstallmentsCount(e.target.value)}
                    className="w-16 px-3 py-1.5 bg-white/5 border border-white/10 rounded-xl text-sm text-center text-white font-bold"
                  />
                  <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">vezes</span>
                </div>
              )}
            </div>
          )}

          <button 
            type="submit"
            className="w-full py-4 bg-brand text-white rounded-2xl font-bold tracking-tight hover:bg-brand-dark transition-all shadow-2xl shadow-brand/20 active:scale-[0.98] text-lg"
          >
            Confirmar Lançamento
          </button>
        </form>
      </motion.div>
    </div>
  );
}
