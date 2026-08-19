import {
  FixedExpenseConfig,
  LaborConfig,
  MaterialItem,
  PricingDiagnostic,
  PricingResult,
  ProfitAndYieldConfig,
  TaxesAndFeesConfig,
  WaterfallSegment,
} from '../types/pricing';
import { calculateMaterialItemCost } from './conversions';

export function calculatePricing(
  materials: MaterialItem[],
  labor: LaborConfig,
  fixedExpenses: FixedExpenseConfig,
  taxesAndFees: TaxesAndFeesConfig,
  profitAndYield: ProfitAndYieldConfig
): PricingResult {
  // 1. Custo Direto dos Materiais / Insumos do lote
  const batchMaterialsCost = materials.reduce((acc, item) => {
    const itemCost = calculateMaterialItemCost(
      item.purchasePrice,
      item.purchaseQuantity,
      item.purchaseUnit,
      item.usedQuantity,
      item.usedUnit,
      item.packageUnitsCount,
      item.wastePercentage || 0
    );
    return acc + itemCost;
  }, 0);

  // 2. Mão de Obra do lote
  let hourlyRate = 0;
  if (labor.mode === 'salary') {
    const monthlyHours = Math.max(1, (labor.workingDaysPerMonth || 22) * (labor.workingHoursPerDay || 8));
    hourlyRate = (labor.desiredSalary || 0) / monthlyHours;
  } else {
    hourlyRate = labor.directHourlyRate || 0;
  }

  const batchProductionHours = (labor.productionHours || 0) + (labor.productionMinutes || 0) / 60;
  const batchLaborCost = hourlyRate * batchProductionHours * Math.max(1, labor.workersCount || 1);

  // 3. Despesas Fixas / Operacionais do lote
  let batchFixedExpensesCost = 0;
  if (fixedExpenses.mode === 'percentage') {
    const directBase = batchMaterialsCost + batchLaborCost;
    batchFixedExpensesCost = directBase * ((fixedExpenses.ratePercentage || 0) / 100);
  } else if (fixedExpenses.mode === 'fixed_value') {
    batchFixedExpensesCost = fixedExpenses.directValuePerBatch || 0;
  } else if (fixedExpenses.mode === 'monthly_apportionment') {
    const batches = Math.max(1, fixedExpenses.estimatedMonthlyBatches || 1);
    batchFixedExpensesCost = (fixedExpenses.monthlyBillsTotal || 0) / batches;
  }

  // 4. Frete embutido do lote
  const batchShippingCost = taxesAndFees.shippingCost || 0;

  // Custo Total de Produção do Lote
  const batchTotalCost = batchMaterialsCost + batchLaborCost + batchFixedExpensesCost + batchShippingCost;

  // Rendimento
  const yieldCount = Math.max(1, profitAndYield.yieldQuantity || 1);

  // Custos por unidade
  const unitMaterialsCost = batchMaterialsCost / yieldCount;
  const unitLaborCost = batchLaborCost / yieldCount;
  const unitFixedExpensesCost = batchFixedExpensesCost / yieldCount;
  const unitShippingCost = batchShippingCost / yieldCount;
  const unitTotalCost = batchTotalCost / yieldCount;

  // 5. Deduções variáveis que incidem em % sobre o Preço de Venda
  const taxPct = taxesAndFees.taxPercentage || 0;
  const cardPct = taxesAndFees.cardFeePercentage || 0;
  const mktPct = taxesAndFees.marketplacePercentage || 0;
  const comPct = taxesAndFees.commissionPercentage || 0;
  const otherPct = taxesAndFees.otherVariableCostPercentage || 0;

  const totalVariableDeductionsPercent = taxPct + cardPct + mktPct + comPct + otherPct;
  const fixedCardFeePerUnit = (taxesAndFees.cardFixedFee || 0);

  // Margem desejada
  const targetMargin = Math.max(0, profitAndYield.targetProfitMargin || 0);

  // Verificação de viabilidade matemática (divisor não pode ser <= 0)
  const marginSum = totalVariableDeductionsPercent + targetMargin;
  const isMarginViable = marginSum < 98; // Se a soma das porcentagens for >= 98%, é matematicamente inviável

  // Cálculo do Preço Mínimo (Ponto de Equilíbrio: Margem = 0%)
  const minDivisor = Math.max(0.02, 1 - totalVariableDeductionsPercent / 100);
  const unitMinPrice = (unitTotalCost + fixedCardFeePerUnit) / minDivisor;

  // Cálculo do Preço Recomendado (Preço com a Margem Desejada)
  let unitRecommendedPrice = 0;
  if (isMarginViable) {
    const recDivisor = 1 - marginSum / 100;
    unitRecommendedPrice = (unitTotalCost + fixedCardFeePerUnit) / recDivisor;
  } else {
    // Fallback caso usuário tenha colocado 100% de taxas + margem
    unitRecommendedPrice = unitTotalCost * 2;
  }

  // Preço Promocional (com metade da margem de lucro ou desconto seguro estipulado)
  const promoDiscount = Math.min(50, Math.max(1, profitAndYield.promoDiscountPercent || 10));
  let unitPromoPrice = unitRecommendedPrice * (1 - promoDiscount / 100);
  // Garantir que a promoção não fique abaixo do preço mínimo
  if (unitPromoPrice < unitMinPrice) {
    unitPromoPrice = unitMinPrice * 1.05; // 5% de segurança mínima
  }

  // Preço Psicológico (.90 / .99 / .50)
  let unitPsychologicalPrice = unitRecommendedPrice;
  if (profitAndYield.enablePsychologicalPricing && unitRecommendedPrice > 0) {
    const ending = profitAndYield.psychologicalEnding || '.90';
    const endingFloat = parseFloat(ending);
    const floorValue = Math.floor(unitRecommendedPrice);
    let candidate = floorValue + endingFloat;
    if (candidate < unitRecommendedPrice) {
      candidate = floorValue + 1 + endingFloat;
    }
    unitPsychologicalPrice = candidate;
  }

  // Preços do lote
  const batchMinPrice = unitMinPrice * yieldCount;
  const batchRecommendedPrice = unitRecommendedPrice * yieldCount;
  const batchPromoPrice = unitPromoPrice * yieldCount;

  // Lucro Líquido Real e Margem no Preço Recomendado
  const deductionsAmountInReais = unitRecommendedPrice * (totalVariableDeductionsPercent / 100) + fixedCardFeePerUnit;
  const unitNetProfit = Math.max(0, unitRecommendedPrice - unitTotalCost - deductionsAmountInReais);
  const batchNetProfit = unitNetProfit * yieldCount;

  const realNetMarginPercent = unitRecommendedPrice > 0 ? (unitNetProfit / unitRecommendedPrice) * 100 : 0;
  const realMarkupMultiplier = unitTotalCost > 0 ? unitRecommendedPrice / unitTotalCost : 1;
  const realMarkupPercent = unitTotalCost > 0 ? ((unitRecommendedPrice - unitTotalCost) / unitTotalCost) * 100 : 0;

  // Ponto de equilíbrio mensal (unidades para cobrir despesas fixas mensais se configurado)
  let breakEvenUnitsPerMonth = 0;
  const contributionMarginPerUnit = unitRecommendedPrice - (unitMaterialsCost + unitShippingCost + deductionsAmountInReais);
  if (contributionMarginPerUnit > 0 && fixedExpenses.monthlyBillsTotal > 0) {
    breakEvenUnitsPerMonth = Math.ceil(fixedExpenses.monthlyBillsTotal / contributionMarginPerUnit);
  } else {
    breakEvenUnitsPerMonth = Math.ceil(yieldCount);
  }

  // 6. Diagnóstico Inteligente
  const diagnostic = generateDiagnostic(
    realNetMarginPercent,
    unitRecommendedPrice,
    unitMinPrice,
    unitTotalCost,
    totalVariableDeductionsPercent,
    unitLaborCost,
    unitMaterialsCost,
    yieldCount,
    profitAndYield.yieldUnitName
  );

  // 7. Gráfico de Decomposição / Cascata (Waterfall)
  const waterfallSegments = buildWaterfallSegments(
    unitMaterialsCost,
    unitLaborCost,
    unitFixedExpensesCost,
    deductionsAmountInReais,
    unitNetProfit,
    unitRecommendedPrice,
    yieldCount
  );

  return {
    batchMaterialsCost,
    batchLaborCost,
    batchFixedExpensesCost,
    batchShippingCost,
    batchTotalCost,

    unitMaterialsCost,
    unitLaborCost,
    unitFixedExpensesCost,
    unitShippingCost,
    unitTotalCost,

    totalVariableDeductionsPercent,
    isMarginViable,

    unitMinPrice,
    unitRecommendedPrice,
    unitPromoPrice,
    unitPsychologicalPrice,

    batchMinPrice,
    batchRecommendedPrice,
    batchPromoPrice,

    unitNetProfit,
    batchNetProfit,
    realNetMarginPercent,
    realMarkupMultiplier,
    realMarkupPercent,

    breakEvenUnitsPerMonth,
    diagnostic,
    waterfallSegments,
  };
}

