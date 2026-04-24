import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { formatCurrency } from '../lib/utils';

import { Category } from '../types';

interface Props {
  records: any[];
  categories: Category[];
}

const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899'];

export function DashboardCharts({ records, categories }: Props) {
  const expenses = records.filter(r => r.type === 'expense');

  const categoryData = expenses.reduce((acc: any[], curr) => {
    const category = (categories || []).find(c => c.id === curr.categoryId);
    const categoryName = category?.name || curr.categoryId;
    const existing = acc.find(a => a.name === categoryName);
    if (existing) {
      existing.value += curr.amount;
    } else {
      acc.push({ name: categoryName, value: curr.amount });
    }
    return acc;
  }, []);

  return (
    <div className="bg-bg-card p-6 rounded-2xl border border-border-card shadow-sm">
      <h3 className="text-lg font-bold text-white mb-6">Gastos por Categoria</h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={categoryData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={5}
              dataKey="value"
              stroke="none"
            >
              {categoryData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip 
              formatter={(value: number) => formatCurrency(value)}
              contentStyle={{ 
                backgroundColor: '#141414', 
                border: '1px solid rgba(255,255,255,0.1)', 
                borderRadius: '12px',
                color: '#fff'
              }}
              itemStyle={{ color: '#fff' }}
            />
            <Legend 
              verticalAlign="bottom" 
              height={36}
              formatter={(value: string) => <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">{value}</span>}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
