import { Unit, UnitCategory } from '../types/pricing';

export interface UnitDefinition {
  code: Unit;
  name: string;
  category: UnitCategory;
  baseRatio: number; // Fator multiplicador para a unidade base da categoria
  symbol: string;
}

export const UNIT_DEFINITIONS: Record<Unit, UnitDefinition> = {
  // Peso (Base: grama)
  kg: { code: 'kg', name: 'Quilograma (kg)', category: 'weight', baseRatio: 1000, symbol: 'kg' },
  g: { code: 'g', name: 'Grama (g)', category: 'weight', baseRatio: 1, symbol: 'g' },
  mg: { code: 'mg', name: 'Miligrama (mg)', category: 'weight', baseRatio: 0.001, symbol: 'mg' },

  // Volume (Base: mililitro)
  l: { code: 'l', name: 'Litro (L)', category: 'volume', baseRatio: 1000, symbol: 'L' },
  ml: { code: 'ml', name: 'Mililitro (ml)', category: 'volume', baseRatio: 1, symbol: 'ml' },
  xicara: { code: 'xicara', name: 'Xícara (240 ml)', category: 'volume', baseRatio: 240, symbol: 'xíc.' },
  colher_sopa: { code: 'colher_sopa', name: 'Colher de Sopa (15 ml)', category: 'volume', baseRatio: 15, symbol: 'c.sopa' },
  colher_cha: { code: 'colher_cha', name: 'Colher de Chá (5 ml)', category: 'volume', baseRatio: 5, symbol: 'c.chá' },

  // Unidades contáveis (Base: unidade unitária)
  un: { code: 'un', name: 'Unidade (un)', category: 'units', baseRatio: 1, symbol: 'un' },
  dz: { code: 'dz', name: 'Dúzia (12 un)', category: 'units', baseRatio: 12, symbol: 'dz' },
  cento: { code: 'cento', name: 'Cento (100 un)', category: 'units', baseRatio: 100, symbol: 'cento' },
  pct: { code: 'pct', name: 'Pacote (pct)', category: 'units', baseRatio: 1, symbol: 'pct' },
  cx: { code: 'cx', name: 'Caixa (cx)', category: 'units', baseRatio: 1, symbol: 'cx' },

  // Comprimento (Base: centímetro)
  m: { code: 'm', name: 'Metro (m)', category: 'length', baseRatio: 100, symbol: 'm' },
  cm: { code: 'cm', name: 'Centímetro (cm)', category: 'length', baseRatio: 1, symbol: 'cm' },
  mm: { code: 'mm', name: 'Milímetro (mm)', category: 'length', baseRatio: 0.1, symbol: 'mm' },
};

/**
 * Agrupamentos de unidades para seleção em Dropdowns
 */
export const UNIT_GROUPS = [
  {
    category: 'weight',
    label: 'Peso / Massa',
    units: ['kg', 'g', 'mg'] as Unit[],
  },
  {
    category: 'volume',
    label: 'Volume / Líquidos',
    units: ['l', 'ml', 'xicara', 'colher_sopa', 'colher_cha'] as Unit[],
  },
  {
    category: 'units',
    label: 'Unidades & Pacotes',
    units: ['un', 'dz', 'cento', 'pct', 'cx'] as Unit[],
  },
  {
    category: 'length',
    label: 'Comprimento / Tecidos',
    units: ['m', 'cm', 'mm'] as Unit[],
  },
];

/**
 * Calcula o custo proporcional exato de um material ou ingrediente
 * considerando conversão de unidades, pacotes fracionados e perdas.
 */
export function calculateMaterialItemCost(
  purchasePrice: number,
  purchaseQuantity: number,
  purchaseUnit: Unit,
  usedQuantity: number,
  usedUnit: Unit,
  packageUnitsCount?: number,
  wastePercentage: number = 0
): number {
  if (purchasePrice <= 0 || purchaseQuantity <= 0 || usedQuantity <= 0) {
    return 0;
  }

  const pDef = UNIT_DEFINITIONS[purchaseUnit];
  const uDef = UNIT_DEFINITIONS[usedUnit];

  if (!pDef || !uDef) return 0;

  let totalPurchaseBaseUnits = 0;
  let totalUsedBaseUnits = 0;

  // CASO 1: Mesma categoria direta (ex: comprou kg, usou g; comprou L, usou ml; comprou m, usou cm)
  if (pDef.category === uDef.category) {
    totalPurchaseBaseUnits = purchaseQuantity * pDef.baseRatio;
    totalUsedBaseUnits = usedQuantity * uDef.baseRatio;
  }
  // CASO 2: Comprou pacote/caixa com quantidade de gramas/ml/unidades especificadas
  // Exemplo: Comprou 1 pacote de R$ 9,00 que tem 500g no pacote. Usou 120g na receita.
  else if (
    (purchaseUnit === 'pct' || purchaseUnit === 'cx' || purchaseUnit === 'un') &&
    packageUnitsCount &&
    packageUnitsCount > 0
  ) {
    // packageUnitsCount está na mesma grandeza da unidade usada (ou convertível)
    // Se a unidade de uso é peso (ex: g), packageUnitsCount é em gramas
    totalPurchaseBaseUnits = purchaseQuantity * packageUnitsCount * (uDef.category === 'weight' ? 1 : 1);
    totalUsedBaseUnits = usedQuantity;
  }
  // CASO 3: Compra por peso e uso por volume aproximado de cozinha (1 xícara de farinha ~ 120g, etc.)
  else if (pDef.category === 'weight' && uDef.category === 'volume') {
    // Estimativa de densidade culinária padrão (1ml ~ 1g para líquidos/massa)
    totalPurchaseBaseUnits = purchaseQuantity * pDef.baseRatio; // em gramas
    totalUsedBaseUnits = usedQuantity * uDef.baseRatio; // em ml ~ g
  } else if (pDef.category === 'volume' && uDef.category === 'weight') {
    totalPurchaseBaseUnits = purchaseQuantity * pDef.baseRatio; // em ml
    totalUsedBaseUnits = usedQuantity * uDef.baseRatio; // em g ~ ml
  } else {
    // Fallback: cálculo proporcional direto
    totalPurchaseBaseUnits = purchaseQuantity;
    totalUsedBaseUnits = usedQuantity;
  }

  if (totalPurchaseBaseUnits <= 0) return 0;

  const costPerBaseUnit = purchasePrice / totalPurchaseBaseUnits;
  let rawCost = costPerBaseUnit * totalUsedBaseUnits;

  // Adiciona perda/desperdício se aplicável
  if (wastePercentage > 0) {
    rawCost = rawCost * (1 + wastePercentage / 100);
  }

  return Number(rawCost.toFixed(4));
}

/**
 * Converte valor entre unidades compatíveis de forma direta
 */
export function convertDirectUnits(value: number, fromUnit: Unit, toUnit: Unit): number | null {
  const fromDef = UNIT_DEFINITIONS[fromUnit];
  const toDef = UNIT_DEFINITIONS[toUnit];

  if (!fromDef || !toDef) return null;
  if (fromDef.category !== toDef.category) return null;

  const baseValue = value * fromDef.baseRatio;
  return baseValue / toDef.baseRatio;
}
