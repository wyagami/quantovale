import React, { useState } from 'react';
import { 
  X, 
  Search, 
  Trash2, 
  FolderHeart, 
  Plus, 
  ArrowRight, 
  Check, 
  BookmarkCheck,
  Package,
  Database,
  Download
} from 'lucide-react';
import { SavedProduct } from '../types/pricing';
import { calculatePricing } from '../utils/calculations';
import { formatCurrency, formatPercent } from '../utils/formatters';
import { ConfirmModal } from './ConfirmModal';

interface SavedProductsModalProps {
  isOpen: boolean;
  onClose: () => void;
  savedProducts: SavedProduct[];
  onLoadProduct: (product: SavedProduct) => void;
  onSaveCurrentProduct: (title: string, category: string, notes?: string) => void;
  onDeleteProduct: (id: string) => void;
  onOpenBackup: () => void;
  currentTitle: string;
}

export const SavedProductsModal: React.FC<SavedProductsModalProps> = ({
  isOpen,
  onClose,
  savedProducts,
  onLoadProduct,
  onSaveCurrentProduct,
  onDeleteProduct,
  onOpenBackup,
  currentTitle,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isSavingNew, setIsSavingNew] = useState(false);
  const [newTitle, setNewTitle] = useState(currentTitle || '');
  const [newCategory, setNewCategory] = useState('Confeitaria');
  const [newNotes, setNewNotes] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [productToDelete, setProductToDelete] = useState<{ id: string; title: string } | null>(null);

  if (!isOpen) return null;

  const filtered = savedProducts.filter(
    (p) =>
      p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onSaveCurrentProduct(newTitle.trim(), newCategory, newNotes);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      setIsSavingNew(false);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-3xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden my-6">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between gap-3 bg-slate-950/90">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-rose-500/10 text-rose-400">
              <FolderHeart className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white">
                Meus Produtos & Receitas Salvas
              </h2>
              <p className="text-xs text-slate-400">
                Salve suas precificações para consultar, atualizar custos ou duplicar depois
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenBackup();
              }}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-blue-400 border border-slate-700 transition-colors"
              title="Backup e Restauração em JSON"
            >
              <Database className="w-3.5 h-3.5" />
              <span>Backup (JSON)</span>
            </button>

            {!isSavingNew && (
              <button
                type="button"
                onClick={() => {
                  setNewTitle(currentTitle || '');
                  setIsSavingNew(true);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Salvar Atual</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="p-5 overflow-y-auto space-y-4">
          
          {/* Save New Form Collapsible */}
          {isSavingNew && (
            <form
              onSubmit={handleSave}
              className="bg-slate-950 border border-emerald-500/40 p-4 rounded-xl space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Salvar Precificação Atual
                </span>
                <button
                  type="button"
                  onClick={() => setIsSavingNew(false)}
                  className="text-xs text-slate-400 hover:text-slate-200"
                >
                  Cancelar
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-300 mb-1">Nome do Produto / Receita</label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Ex: Bolo de Cenoura Vulcão"
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-slate-300 mb-1">Categoria</label>
                  <input
                    type="text"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    placeholder="Ex: Confeitaria, Artesanato, Serviços..."
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-slate-300 mb-1">Anotações / Observações (Opcional)</label>
                <input
                  type="text"
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Ex: Forno em 180°C por 40min, embalagem nº 3"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition-colors"
                >
                  {savedSuccess ? <Check className="w-4 h-4" /> : <BookmarkCheck className="w-4 h-4" />}
                  <span>{savedSuccess ? 'Salvo com Sucesso!' : 'Confirmar e Salvar'}</span>
                </button>
              </div>
            </form>
          )}

          {/* Search Bar */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por nome ou categoria..."
              className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-slate-700"
            />
          </div>

          {/* Product Cards List */}
          {filtered.length === 0 ? (
            <div className="text-center py-10 px-4 bg-slate-950/40 rounded-xl border border-slate-800">
              <Package className="w-8 h-8 text-slate-600 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-300">Nenhum produto salvo encontrado.</p>
              <p className="text-xs text-slate-400 mt-1">
                Clique no botão "Salvar Atual" acima ou carregue um modelo pronto!
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filtered.map((prod) => {
                const res = calculatePricing(
                  prod.materials,
                  prod.labor,
                  prod.fixedExpenses,
                  prod.taxesAndFees,
                  prod.profitAndYield
                );
                const rec = prod.profitAndYield.enablePsychologicalPricing
                  ? res.unitPsychologicalPrice
                  : res.unitRecommendedPrice;

                return (
                  <div
                    key={prod.id}
                    className="bg-slate-950/80 border border-slate-800 hover:border-slate-700 p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                          {prod.category}
                        </span>
                        <span className="text-xs text-slate-500">
                          {prod.materials.length} ingrediente(s) • Rende {prod.profitAndYield.yieldQuantity}{' '}
                          {prod.profitAndYield.yieldUnitName}(s)
                        </span>
                      </div>
                      <h4 className="font-extrabold text-white text-base">{prod.title}</h4>
                      {prod.notes && <p className="text-xs text-slate-400">{prod.notes}</p>}
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800">
                      <div className="text-left sm:text-right">
                        <span className="text-[10px] text-slate-400 block">Preço Recomendado</span>
                        <span className="text-base font-extrabold text-emerald-400 font-mono-num">
                          {formatCurrency(rec)}
                        </span>
                        <span className="text-[10px] text-slate-400 block">
                          Lucro: +{formatCurrency(res.unitNetProfit)} ({formatPercent(res.realNetMarginPercent)})
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onLoadProduct(prod);
                            onClose();
                          }}
                          className="flex items-center gap-1 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold rounded-lg transition-colors shadow-sm"
                        >
                          <span>Carregar</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => setProductToDelete({ id: prod.id, title: prod.title })}
                          className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                          title="Excluir"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </div>

        {/* Footer with Backup Action */}
        <div className="p-3 sm:p-4 border-t border-slate-800 bg-slate-950/90 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenBackup();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs font-bold text-blue-400 border border-slate-800 transition-colors"
          >
            <Database className="w-4 h-4" />
            <span>Fazer Backup / Restaurar (JSON)</span>
          </button>

          <span className="text-[11px] text-slate-500 hidden sm:inline">
            Total: {savedProducts.length} produto(s)
          </span>
        </div>

        <ConfirmModal
          isOpen={productToDelete !== null}
          title="Excluir produto salvo?"
          message={`Tem certeza que deseja excluir "${productToDelete?.title}" dos seus produtos salvos?`}
          confirmText="Sim, excluir"
          cancelText="Cancelar"
          confirmVariant="danger"
          onConfirm={() => {
            if (productToDelete) {
              onDeleteProduct(productToDelete.id);
              setProductToDelete(null);
            }
          }}
          onCancel={() => setProductToDelete(null)}
        />
      </div>
    </div>
  );
};