/**
 * Simula a saúde e lucro se o usuário definir manualmente um preço de venda de mercado
 */
export function simulateCustomPrice(
  customUnitPrice: number,
  unitTotalCost: number,
  totalVariableDeductionsPercent: number,
  fixedCardFee: number,
  yieldQuantity: number
) {
  if (customUnitPrice <= 0) {
    return {
      netProfit: 0,
      netMarginPercent: 0,
      markupPercent: 0,
      status: 'danger' as const,
      message: 'Informe um preço válido.',
    };
  }

  const deductions = customUnitPrice * (totalVariableDeductionsPercent / 100) + fixedCardFee;
  const netProfit = customUnitPrice - unitTotalCost - deductions;
  const netMarginPercent = (netProfit / customUnitPrice) * 100;
  const markupPercent = unitTotalCost > 0 ? ((customUnitPrice - unitTotalCost) / unitTotalCost) * 100 : 0;

  let status: 'danger' | 'warning' | 'healthy' | 'premium' = 'healthy';
  let message = '';

  if (netProfit <= 0) {
    status = 'danger';
    message = 'Você terá PREJUÍZO cobrando este valor! Cada venda consome seu próprio bolso.';
  } else if (netMarginPercent < 15) {
    status = 'warning';
    message = 'Margem muito apertada! Qualquer taxa extra, devolução ou atraso causará prejuízo.';
  } else if (netMarginPercent <= 40) {
    status = 'healthy';
    message = 'Preço equilibrado! Margem saudável e sustentável para o seu negócio.';
  } else {
    status = 'premium';
    message = 'Margem excelente e alta lucratividade! Ideal para posicionamento diferenciado.';
  }

  return {
    netProfit,
    netMarginPercent,
    markupPercent,
    batchNetProfit: netProfit * Math.max(1, yieldQuantity),
    status,
    message,
  };
}

