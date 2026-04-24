import { Category, PaymentMethod } from './types';

export const CATEGORIES: Category[] = [
  { id: 'cat_alimentacao', name: 'Alimentação' },
  { id: 'cat_transporte', name: 'Transporte' },
  { id: 'cat_lazer', name: 'Lazer' },
  { id: 'cat_moradia', name: 'Moradia' },
  { id: 'cat_educacao', name: 'Educação' },
  { id: 'cat_saude', name: 'Saúde' },
  { id: 'cat_outros', name: 'Outros' }
];

export const INCOME_SOURCES = [
  'Salário',
  'Extra',
  'Freelance',
  'Investimentos',
  'Outros'
];

export const INITIAL_PAYMENT_METHODS: PaymentMethod[] = [
  { id: '1', name: 'Nubank', type: 'credit', closingDay: 5, dueDay: 12 },
  { id: '2', name: 'Bradesco', type: 'debit' },
  { id: '3', name: 'Itaú', type: 'debit' },
  { id: '4', name: 'Carrefour', type: 'credit', closingDay: 15, dueDay: 22 },
  { id: '5', name: 'Pix', type: 'pix' },
  { id: '6', name: 'Dinheiro', type: 'cash' }
];

export const MONTH_NAMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];
