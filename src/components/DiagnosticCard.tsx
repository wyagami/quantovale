import React, { useEffect, useRef } from 'react';
import { 
  AlertTriangle, 
  CheckCircle2, 
  AlertOctagon, 
  Crown, 
  Lightbulb, 
  Sparkles,
  ArrowRight
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { PricingDiagnostic, PricingResult } from '../types/pricing';
import { formatCurrency, formatPercent } from '../utils/formatters';

interface DiagnosticCardProps {
  diagnostic: PricingDiagnostic;
  result: PricingResult;
  onAdjustMargin?: (newMargin: number) => void;
}

export const DiagnosticCard: React.FC<DiagnosticCardProps> = ({
  diagnostic,
  result,
  onAdjustMargin,
}) => {
  const previousStatusRef = useRef<string>(diagnostic.status);

  // Trigger brief celebratory confetti when user reaches healthy or premium margin
  useEffect(() => {
    if (
      (diagnostic.status === 'healthy' || diagnostic.status === 'premium') &&
      previousStatusRef.current !== 'healthy' &&
      previousStatusRef.current !== 'premium'
    ) {
      confetti({
        particleCount: 40,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#10b981', '#34d399', '#6ee7b7'],
      });
    }
    previousStatusRef.current = diagnostic.status;
  }, [diagnostic.status]);

  const getStatusIcon = () => {
    switch (diagnostic.status) {
      case 'danger':
        return <AlertOctagon className="w-6 h-6 text-rose-400" />;
      case 'warning':
        return <AlertTriangle className="w-6 h-6 text-amber-400" />;
      case 'healthy':
        return <CheckCircle2 className="w-6 h-6 text-emerald-400" />;
      case 'premium':
        return <Crown className="w-6 h-6 text-purple-400" />;
    }
  };

  const getBorderAndBg = () => {
    switch (diagnostic.status) {
      case 'danger':
        return 'border-rose-500/40 bg-rose-950/20';
      case 'warning':
        return 'border-amber-500/40 bg-amber-950/20';
      case 'healthy':
        return 'border-emerald-500/40 bg-emerald-950/20';
      case 'premium':
        return 'border-purple-500/40 bg-purple-950/20';
    }
  };

  return (
    <div className={`rounded-2xl border p-5 sm:p-6 transition-all duration-300 ${getBorderAndBg()}`}>
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        
        {/* Left: Headline & Diagnosis */}
        <div className="flex items-start gap-3.5 max-w-2xl">
          <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 shrink-0">
            {getStatusIcon()}
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className={`text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${diagnostic.badgeColor}`}>
                {diagnostic.badgeLabel}
              </span>
              <span className="text-xs text-slate-400 font-mono-num">
                Margem Líquida: <strong>{formatPercent(result.realNetMarginPercent)}</strong>
              </span>
            </div>
            
            <h2 className="text-lg sm:text-xl font-extrabold text-white mt-1.5 leading-snug">
              "{diagnostic.headline}"
            </h2>
            
            <p className="text-sm text-slate-300 mt-1 leading-relaxed">
              {diagnostic.message}
            </p>
          </div>
        </div>

        {/* Right: Quick Action Suggestions / Margin Boost */}
        <div className="bg-slate-900/90 border border-slate-800/80 rounded-xl p-3.5 min-w-[220px] shrink-0">
          <div className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 mb-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Ajuste Rápido de Margem</span>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {[25, 35, 45].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onAdjustMargin && onAdjustMargin(m)}
                className={`py-1.5 px-2 rounded-lg text-xs font-bold font-mono-num transition-all border ${
                  Math.round(result.realNetMarginPercent) === m
                    ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                    : 'bg-slate-800/80 hover:bg-slate-700 text-slate-200 border-slate-700'
                }`}
              >
                {m}%
              </button>
            ))}
          </div>

          <div className="text-[11px] text-slate-400 mt-2 text-center">
            Lucro unitário estimado:{' '}
            <strong className="text-emerald-400 font-mono-num">
              +{formatCurrency(result.unitNetProfit)}
            </strong>
          </div>
        </div>
      </div>

      {/* Actionable recommendations list */}
      {diagnostic.recommendations.length > 0 && (
        <div className="mt-4 pt-4 border-t border-slate-800/80">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-2.5">
            <Lightbulb className="w-4 h-4 text-amber-400" />
            <span>Recomendações Práticas para seu Preço:</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {diagnostic.recommendations.map((rec, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2 text-xs text-slate-300 bg-slate-900/50 p-2.5 rounded-lg border border-slate-800/60"
              >
                <ArrowRight className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span>{rec}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
