import React, { useState } from 'react';
import { 
  ShoppingBag, 
  Plus, 
  Trash2, 
  HelpCircle, 
  ArrowRight, 
  Package, 
  Sparkles, 
  Info,
  Scale
} from 'lucide-react';
import { MaterialItem, Unit } from '../types/pricing';
import { calculateMaterialItemCost, UNIT_DEFINITIONS, UNIT_GROUPS } from '../utils/conversions';
import { formatCurrency } from '../utils/formatters';
import { ConfirmModal } from './ConfirmModal';

interface MaterialsSectionProps {
  materials: MaterialItem[];
  onChangeMaterials: (materials: MaterialItem[]) => void;
  totalMaterialsCost: number;
}

export const MaterialsSection: React.FC<MaterialsSectionProps> = ({
  materials,
  onChangeMaterials,
  totalMaterialsCost,
}) => {
  const [isConfirmClearOpen, setIsConfirmClearOpen] = useState(false);

  const handleAddItem = () => {
    const newItem: MaterialItem = {
      id: `mat-${Date.now()}`,
      name: '',
      category: 'ingrediente',
      purchasePrice: 0,
      purchaseQuantity: 1,
      purchaseUnit: 'kg',
      usedQuantity: 100,
      usedUnit: 'g',
      wastePercentage: 0,
    };
    onChangeMaterials([...materials, newItem]);
  };

  const handleUpdateItem = (index: number, updates: Partial<MaterialItem>) => {
    const updated = [...materials];
    updated[index] = { ...updated[index], ...updates };
    onChangeMaterials(updated);
  };

  const handleRemoveItem = (index: number) => {
    const updated = materials.filter((_, i) => i !== index);
    onChangeMaterials(updated);
  };

  const handleConfirmClearAll = () => {
    onChangeMaterials([]);
    setIsConfirmClearOpen(false);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400">
              <ShoppingBag className="w-5 h-5" />
            </span>
            <h3 className="font-extrabold text-base sm:text-lg text-white">
              1. Materiais, Ingredientes & Insumos
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Conversão automática inteligente: compre em Kg, L, Caixa ou Pacote e use em gramas, ml ou unidades!
          </p>
        </div>

        {/* Total Badge */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="text-right">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Materiais</span>
            <span className="text-base sm:text-lg font-extrabold text-blue-400 font-mono-num">
              {formatCurrency(totalMaterialsCost)}
            </span>
          </div>
        </div>
      </div>

      {/* Materials List Table / Cards */}
      <div className="mt-4 space-y-3">
        {materials.length === 0 ? (
          <div className="text-center py-10 px-4 bg-slate-950/60 rounded-xl border border-dashed border-slate-800">
            <Package className="w-10 h-10 text-slate-600 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-300">Nenhum ingrediente ou material adicionado.</p>
            <p className="text-xs text-slate-400 mt-1">
              Adicione os insumos para calcular o custo exato com conversão de medidas.
            </p>
            <button
              type="button"
              onClick={handleAddItem}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Adicionar Primeiro Item</span>
            </button>
          </div>
        ) : (
          materials.map((item, index) => {
            const itemCost = calculateMaterialItemCost(
              item.purchasePrice,
              item.purchaseQuantity,
              item.purchaseUnit,
              item.usedQuantity,
              item.usedUnit,
              item.packageUnitsCount,
              item.wastePercentage || 0
            );

            return (
              <div
                key={item.id}
                className="bg-slate-950/80 border border-slate-800/90 hover:border-slate-700/90 rounded-xl p-4 transition-colors"
              >
                {/* Item Top: Name and Category */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center mb-3">
                  <div className="md:col-span-8">
                    <input
                      type="text"
                      value={item.name}
                      onChange={(e) => handleUpdateItem(index, { name: e.target.value })}
                      placeholder="Ex: Farinha de Trigo, Chocolate 50%, Tecido Linho, Pote..."
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white font-semibold placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div className="md:col-span-3">
                    <select
                      value={item.category || 'ingrediente'}
                      onChange={(e) => handleUpdateItem(index, { category: e.target.value as any })}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-300 focus:outline-none focus:border-blue-500"
                    >
                      <option value="ingrediente">Ingrediente / Matéria-Prima</option>
                      <option value="embalagem">Embalagem & Rótulo</option>
                      <option value="insumo">Insumo / Acessório</option>
                      <option value="outro">Outro</option>
                    </select>
                  </div>

                  <div className="md:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(index)}
                      className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                      title="Excluir este item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Conversion Row: Compra vs Uso na Receita */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center pt-2 border-t border-slate-800/60 text-xs">
                  
                  {/* Bloco de Compra (5 cols) */}
                  <div className="lg:col-span-5 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5 flex items-center gap-1">
                      <ShoppingBag className="w-3.5 h-3.5 text-blue-400" />
                      Como você compra no mercado
                    </span>
                    <div className="grid grid-cols-3 gap-2 items-center">
                      <div>
                        <label className="text-[10px] text-slate-400 block mb-0.5">Preço Pago</label>
                        <div className="relative">
                          <span className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">
                            R$
                          </span>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={item.purchasePrice || ''}
                            onChange={(e) => handleUpdateItem(index, { purchasePrice: parseFloat(e.target.value) || 0 })}
                            placeholder="0,00"
                            className="w-full pl-7 pr-2 py-1.5 bg-slate-950 border border-slate-700 rounded text-xs text-white font-mono-num font-semibold focus:outline-none focus:border-blue-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-[10px] text-slate-400 block mb-0.5">Quantidade</label>
                        <input
                          type="number"
                          step="any"
                          min="0"
                          value={item.purchaseQuantity || ''}
                          onChange={(e) => handleUpdateItem(index, { purchaseQuantity: parseFloat(e.target.value) || 0 })}
                          placeholder="1"
                          className="w-full px-2 py-1.5 bg-slate-950 border border-slate-700 rounded text-xs text-white font-mono-num font-semibold focus:outline-none focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] text-slate-400 block mb-0.5">Unidade</label>
                        <select
                          value={item.purchaseUnit}
                          onChange={(e) => handleUpdateItem(index, { purchaseUnit: e.target.value as Unit })}
                          className="w-full px-2 py-1.5 bg-slate-950 border border-slate-700 rounded text-xs text-white font-semibold focus:outline-none focus:border-blue-500"
                        >
                          {UNIT_GROUPS.map((group) => (
                            <optgroup key={group.category} label={group.label}>
                              {group.units.map((u) => (
                                <option key={u} value={u}>
                                  {UNIT_DEFINITIONS[u].name}
                                </option>
                              ))}
                            </optgroup>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Seta indicadora de conversão (1 col) */}
                  <div className="hidden lg:flex lg:col-span-1 justify-center items-center text-slate-500">
                    <ArrowRight className="w-5 h-5 text-blue-400" />
                  </div>

                  {/* Bloco de Uso na Receita/Produção (4 cols) */}
                  <div className="lg:col-span-4 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5 flex items-center gap-1">
                      <Scale className="w-3.5 h-3.5 text-emerald-400" />
                      Quanto usa no produto
                    </span>
                    <div className="grid grid-cols-2 gap-2 items-center">
                      <div>
                        <label className="text-[10px] text-slate-400 block mb-0.5">Qtd Usada</label>
                        <input
                          type="number"
                          step="any"
                          min="0"
                          value={item.usedQuantity || ''}
                          onChange={(e) => handleUpdateItem(index, { usedQuantity: parseFloat(e.target.value) || 0 })}
                          placeholder="Ex: 250"
                          className="w-full px-2 py-1.5 bg-slate-950 border border-slate-700 rounded text-xs text-white font-mono-num font-semibold focus:outline-none focus:border-emerald-500"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] text-slate-400 block mb-0.5">Unidade</label>
                        <select
                          value={item.usedUnit}
                          onChange={(e) => handleUpdateItem(index, { usedUnit: e.target.value as Unit })}
                          className="w-full px-2 py-1.5 bg-slate-950 border border-slate-700 rounded text-xs text-white font-semibold focus:outline-none focus:border-emerald-500"
                        >
                          {UNIT_GROUPS.map((group) => (
                            <optgroup key={group.category} label={group.label}>
                              {group.units.map((u) => (
                                <option key={u} value={u}>
                                  {UNIT_DEFINITIONS[u].name}
                                </option>
                              ))}
                            </optgroup>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Custo Calculado do Item (2 cols) */}
                  <div className="lg:col-span-2 bg-blue-950/30 border border-blue-500/20 p-2.5 rounded-lg flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase font-bold text-blue-300">Custo Usado</span>
                      {(item.wastePercentage || 0) > 0 && (
                        <span className="text-[9px] px-1 py-0.2 rounded bg-amber-500/20 text-amber-300">
                          +{item.wastePercentage}% perda
                        </span>
                      )}
                    </div>
                    <div className="text-base font-extrabold text-blue-400 font-mono-num mt-1">
                      {formatCurrency(itemCost)}
                    </div>
                  </div>

                </div>

                {/* Perda opcional expander */}
                <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                  <div className="flex items-center gap-2">
                    <label className="flex items-center gap-1.5 cursor-pointer text-slate-400 hover:text-slate-300">
                      <span>Perda / Desperdício:</span>
                      <input
                        type="number"
                        min="0"
                        max="50"
                        value={item.wastePercentage || 0}
                        onChange={(e) => handleUpdateItem(index, { wastePercentage: parseFloat(e.target.value) || 0 })}
                        className="w-14 px-1.5 py-0.5 bg-slate-900 border border-slate-700 rounded text-xs text-white font-mono-num text-center"
                      />
                      <span>%</span>
                    </label>
                  </div>

                  <span className="text-[10px] text-slate-400">
                    Custo por {UNIT_DEFINITIONS[item.usedUnit]?.symbol || item.usedUnit}:{' '}
                    <strong className="text-slate-300 font-mono-num">
                      {item.usedQuantity > 0 ? formatCurrency(itemCost / item.usedQuantity) : 'R$ 0,00'}
                    </strong>
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Action buttons */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800">
        <button
          type="button"
          onClick={handleAddItem}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Adicionar Ingrediente / Material</span>
        </button>

        {materials.length > 0 && (
          <button
            type="button"
            onClick={() => setIsConfirmClearOpen(true)}
            className="text-xs text-slate-400 hover:text-rose-400 font-semibold transition-colors"
          >
            Limpar todos os materiais
          </button>
        )}
      </div>

      <ConfirmModal
        isOpen={isConfirmClearOpen}
        title="Limpar todos os materiais?"
        message="Esta ação removerá todos os ingredientes e insumos da lista deste cálculo."
        confirmText="Sim, limpar todos"
        cancelText="Cancelar"
        confirmVariant="danger"
        onConfirm={handleConfirmClearAll}
        onCancel={() => setIsConfirmClearOpen(false)}
      />
    </div>
  );
};
