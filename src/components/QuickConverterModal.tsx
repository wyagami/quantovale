import React, { useState } from 'react';
import { X, ArrowLeftRight, Scale, Droplet, Ruler, Sparkles, Copy, Check } from 'lucide-react';
import { Unit } from '../types/pricing';
import { UNIT_DEFINITIONS, UNIT_GROUPS, convertDirectUnits } from '../utils/conversions';

interface QuickConverterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const QuickConverterModal: React.FC<QuickConverterModalProps> = ({ isOpen, onClose }) => {
  const [value, setValue] = useState<number>(1);
  const [fromUnit, setFromUnit] = useState<Unit>('kg');
  const [toUnit, setToUnit] = useState<Unit>('g');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const convertedValue = convertDirectUnits(value, fromUnit, toUnit);

  const handleSwap = () => {
    const temp = fromUnit;
    setFromUnit(toUnit);
    setToUnit(temp);
  };

  const handleCopy = () => {
    if (convertedValue !== null) {
      navigator.clipboard.writeText(`${convertedValue} ${UNIT_DEFINITIONS[toUnit].symbol}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Pre-calculated quick cheat sheet table for culinary & crafts
  const quickCheatSheet = [
    { title: '1 Quilograma (kg)', result: '1.000 gramas (g)' },
    { title: '1 Litro (L)', result: '1.000 mililitros (ml)' },
    { title: '1 Xícara de chá (líquidos)', result: '240 ml' },
    { title: '1 Colher de sopa', result: '15 ml / ~12g farinha / ~15g açúcar' },
    { title: '1 Colher de chá', result: '5 ml / ~4g fermento' },
    { title: '1 Dúzia de ovos/itens', result: '12 unidades' },
    { title: '1 Cento de forminhas/doces', result: '100 unidades' },
    { title: '1 Metro linear (m)', result: '100 centímetros (cm)' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden my-6">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between gap-3 bg-slate-950/90">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400">
              <ArrowLeftRight className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white">
                Conversor Rápido de Medidas
              </h2>
              <p className="text-xs text-slate-400">
                Transforme peso, volume e medidas de embalagens na hora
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
        <div className="p-6 overflow-y-auto space-y-6">
          
          {/* Interactive Live Converter */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 block">
              Conversão Direta
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-11 gap-3 items-center">
              
              {/* De (From) */}
              <div className="sm:col-span-5 space-y-2">
                <label className="text-[11px] text-slate-400 font-semibold block">De:</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    step="any"
                    value={value || ''}
                    onChange={(e) => setValue(parseFloat(e.target.value) || 0)}
                    className="w-28 px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white font-mono-num font-bold focus:outline-none focus:border-cyan-500"
                  />
                  <select
                    value={fromUnit}
                    onChange={(e) => setFromUnit(e.target.value as Unit)}
                    className="flex-1 px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white font-semibold focus:outline-none focus:border-cyan-500"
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

              {/* Botão Trocar */}
              <div className="sm:col-span-1 flex justify-center pt-4 sm:pt-0">
                <button
                  type="button"
                  onClick={handleSwap}
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                  title="Inverter unidades"
                >
                  <ArrowLeftRight className="w-4 h-4" />
                </button>
              </div>

              {/* Para (To) */}
              <div className="sm:col-span-5 space-y-2">
                <label className="text-[11px] text-slate-400 font-semibold block">Para:</label>
                <select
                  value={toUnit}
                  onChange={(e) => setToUnit(e.target.value as Unit)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white font-semibold focus:outline-none focus:border-cyan-500"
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

            {/* Resultado Box */}
            <div className="mt-4 p-4 rounded-xl bg-cyan-950/40 border border-cyan-500/30 flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-cyan-400 block">Resultado Convertido</span>
                <div className="text-2xl font-black text-white font-mono-num mt-0.5">
                  {convertedValue !== null ? (
                    `${convertedValue} ${UNIT_DEFINITIONS[toUnit].symbol}`
                  ) : (
                    <span className="text-sm font-normal text-amber-400">
                      Unidades de categorias diferentes (ex: peso e comprimento)
                    </span>
                  )}
                </div>
              </div>

              {convertedValue !== null && (
                <button
                  type="button"
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold rounded-lg transition-colors"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Copiado' : 'Copiar'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Tabela de Equivalências Culinárias e de Produção */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400" />
              Guia Prático de Equivalências
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {quickCheatSheet.map((item, i) => (
                <div
                  key={i}
                  className="p-3 rounded-lg bg-slate-950/60 border border-slate-800/80 flex items-center justify-between text-xs"
                >
                  <span className="font-semibold text-slate-300">{item.title}</span>
                  <span className="font-mono-num font-bold text-cyan-400">{item.result}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
