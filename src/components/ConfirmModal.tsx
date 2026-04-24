import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertCircle, X } from 'lucide-react';
import { cn } from '../lib/utils';

interface Props {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  secondaryAction?: {
    label: string;
    onClick: () => void;
  };
}

export function ConfirmModal({ isOpen, title, message, onConfirm, onCancel, secondaryAction }: Props) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCancel}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />
          <motion.div 
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            className="relative bg-bg-card w-full max-w-sm rounded-3xl shadow-2xl border border-white/10 p-6 text-center"
          >
            <div className="w-16 h-16 bg-rose-500/10 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-8 h-8" />
            </div>
            
            <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
            <p className="text-sm text-slate-500 leading-relaxed mb-8">
              {message}
            </p>
            
            <div className={cn("flex flex-col gap-3", !secondaryAction && "flex-row")}>
              {secondaryAction && (
                <button 
                  onClick={() => {
                    secondaryAction.onClick();
                    onCancel();
                  }}
                  className="w-full py-3 bg-brand text-white rounded-xl font-bold hover:bg-brand-dark transition-all"
                >
                  {secondaryAction.label}
                </button>
              )}
              <button 
                onClick={() => {
                  onConfirm();
                  onCancel();
                }}
                className={cn(
                  "py-3 rounded-xl font-bold transition-all",
                  secondaryAction 
                    ? "w-full bg-rose-500/10 text-rose-500 border border-rose-500/20" 
                    : "flex-1 bg-rose-500 text-white shadow-xl shadow-rose-900/20"
                )}
              >
                {secondaryAction ? "Excluir apenas esta parcela" : "Excluir"}
              </button>
              <button 
                onClick={onCancel}
                className={cn(
                  "py-3 bg-white/5 text-slate-300 rounded-xl font-bold hover:bg-white/10 transition-all",
                  !secondaryAction && "flex-1"
                )}
              >
                Cancelar
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
