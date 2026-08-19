import React from 'react';
import { Building2, Zap, Flame, Wifi, Percent, DollarSign, SplitSquareVertical } from 'lucide-react';
import { FixedExpenseConfig } from '../types/pricing';
import { formatCurrency } from '../utils/formatters';

interface FixedExpensesSectionProps {
  fixedExpenses: FixedExpenseConfig;
  onChangeFixedExpenses: (config: FixedExpenseConfig) => void;
  calculatedFixedCost: number;
}

export const FixedExpensesSection: React.FC<FixedExpensesSectionProps> = ({
  fixedExpenses,
  onChangeFixedExpenses,
  calculatedFixedCost,
}) => {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400">
              <Building2 className="w-5 h-5" />
            </span>
            <h3 className="font-extrabold text-base sm:text-lg text-white">
              3. Despesas Fixas, Energia & Rateio
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Gás, energia elétrica, água, internet, MEI e ferramentas invisíveis que consom seu caixa.
          </p>
        </div>

        <div className="text-right self-start sm:self-auto">
          <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Despesas Rateadas</span>
          <span className="text-base sm:text-lg font-extrabold text-amber-400 font-mono-num">
            {formatCurrency(calculatedFixedCost)}
          </span>
        </div>
      </div>

      {/* Mode Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-4">
        <button
          type="button"
          onClick={() => onChangeFixedExpenses({ ...fixedExpenses, mode: 'percentage' })}
          className={`p-3 rounded-xl border text-left transition-all ${
            fixedExpenses.mode === 'percentage'
              ? 'bg-amber-950/30 border-amber-500/50 text-white'
              : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:text-slate-200'
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-bold">Porcentagem Simples (%)</span>
            <Percent className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-[11px] text-slate-400">
            Adiciona % sobre os custos de materiais e mão de obra (ex: 10% a 15%).
          </p>
        </button>

        <button
          type="button"
          onClick={() => onChangeFixedExpenses({ ...fixedExpenses, mode: 'fixed_value' })}
          className={`p-3 rounded-xl border text-left transition-all ${
            fixedExpenses.mode === 'fixed_value'
              ? 'bg-amber-950/30 border-amber-500/50 text-white'
              : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:text-slate-200'
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-bold">Valor Fixo por Lote (R$)</span>
            <DollarSign className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-[11px] text-slate-400">
            Custo fixo pré-determinado por receita/peça (ex: R$ 4,50 de gás e luz).
          </p>
        </button>

        <button
          type="button"
          onClick={() => onChangeFixedExpenses({ ...fixedExpenses, mode: 'monthly_apportionment' })}
          className={`p-3 rounded-xl border text-left transition-all ${
            fixedExpenses.mode === 'monthly_apportionment'
              ? 'bg-amber-950/30 border-amber-500/50 text-white'
              : 'bg-slate-950/50 border-slate-800 text-slate-400 hover:text-slate-200'
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-bold">Rateio Mensal Detalhado</span>
            <SplitSquareVertical className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-[11px] text-slate-400">
            Soma de todas as contas do mês dividida pela meta de vendas.
          </p>
        </button>
      </div>

      {/* Mode Controls Content */}
      <div className="mt-4 bg-slate-950/60 p-4 rounded-xl border border-slate-800/80">
        {fixedExpenses.mode === 'percentage' && (
          <div className="max-w-md">
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Percentual de Rateio sobre Custos Diretos (%)
            </label>
            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="1"
                  value={fixedExpenses.ratePercentage || 0}
                  onChange={(e) => onChangeFixedExpenses({ ...fixedExpenses, ratePercentage: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white font-mono-num font-bold focus:outline-none focus:border-amber-500"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-bold">%</span>
              </div>
              <div className="flex gap-1.5">
                {[5, 10, 15, 20].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => onChangeFixedExpenses({ ...fixedExpenses, ratePercentage: pct })}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold font-mono-num text-slate-300 transition-colors"
                  >
                    {pct}%
                  </button>
                ))}
              </div>
            </div>
            <p className="text-[11px] text-slate-400 mt-2">
              Padrão de mercado para artesanato e gastronomia: entre <strong>10%</strong> e <strong>15%</strong>.
            </p>
          </div>
        )}

        {fixedExpenses.mode === 'fixed_value' && (
          <div className="max-w-md">
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Valor Fixo de Despesas por Lote / Receita (R$)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">R$</span>
              <input
                type="number"
                min="0"
                step="0.5"
                value={fixedExpenses.directValuePerBatch || 0}
                onChange={(e) => onChangeFixedExpenses({ ...fixedExpenses, directValuePerBatch: parseFloat(e.target.value) || 0 })}
                placeholder="4,00"
                className="w-full pl-8 pr-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white font-mono-num font-bold focus:outline-none focus:border-amber-500"
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-2">
              Ideal quando você já tem a média de gás, forno ligado e produtos de limpeza por fornada.
            </p>
          </div>
        )}

        {fixedExpenses.mode === 'monthly_apportionment' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Total de Contas Fixas do Mês (R$)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">R$</span>
                <input
                  type="number"
                  min="0"
                  step="50"
                  value={fixedExpenses.monthlyBillsTotal || 0}
                  onChange={(e) => onChangeFixedExpenses({ ...fixedExpenses, monthlyBillsTotal: parseFloat(e.target.value) || 0 })}
                  placeholder="800,00"
                  className="w-full pl-8 pr-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white font-mono-num font-bold focus:outline-none focus:border-amber-500"
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Aluguel, energia, água, gás, internet, DAS MEI, ferramentas.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Estimativa de Lotes/Produtos produzidos no mês
              </label>
              <input
                type="number"
                min="1"
                step="1"
                value={fixedExpenses.estimatedMonthlyBatches || 1}
                onChange={(e) => onChangeFixedExpenses({ ...fixedExpenses, estimatedMonthlyBatches: parseInt(e.target.value) || 1 })}
                placeholder="40"
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white font-mono-num font-bold focus:outline-none focus:border-amber-500"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                Rateio por lote: <strong className="text-amber-400 font-mono-num">{formatCurrency(calculatedFixedCost)}</strong>
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
