import {
  SalesRecord,
  KPIMetrics,
  RegionSummary,
  CategorySummary,
  StoreSummary,
  BusinessInsight
} from '../types';
import {
  calculateKPIMetrics,
  calculateRegionSummaries,
  calculateCategorySummaries,
  calculateStoreSummaries,
  formatCurrency,
  formatPercent
} from './calculations';

export interface InsightReport {
  overallKpi: KPIMetrics;
  insights: BusinessInsight[];
  bestRegion: RegionSummary | null;
  worstRegion: RegionSummary | null;
  targetMissStores: StoreSummary[];
  highReturnCategories: CategorySummary[];
  highStockoutStores: StoreSummary[];
  executiveSummaryText: string;
}

export function generateBusinessInsights(data: SalesRecord[]): InsightReport {
  const kpi = calculateKPIMetrics(data);
  const regions = calculateRegionSummaries(data);
  const categories = calculateCategorySummaries(data);
  const stores = calculateStoreSummaries(data);

  const insights: BusinessInsight[] = [];

  // 1. Regional Performance Insights
  const bestRegion = regions.length > 0 ? regions[0] : null; // sorted by net sales
  const worstRegion = regions.length > 0 ? regions[regions.length - 1] : null;

  if (bestRegion) {
    insights.push({
      id: 'ins-best-region',
      type: 'best_region',
      severity: 'success',
      title: `Top Region: ${bestRegion.region} Region`,
      description: `${bestRegion.region} generated ${formatCurrency(bestRegion.netSales)} in net sales, achieving ${formatPercent(bestRegion.targetAchievement)} of target across ${bestRegion.storeCount} stores.`,
      metric: `${formatCurrency(bestRegion.netSales)} (${formatPercent(bestRegion.targetAchievement)} Target)`,
      recommendation: `Replicate successful visual merchandising and stock replenishment strategies from ${bestRegion.region} to lower-performing regions.`
    });
  }

  if (worstRegion && worstRegion !== bestRegion) {
    const isUnderperforming = worstRegion.targetAchievement < 100;
    insights.push({
      id: 'ins-worst-region',
      type: 'worst_region',
      severity: isUnderperforming ? 'danger' : 'warning',
      title: `Regional Lag: ${worstRegion.region} Region`,
      description: `${worstRegion.region} trails with ${formatCurrency(worstRegion.netSales)} in net sales (${formatPercent(worstRegion.targetAchievement)} target achievement).`,
      metric: `${formatCurrency(worstRegion.netSales)} Net Sales`,
      recommendation: `Conduct store-level promotional audits and local footfall campaigns in ${worstRegion.region} to shrink target gap.`
    });
  }

  // 2. Stores Missing Target
  const targetMissStores = stores
    .filter((s) => !s.isMeetingTarget)
    .sort((a, b) => a.gap - b.gap); // largest negative gap first

  if (targetMissStores.length > 0) {
    const totalGap = targetMissStores.reduce((acc, s) => acc + Math.abs(s.gap), 0);
    const worstStore = targetMissStores[0];
    insights.push({
      id: 'ins-target-miss',
      type: 'target_miss',
      severity: 'danger',
      title: `${targetMissStores.length} Stores Missing Sales Target`,
      description: `${targetMissStores.length} out of ${stores.length} stores failed to hit 100% sales target, accumulating a combined revenue gap of ${formatCurrency(totalGap)}. Largest shortfall: ${worstStore.storeName} (${formatPercent(worstStore.targetAchievement)} target).`,
      metric: `${formatCurrency(totalGap)} Shortfall`,
      recommendation: `Focus store manager interventions and local discounts on ${worstStore.storeName} and top 3 lagging stores.`
    });
  } else if (stores.length > 0) {
    insights.push({
      id: 'ins-target-success',
      type: 'general',
      severity: 'success',
      title: 'All Filtered Stores Met Sales Target',
      description: 'Excellent performance! Every store in the current selection has met or exceeded 100% of its target sales.',
      metric: '100% Target Met',
      recommendation: 'Maintain momentum and consider revising quarterly stretch goals.'
    });
  }

  // 3. High Return Categories
  const avgReturnRate = kpi.returnRate;
  const highReturnCategories = categories
    .filter((c) => c.returnRate > Math.max(7.0, avgReturnRate * 1.15))
    .sort((a, b) => b.returnRate - a.returnRate);

  if (highReturnCategories.length > 0) {
    const topReturnCat = highReturnCategories[0];
    insights.push({
      id: 'ins-high-return',
      type: 'high_return',
      severity: 'warning',
      title: `High Return Rate in ${topReturnCat.category}`,
      description: `${topReturnCat.category} recorded a high return rate of ${formatPercent(topReturnCat.returnRate)} (${formatCurrency(topReturnCat.returnAmount)} returned), exceeding the overall benchmark of ${formatPercent(avgReturnRate)}.`,
      metric: `${formatPercent(topReturnCat.returnRate)} Return Rate`,
      recommendation: `Review sizing guides, product quality controls, and customer feedback for ${topReturnCat.category}.`
    });
  }

  // 4. Stockout Risk Alerts
  const highStockoutStores = stores
    .filter((s) => s.stockoutDays >= 12)
    .sort((a, b) => b.stockoutDays - a.stockoutDays);

  if (highStockoutStores.length > 0) {
    const topStockout = highStockoutStores[0];
    insights.push({
      id: 'ins-stockout-risk',
      type: 'stockout_risk',
      severity: 'danger',
      title: `Stockout Bottleneck Detected`,
      description: `${highStockoutStores.length} stores suffered severe inventory stockouts (>=12 stockout days). Top affected: ${topStockout.storeName} with ${topStockout.stockoutDays} cumulative stockout days.`,
      metric: `${topStockout.stockoutDays} Days Stockout`,
      recommendation: `Re-evaluate safety stock levels and shorten supplier lead times for ${topStockout.storeName} and high-traffic locations.`
    });
  } else if (kpi.totalStockoutDays > 0) {
    insights.push({
      id: 'ins-stockout-moderate',
      type: 'stockout_risk',
      severity: 'info',
      title: `Stockout Levels Controlled`,
      description: `Cumulative stockout days across selection is ${kpi.totalStockoutDays} days (average ${kpi.avgStockoutDays.toFixed(1)} days/record).`,
      metric: `${kpi.totalStockoutDays} Total Days`,
      recommendation: 'Monitor fast-moving SKUs weekly to prevent weekend inventory exhaustion.'
    });
  }

  // Executive Summary text auto-generator
  const overallPerfText = kpi.targetAchievementRate >= 100 ? 'exceeded' : 'missed';
  const executiveSummaryText = `During the selected period across ${data.length} records, retail net sales totaled ${formatCurrency(kpi.totalNetSales)} against a target of ${formatCurrency(kpi.totalTargetSales)}, achieving ${formatPercent(kpi.targetAchievementRate)} of target (${overallPerfText} target by ${formatCurrency(Math.abs(kpi.salesVsTargetGap))}). The Average Transaction Value (ATV) was ${formatCurrency(kpi.averageTransactionValue)} over ${kpi.totalTransactions.toLocaleString()} customer transactions. Returns averaged ${formatPercent(kpi.returnRate)} (${formatCurrency(kpi.totalReturnAmount)}), while discounts averaged ${formatPercent(kpi.discountRate)}. ${bestRegion ? `The top performing region is ${bestRegion.region} (${formatCurrency(bestRegion.netSales)} sales, ${formatPercent(bestRegion.targetAchievement)} target achievement).` : ''} ${targetMissStores.length > 0 ? `${targetMissStores.length} stores require operational intervention due to target shortfalls.` : 'All stores met targets.'}`;

  return {
    overallKpi: kpi,
    insights,
    bestRegion,
    worstRegion,
    targetMissStores,
    highReturnCategories,
    highStockoutStores,
    executiveSummaryText
  };
}
