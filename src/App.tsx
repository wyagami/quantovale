/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { 
  FixedExpenseConfig, 
  LaborConfig, 
  MaterialItem, 
  ProfitAndYieldConfig, 
  SavedProduct, 
  TaxesAndFeesConfig 
} from './types/pricing';
import { PRESET_PRODUCTS } from './utils/presets';
import { calculatePricing } from './utils/calculations';
import { Header } from './components/Header';
import { PricingHero } from './components/PricingHero';
import { DiagnosticCard } from './components/DiagnosticCard';
import { PriceCompositionChart } from './components/PriceCompositionChart';
import { InteractivePriceSimulator } from './components/InteractivePriceSimulator';
import { MaterialsSection } from './components/MaterialsSection';
import { LaborSection } from './components/LaborSection';
import { FixedExpensesSection } from './components/FixedExpensesSection';
import { TaxesAndFeesSection } from './components/TaxesAndFeesSection';
import { YieldAndProfitSection } from './components/YieldAndProfitSection';
import { TechnicalSheetModal } from './components/TechnicalSheetModal';
import { SavedProductsModal } from './components/SavedProductsModal';
import { QuickConverterModal } from './components/QuickConverterModal';
import { PresetsModal } from './components/PresetsModal';
import { ConfirmModal } from './components/ConfirmModal';
import { BackupRestoreModal, AppBackupData } from './components/BackupRestoreModal';
import { Edit3, Check, Sparkles, AlertCircle, RefreshCw } from 'lucide-react';

const STORAGE_KEY = 'quanto_vale_saved_products_v1';

