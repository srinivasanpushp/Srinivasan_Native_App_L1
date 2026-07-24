import {
  SalesRecord,
  FilterState,
  KPIMetrics,
  RegionSummary,
  CategorySummary,
  StoreSummary,
  WeeklyTrendItem
} from '../types';

export function filterSalesData(data: SalesRecord[], filters: FilterState): SalesRecord[] {
  return data.filter((item) => {
    // Week filter
    if (filters.weeks.length > 0 && !filters.weeks.includes(item.week)) {
      return false;
    }

    // Region filter
    if (filters.regions.length > 0 && !filters.regions.includes(item.region)) {
      return false;
    }

    // Store filter
    if (filters.stores.length > 0 && !filters.stores.includes(item.storeId)) {
      return false;
    }

    // City filter
    if (filters.cities.length > 0 && !filters.cities.includes(item.city)) {
      return false;
    }

    // Store Format filter
    if (filters.storeFormats.length > 0 && !filters.storeFormats.includes(item.storeFormat)) {
      return false;
    }

    // Category filter
    if (filters.categories.length > 0 && !filters.categories.includes(item.category)) {
      return false;
    }

    // Search Query
    if (filters.searchQuery.trim() !== '') {
      const q = filters.searchQuery.toLowerCase();
      const match =
        item.storeName.toLowerCase().includes(q) ||
        item.storeId.toLowerCase().includes(q) ||
        item.city.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.region.toLowerCase().includes(q) ||
        item.week.toLowerCase().includes(q);
      if (!match) return false;
    }

    return true;
  });
}

export function calculateKPIMetrics(data: SalesRecord[]): KPIMetrics {
  if (data.length === 0) {
    return {
      totalNetSales: 0,
      totalGrossSales: 0,
      totalTargetSales: 0,
      targetAchievementRate: 0,
      salesVsTargetGap: 0,
      averageTransactionValue: 0,
      totalReturnAmount: 0,
      returnRate: 0,
      totalDiscountAmount: 0,
      discountRate: 0,
      totalTransactions: 0,
      totalUnitsSold: 0,
      avgStockoutDays: 0,
      totalStockoutDays: 0,
      highStockoutCount: 0
    };
  }

  let totalNetSales = 0;
  let totalGrossSales = 0;
  let totalTargetSales = 0;
  let totalReturnAmount = 0;
  let totalDiscountAmount = 0;
  let totalTransactions = 0;
  let totalUnitsSold = 0;
  let totalStockoutDays = 0;
  let highStockoutCount = 0;

  for (const item of data) {
    totalNetSales += item.netSales;
    totalGrossSales += item.grossSales;
    totalTargetSales += item.targetSales;
    totalReturnAmount += item.returnAmount;
    totalDiscountAmount += item.discountAmount;
    totalTransactions += item.totalTransactions;
    totalUnitsSold += item.unitsSold;
    totalStockoutDays += item.stockoutDays;
    if (item.stockoutDays >= 3) {
      highStockoutCount++;
    }
  }

  const targetAchievementRate = totalTargetSales > 0 ? (totalNetSales / totalTargetSales) * 100 : 0;
  const salesVsTargetGap = totalNetSales - totalTargetSales;
  const averageTransactionValue = totalTransactions > 0 ? totalNetSales / totalTransactions : 0;
  const returnRate = totalNetSales > 0 ? (totalReturnAmount / totalNetSales) * 100 : 0;
  const discountRate = totalGrossSales > 0 ? (totalDiscountAmount / totalGrossSales) * 100 : 0;
  const avgStockoutDays = data.length > 0 ? totalStockoutDays / data.length : 0;

  return {
    totalNetSales,
    totalGrossSales,
    totalTargetSales,
    targetAchievementRate,
    salesVsTargetGap,
    averageTransactionValue,
    totalReturnAmount,
    returnRate,
    totalDiscountAmount,
    discountRate,
    totalTransactions,
    totalUnitsSold,
    avgStockoutDays,
    totalStockoutDays,
    highStockoutCount
  };
}

export function calculateWeeklyTrends(data: SalesRecord[]): WeeklyTrendItem[] {
  const map = new Map<string, { week: string; weekNum: number; net: number; target: number; tx: number; returns: number; stockouts: number; count: number }>();

  for (const item of data) {
    const key = item.week;
    if (!map.has(key)) {
      map.set(key, {
        week: item.week,
        weekNum: item.weekNumber,
        net: 0,
        target: 0,
        tx: 0,
        returns: 0,
        stockouts: 0,
        count: 0
      });
    }
    const val = map.get(key)!;
    val.net += item.netSales;
    val.target += item.targetSales;
    val.tx += item.totalTransactions;
    val.returns += item.returnAmount;
    val.stockouts += item.stockoutDays;
    val.count += 1;
  }

  return Array.from(map.values())
    .sort((a, b) => a.weekNum - b.weekNum)
    .map((v) => ({
      week: v.week,
      weekNumber: v.weekNum,
      netSales: v.net,
      targetSales: v.target,
      targetAchievement: v.target > 0 ? (v.net / v.target) * 100 : 0,
      transactions: v.tx,
      returnRate: v.net > 0 ? (v.returns / v.net) * 100 : 0,
      stockoutDays: Number((v.stockouts / (v.count || 1)).toFixed(1))
    }));
}

