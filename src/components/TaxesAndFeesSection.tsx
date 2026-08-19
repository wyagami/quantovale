import React from 'react';
import { Receipt, CreditCard, ShoppingCart, UserCheck, Truck, Percent, PlusCircle } from 'lucide-react';
import { TaxesAndFeesConfig } from '../types/pricing';
import { formatCurrency, formatPercent } from '../utils/formatters';

interface TaxesAndFeesSectionProps {
  taxes: TaxesAndFeesConfig;
  onChangeTaxes: (taxes: TaxesAndFeesConfig) => void;
  totalPercentageDeduction: number;
}

export const TaxesAndFeesSection: React.FC<TaxesAndFeesSectionProps> = ({
  taxes,
  onChangeTaxes,
  totalPercentageDeduction,
}) => {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400">
              <Receipt className="w-5 h-5" />
            </span>
            <h3 className="font-extrabold text-base sm:text-lg text-white">
              4. Impostos, Taxas de Cartão & Comissões
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Custos que incidem sobre o preço final da venda e descontam diretamente do seu faturamento.
          </p>
        </div>

        <div className="text-right self-start sm:self-auto">
          <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Deduções %</span>
          <span className="text-base sm:text-lg font-extrabold text-rose-400 font-mono-num">
            {formatPercent(totalPercentageDeduction)}
          </span>
        </div>
      </div>

      {/* Grid of Fees */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
        
        {/* Impostos (Simples Nacional / MEI / DAS) */}
        <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800/80">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <Receipt className="w-3.5 h-3.5 text-rose-400" />
              Impostos / Simples / MEI
            </span>
            <span className="text-[10px] text-slate-400">NF / DAS</span>
          </div>
          <div className="relative">
            <input
              type="number"
              min="0"
              max="40"
              step="0.5"
              value={taxes.taxPercentage || ''}
              onChange={(e) => onChangeTaxes({ ...taxes, taxPercentage: parseFloat(e.target.value) || 0 })}
              placeholder="0,00"
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white font-mono-num font-bold focus:outline-none focus:border-rose-500"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-bold">%</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-1.5">
            MEI (0%), Simples Comércio (~4%), Simples Serviços (6% a 15%).
          </p>
        </div>

        {/* Taxa de Maquininha / Gateway de Pagamento */}
        <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800/80">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5 text-violet-400" />
              Taxa de Cartão / Maquininha
            </span>
            <span className="text-[10px] text-slate-400">Crédito/Débito</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="relative">
              <input
                type="number"
                min="0"
                max="30"
                step="0.1"
                value={taxes.cardFeePercentage || ''}
                onChange={(e) => onChangeTaxes({ ...taxes, cardFeePercentage: parseFloat(e.target.value) || 0 })}
                placeholder="3.5"
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white font-mono-num font-bold focus:outline-none focus:border-violet-500"
              />
              <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-bold">%</span>
            </div>

            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 font-bold">R$</span>
              <input
                type="number"
                min="0"
                step="0.1"
                value={taxes.cardFixedFee || ''}
                onChange={(e) => onChangeTaxes({ ...taxes, cardFixedFee: parseFloat(e.target.value) || 0 })}
                placeholder="0.40"
                className="w-full pl-6 pr-2 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white font-mono-num font-bold focus:outline-none focus:border-violet-500"
              />
            </div>
          </div>
          <p className="text-[10px] text-slate-400 mt-1.5">
            Média de mercado: Débito ~1.5%, Crédito à vista ~3.5%, Parcelado ~5% a 12%.
          </p>
        </div>

        {/* Comissão Marketplace / App de Entrega */}
        <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800/80">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <ShoppingCart className="w-3.5 h-3.5 text-amber-400" />
              Taxa Marketplace / iFood
            </span>
            <span className="text-[10px] text-slate-400">Plataformas</span>
          </div>
          <div className="relative">
            <input
              type="number"
              min="0"
              max="40"
              step="0.5"
              value={taxes.marketplacePercentage || ''}
              onChange={(e) => onChangeTaxes({ ...taxes, marketplacePercentage: parseFloat(e.target.value) || 0 })}
              placeholder="0,00"
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white font-mono-num font-bold focus:outline-none focus:border-amber-500"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-bold">%</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-1.5">
            Shopee (14% a 20%), Mercado Livre (11% a 19%), iFood (12% a 27%), Elo7 (12%).
          </p>
        </div>

        {/* Comissão de Vendedores / Afiliados */}
        <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800/80">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 text-cyan-400" />
              Comissão de Vendedor
            </span>
            <span className="text-[10px] text-slate-400">Comissão</span>
          </div>
          <div className="relative">
            <input
              type="number"
              min="0"
              max="50"
              step="0.5"
              value={taxes.commissionPercentage || ''}
              onChange={(e) => onChangeTaxes({ ...taxes, commissionPercentage: parseFloat(e.target.value) || 0 })}
              placeholder="0,00"
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white font-mono-num font-bold focus:outline-none focus:border-cyan-500"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-bold">%</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-1.5">
            Percentual pago a atendentes, parceiros ou representantes comerciais.
          </p>
        </div>

        {/* Frete / Entrega Embutida */}
        <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800/80">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-emerald-400" />
              Frete Embutido por Lote
            </span>
            <span className="text-[10px] text-slate-400">Entrega</span>
          </div>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">R$</span>
            <input
              type="number"
              min="0"
              step="1"
              value={taxes.shippingCost || ''}
              onChange={(e) => onChangeTaxes({ ...taxes, shippingCost: parseFloat(e.target.value) || 0 })}
              placeholder="0,00"
              className="w-full pl-8 pr-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white font-mono-num font-bold focus:outline-none focus:border-emerald-500"
            />
          </div>
          <p className="text-[10px] text-slate-400 mt-1.5">
            Preencha apenas se você oferecer Frete Grátis arcado pelo seu negócio.
          </p>
        </div>

        {/* Outras deduções variáveis */}
        <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800/80">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <Percent className="w-3.5 h-3.5 text-slate-400" />
              Outros Custos Variáveis
            </span>
            <span className="text-[10px] text-slate-400">Reserva</span>
          </div>
          <div className="relative">
            <input
              type="number"
              min="0"
              max="30"
              step="0.5"
              value={taxes.otherVariableCostPercentage || ''}
              onChange={(e) => onChangeTaxes({ ...taxes, otherVariableCostPercentage: parseFloat(e.target.value) || 0 })}
              placeholder="0,00"
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white font-mono-num font-bold focus:outline-none focus:border-slate-500"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-bold">%</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-1.5">
            Margem de segurança para avarias, devoluções ou reinvestimento de marketing.
          </p>
        </div>

      </div>
    </div>
  );
};
