import React, { useState, useRef } from 'react';
import { 
  X, 
  Download, 
  Upload, 
  FileJson, 
  Copy, 
  Check, 
  AlertCircle, 
  Database, 
  ShieldCheck, 
  RefreshCw, 
  Layers,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { 
  FixedExpenseConfig, 
  LaborConfig, 
  MaterialItem, 
  ProfitAndYieldConfig, 
  SavedProduct, 
  TaxesAndFeesConfig 
} from '../types/pricing';

export interface AppBackupData {
  version: string;
  appName: string;
  exportedAt: string;
  savedProducts: SavedProduct[];
  currentWorkspace?: {
    title: string;
    category: string;
    notes?: string;
    materials: MaterialItem[];
    labor: LaborConfig;
    fixedExpenses: FixedExpenseConfig;
    taxesAndFees: TaxesAndFeesConfig;
    profitAndYield: ProfitAndYieldConfig;
  };
}

interface BackupRestoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  savedProducts: SavedProduct[];
  currentWorkspace: {
    title: string;
    category: string;
    notes?: string;
    materials: MaterialItem[];
    labor: LaborConfig;
    fixedExpenses: FixedExpenseConfig;
    taxesAndFees: TaxesAndFeesConfig;
    profitAndYield: ProfitAndYieldConfig;
  };
  onRestoreBackup: (
    importedProducts: SavedProduct[], 
    mode: 'merge' | 'replace',
    workspaceToLoad?: AppBackupData['currentWorkspace']
  ) => void;
}

