import React, { useState } from 'react';
import { 
  TrendingUp, 
  ShieldAlert, 
  Tag, 
  Coins, 
  Percent, 
  Layers, 
  Sparkles,
  Info
} from 'lucide-react';
import { PricingResult, ProfitAndYieldConfig } from '../types/pricing';
import { formatCurrency, formatPercent } from '../utils/formatters';

interface PricingHeroProps {
  result: PricingResult;
  profitConfig: ProfitAndYieldConfig;
  productName: string;
}

export const PricingHero: React.FC<PricingHeroProps> = ({
  result,
  profitConfig,
  productName,
}) => {
  const [viewMode, setViewMode] = useState<'unit' | 'batch'>('unit');
  const isUnit = viewMode === 'unit';
  const unitLabel = profitConfig.yieldUnitName || 'unidade';

  const displayedCost = isUnit ? result.unitTotalCost : result.batchTotalCost;
  const displayedMinPrice = isUnit ? result.unitMinPrice : result.batchMinPrice;
  const displayedRecPrice = isUnit 
    ? (profitConfig.enablePsychologicalPricing ? result.unitPsychologicalPrice : result.unitRecommendedPrice)
    : (profitConfig.enablePsychologicalPricing ? result.unitPsychologicalPrice * profitConfig.yieldQuantity : result.batchRecommendedPrice);
  const displayedPromoPrice = isUnit ? result.unitPromoPrice : result.batchPromoPrice;
  const displayedNetProfit = isUnit ? result.unitNetProfit : result.batchNetProfit;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xl relative overflow-hidden">
      {/* Background soft ambient highlight */}
      <div className="absolute -top-24 -right-24 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top bar with Product Title & Unit/Batch Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              Resultado da Precificação
            </span>
            <span className="text-xs text-slate-400">
              • Rendimento: <strong className="text-slate-200">{profitConfig.yieldQuantity} {unitLabel}(s)</strong>
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white mt-0.5 tracking-tight truncate max-w-xl">
            {productName || 'Novo Produto / Serviço'}
          </h1>
        </div>

        {/* View Mode Toggle Button */}
        <div className="inline-flex p-1 rounded-xl bg-slate-950 border border-slate-800 shrink-0 self-start sm:self-auto">
          <button
            onClick={() => setViewMode('unit')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              isUnit
                ? 'bg-emerald-500 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Por {unitLabel.charAt(0).toUpperCase() + unitLabel.slice(1)}
          </button>
          <button
            onClick={() => setViewMode('batch')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              !isUnit
                ? 'bg-emerald-500 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Lote Completo ({profitConfig.yieldQuantity} {unitLabel}s)
          </button>
        </div>
      </div>

      {/* Core Grid: Main Recommended Price + Companion Metric Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 mt-6">
        
        {/* Recommended Price Hero Box (5 cols) */}
        <div className="lg:col-span-5 bg-gradient-to-b from-emerald-950/40 to-slate-900 border-2 border-emerald-500/40 rounded-xl p-5 sm:p-6 flex flex-col justify-between relative shadow-lg">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400">
                <TrendingUp className="w-5 h-5" />
              </span>
              <span className="text-xs font-extrabold uppercase tracking-wide text-emerald-300">
                Preço de Venda Recomendado
              </span>
            </div>
            {profitConfig.enablePsychologicalPricing && (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center gap-1 border border-emerald-500/30">
                <Sparkles className="w-3 h-3" /> Psicológico
              </span>
            )}
          </div>

          <div className="my-4">
            <div className="text-3xl sm:text-5xl font-black text-emerald-400 font-mono-num tracking-tight">
              {formatCurrency(displayedRecPrice)}
            </div>
            <div className="text-xs text-slate-400 mt-1.5 flex items-center gap-1.5">
              <span>Por {isUnit ? unitLabel : 'lote inteiro'}</span>
              <span>•</span>
              <span className="text-emerald-400 font-semibold">
                Margem líquida de {formatPercent(result.realNetMarginPercent)}
              </span>
            </div>
          </div>

          <div className="pt-3 border-t border-emerald-500/20 grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="text-slate-400 block text-[11px]">Lucro Líquido Real</span>
              <span className="font-bold text-emerald-300 font-mono-num text-sm">
                +{formatCurrency(displayedNetProfit)}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Markup sobre Custo</span>
              <span className="font-bold text-emerald-300 font-mono-num text-sm">
                {result.realMarkupMultiplier.toFixed(2)}x ({formatPercent(result.realMarkupPercent)})
              </span>
            </div>
          </div>
        </div>

        {/* Secondary Metric Cards Grid (7 cols) */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          
          {/* Card 1: Custo Total de Produção */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Custo Total</span>
              <Coins className="w-4 h-4 text-blue-400" />
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-bold text-white font-mono-num">
                {formatCurrency(displayedCost)}
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Materiais + mão de obra + despesas
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-slate-800/80 text-[11px] text-blue-400 font-semibold flex justify-between">
              <span>{isUnit ? `Custo por ${unitLabel}` : 'Custo do lote'}</span>
            </div>
          </div>

          {/* Card 2: Preço Mínimo (Ponto de Equilíbrio) */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-rose-300">Preço Mínimo</span>
              <ShieldAlert className="w-4 h-4 text-rose-400" />
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-bold text-rose-300 font-mono-num">
                {formatCurrency(displayedMinPrice)}
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Ponto de equilíbrio (Lucro = R$ 0,00)
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-slate-800/80 text-[11px] text-rose-400 font-semibold flex justify-between">
              <span>Nunca venda abaixo</span>
            </div>
          </div>

          {/* Card 3: Preço Promocional */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-300">Preço Promo</span>
              <Tag className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-bold text-amber-300 font-mono-num">
                {formatCurrency(displayedPromoPrice)}
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Desconto seguro ({profitConfig.promoDiscountPercent}%)
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-slate-800/80 text-[11px] text-amber-400 font-semibold flex justify-between">
              <span>Margem preservada</span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
