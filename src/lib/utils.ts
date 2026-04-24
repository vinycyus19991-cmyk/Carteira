import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, parseISO, addMonths, setDate, isAfter, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export function formatDate(dateStr: string) {
  return format(parseISO(dateStr), 'dd/MM/yyyy');
}

/**
 * Calculates which billing month a transaction belongs to.
 * Returns a date object representing the first day of that billing month.
 */
export function getBillingMonth(purchaseDate: Date, closingDay: number): Date {
  const day = purchaseDate.getDate();
  
  if (day > closingDay) {
    // Falls into the next month's bill
    return startOfMonth(addMonths(purchaseDate, 1));
  }
  
  // Falls into the current month's bill
  return startOfMonth(purchaseDate);
}

export function getTransactionsForMonth(transactions: any[], month: Date) {
  const start = startOfMonth(month);
  const end = endOfMonth(month);
  
  return transactions.filter(t => {
    const d = parseISO(t.date);
    return isWithinInterval(d, { start, end });
  });
}