export const BackupRestoreModal: React.FC<BackupRestoreModalProps> = ({
  isOpen,
  onClose,
  savedProducts,
  currentWorkspace,
  onRestoreBackup,
}) => {
  const [activeTab, setActiveTab] = useState<'export' | 'import'>('export');
  const [copied, setCopied] = useState(false);
  const [jsonPasteContent, setJsonPasteContent] = useState('');
  const [previewData, setPreviewData] = useState<{
    products: SavedProduct[];
    workspace?: AppBackupData['currentWorkspace'];
    sourceType: 'full_backup' | 'single_product' | 'product_list';
    date?: string;
  } | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // Build the complete backup payload
  const generateBackupPayload = (): AppBackupData => {
    return {
      version: '1.0',
      appName: 'Quanto Vale? — Calculadora Inteligente de Preço',
      exportedAt: new Date().toISOString(),
      savedProducts: savedProducts,
      currentWorkspace: currentWorkspace,
    };
  };

  const handleDownloadJson = () => {
    const backup = generateBackupPayload();
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(backup, null, 2));
    const downloadAnchor = document.createElement('a');
    const today = new Date().toISOString().split('T')[0];
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `quanto-vale-backup-${today}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleCopyJson = () => {
    const backup = generateBackupPayload();
    navigator.clipboard.writeText(JSON.stringify(backup, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Parsing & Validating imported JSON (supports Full Backup, Array of Products, or Single Product)
  const processJsonString = (jsonText: string) => {
    setImportError(null);
    setPreviewData(null);

    try {
      const parsed = JSON.parse(jsonText);

      // Case 1: Standard Full Backup Object
      if (parsed && typeof parsed === 'object' && Array.isArray(parsed.savedProducts)) {
        const validProducts = parsed.savedProducts.filter((p: any) => p && p.title && Array.isArray(p.materials));
        setPreviewData({
          products: validProducts,
          workspace: parsed.currentWorkspace,
          sourceType: 'full_backup',
          date: parsed.exportedAt,
        });
        return;
      }

      // Case 2: Array of Saved Products
      if (Array.isArray(parsed)) {
        const validProducts = parsed.filter((p: any) => p && p.title && Array.isArray(p.materials));
        if (validProducts.length === 0) {
          throw new Error('Nenhum produto válido encontrado na lista informada.');
        }
        setPreviewData({
          products: validProducts,
          sourceType: 'product_list',
        });
        return;
      }

      // Case 3: Single Product Object
      if (parsed && typeof parsed === 'object' && parsed.title && Array.isArray(parsed.materials)) {
        const singleProd: SavedProduct = {
          id: parsed.id || `prod-${Date.now()}`,
          title: parsed.title,
          category: parsed.category || 'Geral',
          notes: parsed.notes,
          updatedAt: parsed.updatedAt || new Date().toISOString(),
          materials: parsed.materials,
          labor: parsed.labor || currentWorkspace.labor,
          fixedExpenses: parsed.fixedExpenses || currentWorkspace.fixedExpenses,
          taxesAndFees: parsed.taxesAndFees || currentWorkspace.taxesAndFees,
          profitAndYield: parsed.profitAndYield || currentWorkspace.profitAndYield,
        };
        setPreviewData({
          products: [singleProd],
          sourceType: 'single_product',
        });
        return;
      }

      throw new Error('O arquivo JSON não está no formato esperado pelo Quanto Vale?.');
    } catch (err: any) {
      setImportError(err.message || 'Erro ao processar arquivo JSON. Verifique a formatação.');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        processJsonString(content);
      }
    };
    reader.onerror = () => {
      setImportError('Erro ao ler o arquivo selecionado.');
    };
    reader.readAsText(file);
  };

  const handleConfirmRestore = (mode: 'merge' | 'replace') => {
    if (!previewData || previewData.products.length === 0) return;
    onRestoreBackup(previewData.products, mode, previewData.workspace);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden my-6">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between gap-3 bg-slate-950/90">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
              <Database className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white">
                Backup & Restauração (JSON)
              </h2>
              <p className="text-xs text-slate-400">
                Guarde uma cópia de segurança dos seus produtos ou restaure em outro aparelho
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

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-800 bg-slate-950/40">
          <button
            onClick={() => setActiveTab('export')}
            className={`flex-1 py-3 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 border-b-2 transition-all ${
              activeTab === 'export'
                ? 'border-blue-500 text-blue-400 bg-slate-900/60'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Download className="w-4 h-4" />
            <span>Fazer Backup (Exportar)</span>
          </button>

          <button
            onClick={() => setActiveTab('import')}
            className={`flex-1 py-3 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 border-b-2 transition-all ${
              activeTab === 'import'
                ? 'border-emerald-500 text-emerald-400 bg-slate-900/60'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Upload className="w-4 h-4" />
            <span>Restaurar Backup (Importar)</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          
          {/* TAB 1: EXPORT */}
          {activeTab === 'export' && (
            <div className="space-y-5">
              
              {/* Summary Card */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Conteúdo do Arquivo de Backup
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 font-semibold border border-blue-500/20">
                    Formato .JSON universal
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
                  <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800/80">
                    <span className="text-[10px] text-slate-400 block">Produtos Salvos</span>
                    <span className="text-lg font-black text-white font-mono-num">
                      {savedProducts.length}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800/80">
                    <span className="text-[10px] text-slate-400 block">Cálculo Atual</span>
                    <span className="text-xs font-bold text-emerald-400 truncate block mt-1">
                      {currentWorkspace.title || 'Sem título'}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800/80 col-span-2 sm:col-span-1">
                    <span className="text-[10px] text-slate-400 block">Ingredientes / Insumos</span>
                    <span className="text-lg font-black text-blue-400 font-mono-num">
                      {savedProducts.reduce((acc, p) => acc + p.materials.length, 0) + currentWorkspace.materials.length}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed">
                  O arquivo gerado contém todas as suas receitas salvas, custos de materiais, taxas, mão de obra e configurações completas para você não perder nada.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="w-full sm:flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-bold rounded-xl transition-colors shadow-lg"
                >
                  <Download className="w-4 h-4" />
                  <span>Baixar Arquivo (.json)</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyJson}
                  className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-4 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm font-semibold rounded-xl border border-slate-700 transition-colors"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Copiado!' : 'Copiar Texto JSON'}</span>
                </button>
              </div>

            </div>
          )}

          {/* TAB 2: IMPORT / RESTORE */}
          {activeTab === 'import' && (
            <div className="space-y-5">
              
              {/* File Upload Drop Area */}
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-700 hover:border-emerald-500 bg-slate-950/60 p-6 rounded-xl text-center cursor-pointer transition-colors group"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <FileJson className="w-10 h-10 text-slate-500 group-hover:text-emerald-400 mx-auto mb-2 transition-colors" />
                <p className="text-xs sm:text-sm font-bold text-slate-200">
                  Clique para selecionar seu arquivo .JSON de backup
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Suporta backups completos ou receitas individuais exportadas
                </p>
              </div>

              {/* Paste JSON manually fallback */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Ou Cole o texto do JSON diretamente:
                </label>
                <div className="flex gap-2">
                  <textarea
                    rows={3}
                    value={jsonPasteContent}
                    onChange={(e) => setJsonPasteContent(e.target.value)}
                    placeholder="Cole aqui o conteúdo copiado de um backup JSON..."
                    className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-slate-300 placeholder:text-slate-600 focus:outline-none focus:border-emerald-500 resize-none"
                  />
                </div>
                {jsonPasteContent.trim() && !previewData && (
                  <button
                    type="button"
                    onClick={() => processJsonString(jsonPasteContent)}
                    className="mt-2 text-xs font-bold px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors"
                  >
                    Validar e Pré-visualizar
                  </button>
                )}
              </div>

              {/* Error Alert */}
              {importError && (
                <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                  <span>{importError}</span>
                </div>
              )}

              {/* Preview & Action Box */}
              {previewData && (
                <div className="bg-slate-950 p-4 rounded-xl border border-emerald-500/40 space-y-4 animate-in fade-in duration-200">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      <span className="text-xs font-bold text-white uppercase tracking-wider">
                        Backup Válido Encontrado!
                      </span>
                    </div>
                    <span className="text-[11px] font-bold text-emerald-400">
                      {previewData.products.length} produto(s) pronto(s) para restaurar
                    </span>
                  </div>

                  {/* List of items inside backup */}
                  <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
                    {previewData.products.map((prod, idx) => (
                      <div
                        key={idx}
                        className="p-2 rounded-lg bg-slate-900 border border-slate-800/80 flex items-center justify-between text-xs"
                      >
                        <span className="font-semibold text-slate-200">{prod.title}</span>
                        <span className="text-[10px] text-slate-400">
                          {prod.category} • {prod.materials?.length || 0} ingrediente(s)
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Restoration Decision Buttons */}
                  <div className="pt-2 border-t border-slate-800 flex flex-col sm:flex-row gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleConfirmRestore('merge')}
                      className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-colors shadow-sm"
                    >
                      <Layers className="w-4 h-4" />
                      <span>Mesclar com os Atuais (Recomendado)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleConfirmRestore('replace')}
                      className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 bg-slate-800 hover:bg-rose-600/80 hover:text-white text-slate-300 text-xs font-bold rounded-xl transition-colors border border-slate-700"
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span>Substituir Tudo</span>
                    </button>
                  </div>

                  <p className="text-[10px] text-slate-400 text-center">
                    * "Mesclar" mantém seus produtos atuais e adiciona os novos do backup. "Substituir" sobrescreve a lista completa.
                  </p>
                </div>
              )}

            </div>
          )}

        </div>
      </div>
    </div>
  );
};
