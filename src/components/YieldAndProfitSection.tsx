import React from 'react';
import { Target, Layers, Sparkles, Tag, HelpCircle, Check, Percent } from 'lucide-react';
import { ProfitAndYieldConfig } from '../types/pricing';
import { formatPercent } from '../utils/formatters';

interface YieldAndProfitSectionProps {
  config: ProfitAndYieldConfig;
  onChangeConfig: (config: ProfitAndYieldConfig) => void;
  calculatedNetMargin: number;
}

export const YieldAndProfitSection: React.FC<YieldAndProfitSectionProps> = ({
  config,
  onChangeConfig,
  calculatedNetMargin,
}) => {
  const marginPresets = [20, 30, 35, 40, 50];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
              <Target className="w-5 h-5" />
            </span>
            <h3 className="font-extrabold text-base sm:text-lg text-white">
              5. Rendimento & Margem de Lucro Desejada
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Defina quantas porções ou unidades essa produção rende e a margem de lucro líquida que deseja no bolso.
          </p>
        </div>

        <div className="text-right self-start sm:self-auto">
          <span className="text-[10px] uppercase font-bold text-slate-400 block">Margem Líquida Alvo</span>
          <span className="text-base sm:text-lg font-extrabold text-emerald-400 font-mono-num">
            {formatPercent(config.targetProfitMargin)}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 mt-4">
        
        {/* Rendimento (5 cols) */}
        <div className="md:col-span-5 bg-slate-950/60 p-4 rounded-xl border border-slate-800/80">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-300 block mb-3">
            Rendimento do Lote / Receita
          </span>

          <div className="space-y-3">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">
                Quantas unidades essa receita/produção gera?
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={config.yieldQuantity || 1}
                  onChange={(e) => onChangeConfig({ ...config, yieldQuantity: parseInt(e.target.value) || 1 })}
                  className="w-24 px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white font-mono-num font-bold text-center focus:outline-none focus:border-emerald-500"
                />
                
                <input
                  type="text"
                  value={config.yieldUnitName || 'unidade'}
                  onChange={(e) => onChangeConfig({ ...config, yieldUnitName: e.target.value })}
                  placeholder="unidade, fatia, bolo, porção, hora..."
                  className="flex-1 px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {['bolo', 'fatia', 'unidade', 'cento', 'porção', 'vela', 'peça', 'projeto'].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => onChangeConfig({ ...config, yieldUnitName: tag })}
                  className={`text-[10px] px-2 py-1 rounded-md border transition-colors ${
                    config.yieldUnitName === tag
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>

            <p className="text-[11px] text-slate-400">
              Exemplo: se uma receita de bolo rende 12 fatias, coloque quantidade 12 e nome "fatia". O sistema calculará o custo e preço de cada fatia individual!
            </p>
          </div>
        </div>

        {/* Margem de Lucro Desejada & Preço Comercial (7 cols) */}
        <div className="md:col-span-7 bg-slate-950/60 p-4 rounded-xl border border-slate-800/80">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-300 block mb-3">
            Margem Líquida & Estratégia de Preço
          </span>

          <div className="space-y-4">
            
            {/* Margem Input + Presets */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] text-slate-300 font-semibold">
                  Margem de Lucro Líquida Desejada (%)
                </label>
                <span className="text-xs font-mono-num font-bold text-emerald-400">
                  {config.targetProfitMargin}%
                </span>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="5"
                  max="70"
                  step="1"
                  value={config.targetProfitMargin || 35}
                  onChange={(e) => onChangeConfig({ ...config, targetProfitMargin: parseFloat(e.target.value) || 0 })}
                  className="flex-1 accent-emerald-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
                />

                <div className="relative w-20">
                  <input
                    type="number"
                    min="1"
                    max="90"
                    value={config.targetProfitMargin || ''}
                    onChange={(e) => onChangeConfig({ ...config, targetProfitMargin: parseFloat(e.target.value) || 0 })}
                    className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white font-mono-num font-bold text-center focus:outline-none focus:border-emerald-500"
                  />
                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-bold">%</span>
                </div>
              </div>

              {/* Presets buttons */}
              <div className="flex items-center gap-1.5 mt-2">
                <span className="text-[10px] text-slate-400">Sugestões:</span>
                {marginPresets.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => onChangeConfig({ ...config, targetProfitMargin: m })}
                    className={`px-2 py-0.5 rounded text-[11px] font-mono-num font-bold transition-colors ${
                      config.targetProfitMargin === m
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {m}%
                  </button>
                ))}
              </div>
            </div>

            {/* Preço Psicológico (.90 / .99) */}
            <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.enablePsychologicalPricing}
                  onChange={(e) => onChangeConfig({ ...config, enablePsychologicalPricing: e.target.checked })}
                  className="w-4 h-4 rounded text-emerald-500 accent-emerald-500 bg-slate-900 border-slate-700"
                />
                <div>
                  <span className="text-xs font-bold text-slate-200 block">Preço Comercial Psicológico</span>
                  <span className="text-[10px] text-slate-400">Arredondar para término atraente (ex: R$ 29,90)</span>
                </div>
              </label>

              {config.enablePsychologicalPricing && (
                <div className="inline-flex p-0.5 rounded-lg bg-slate-900 border border-slate-700 self-start sm:self-auto">
                  {(['.90', '.99', '.50'] as const).map((ending) => (
                    <button
                      key={ending}
                      type="button"
                      onClick={() => onChangeConfig({ ...config, psychologicalEnding: ending })}
                      className={`px-2.5 py-1 rounded text-xs font-mono-num font-bold transition-all ${
                        config.psychologicalEnding === ending
                          ? 'bg-emerald-500 text-slate-950'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {ending}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Desconto Promocional */}
            <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-3">
              <div>
                <span className="text-xs font-semibold text-slate-300 block">Desconto da Oferta Promocional</span>
                <span className="text-[10px] text-slate-400">% de desconto mantendo margem segura</span>
              </div>
              <div className="relative w-20">
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={config.promoDiscountPercent || 10}
                  onChange={(e) => onChangeConfig({ ...config, promoDiscountPercent: parseFloat(e.target.value) || 10 })}
                  className="w-full px-2 py-1 bg-slate-900 border border-slate-700 rounded text-xs text-white font-mono-num font-bold text-center"
                />
                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-bold">%</span>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};
