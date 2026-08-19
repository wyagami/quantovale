import React from 'react';
import { 
  BarChart3, 
  ArrowRight, 
  Layers, 
  Check, 
  Coins, 
  Clock, 
  Building2, 
  Receipt, 
  PiggyBank 
} from 'lucide-react';
import { PricingResult, WaterfallSegment } from '../types/pricing';
import { formatCurrency, formatPercent } from '../utils/formatters';

interface PriceCompositionChartProps {
  result: PricingResult;
  unitName: string;
}

export const PriceCompositionChart: React.FC<PriceCompositionChartProps> = ({
  result,
  unitName,
}) => {
  const segments = result.waterfallSegments;
  const totalPrice = result.unitRecommendedPrice;

  const getSegmentIcon = (id: string) => {
    switch (id) {
      case 'materials':
        return <Coins className="w-4 h-4 text-blue-400" />;
      case 'labor':
        return <Clock className="w-4 h-4 text-violet-400" />;
      case 'fixed':
        return <Building2 className="w-4 h-4 text-amber-400" />;
      case 'taxes':
        return <Receipt className="w-4 h-4 text-rose-400" />;
      case 'profit':
        return <PiggyBank className="w-4 h-4 text-emerald-400" />;
      default:
        return <Layers className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-md">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1 rounded-md bg-emerald-500/10 text-emerald-400">
              <BarChart3 className="w-4 h-4" />
            </span>
            <h3 className="font-extrabold text-base sm:text-lg text-white">
              Composição Visual do Preço de Venda
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Entenda exatamente para onde vai cada centavo cobrado no preço final
          </p>
        </div>

        <div className="text-xs font-mono-num text-slate-400 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800 shrink-0">
          Preço Total: <strong className="text-emerald-400">{formatCurrency(totalPrice)}</strong>
        </div>
      </div>

      {/* 1. Stacked Percentage Progress Bar */}
      <div className="mb-6">
        <div className="h-5 w-full bg-slate-950 rounded-full overflow-hidden flex border border-slate-800 p-0.5 gap-0.5">
          {segments.map((seg) => {
            const widthPct = Math.max(1, seg.percentageOfPrice);
            return (
              <div
                key={seg.id}
                style={{ width: `${widthPct}%`, backgroundColor: seg.color }}
                className="h-full rounded-sm transition-all duration-500 relative group cursor-pointer"
                title={`${seg.label}: ${formatCurrency(seg.unitValue)} (${formatPercent(seg.percentageOfPrice)})`}
              />
            );
          })}
        </div>

        {/* Legend bar labels */}
        <div className="flex flex-wrap items-center justify-between gap-2 mt-2.5 text-[11px] text-slate-400">
          {segments.map((seg) => (
            <div key={seg.id} className="flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: seg.color }}
              />
              <span className="text-slate-300 font-medium">{seg.label}</span>
              <span className="font-mono-num text-slate-400 font-semibold">
                ({formatPercent(seg.percentageOfPrice)})
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Step-by-Step Waterfall Flow (Custo -> Despesas -> Impostos -> Lucro -> Preço Final) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2">
        {segments.map((seg, idx) => (
          <div
            key={seg.id}
            className="bg-slate-950/80 border border-slate-800/90 rounded-xl p-3.5 flex flex-col justify-between relative group hover:border-slate-700 transition-colors"
          >
            <div>
              <div className="flex items-center justify-between gap-1 mb-2">
                <span className="p-1 rounded-md bg-slate-900 border border-slate-800">
                  {getSegmentIcon(seg.id)}
                </span>
                <span
                  className="text-[11px] font-mono-num font-bold px-1.5 py-0.5 rounded"
                  style={{
                    backgroundColor: `${seg.color}15`,
                    color: seg.color,
                  }}
                >
                  {formatPercent(seg.percentageOfPrice)}
                </span>
              </div>

              <div className="text-xs font-semibold text-slate-300 line-clamp-1">
                {seg.label}
              </div>
              
              <div className="text-base font-extrabold text-white font-mono-num mt-1">
                {formatCurrency(seg.unitValue)}
              </div>
            </div>

            <div className="mt-3 pt-2 border-t border-slate-800/80 text-[10px] text-slate-400 line-clamp-2">
              {seg.description}
            </div>
          </div>
        ))}
      </div>

      {/* Summary Footer Equation */}
      <div className="mt-4 p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-slate-300 flex flex-wrap items-center justify-center gap-2 text-center">
        <span className="text-blue-400 font-semibold">Materiais ({formatCurrency(result.unitMaterialsCost)})</span>
        <span className="text-slate-500 font-bold">+</span>
        <span className="text-violet-400 font-semibold">Mão de Obra ({formatCurrency(result.unitLaborCost)})</span>
        <span className="text-slate-500 font-bold">+</span>
        <span className="text-amber-400 font-semibold">Despesas ({formatCurrency(result.unitFixedExpensesCost)})</span>
        <span className="text-slate-500 font-bold">+</span>
        <span className="text-rose-400 font-semibold">Taxas/Impostos ({formatCurrency(result.unitRecommendedPrice * (result.totalVariableDeductionsPercent / 100))})</span>
        <span className="text-slate-500 font-bold">+</span>
        <span className="text-emerald-400 font-semibold">Lucro Real ({formatCurrency(result.unitNetProfit)})</span>
        <span className="text-slate-500 font-bold">=</span>
        <strong className="text-white bg-slate-800 px-2 py-0.5 rounded font-mono-num font-extrabold">
          {formatCurrency(totalPrice)}
        </strong>
      </div>
    </div>
  );
};
