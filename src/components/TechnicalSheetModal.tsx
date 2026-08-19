import React, { useState } from 'react';
import { 
  X, 
  Printer, 
  Copy, 
  Check, 
  FileText, 
  Share2, 
  Sparkles, 
  Coins, 
  Clock, 
  Building2, 
  Receipt,
  Percent
} from 'lucide-react';
import { 
  LaborConfig, 
  MaterialItem, 
  PricingResult, 
  ProfitAndYieldConfig, 
  TaxesAndFeesConfig 
} from '../types/pricing';
import { UNIT_DEFINITIONS, calculateMaterialItemCost } from '../utils/conversions';
import { formatCurrency, formatPercent } from '../utils/formatters';

interface TechnicalSheetModalProps {
  isOpen: boolean;
  onClose: () => void;
  productName: string;
  materials: MaterialItem[];
  labor: LaborConfig;
  profitConfig: ProfitAndYieldConfig;
  taxes: TaxesAndFeesConfig;
  result: PricingResult;
}

export const TechnicalSheetModal: React.FC<TechnicalSheetModalProps> = ({
  isOpen,
  onClose,
  productName,
  materials,
  labor,
  profitConfig,
  taxes,
  result,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const unitName = profitConfig.yieldUnitName || 'unidade';
  const recPrice = profitConfig.enablePsychologicalPricing ? result.unitPsychologicalPrice : result.unitRecommendedPrice;

  const handlePrint = () => {
    window.print();
  };

  const handleCopyWhatsApp = () => {
    const text = `📋 *FICHA TÉCNICA E PRECIFICAÇÃO: ${productName.toUpperCase()}*
---------------------------------------
📦 *Rendimento:* ${profitConfig.yieldQuantity} ${unitName}(s)
💰 *Preço Recomendado:* ${formatCurrency(recPrice)} / ${unitName}
🏷️ *Preço Promocional:* ${formatCurrency(result.unitPromoPrice)}
🛡️ *Preço Mínimo (Equilíbrio):* ${formatCurrency(result.unitMinPrice)}
---------------------------------------
📊 *CUSTOS POR ${unitName.toUpperCase()}:*
• Materiais & Insumos: ${formatCurrency(result.unitMaterialsCost)}
• Mão de Obra: ${formatCurrency(result.unitLaborCost)}
• Despesas Fixas / Rateio: ${formatCurrency(result.unitFixedExpensesCost)}
• *Custo Total de Produção:* ${formatCurrency(result.unitTotalCost)}
---------------------------------------
📈 *LUCRATIVIDADE:*
• Lucro Líquido Real: ${formatCurrency(result.unitNetProfit)} (${formatPercent(result.realNetMarginPercent)})
• Markup: ${result.realMarkupMultiplier.toFixed(2)}x (${formatPercent(result.realMarkupPercent)})
---------------------------------------
✨ _Calculado no app "Quanto Vale? — Calculadora Inteligente de Preço"_`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden my-6">
        
        {/* Header (no-print) */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between gap-3 bg-slate-950/90 no-print">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <FileText className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white">
                Ficha Técnica & Resumo de Precificação
              </h2>
              <p className="text-xs text-slate-400">
                Pronto para impressão (PDF) ou envio rápido no WhatsApp
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyWhatsApp}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 transition-colors"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-cyan-400" />}
              <span>{copied ? 'Copiado!' : 'Copiar p/ WhatsApp'}</span>
            </button>

            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span className="hidden sm:inline">Imprimir / Salvar PDF</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body (Printable Sheet) */}
        <div className="p-6 overflow-y-auto space-y-6 print:p-0 print:space-y-4 print:text-black">
          
          {/* Sheet Header */}
          <div className="border-b border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs uppercase font-bold text-emerald-400 block tracking-wider">
                Ficha Técnica de Produção e Custo
              </span>
              <h1 className="text-2xl font-black text-white print:text-slate-900 mt-0.5">
                {productName || 'Produto / Receita Sem Título'}
              </h1>
              <p className="text-xs text-slate-400 print:text-slate-600 mt-1">
                Data do Cálculo: {new Date().toLocaleDateString('pt-BR')} • Rendimento:{' '}
                <strong className="text-slate-200 print:text-slate-900">
                  {profitConfig.yieldQuantity} {unitName}(s)
                </strong>
              </p>
            </div>

            <div className="bg-emerald-950/40 border border-emerald-500/30 p-3 rounded-xl text-right print:bg-slate-100 print:border-slate-300">
              <span className="text-[10px] uppercase font-bold text-emerald-400 print:text-emerald-700 block">
                Preço Recomendado
              </span>
              <span className="text-2xl font-extrabold text-emerald-400 print:text-emerald-700 font-mono-num">
                {formatCurrency(recPrice)}
              </span>
              <span className="text-[11px] text-slate-400 print:text-slate-600 block mt-0.5">
                por {unitName} ({formatPercent(result.realNetMarginPercent)} margem)
              </span>
            </div>
          </div>

          {/* Pricing Badges Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="bg-slate-950/60 print:bg-slate-50 p-3 rounded-xl border border-slate-800 print:border-slate-300">
              <span className="text-slate-400 print:text-slate-600 block text-[11px]">Custo Total / {unitName}</span>
              <span className="text-base font-bold text-white print:text-slate-900 font-mono-num mt-1 block">
                {formatCurrency(result.unitTotalCost)}
              </span>
            </div>

            <div className="bg-slate-950/60 print:bg-slate-50 p-3 rounded-xl border border-slate-800 print:border-slate-300">
              <span className="text-slate-400 print:text-slate-600 block text-[11px]">Preço Mínimo</span>
              <span className="text-base font-bold text-rose-400 print:text-rose-700 font-mono-num mt-1 block">
                {formatCurrency(result.unitMinPrice)}
              </span>
            </div>

            <div className="bg-slate-950/60 print:bg-slate-50 p-3 rounded-xl border border-slate-800 print:border-slate-300">
              <span className="text-slate-400 print:text-slate-600 block text-[11px]">Preço Promocional</span>
              <span className="text-base font-bold text-amber-400 print:text-amber-700 font-mono-num mt-1 block">
                {formatCurrency(result.unitPromoPrice)}
              </span>
            </div>

            <div className="bg-slate-950/60 print:bg-slate-50 p-3 rounded-xl border border-slate-800 print:border-slate-300">
              <span className="text-slate-400 print:text-slate-600 block text-[11px]">Lucro Líquido Real</span>
              <span className="text-base font-bold text-emerald-400 print:text-emerald-700 font-mono-num mt-1 block">
                +{formatCurrency(result.unitNetProfit)}
              </span>
            </div>
          </div>

          {/* Materials Breakdown Table */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 print:text-slate-800 mb-2.5 flex items-center gap-1.5">
              <Coins className="w-4 h-4 text-blue-400" />
              Detalhamento de Ingredientes & Insumos Utilizados
            </h3>

            <div className="border border-slate-800 print:border-slate-300 rounded-xl overflow-hidden">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-950/80 print:bg-slate-100 text-slate-400 print:text-slate-700 font-semibold border-b border-slate-800 print:border-slate-300">
                  <tr>
                    <th className="p-2.5">Ingrediente / Insumo</th>
                    <th className="p-2.5">Preço Compra</th>
                    <th className="p-2.5">Qtd Usada</th>
                    <th className="p-2.5 text-right">Custo Proporcional</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 print:divide-slate-200">
                  {materials.map((m) => {
                    const cost = calculateMaterialItemCost(
                      m.purchasePrice,
                      m.purchaseQuantity,
                      m.purchaseUnit,
                      m.usedQuantity,
                      m.usedUnit,
                      m.packageUnitsCount,
                      m.wastePercentage || 0
                    );
                    const pUnitSym = UNIT_DEFINITIONS[m.purchaseUnit]?.symbol || m.purchaseUnit;
                    const uUnitSym = UNIT_DEFINITIONS[m.usedUnit]?.symbol || m.usedUnit;

                    return (
                      <tr key={m.id} className="text-slate-300 print:text-slate-800">
                        <td className="p-2.5 font-medium">
                          {m.name || 'Item sem nome'}
                          {(m.wastePercentage || 0) > 0 && (
                            <span className="text-[10px] text-amber-400 ml-1">
                              (+{m.wastePercentage}% perda)
                            </span>
                          )}
                        </td>
                        <td className="p-2.5 font-mono-num text-slate-400 print:text-slate-600">
                          {formatCurrency(m.purchasePrice)} / {m.purchaseQuantity} {pUnitSym}
                        </td>
                        <td className="p-2.5 font-mono-num">
                          {m.usedQuantity} {uUnitSym}
                        </td>
                        <td className="p-2.5 text-right font-mono-num font-bold text-blue-400 print:text-slate-900">
                          {formatCurrency(cost)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot className="bg-slate-950/90 print:bg-slate-100 font-bold border-t border-slate-800 print:border-slate-300">
                  <tr>
                    <td colSpan={3} className="p-2.5 text-slate-300 print:text-slate-900">
                      Total Materiais (Lote)
                    </td>
                    <td className="p-2.5 text-right text-blue-400 print:text-slate-900 font-mono-num text-sm">
                      {formatCurrency(result.batchMaterialsCost)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Secondary Details: Labor & Expenses */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="bg-slate-950/60 print:bg-slate-50 p-3.5 rounded-xl border border-slate-800 print:border-slate-300">
              <span className="font-bold text-slate-300 print:text-slate-900 block mb-1.5 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-violet-400" />
                Mão de Obra e Tempo
              </span>
              <p className="text-slate-400 print:text-slate-600 leading-relaxed">
                Tempo de produção: <strong>{labor.productionHours}h {labor.productionMinutes}min</strong> ({labor.workersCount} pessoa(s)).
                <br />
                Custo da mão de obra do lote: <strong className="text-violet-400 print:text-slate-900 font-mono-num">{formatCurrency(result.batchLaborCost)}</strong>
                {' '}({formatCurrency(result.unitLaborCost)} por {unitName}).
              </p>
            </div>

            <div className="bg-slate-950/60 print:bg-slate-50 p-3.5 rounded-xl border border-slate-800 print:border-slate-300">
              <span className="font-bold text-slate-300 print:text-slate-900 block mb-1.5 flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-amber-400" />
                Despesas Fixas e Rateio
              </span>
              <p className="text-slate-400 print:text-slate-600 leading-relaxed">
                Rateio de despesas (gás, energia, água, MEI):{' '}
                <strong className="text-amber-400 print:text-slate-900 font-mono-num">{formatCurrency(result.batchFixedExpensesCost)}</strong> por lote.
                <br />
                Deduções sobre venda (impostos e cartões): <strong>{result.totalVariableDeductionsPercent.toFixed(1)}%</strong>.
              </p>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
