import React, { useState } from 'react';
import { Tag, Plus, Trash2, Palette } from 'lucide-react';
import { Category } from '../types';
import { cn } from '../lib/utils';
import { ConfirmModal } from './ConfirmModal';

interface Props {
  categories: Category[];
  onAdd: (category: Omit<Category, 'id'>) => void;
  onDelete: (id: string) => void;
}

export function CategoryManager({ categories, onAdd, onDelete }: Props) {
  const [name, setName] = useState('');
  
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    
    onAdd({ name });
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
        title="Remover Categoria?"
        message="Esta categoria não estará mais disponível para novos lançamentos. Os lançamentos antigos ainda manterão a referência."
        onConfirm={() => selectedId && onDelete(selectedId)}
        onCancel={() => setConfirmOpen(false)}
      />
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-bg-card p-6 rounded-2xl border border-border-card shadow-sm">
          <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
            <Tag className="w-5 h-5 text-brand" /> Nova Categoria
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Nome da Categoria</label>
              <input 
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Assinaturas, Mercado..."
                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-brand text-white text-sm"
              />
            </div>
            
            <button type="submit" className="w-full py-3 bg-brand text-white rounded-xl font-bold hover:bg-brand-dark transition-all shadow-xl shadow-brand/20 mt-4">
              Criar Categoria
            </button>
          </form>
        </div>
      </div>

      <div className="lg:col-span-2">
        <div className="bg-bg-card p-6 rounded-2xl border border-border-card shadow-sm">
          <h3 className="text-lg font-bold text-white mb-6">Categorias Ativas</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {categories.map(category => (
              <div key={category.id} className="group p-3 bg-white/[0.02] border border-white/5 rounded-xl hover:border-brand transition-all flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-brand" />
                  <span className="text-xs font-bold text-white tracking-tight">{category.name}</span>
                </div>
                <button 
                  onClick={() => handleDeleteRequest(category.id)}
                  className="p-1.5 text-slate-700 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