export function calculateRegionSummaries(data: SalesRecord[]): RegionSummary[] {
  const map = new Map<string, {
    region: string;
    net: number;
    target: number;
    gross: number;
    returns: number;
    discounts: number;
    tx: number;
    stockouts: number;
    stores: Set<string>;
  }>();

  for (const item of data) {
    if (!map.has(item.region)) {
      map.set(item.region, {
        region: item.region,
        net: 0,
        target: 0,
        gross: 0,
        returns: 0,
        discounts: 0,
        tx: 0,
        stockouts: 0,
        stores: new Set()
      });
    }
    const val = map.get(item.region)!;
    val.net += item.netSales;
    val.target += item.targetSales;
    val.gross += item.grossSales;
    val.returns += item.returnAmount;
    val.discounts += item.discountAmount;
    val.tx += item.totalTransactions;
    val.stockouts += item.stockoutDays;
    val.stores.add(item.storeId);
  }

  return Array.from(map.values()).map((v) => ({
    region: v.region,
    netSales: v.net,
    targetSales: v.target,
    targetAchievement: v.target > 0 ? (v.net / v.target) * 100 : 0,
    returnRate: v.net > 0 ? (v.returns / v.net) * 100 : 0,
    discountRate: v.gross > 0 ? (v.discounts / v.gross) * 100 : 0,
    atv: v.tx > 0 ? v.net / v.tx : 0,
    stockoutDays: v.stockouts,
    storeCount: v.stores.size
  })).sort((a, b) => b.netSales - a.netSales);
}

export function calculateCategorySummaries(data: SalesRecord[]): CategorySummary[] {
  const map = new Map<string, {
    category: string;
    net: number;
    gross: number;
    target: number;
    units: number;
    returns: number;
    discounts: number;
    stockouts: number;
  }>();

  for (const item of data) {
    if (!map.has(item.category)) {
      map.set(item.category, {
        category: item.category,
        net: 0,
        gross: 0,
        target: 0,
        units: 0,
        returns: 0,
        discounts: 0,
        stockouts: 0
      });
    }
    const val = map.get(item.category)!;
    val.net += item.netSales;
    val.gross += item.grossSales;
    val.target += item.targetSales;
    val.units += item.unitsSold;
    val.returns += item.returnAmount;
    val.discounts += item.discountAmount;
    val.stockouts += item.stockoutDays;
  }

  return Array.from(map.values()).map((v) => ({
    category: v.category,
    netSales: v.net,
    grossSales: v.gross,
    targetSales: v.target,
    targetAchievement: v.target > 0 ? (v.net / v.target) * 100 : 0,
    unitsSold: v.units,
    returnAmount: v.returns,
    returnRate: v.net > 0 ? (v.returns / v.net) * 100 : 0,
    discountAmount: v.discounts,
    discountRate: v.gross > 0 ? (v.discounts / v.gross) * 100 : 0,
    stockoutDays: v.stockouts
  })).sort((a, b) => b.netSales - a.netSales);
}

export function calculateStoreSummaries(data: SalesRecord[]): StoreSummary[] {
  const map = new Map<string, {
    storeId: string;
    storeName: string;
    region: string;
    city: string;
    storeFormat: string;
    net: number;
    target: number;
    gross: number;
    returns: number;
    discounts: number;
    tx: number;
    stockouts: number;
  }>();

  for (const item of data) {
    if (!map.has(item.storeId)) {
      map.set(item.storeId, {
        storeId: item.storeId,
        storeName: item.storeName,
        region: item.region,
        city: item.city,
        storeFormat: item.storeFormat,
        net: 0,
        target: 0,
        gross: 0,
        returns: 0,
        discounts: 0,
        tx: 0,
        stockouts: 0
      });
    }
    const val = map.get(item.storeId)!;
    val.net += item.netSales;
    val.target += item.targetSales;
    val.gross += item.grossSales;
    val.returns += item.returnAmount;
    val.discounts += item.discountAmount;
    val.tx += item.totalTransactions;
    val.stockouts += item.stockoutDays;
  }

  return Array.from(map.values()).map((v) => {
    const targetAchievement = v.target > 0 ? (v.net / v.target) * 100 : 0;
    return {
      storeId: v.storeId,
      storeName: v.storeName,
      region: v.region,
      city: v.city,
      storeFormat: v.storeFormat,
      netSales: v.net,
      targetSales: v.target,
      targetAchievement,
      gap: v.net - v.target,
      atv: v.tx > 0 ? v.net / v.tx : 0,
      returnRate: v.net > 0 ? (v.returns / v.net) * 100 : 0,
      discountRate: v.gross > 0 ? (v.discounts / v.gross) * 100 : 0,
      stockoutDays: v.stockouts,
      isMeetingTarget: targetAchievement >= 100
    };
  }).sort((a, b) => b.netSales - a.netSales);
}

export function formatCurrency(amount: number): string {
  if (Math.abs(amount) >= 1000000) {
    return `$${(amount / 1000000).toFixed(2)}M`;
  }
  if (Math.abs(amount) >= 1000) {
    return `$${(amount / 1000).toFixed(1)}K`;
  }
  return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}
