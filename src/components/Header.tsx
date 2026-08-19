import React from 'react';
import { 
  Calculator, 
  FolderHeart, 
  Sparkles, 
  FileText, 
  ArrowLeftRight, 
  PlusCircle,
  Share2,
  Database
} from 'lucide-react';

interface HeaderProps {
  onOpenPresets: () => void;
  onOpenSaved: () => void;
  onOpenTechSheet: () => void;
  onOpenConverter: () => void;
  onOpenBackup: () => void;
  onNewCalculation: () => void;
  savedCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenPresets,
  onOpenSaved,
  onOpenTechSheet,
  onOpenConverter,
  onOpenBackup,
  onNewCalculation,
  savedCount,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-slate-900/90 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Zone: 1 single text element / title */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold">
            <Calculator className="w-5 h-5" />
          </div>
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-xl tracking-tight text-white">Quanto Vale?</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-semibold hidden sm:inline-block">
              Precificação Inteligente
            </span>
          </div>
        </div>

        {/* Nav Links / Quick Modals Zone */}
        <nav className="hidden md:flex items-center gap-1.5 text-sm font-medium text-slate-300">
          <button
            onClick={onOpenPresets}
            className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-800 hover:text-white transition-colors text-slate-300"
            title="Carregar modelos prontos de receitas e produtos"
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Modelos Prontos</span>
          </button>

          <button
            onClick={onOpenConverter}
            className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-800 hover:text-white transition-colors text-slate-300"
            title="Conversor rápido de peso e medidas"
          >
            <ArrowLeftRight className="w-4 h-4 text-cyan-400" />
            <span>Conversor</span>
          </button>

          <button
            onClick={onOpenSaved}
            className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-800 hover:text-white transition-colors text-slate-300 relative"
            title="Ver produtos e receitas salvos"
          >
            <FolderHeart className="w-4 h-4 text-rose-400" />
            <span>Meus Produtos</span>
            {savedCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-rose-500/20 text-rose-300 text-xs font-mono-num font-bold">
                {savedCount}
              </span>
            )}
          </button>

          <button
            onClick={onOpenBackup}
            className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-800 hover:text-white transition-colors text-slate-300"
            title="Fazer backup ou restaurar arquivos JSON"
          >
            <Database className="w-4 h-4 text-blue-400" />
            <span>Backup (JSON)</span>
          </button>

          <button
            onClick={onOpenTechSheet}
            className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-800 hover:text-white transition-colors text-slate-300"
            title="Gerar Ficha Técnica para Impressão ou WhatsApp"
          >
            <FileText className="w-4 h-4 text-emerald-400" />
            <span>Ficha Técnica</span>
          </button>
        </nav>

        {/* Primary Actions Zone */}
        <div className="flex items-center gap-2">
          <button
            onClick={onNewCalculation}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-bold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
            title="Limpar formulário e começar novo cálculo"
          >
            <PlusCircle className="w-4 h-4 text-emerald-400" />
            <span>Novo Cálculo</span>
          </button>

          <button
            onClick={onOpenTechSheet}
            className="flex items-center gap-1.5 px-3 sm:px-3.5 py-2 text-xs sm:text-sm font-bold rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-colors shadow-sm"
          >
            <Share2 className="w-4 h-4" />
            <span className="hidden sm:inline">Exportar</span>
          </button>
        </div>
      </div>

      {/* Mobile Submenu for compact screens */}
      <div className="md:hidden flex items-center justify-around border-t border-slate-800/80 px-2 py-1.5 bg-slate-900/95 text-xs text-slate-300">
        <button onClick={onOpenPresets} className="flex items-center gap-1 py-1 px-1.5 rounded hover:bg-slate-800">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Modelos</span>
        </button>
        <button onClick={onOpenSaved} className="flex items-center gap-1 py-1 px-1.5 rounded hover:bg-slate-800">
          <FolderHeart className="w-3.5 h-3.5 text-rose-400" />
          <span>Salvos ({savedCount})</span>
        </button>
        <button onClick={onOpenBackup} className="flex items-center gap-1 py-1 px-1.5 rounded hover:bg-slate-800">
          <Database className="w-3.5 h-3.5 text-blue-400" />
          <span>Backup</span>
        </button>
        <button onClick={onOpenTechSheet} className="flex items-center gap-1 py-1 px-1.5 rounded hover:bg-slate-800">
          <FileText className="w-3.5 h-3.5 text-emerald-400" />
          <span>Ficha</span>
        </button>
      </div>
    </header>
  );
};