function generateDiagnostic(
  marginPercent: number,
  price: number,
  minPrice: number,
  cost: number,
  taxFeesPercent: number,
  laborCost: number,
  materialsCost: number,
  yieldCount: number,
  unitName: string
): PricingDiagnostic {
  const recommendations: string[] = [];

  if (taxFeesPercent > 20) {
    recommendations.push(
      `Taxas e impostos representam ${taxFeesPercent.toFixed(1)}% do preço. Considere incentivar pagamentos via Pix (0% a 1% de taxa) para aumentar sua margem sem mexer no preço.`
    );
  }

  if (laborCost > materialsCost * 2 && laborCost > 0) {
    recommendations.push(
      'A mão de obra é o maior peso do seu custo. Padronizar processos ou produzir em lotes maiores reduzirá o tempo por unidade drasticamente.'
    );
  }

  if (materialsCost > laborCost * 3 && materialsCost > 0) {
    recommendations.push(
      'Os materiais são o maior custo da sua operação. Negociar compras em atacado ou pacotes maiores aumentará seu lucro imediato.'
    );
  }

  if (marginPercent <= 0 || price < minPrice) {
    return {
      status: 'danger',
      headline: 'Você está pagando para trabalhar!',
      message:
        'O preço calculado não cobre os custos totais mais as taxas e impostos. Vender por este valor gerará prejuízo acumulado.',
      badgeLabel: 'Prejuízo Iminente',
      badgeColor: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
      recommendations: [
        `O preço mínimo absoluto para não ter prejuízo é de R$ ${minPrice.toFixed(2)} por ${unitName}.`,
        'Aumente a margem de lucro desejada ou reduza custos de ingredientes e tempo.',
        ...recommendations,
      ],
    };
  }

  if (marginPercent < 18) {
    return {
      status: 'warning',
      headline: 'Seu preço está competitivo, mas sua margem é baixa.',
      message: `Com apenas ${marginPercent.toFixed(1)}% de margem líquida, você fica vulnerável a oscilações no preço dos insumos, taxas bancárias ou imprevistos operacionais.`,
      badgeLabel: 'Margem Apertada',
      badgeColor: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
      recommendations: [
        'Tente subir sua margem para pelo menos 25% a 35% para garantir reinvestimento e fluxo de caixa seguro.',
        'Ofereça combos, kits ou valor agregado (ex: embalagem especial) para elevar o ticket médio.',
        ...recommendations,
      ],
    };
  }

  if (marginPercent <= 45) {
    return {
      status: 'healthy',
      headline: 'Preço saudável e lucratividade sustentável!',
      message: `Sua margem de ${marginPercent.toFixed(1)}% é excelente para o mercado. Cobre todos os custos, remunera seu trabalho com folga e gera caixa para crescer.`,
      badgeLabel: 'Preço Sustentável & Saudável',
      badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      recommendations: [
        'Você pode usar o Preço Promocional para campanhas sazonais sem comprometer o lucro básico.',
        'Mantenha o controle mensal dos preços de compra para atualizar o cálculo se a inflação subir.',
        ...recommendations,
      ],
    };
  }

  return {
    status: 'premium',
    headline: 'Margem alta e excelente retorno sobre o custo!',
    message: `Com ${marginPercent.toFixed(1)}% de margem líquida, seu produto opera em faixa premium. Garanta que a experiência do cliente e acabamento correspondam a esse alto valor.`,
    badgeLabel: 'Alta Margem / Premium',
    badgeColor: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    recommendations: [
      'Invista em apresentação impecável, fotos profissionais e atendimento encantador para sustentar a percepção de valor.',
      'Você tem bastante gordura para oferecer frete grátis ou brindes surpresa aos melhores clientes.',
      ...recommendations,
    ],
  };
}

