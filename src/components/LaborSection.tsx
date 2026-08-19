import React from 'react';
import { Clock, Users, DollarSign, Calculator, HelpCircle } from 'lucide-react';
import { LaborConfig } from '../types/pricing';
import { formatCurrency } from '../utils/formatters';

interface LaborSectionProps {
  labor: LaborConfig;
  onChangeLabor: (labor: LaborConfig) => void;
  calculatedLaborCost: number;
}

export const LaborSection: React.FC<LaborSectionProps> = ({
  labor,
  onChangeLabor,
  calculatedLaborCost,
}) => {
  const isSalaryMode = labor.mode === 'salary';

  // Calculated hourly rate from salary
  const monthlyHours = Math.max(1, (labor.workingDaysPerMonth || 22) * (labor.workingHoursPerDay || 8));
  const hourlyRateFromSalary = (labor.desiredSalary || 0) / monthlyHours;
  const effectiveHourlyRate = isSalaryMode ? hourlyRateFromSalary : (labor.directHourlyRate || 0);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-violet-500/10 text-violet-400">
              <Clock className="w-5 h-5" />
            </span>
            <h3 className="font-extrabold text-base sm:text-lg text-white">
              2. Mão de Obra & Tempo Gasto
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Nunca trabalhe de graça! Calcule o valor justo da sua hora de dedicação.
          </p>
        </div>

        <div className="text-right self-start sm:self-auto">
          <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Mão de Obra</span>
          <span className="text-base sm:text-lg font-extrabold text-violet-400 font-mono-num">
            {formatCurrency(calculatedLaborCost)}
          </span>
        </div>
      </div>

      {/* Mode Switcher: Salário Pretendido vs Valor/Hora Direto */}
      <div className="mt-4 flex items-center gap-2 p-1 bg-slate-950 rounded-xl border border-slate-800 max-w-md">
        <button
          type="button"
          onClick={() => onChangeLabor({ ...labor, mode: 'salary' })}
          className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all ${
            isSalaryMode
              ? 'bg-violet-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Baseado em Salário Mensal Desejado
        </button>
        <button
          type="button"
          onClick={() => onChangeLabor({ ...labor, mode: 'hourly_rate' })}
          className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all ${
            !isSalaryMode
              ? 'bg-violet-600 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Valor por Hora Direto (R$/h)
        </button>
      </div>

      {/* Inputs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mt-4">
        {/* Left Column: Hourly Rate Configuration */}
        <div className="md:col-span-6 bg-slate-950/60 p-4 rounded-xl border border-slate-800/80">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-300 block mb-3">
            {isSalaryMode ? 'Definição da Remuneração Mensal' : 'Valor da Hora Técnica'}
          </span>

          {isSalaryMode ? (
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  Salário Líquido que você quer receber por mês
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">
                    R$
                  </span>
                  <input
                    type="number"
                    step="50"
                    min="0"
                    value={labor.desiredSalary || ''}
                    onChange={(e) => onChangeLabor({ ...labor, desiredSalary: parseFloat(e.target.value) || 0 })}
                    placeholder="3.000,00"
                    className="w-full pl-8 pr-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white font-mono-num font-bold focus:outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 mb-1">Dias trabalhados/mês</label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    value={labor.workingDaysPerMonth || 22}
                    onChange={(e) => onChangeLabor({ ...labor, workingDaysPerMonth: parseInt(e.target.value) || 22 })}
                    className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded text-xs text-white font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 mb-1">Horas por dia</label>
                  <input
                    type="number"
                    min="1"
                    max="24"
                    value={labor.workingHoursPerDay || 8}
                    onChange={(e) => onChangeLabor({ ...labor, workingHoursPerDay: parseInt(e.target.value) || 8 })}
                    className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded text-xs text-white font-mono-num"
                  />
                </div>
              </div>

              <div className="p-2.5 bg-violet-950/30 border border-violet-500/20 rounded-lg text-xs text-slate-300 flex items-center justify-between">
                <span>Valor Calculado da sua Hora:</span>
                <strong className="text-violet-400 font-mono-num text-sm">
                  {formatCurrency(effectiveHourlyRate)}/h
                </strong>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Valor da sua hora de trabalho</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">
                    R$
                  </span>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    value={labor.directHourlyRate || ''}
                    onChange={(e) => onChangeLabor({ ...labor, directHourlyRate: parseFloat(e.target.value) || 0 })}
                    placeholder="25,00"
                    className="w-full pl-8 pr-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white font-mono-num font-bold focus:outline-none focus:border-violet-500"
                  />
                </div>
              </div>
              <p className="text-[11px] text-slate-400">
                Dica: Para autônomos e pequenos produtores, a hora técnica costuma variar entre R$ 20/h e R$ 80/h.
              </p>
            </div>
          )}
        </div>

        {/* Right Column: Time Spent and Workers */}
        <div className="md:col-span-6 bg-slate-950/60 p-4 rounded-xl border border-slate-800/80">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-300 block mb-3">
            Tempo Dedicado a esta Produção / Lote
          </span>

          <div className="grid grid-cols-2 gap-3 mb-3">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Horas Gastas</label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  value={labor.productionHours || 0}
                  onChange={(e) => onChangeLabor({ ...labor, productionHours: parseInt(e.target.value) || 0 })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white font-mono-num font-bold focus:outline-none focus:border-violet-500"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">horas</span>
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Minutos Gastos</label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  max="59"
                  step="5"
                  value={labor.productionMinutes || 0}
                  onChange={(e) => onChangeLabor({ ...labor, productionMinutes: parseInt(e.target.value) || 0 })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white font-mono-num font-bold focus:outline-none focus:border-violet-500"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">min</span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[11px] text-slate-400 mb-1">
              Quantas pessoas trabalham nesta produção?
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="1"
                max="20"
                value={labor.workersCount || 1}
                onChange={(e) => onChangeLabor({ ...labor, workersCount: parseInt(e.target.value) || 1 })}
                className="w-24 px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white font-mono-num font-bold text-center focus:outline-none focus:border-violet-500"
              />
              <span className="text-xs text-slate-400">
                {labor.workersCount > 1 ? 'pessoas na equipe' : 'pessoa (você)'}
              </span>
            </div>
          </div>

          <div className="mt-3 text-[11px] text-slate-400 border-t border-slate-800 pt-2">
            Tempo total: <strong className="text-slate-200">{labor.productionHours}h {labor.productionMinutes}min</strong>{' '}
            • Custo proporcional: <strong className="text-violet-400 font-mono-num">{formatCurrency(calculatedLaborCost)}</strong>
          </div>
        </div>
      </div>
    </div>
  );
};
