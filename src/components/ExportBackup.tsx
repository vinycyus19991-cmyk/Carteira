import React, { useRef } from 'react';
import { Upload, Check, FileJson, FileText } from 'lucide-react';
import { FinanceData } from '../types';
import { formatCurrency, formatDate, cn } from '../lib/utils';
import { format, startOfMonth, endOfMonth, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface Props {
  data: FinanceData;
  currentMonth: Date;
  onImport?: (data: FinanceData) => void;
  variant?: 'full' | 'compact' | 'link';
}

export function ExportBackup({ data, currentMonth, onImport, variant = 'full' }: Props) {
  const [copied, setCopied] = React.useState(false);
  const [imported, setImported] = React.useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const generateReport = () => {
    const monthLabel = format(currentMonth, "MMMM 'de' yyyy", { locale: ptBR }).toUpperCase();
    const monthYear = currentMonth.getMonth() + '-' + currentMonth.getFullYear();
    
    const monthlyInstallments = data.installments.filter(i => {
      const d = parseISO(i.date);
      return d.getMonth() + '-' + d.getFullYear() === monthYear && i.status !== 'deleted';
    });

    const monthlyTransactions = data.transactions.filter(t => {
      if (t.isInstallment && t.type === 'expense') return false;
      const d = parseISO(t.date);
      return d.getMonth() + '-' + d.getFullYear() === monthYear && !t.isDeleted;
    });

    const income = monthlyTransactions.filter(t => t.type === 'income');
    const expenses = [
      ...monthlyTransactions.filter(t => t.type === 'expense'),
      ...monthlyInstallments.map(i => {
        const parent = data.transactions.find(t => t.id === i.transactionId);
        return {
          ...i,
          description: `Parcela ${i.installmentNumber}/${i.totalInstallments} - ${parent?.description || 'Gasto'}`,
          type: 'expense'
        };
      })
    ];

    const totalIncome = income.reduce((acc, curr) => acc + curr.amount, 0);
    const totalExpenses = expenses.reduce((acc, curr) => acc + curr.amount, 0);
    const balance = totalIncome - totalExpenses;

    let report = `RELATÓRIO FINANCEIRO - ${monthLabel}\n`;
    report += `==========================================\n\n`;
    report += `RESUMO FINANCEIRO:\n`;
    report += `Total Receitas: ${formatCurrency(totalIncome)}\n`;
    report += `Total Gastos:   ${formatCurrency(totalExpenses)}\n`;
    report += `Saldo do Mês:   ${formatCurrency(balance)}\n\n`;

    report += `LISTAGEM DE TRANSAÇÕES:\n`;
    [...income, ...expenses]
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .forEach(t => {
        const dateStr = formatDate(t.date);
        const prefix = t.type === 'income' ? '[+]' : '[-]';
        report += `${dateStr} | ${prefix} ${t.description.padEnd(30)} | ${formatCurrency(t.amount).padStart(12)}\n`;
      });

    return report;
  };

  const exportJSON = () => {
    const backup = JSON.stringify(data, null, 2);
    const blob = new Blob([backup], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const date = new Date().toISOString().split('T')[0];
    
    link.href = url;
    link.download = `finance_backup_${date}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onImport) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const importedData = JSON.parse(event.target?.result as string);
        if (typeof importedData === 'object' && importedData !== null) {
          // Sanitize data
          const sanitized: FinanceData = {
            transactions: Array.isArray(importedData.transactions) ? importedData.transactions : [],
            installments: Array.isArray(importedData.installments) ? importedData.installments : [],
            paymentMethods: Array.isArray(importedData.paymentMethods) ? importedData.paymentMethods : data.paymentMethods,
            categories: Array.isArray(importedData.categories) ? importedData.categories : data.categories,
          };
          onImport(sanitized);
          setImported(true);
          setTimeout(() => setImported(false), 3000);
        } else {
          alert('Arquivo de backup inválido.');
        }
      } catch (err) {
        alert('Erro ao ler o arquivo de backup.');
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const copyToClipboard = () => {
    const text = generateReport();
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (variant === 'link') {
    return (
      <button 
        onClick={copyToClipboard}
        className="mt-2 text-xs text-brand hover:underline flex items-center gap-1.5 font-bold uppercase tracking-wider"
      >
        {copied ? <Check className="w-3 h-3" /> : <FileText className="w-3 h-3" />}
        {copied ? 'Copiado!' : 'Copiar Relatório'}
      </button>
    );
  }

  if (variant === 'compact') {
    return (
      <div className="flex items-center gap-2">
        <input 
          type="file" 
          accept=".json" 
          className="hidden" 
          ref={fileInputRef}
          onChange={handleImport}
        />
        <button 
          onClick={exportJSON}
          className="p-2.5 bg-white/5 border border-white/10 text-slate-400 rounded-xl hover:border-brand hover:text-white transition-all shadow-sm"
          title="Baixar Backup (JSON)"
        >
          <FileJson className="w-5 h-5" />
        </button>
        <button 
          onClick={() => fileInputRef.current?.click()}
          className={cn(
            "p-2.5 border rounded-xl transition-all shadow-sm",
            imported 
              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" 
              : "bg-white/5 border-white/10 text-slate-400 hover:border-brand hover:text-white"
          )}
          title="Importar Backup"
        >
          {imported ? <Check className="w-5 h-5" /> : <Upload className="w-5 h-5" />}
        </button>
      </div>
    );
  }

  return (
    <div className="bg-bg-card p-6 rounded-2xl border border-border-card shadow-sm space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-white tracking-tight uppercase">Gerenciamento de Dados</h3>
        <span className="text-[10px] font-bold text-brand bg-brand/10 px-2 py-0.5 rounded tracking-widest uppercase">Segurança</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-3">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Exportação</p>
          <div className="flex flex-col gap-2">
            <button 
              onClick={exportJSON}
              className="flex items-center gap-2 px-4 py-3 bg-brand/10 border border-brand/20 text-brand rounded-xl text-xs font-bold hover:bg-brand hover:text-white transition-all w-full"
            >
              <FileJson className="w-4 h-4" />
              BAIXAR BACKUP (JSON)
            </button>
            <button 
              onClick={copyToClipboard}
              className={cn(
                "flex items-center gap-2 px-4 py-3 rounded-xl text-xs font-bold transition-all border w-full",
                copied 
                  ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" 
                  : "bg-white/5 border-white/10 text-slate-400 hover:border-brand hover:text-white"
              )}
            >
              {copied ? <Check className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
              {copied ? 'COPIADO!' : 'RELATÓRIO TXT'}
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Restauração</p>
          <div>
            <input 
              type="file" 
              accept=".json" 
              className="hidden" 
              ref={fileInputRef}
              onChange={handleImport}
            />
            <button 
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                "flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-xs font-bold transition-all border w-full h-full min-h-[92px]",
                imported
                  ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                  : "bg-white/5 border-white/10 text-slate-400 hover:border-brand hover:text-white"
              )}
            >
              <div className="flex flex-col items-center gap-1">
                {imported ? <Check className="w-5 h-5" /> : <Upload className="w-5 h-5" />}
                <span>{imported ? 'DADOS RESTAURADOS!' : 'IMPORTAR BACKUP'}</span>
              </div>
            </button>
          </div>
        </div>

        <div className="hidden md:block space-y-2 p-4 bg-white/[0.02] border border-white/5 rounded-xl">
          <p className="text-[10px] font-bold text-slate-400 uppercase">Dica de Segurança</p>
          <p className="text-[10px] leading-relaxed text-slate-500">
            O backup em JSON contém todos os seus dados. Salve este arquivo para recuperar suas informações se precisar formatar o dispositivo ou trocar de navegador.
          </p>
        </div>
      </div>
    </div>
  );
}