function buildWaterfallSegments(
  unitMaterials: number,
  unitLabor: number,
  unitFixed: number,
  unitTaxesAndFees: number,
  unitNetProfit: number,
  unitPrice: number,
  yieldCount: number
): WaterfallSegment[] {
  if (unitPrice <= 0) return [];

  const safePrice = Math.max(0.01, unitPrice);

  return [
    {
      id: 'materials',
      label: 'Materiais & Insumos',
      unitValue: unitMaterials,
      batchValue: unitMaterials * yieldCount,
      percentageOfPrice: (unitMaterials / safePrice) * 100,
      color: '#3b82f6', // blue-500
      description: 'Ingredientes, embalagens e matérias-primas diretas.',
    },
    {
      id: 'labor',
      label: 'Mão de Obra (Tempo)',
      unitValue: unitLabor,
      batchValue: unitLabor * yieldCount,
      percentageOfPrice: (unitLabor / safePrice) * 100,
      color: '#8b5cf6', // violet-500
      description: 'Remuneração pelo tempo e esforço gasto na produção.',
    },
    {
      id: 'fixed',
      label: 'Despesas & Rateio',
      unitValue: unitFixed,
      batchValue: unitFixed * yieldCount,
      percentageOfPrice: (unitFixed / safePrice) * 100,
      color: '#f59e0b', // amber-500
      description: 'Energia, gás, água, aluguel, internet e custos fixos.',
    },
    {
      id: 'taxes',
      label: 'Impostos, Taxas & Comissões',
      unitValue: unitTaxesAndFees,
      batchValue: unitTaxesAndFees * yieldCount,
      percentageOfPrice: (unitTaxesAndFees / safePrice) * 100,
      color: '#f43f5e', // rose-500
      description: 'Simples/MEI, taxa de cartão de crédito e marketplace.',
    },
    {
      id: 'profit',
      label: 'Lucro Líquido Real',
      unitValue: unitNetProfit,
      batchValue: unitNetProfit * yieldCount,
      percentageOfPrice: (unitNetProfit / safePrice) * 100,
      color: '#10b981', // emerald-500
      description: 'O dinheiro limpo que sobra para você reinvestir ou retirar.',
    },
  ];
}
