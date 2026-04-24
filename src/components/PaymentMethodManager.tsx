import React, { useState } from 'react';
import { CreditCard, Plus, Trash2, ShieldCheck, HelpCircle } from 'lucide-react';
import { PaymentMethod, PaymentMethodType } from '../types';
import { cn } from '../lib/utils';
import { ConfirmModal } from './ConfirmModal';

interface Props {
  methods: PaymentMethod[];
  onAdd: (method: Omit<PaymentMethod, 'id'>) => void;
  onDelete: (id: string) => void;
}

export function PaymentMethodManager({ methods, onAdd, onDelete }: Props) {
  const [name, setName] = useState('');
  const [type, setType] = useState<PaymentMethodType>('credit');
  const [closingDay, setClosingDay] = useState('5');
  const [dueDay, setDueDay] = useState('12');

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    
    onAdd({
      name,
      type,
      closingDay: type === 'credit' ? parseInt(closingDay) : undefined,
      dueDay: type === 'credit' ? parseInt(dueDay) : undefined,
    });
    setName('');
  };

  const handleDeleteRequest = (id: string) => {
    setSelectedId(id);
    setConfirmOpen(true);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <ConfirmModal 
        isOpen={confirmOpen}
        title="Remover Meio de Pagamento?"
        message="Isso pode afetar a visualização de transações associadas a este meio."
        onConfirm={() => selectedId && onDelete(selectedId)}
        onCancel={() => setConfirmOpen(false)}
      />
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-bg-card p-6 rounded-2xl border border-border-card shadow-sm">
          <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
            <Plus className="w-5 h-5 text-brand" /> Adicionar Meio
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Nome do Banco / Cartão</label>
              <input 
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Nubank, Itaú..."
                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-brand text-white text-sm"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Tipo de Meio</label>
              <select 
                value={type}
                onChange={(e) => setType(e.target.value as PaymentMethodType)}
                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl outline-none focus:border-brand text-white text-sm appearance-none"
              >
                <option value="credit" className="bg-bg-card">Cartão de Crédito</option>
                <option value="debit" className="bg-bg-card">Débito em Conta</option>
                <option value="pix" className="bg-bg-card">Pix / Transferência</option>
                <option value="cash" className="bg-bg-card">Dinheiro vivo</option>
              </select>
            </div>

            {type === 'credit' && (
              <div className="grid grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Dia Fechamento</label>
                  <input 
                    type="number"
                    min="1"
                    max="31"
                    value={closingDay}
                    onChange={(e) => setClosingDay(e.target.value)}
                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-xl outline-none text-white text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Dia Vencimento</label>
                  <input 
                    type="number"
                    min="1"
                    max="31"
                    value={dueDay}
                    onChange={(e) => setDueDay(e.target.value)}
                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-xl outline-none text-white text-sm"
                  />
                </div>
              </div>
            )}

            <button type="submit" className="w-full py-3 bg-brand text-white rounded-xl font-bold hover:bg-brand-dark transition-all shadow-xl shadow-brand/20 mt-4">
              Configurar Meio
            </button>
          </form>
        </div>

        <div className="bg-bg-card p-5 rounded-xl border border-white/5 flex gap-4">
          <div className="w-10 h-10 bg-brand/10 rounded-full flex items-center justify-center shrink-0">
            <HelpCircle className="w-6 h-6 text-brand" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white mb-1">Dica de Gestão</h4>
            <p className="text-[10px] leading-relaxed text-slate-500">
              O <strong>dia de fechamento</strong> define o ciclo da fatura. Compras feitas após esse dia entram automaticamente na fatura do mês seguinte.
            </p>
          </div>
        </div>
      </div>

      <div className="lg:col-span-2">
        <div className="bg-bg-card p-6 rounded-2xl border border-border-card shadow-sm">
          <h3 className="text-lg font-bold text-white mb-6">Meios Disponíveis</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {methods.map(method => (
              <div key={method.id} className="relative group p-4 bg-white/[0.02] border border-white/5 rounded-2xl hover:border-brand transition-all overflow-hidden">
                <div className="flex items-center justify-between mb-6">
                   <div className={cn(
                    "w-12 h-12 rounded-xl flex items-center justify-center shadow-inner",
                    method.type === 'credit' ? "bg-brand/10 text-brand" : "bg-white/10 text-white"
                  )}>
                    <CreditCard className="w-6 h-6" />
                  </div>
                  <button 
                    onClick={() => handleDeleteRequest(method.id)}
                    className="p-2 text-slate-700 hover:text-rose-400 transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
                <div>
                  <h4 className="font-bold text-lg text-white tracking-tight">{method.name}</h4>
                  <p className="text-[10px] font-bold text-slate-500 tracking-widest uppercase mt-0.5">{method.type === 'credit' ? 'Cartão de Crédito' : method.type}</p>
                </div>
                {method.type === 'credit' && (
                  <div className="mt-5 pt-4 border-t border-white/5 flex justify-between">
                    <div className="text-[10px] font-bold text-slate-600">
                      FECHAMENTO: <span className="text-slate-400">DIA {method.closingDay}</span>
                    </div>
                    <div className="text-[10px] font-bold text-slate-600">
                      VENCIMENTO: <span className="text-slate-400">DIA {method.dueDay}</span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
