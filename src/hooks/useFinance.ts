import { useState, useEffect } from 'react';
import { Transaction, Installment, PaymentMethod, Category, FinanceData } from '../types';
import { INITIAL_PAYMENT_METHODS, CATEGORIES } from '../constants';
import { addMonths, parseISO, format, startOfMonth } from 'date-fns';

export function useFinance() {
  const [data, setData] = useState<FinanceData>(() => {
    const saved = localStorage.getItem('finance_data');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          transactions: parsed.transactions || [],
          installments: parsed.installments || [],
          paymentMethods: parsed.paymentMethods || INITIAL_PAYMENT_METHODS,
          categories: parsed.categories || CATEGORIES,
        };
      } catch (e) {
        console.error("Failed to parse saved data", e);
      }
    }
    return {
      transactions: [],
      installments: [],
      paymentMethods: INITIAL_PAYMENT_METHODS,
      categories: CATEGORIES,
    };
  });

  useEffect(() => {
    localStorage.setItem('finance_data', JSON.stringify(data));
  }, [data]);

  const addPaymentMethod = (method: Omit<PaymentMethod, 'id'>) => {
    const newMethod: PaymentMethod = {
      ...method,
      id: crypto.randomUUID(),
    };
    setData(prev => ({
      ...prev,
      paymentMethods: [...prev.paymentMethods, newMethod],
    }));
  };

  const deletePaymentMethod = (id: string) => {
    setData(prev => ({
      ...prev,
      paymentMethods: prev.paymentMethods.filter(m => m.id !== id),
    }));
  };

  const addCategory = (category: Omit<Category, 'id'>) => {
    const newCategory: Category = {
      ...category,
      id: crypto.randomUUID(),
    };
    setData(prev => ({
      ...prev,
      categories: [...prev.categories, newCategory],
    }));
  };

  const deleteCategory = (id: string) => {
    setData(prev => ({
      ...prev,
      categories: prev.categories.filter(c => c.id !== id),
    }));
  };

  const addTransaction = (transaction: Omit<Transaction, 'id'>) => {
    const id = crypto.randomUUID();
    const newTransaction: Transaction = { ...transaction, id };

    let newInstallments: Installment[] = [];

    if (transaction.type === 'expense' && transaction.isInstallment && transaction.totalInstallments) {
      const amountPerInstallment = transaction.amount / transaction.totalInstallments;
      const purchaseDate = parseISO(transaction.date);
      let startDate = purchaseDate;

      // Check for credit card closing day to shift first installment
      if (transaction.paymentMethodId) {
        const method = data.paymentMethods.find(pm => pm.id === transaction.paymentMethodId);
        if (method?.type === 'credit' && method.closingDay && purchaseDate.getDate() > method.closingDay) {
          startDate = addMonths(purchaseDate, 1);
        }
      }

      for (let i = 0; i < transaction.totalInstallments; i++) {
        const installmentDate = addMonths(startDate, i);
        newInstallments.push({
          id: crypto.randomUUID(),
          transactionId: id,
          installmentNumber: i + 1,
          totalInstallments: transaction.totalInstallments,
          date: installmentDate.toISOString(),
          amount: amountPerInstallment,
          status: 'pending',
        });
      }
    }

    setData(prev => ({
      ...prev,
      transactions: [...prev.transactions, newTransaction],
      installments: [...prev.installments, ...newInstallments],
    }));
  };

  const deleteTransaction = (id: string) => {
    setData(prev => ({
      ...prev,
      transactions: prev.transactions.map(t => t.id === id ? { ...t, isDeleted: true } : t),
      installments: prev.installments.map(i => i.transactionId === id ? { ...i, status: 'deleted' as const } : i),
    }));
  };

  const restoreTransaction = (id: string) => {
    setData(prev => ({
      ...prev,
      transactions: prev.transactions.map(t => t.id === id ? { ...t, isDeleted: false } : t),
      installments: prev.installments.map(i => i.transactionId === id ? { ...i, status: 'pending' as const } : i),
    }));
  };

  const deleteInstallment = (id: string) => {
    setData(prev => ({
      ...prev,
      installments: prev.installments.map(i => i.id === id ? { ...i, status: 'deleted' as const } : i),
    }));
  };

  const deleteFutureInstallments = (id: string) => {
    setData(prev => {
      const target = prev.installments.find(i => i.id === id);
      if (!target) return prev;
      
      return {
        ...prev,
        installments: prev.installments.map(i => 
          (i.transactionId === target.transactionId && i.installmentNumber >= target.installmentNumber)
            ? { ...i, status: 'deleted' as const } 
            : i
        ),
      };
    });
  };

  const restoreInstallment = (id: string) => {
    setData(prev => ({
      ...prev,
      installments: prev.installments.map(i => i.id === id ? { ...i, status: 'pending' as const } : i),
    }));
  };

  const updateTransaction = (id: string, updated: Partial<Transaction>) => {
    // For simplicity, if transaction details change, we might need to recreate installments.
    // In a real app, this would be more complex.
    // For now, let's just update the main record.
    setData(prev => ({
      ...prev,
      transactions: prev.transactions.map(t => t.id === id ? { ...t, ...updated } : t),
    }));
  };

  return {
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
  };
}
