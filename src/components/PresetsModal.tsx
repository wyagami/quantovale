import React from 'react';
import { X, Sparkles, ArrowRight, Cake, Candy, Flame, Palette, UtensilsCrossed } from 'lucide-react';
import { SavedProduct } from '../types/pricing';
import { PRESET_PRODUCTS } from '../utils/presets';
import { calculatePricing } from '../utils/calculations';
import { formatCurrency, formatPercent } from '../utils/formatters';

interface PresetsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPreset: (preset: SavedProduct) => void;
}

export const PresetsModal: React.FC<PresetsModalProps> = ({
  isOpen,
  onClose,
  onSelectPreset,
}) => {
  if (!isOpen) return null;

  const getPresetIcon = (id: string) => {
    if (id.includes('bolo')) return <Cake className="w-6 h-6 text-amber-400" />;
    if (id.includes('brigadeiro')) return <Candy className="w-6 h-6 text-pink-400" />;
    if (id.includes('vela')) return <Flame className="w-6 h-6 text-orange-400" />;
    if (id.includes('identidade')) return <Palette className="w-6 h-6 text-violet-400" />;
    return <UtensilsCrossed className="w-6 h-6 text-emerald-400" />;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-3xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden my-6">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between gap-3 bg-slate-950/90">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
              <Sparkles className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white">
                Modelos e Receitas Prontas
              </h2>
              <p className="text-xs text-slate-400">
                Comece com um modelo real pré-configurado e ajuste apenas seus ingredientes
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto space-y-3">
          {PRESET_PRODUCTS.map((preset) => {
            const res = calculatePricing(
              preset.materials,
              preset.labor,
              preset.fixedExpenses,
              preset.taxesAndFees,
              preset.profitAndYield
            );

            const recPrice = preset.profitAndYield.enablePsychologicalPricing
              ? res.unitPsychologicalPrice
              : res.unitRecommendedPrice;

            return (
              <div
                key={preset.id}
                className="bg-slate-950/80 border border-slate-800 hover:border-slate-700 p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:bg-slate-950"
              >
                <div className="flex items-start gap-3.5">
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 shrink-0">
                    {getPresetIcon(preset.id)}
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                      {preset.category}
                    </span>
                    <h3 className="font-extrabold text-white text-base mt-1">
                      {preset.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">
                      {preset.notes}
                    </p>
                    <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-2">
                      <span>{preset.materials.length} ingredientes</span>
                      <span>•</span>
                      <span>Rende {preset.profitAndYield.yieldQuantity} {preset.profitAndYield.yieldUnitName}(s)</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-800/80">
                  <div className="text-left sm:text-right">
                    <span className="text-[10px] text-slate-400 block">Preço Sugerido</span>
                    <span className="text-lg font-extrabold text-emerald-400 font-mono-num">
                      {formatCurrency(recPrice)}
                    </span>
                    <span className="text-[10px] text-slate-400 block">
                      Lucro Líquido: +{formatCurrency(res.unitNetProfit)} ({formatPercent(res.realNetMarginPercent)})
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onSelectPreset(preset);
                      onClose();
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-lg transition-colors shadow-sm shrink-0"
                  >
                    <span>Usar Modelo</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
};