export default function App() {
  // Initial template preset
  const defaultPreset = PRESET_PRODUCTS[0];

  // Core Application State
  const [productTitle, setProductTitle] = useState<string>(defaultPreset.title);
  const [productCategory, setProductCategory] = useState<string>(defaultPreset.category);
  const [productNotes, setProductNotes] = useState<string>(defaultPreset.notes || '');

  const [materials, setMaterials] = useState<MaterialItem[]>(defaultPreset.materials);
  const [labor, setLabor] = useState<LaborConfig>(defaultPreset.labor);
  const [fixedExpenses, setFixedExpenses] = useState<FixedExpenseConfig>(defaultPreset.fixedExpenses);
  const [taxesAndFees, setTaxesAndFees] = useState<TaxesAndFeesConfig>(defaultPreset.taxesAndFees);
  const [profitAndYield, setProfitAndYield] = useState<ProfitAndYieldConfig>(defaultPreset.profitAndYield);

  // Active form tab for organized editing
  const [activeTab, setActiveTab] = useState<'all' | 'materials' | 'labor' | 'fixed' | 'taxes' | 'profit'>('all');

  // Modals Visibility
  const [isPresetsOpen, setIsPresetsOpen] = useState(false);
  const [isSavedOpen, setIsSavedOpen] = useState(false);
  const [isTechSheetOpen, setIsTechSheetOpen] = useState(false);
  const [isConverterOpen, setIsConverterOpen] = useState(false);
  const [isBackupOpen, setIsBackupOpen] = useState(false);
  const [isConfirmNewCalcOpen, setIsConfirmNewCalcOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Notification Toast Helper
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 3000);
  };

  // Saved products from LocalStorage
  const [savedProducts, setSavedProducts] = useState<SavedProduct[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error('Failed to load from storage', e);
    }
    return PRESET_PRODUCTS;
  });

  // Sync to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedProducts));
    } catch (e) {
      console.error('Failed to save to storage', e);
    }
  }, [savedProducts]);

  // Live Pricing Calculation Engine
  const pricingResult = useMemo(() => {
    return calculatePricing(
      materials,
      labor,
      fixedExpenses,
      taxesAndFees,
      profitAndYield
    );
  }, [materials, labor, fixedExpenses, taxesAndFees, profitAndYield]);

  // Handlers
  const handleLoadPresetOrProduct = (prod: SavedProduct) => {
    setProductTitle(prod.title);
    setProductCategory(prod.category);
    setProductNotes(prod.notes || '');
    setMaterials(prod.materials);
    setLabor(prod.labor);
    setFixedExpenses(prod.fixedExpenses);
    setTaxesAndFees(prod.taxesAndFees);
    setProfitAndYield(prod.profitAndYield);
    showToast(`"${prod.title}" carregado com sucesso!`);
  };

  const handleSaveCurrentProduct = (title: string, category: string, notes?: string) => {
    const newSaved: SavedProduct = {
      id: `prod-${Date.now()}`,
      title,
      category,
      notes,
      updatedAt: new Date().toISOString(),
      materials,
      labor,
      fixedExpenses,
      taxesAndFees,
      profitAndYield,
    };
    setSavedProducts((prev) => [newSaved, ...prev.filter((p) => p.title !== title)]);
    setProductTitle(title);
    setProductCategory(category);
    if (notes) setProductNotes(notes);
    showToast(`"${title}" salvo em Meus Produtos!`);
  };

  const handleDeleteSavedProduct = (id: string) => {
    setSavedProducts((prev) => prev.filter((p) => p.id !== id));
    showToast('Produto excluído dos salvos.');
  };

  const handleRestoreBackup = (
    importedProducts: SavedProduct[],
    mode: 'merge' | 'replace',
    workspaceToLoad?: AppBackupData['currentWorkspace']
  ) => {
    if (mode === 'replace') {
      setSavedProducts(importedProducts);
    } else {
      setSavedProducts((prev) => {
        const existingTitles = new Set(prev.map((p) => p.title.toLowerCase()));
        const newItems = importedProducts.filter((p) => !existingTitles.has(p.title.toLowerCase()));
        return [...newItems, ...prev];
      });
    }

    if (workspaceToLoad) {
      setProductTitle(workspaceToLoad.title);
      setProductCategory(workspaceToLoad.category);
      if (workspaceToLoad.notes) setProductNotes(workspaceToLoad.notes);
      setMaterials(workspaceToLoad.materials);
      setLabor(workspaceToLoad.labor);
      setFixedExpenses(workspaceToLoad.fixedExpenses);
      setTaxesAndFees(workspaceToLoad.taxesAndFees);
      setProfitAndYield(workspaceToLoad.profitAndYield);
    } else if (importedProducts.length > 0) {
      handleLoadPresetOrProduct(importedProducts[0]);
    }

    showToast(`${importedProducts.length} produto(s) restaurados com sucesso!`);
  };

  const handleConfirmNewCalculation = () => {
    setProductTitle('Novo Produto / Receita');
    setProductCategory('Geral');
    setProductNotes('');
    setMaterials([
      {
        id: `mat-${Date.now()}`,
        name: '',
        category: 'ingrediente',
        purchasePrice: 0,
        purchaseQuantity: 1,
        purchaseUnit: 'kg',
        usedQuantity: 100,
        usedUnit: 'g',
        wastePercentage: 0,
      },
    ]);
    setLabor({
      mode: 'salary',
      desiredSalary: 3000,
      workingDaysPerMonth: 22,
      workingHoursPerDay: 8,
      directHourlyRate: 20,
      productionHours: 1,
      productionMinutes: 0,
      workersCount: 1,
    });
    setFixedExpenses({
      mode: 'percentage',
      ratePercentage: 10,
      directValuePerBatch: 5,
      monthlyBillsTotal: 500,
      estimatedMonthlyBatches: 30,
    });
    setTaxesAndFees({
      taxPercentage: 4,
      cardFeePercentage: 3.5,
      cardFixedFee: 0.4,
      marketplacePercentage: 0,
      commissionPercentage: 0,
      shippingCost: 0,
      otherVariableCostPercentage: 0,
    });
    setProfitAndYield({
      targetProfitMargin: 35,
      yieldQuantity: 1,
      yieldUnitName: 'unidade',
      enablePsychologicalPricing: true,
      psychologicalEnding: '.90',
      promoDiscountPercent: 10,
    });
    setIsConfirmNewCalcOpen(false);
    showToast('Novo cálculo iniciado! Preencha os campos abaixo.');
  };

  const handleQuickAdjustMargin = (newMargin: number) => {
    setProfitAndYield((prev) => ({
      ...prev,
      targetProfitMargin: newMargin,
    }));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col antialiased">
      {/* Top Bar (Sticky, WCAG AA contrast, strict 3-zone contract) */}
      <Header
        onOpenPresets={() => setIsPresetsOpen(true)}
        onOpenSaved={() => setIsSavedOpen(true)}
        onOpenTechSheet={() => setIsTechSheetOpen(true)}
        onOpenConverter={() => setIsConverterOpen(true)}
        onOpenBackup={() => setIsBackupOpen(true)}
        onNewCalculation={() => setIsConfirmNewCalcOpen(true)}
        savedCount={savedProducts.length}
      />

      {/* Floating Toast Alert */}
      {toastMessage && (
        <div className="fixed top-18 right-4 z-50 bg-slate-900 border border-emerald-500/50 text-emerald-300 px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 text-xs font-bold animate-in fade-in slide-in-from-top-2 duration-200">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        
        {/* Warning if margins exceed 100% */}
        {!pricingResult.isMarginViable && (
          <div className="p-4 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-200 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
            <div className="text-xs sm:text-sm">
              <strong>Atenção matemática:</strong> A soma das suas taxas ({pricingResult.totalVariableDeductionsPercent.toFixed(1)}%) + margem desejada ({profitAndYield.targetProfitMargin}%) ultrapassa 100% do preço de venda. Reduza os impostos/taxas ou diminua a margem para viabilizar o cálculo.
            </div>
          </div>
        )}

        {/* 1. Overview Hero (Preço Recomendado, Custo, Ponto de Equilíbrio, Promo) */}
        <PricingHero
          result={pricingResult}
          profitConfig={profitAndYield}
          productName={productTitle}
        />

        {/* 2. Diagnostic Card ("Você está cobrando barato demais" / "Preço Saudável", Termômetro e Dicas) */}
        <DiagnosticCard
          diagnostic={pricingResult.diagnostic}
          result={pricingResult}
          onAdjustMargin={handleQuickAdjustMargin}
        />

        {/* 3. Visual Price Waterfall & Breakdown Chart */}
        <PriceCompositionChart
          result={pricingResult}
          unitName={profitAndYield.yieldUnitName || 'unidade'}
        />

        {/* 4. Interactive Simulator: "E se eu cobrar R$ X?" */}
        <InteractivePriceSimulator
          result={pricingResult}
          yieldQuantity={profitAndYield.yieldQuantity}
          unitName={profitAndYield.yieldUnitName || 'unidade'}
        />

        {/* 5. Product Name & Category Quick Bar */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex-1 flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex-1">
              <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">
                Nome do Produto ou Serviço
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={productTitle}
                  onChange={(e) => setProductTitle(e.target.value)}
                  placeholder="Ex: Bolo de Cenoura, Vela Aromática, Consultoria..."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm sm:text-base font-bold text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="sm:w-56">
              <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">
                Categoria
              </label>
              <input
                type="text"
                value={productCategory}
                onChange={(e) => setProductCategory(e.target.value)}
                placeholder="Ex: Gastronomia, Artesanato"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm font-semibold text-slate-200 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
            <button
              type="button"
              onClick={() => setIsSavedOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors border border-slate-700"
            >
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>Salvar nos Meus Produtos</span>
            </button>
          </div>
        </div>

        {/* 6. Tabs Navigation for Detailed Editing Sections */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs font-bold border-b border-slate-800">
          {[
            { id: 'all', label: 'Todas as Seções' },
            { id: 'materials', label: `1. Materiais (${materials.length})` },
            { id: 'labor', label: '2. Mão de Obra' },
            { id: 'fixed', label: '3. Despesas Fixas' },
            { id: 'taxes', label: '4. Taxas & Impostos' },
            { id: 'profit', label: '5. Margem & Rendimento' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3.5 py-2 rounded-t-lg transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-slate-900 text-emerald-400 border-t-2 border-emerald-400 font-extrabold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* 7. Editable Form Sections */}
        <div className="space-y-6">
          {(activeTab === 'all' || activeTab === 'materials') && (
            <MaterialsSection
              materials={materials}
              onChangeMaterials={setMaterials}
              totalMaterialsCost={pricingResult.batchMaterialsCost}
            />
          )}

          {(activeTab === 'all' || activeTab === 'labor') && (
            <LaborSection
              labor={labor}
              onChangeLabor={setLabor}
              calculatedLaborCost={pricingResult.batchLaborCost}
            />
          )}

          {(activeTab === 'all' || activeTab === 'fixed') && (
            <FixedExpensesSection
              fixedExpenses={fixedExpenses}
              onChangeFixedExpenses={setFixedExpenses}
              calculatedFixedCost={pricingResult.batchFixedExpensesCost}
            />
          )}

          {(activeTab === 'all' || activeTab === 'taxes') && (
            <TaxesAndFeesSection
              taxes={taxesAndFees}
              onChangeTaxes={setTaxesAndFees}
              totalPercentageDeduction={pricingResult.totalVariableDeductionsPercent}
            />
          )}

          {(activeTab === 'all' || activeTab === 'profit') && (
            <YieldAndProfitSection
              config={profitAndYield}
              onChangeConfig={setProfitAndYield}
              calculatedNetMargin={pricingResult.realNetMarginPercent}
            />
          )}
        </div>

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            <strong>Quanto Vale?</strong> — Calculadora Inteligente de Preço de Venda
          </span>
          <span className="text-slate-400">
            Formação precisa de preço com margem sobre venda, mão de obra e rateio.
          </span>
        </div>
      </footer>

      {/* All Application Modals */}
      <PresetsModal
        isOpen={isPresetsOpen}
        onClose={() => setIsPresetsOpen(false)}
        onSelectPreset={handleLoadPresetOrProduct}
      />

      <SavedProductsModal
        isOpen={isSavedOpen}
        onClose={() => setIsSavedOpen(false)}
        savedProducts={savedProducts}
        onLoadProduct={handleLoadPresetOrProduct}
        onSaveCurrentProduct={handleSaveCurrentProduct}
        onDeleteProduct={handleDeleteSavedProduct}
        onOpenBackup={() => setIsBackupOpen(true)}
        currentTitle={productTitle}
      />

      <BackupRestoreModal
        isOpen={isBackupOpen}
        onClose={() => setIsBackupOpen(false)}
        savedProducts={savedProducts}
        currentWorkspace={{
          title: productTitle,
          category: productCategory,
          notes: productNotes,
          materials,
          labor,
          fixedExpenses,
          taxesAndFees,
          profitAndYield,
        }}
        onRestoreBackup={handleRestoreBackup}
      />

      <TechnicalSheetModal
        isOpen={isTechSheetOpen}
        onClose={() => setIsTechSheetOpen(false)}
        productName={productTitle}
        materials={materials}
        labor={labor}
        profitConfig={profitAndYield}
        taxes={taxesAndFees}
        result={pricingResult}
      />

      <QuickConverterModal
        isOpen={isConverterOpen}
        onClose={() => setIsConverterOpen(false)}
      />

      <ConfirmModal
        isOpen={isConfirmNewCalcOpen}
        title="Iniciar Novo Cálculo?"
        message="Deseja limpar os campos para começar uma nova precificação do zero? Seus dados não salvos serão substituídos."
        confirmText="Sim, Iniciar Novo"
        cancelText="Cancelar"
        confirmVariant="primary"
        onConfirm={handleConfirmNewCalculation}
        onCancel={() => setIsConfirmNewCalcOpen(false)}
      />
    </div>
  );
}
