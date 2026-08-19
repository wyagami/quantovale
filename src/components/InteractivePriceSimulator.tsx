import React, { useState, useEffect } from 'react';
import { 
  Sliders, 
  HelpCircle, 
  ArrowUpRight, 
  AlertCircle, 
  CheckCircle, 
  ShieldCheck 
} from 'lucide-react';
import { PricingResult } from '../types/pricing';
import { simulateCustomPrice } from '../utils/calculations';
import { formatCurrency, formatPercent } from '../utils/formatters';

interface InteractivePriceSimulatorProps {
  result: PricingResult;
  yieldQuantity: number;
  unitName: string;
}

export const InteractivePriceSimulator: React.FC<InteractivePriceSimulatorProps> = ({
  result,
  yieldQuantity,
  unitName,
}) => {
  const [customPrice, setCustomPrice] = useState<number>(result.unitRecommendedPrice || 10);

  // Keep simulated price updated when recommended changes
  useEffect(() => {
    if (result.unitRecommendedPrice > 0) {
      setCustomPrice(Number(result.unitRecommendedPrice.toFixed(2)));
    }
  }, [result.unitRecommendedPrice]);

  const simulation = simulateCustomPrice(
    customPrice,
    result.unitTotalCost,
    result.totalVariableDeductionsPercent,
    result.unitShippingCost,
    yieldQuantity
  );

  const minSlider = Math.max(0.5, Math.floor(result.unitTotalCost * 0.8));
  const maxSlider = Math.max(20, Math.ceil(result.unitRecommendedPrice * 2.2));

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-md">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1 rounded-md bg-cyan-500/10 text-cyan-400">
              <Sliders className="w-4 h-4" />
            </span>
            <h3 className="font-extrabold text-base sm:text-lg text-white">
              Simulador: "E se eu cobrar R$ X?"
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Teste o preço de um concorrente ou oferta especial e veja o lucro real gerado
          </p>
        </div>

        {/* Quick Reset to Recommended */}
        <button
          type="button"
          onClick={() => setCustomPrice(Number(result.unitRecommendedPrice.toFixed(2)))}
          className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors shrink-0 self-start sm:self-auto"
        >
          Usar Preço Recomendado ({formatCurrency(result.unitRecommendedPrice)})
        </button>
      </div>

      {/* Input Slider and Field */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-slate-950/70 p-4 rounded-xl border border-slate-800">
        
        {/* Number input box */}
        <div className="md:col-span-4">
          <label className="block text-xs font-semibold text-slate-400 mb-1.5">
            Preço Simulado por {unitName} (R$)
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">
              R$
            </span>
            <input
              type="number"
              step="0.10"
              min="0"
              value={customPrice || ''}
              onChange={(e) => setCustomPrice(parseFloat(e.target.value) || 0)}
              className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white font-mono-num font-bold text-lg focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
              placeholder="0.00"
            />
          </div>
        </div>

        {/* Range slider */}
        <div className="md:col-span-8">
          <div className="flex justify-between text-[11px] text-slate-400 font-mono-num mb-1">
            <span>Mínimo: {formatCurrency(minSlider)}</span>
            <span>Máximo: {formatCurrency(maxSlider)}</span>
          </div>
          <input
            type="range"
            min={minSlider}
            max={maxSlider}
            step="0.5"
            value={customPrice}
            onChange={(e) => setCustomPrice(parseFloat(e.target.value))}
            className="w-full accent-cyan-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
          />
        </div>
      </div>

      {/* Simulation Result Box */}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        
        {/* Net Profit */}
        <div className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-800">
          <span className="text-xs text-slate-400 block">Lucro Líquido por {unitName}</span>
          <div className={`text-xl font-extrabold font-mono-num mt-1 ${
            simulation.netProfit > 0 ? 'text-emerald-400' : 'text-rose-400'
          }`}>
            {simulation.netProfit > 0 ? '+' : ''}{formatCurrency(simulation.netProfit)}
          </div>
          <span className="text-[11px] text-slate-400">
            Lote: {formatCurrency(simulation.batchNetProfit)}
          </span>
        </div>

        {/* Net Margin */}
        <div className="p-3.5 rounded-xl bg-slate-950/50 border border-slate-800">
          <span className="text-xs text-slate-400 block">Margem Líquida Real</span>
          <div className={`text-xl font-extrabold font-mono-num mt-1 ${
            simulation.netMarginPercent >= 20 
              ? 'text-emerald-400' 
              : simulation.netMarginPercent > 0 
              ? 'text-amber-400' 
              : 'text-rose-400'
          }`}>
            {formatPercent(simulation.netMarginPercent)}
          </div>
          <span className="text-[11px] text-slate-400">
            Markup: {formatPercent(simulation.markupPercent)}
          </span>
        </div>

        {/* Status / Verdict */}
        <div className={`p-3.5 rounded-xl border flex flex-col justify-between ${
          simulation.status === 'danger'
            ? 'bg-rose-950/30 border-rose-500/30 text-rose-300'
            : simulation.status === 'warning'
            ? 'bg-amber-950/30 border-amber-500/30 text-amber-300'
            : 'bg-emerald-950/30 border-emerald-500/30 text-emerald-300'
        }`}>
          <div className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
            {simulation.status === 'danger' ? (
              <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
            ) : simulation.status === 'warning' ? (
              <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
            ) : (
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            )}
            <span>Diagnóstico do Teste</span>
          </div>
          <p className="text-xs mt-1 leading-snug font-medium">
            {simulation.message}
          </p>
        </div>

      </div>
    </div>
  );
};
