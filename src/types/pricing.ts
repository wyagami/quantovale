export type UnitCategory = 'weight' | 'volume' | 'units' | 'length';

export type WeightUnit = 'kg' | 'g' | 'mg';
export type VolumeUnit = 'l' | 'ml' | 'xicara' | 'colher_sopa' | 'colher_cha';
export type CountUnit = 'un' | 'pct' | 'cx' | 'dz' | 'cento';
export type LengthUnit = 'm' | 'cm' | 'mm';

export type Unit = WeightUnit | VolumeUnit | CountUnit | LengthUnit;

export interface MaterialItem {
  id: string;
  name: string;
  category?: 'ingrediente' | 'embalagem' | 'insumo' | 'outro';
  // Dados de compra
  purchasePrice: number; // Ex: R$ 8.50
  purchaseQuantity: number; // Ex: 1
  purchaseUnit: Unit; // Ex: 'kg'
  packageUnitsCount?: number; // Para pacotes/caixas que contém X gramas ou X unidades (ex: 1 pct de 500g ou 1 cx de 100un)
  // Dados de uso na receita/produção
  usedQuantity: number; // Ex: 250
  usedUnit: Unit; // Ex: 'g'
  wastePercentage?: number; // Fator de perda/aparas opcional (ex: 5% de perda no corte)
}

export type LaborCalculationMode = 'salary' | 'hourly_rate';

export interface LaborConfig {
  mode: LaborCalculationMode;
  desiredSalary: number; // Ex: R$ 3.000 / mês
  workingDaysPerMonth: number; // Ex: 22 dias
  workingHoursPerDay: number; // Ex: 8 horas
  directHourlyRate: number; // Ex: R$ 25 / hora
  productionHours: number; // Horas gastas
  productionMinutes: number; // Minutos gastos
  workersCount: number; // Quantidade de pessoas
}

export type FixedExpenseMode = 'percentage' | 'fixed_value' | 'monthly_apportionment';

export interface FixedExpenseConfig {
  mode: FixedExpenseMode;
  ratePercentage: number; // Ex: 10% sobre o custo direto
  directValuePerBatch: number; // Ex: R$ 5,00 por produção
  monthlyBillsTotal: number; // Ex: R$ 800 (soma de luz, aluguel, internet, gás, MEI)
  estimatedMonthlyBatches: number; // Quantos lotes/produtos faz por mês para ratear
}

export interface TaxesAndFeesConfig {
  taxPercentage: number; // Simples / MEI / ICMS / DAS (ex: 4%)
  cardFeePercentage: number; // Taxa de cartão / maquininha (ex: 3.5%)
  cardFixedFee: number; // Taxa fixa por transação (ex: R$ 0.40)
  marketplacePercentage: number; // Taxa Shopee, Mercado Livre, iFood (ex: 14%)
  commissionPercentage: number; // Comissão de vendas (ex: 5%)
  shippingCost: number; // Frete embutido pago pelo vendedor (R$)
  otherVariableCostPercentage: number; // Outros custos variáveis %
}

export interface ProfitAndYieldConfig {
  targetProfitMargin: number; // Margem de lucro líquida desejada sobre o preço de venda (%)
  yieldQuantity: number; // Quantas unidades/fatias/porções rende o lote (ex: 12 fatias, 1 bolo, 50 doces)
  yieldUnitName: string; // Ex: 'unidade', 'fatia', 'peça', 'porção', 'frasco', 'serviço'
  enablePsychologicalPricing: boolean; // Arredondar para .90 ou .99
  psychologicalEnding: '.90' | '.99' | '.50';
  promoDiscountPercent: number; // Desconto seguro para promoção (ex: 10%)
}

export type DiagnosticSeverity = 'danger' | 'warning' | 'healthy' | 'premium';

export interface PricingDiagnostic {
  status: DiagnosticSeverity;
  headline: string;
  message: string;
  badgeLabel: string;
  badgeColor: string;
  recommendations: string[];
}

export interface WaterfallSegment {
  id: string;
  label: string;
  batchValue: number;
  unitValue: number;
  percentageOfPrice: number;
  color: string;
  description: string;
}

export interface PricingResult {
  // Custos do lote
  batchMaterialsCost: number;
  batchLaborCost: number;
  batchFixedExpensesCost: number;
  batchShippingCost: number;
  batchTotalCost: number;

  // Custos por unidade
  unitMaterialsCost: number;
  unitLaborCost: number;
  unitFixedExpensesCost: number;
  unitShippingCost: number;
  unitTotalCost: number;

  // Deduções variáveis sobre o preço de venda (%)
  totalVariableDeductionsPercent: number;
  isMarginViable: boolean; // Se deduções + margem >= 100%

  // Preços calculados por unidade
  unitMinPrice: number; // Preço de equilíbrio (lucro 0)
  unitRecommendedPrice: number; // Preço com a margem desejada
  unitPromoPrice: number; // Preço promocional seguro
  unitPsychologicalPrice: number; // Preço com terminação comercial (.90/.99)

  // Preços do lote total
  batchMinPrice: number;
  batchRecommendedPrice: number;
  batchPromoPrice: number;

  // Lucros e Margens reais calculadas no Preço Recomendado
  unitNetProfit: number;
  batchNetProfit: number;
  realNetMarginPercent: number;
  realMarkupMultiplier: number;
  realMarkupPercent: number;

  // Ponto de equilíbrio
  breakEvenUnitsPerMonth: number;

  // Diagnóstico inteligente
  diagnostic: PricingDiagnostic;

  // Gráfico de cascata/decomposição
  waterfallSegments: WaterfallSegment[];
}

export interface SavedProduct {
  id: string;
  title: string;
  category: string;
  notes?: string;
  updatedAt: string;
  materials: MaterialItem[];
  labor: LaborConfig;
  fixedExpenses: FixedExpenseConfig;
  taxesAndFees: TaxesAndFeesConfig;
  profitAndYield: ProfitAndYieldConfig;
}
