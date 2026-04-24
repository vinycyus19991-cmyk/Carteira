export type PaymentMethodType = 'credit' | 'debit' | 'pix' | 'cash';

export interface PaymentMethod {
  id: string;
  name: string;
  type: PaymentMethodType;
  closingDay?: number; // Only for credit
  dueDay?: number; // Only for credit
}

export interface Category {
  id: string;
  name: string;
  color?: string;
}

export type TransactionType = 'expense' | 'income';

export interface Transaction {
  id: string;
  date: string; // ISO string
  amount: number;
  paymentMethodId?: string;
  categoryId: string;
  description: string;
  type: TransactionType;
  isInstallment: boolean;
  totalInstallments?: number;
  parentId?: string; // If it's an installment, refers to the first one or a "template" transaction
  isDeleted?: boolean;
}

export interface Installment {
  id: string;
  transactionId: string;
  installmentNumber: number;
  totalInstallments: number;
  date: string;
  amount: number;
  status: 'pending' | 'paid' | 'deleted';
}

export interface FinanceData {
  transactions: Transaction[];
  installments: Installment[];
  paymentMethods: PaymentMethod[];
  categories: Category[];
}
