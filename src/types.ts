export interface SalesRecord {
  id: string;
  week: string; // e.g., "Week 01", "W01"
  weekNumber: number; // 1-16
  storeId: string; // e.g., "ST001"
  storeName: string;
  region: 'North' | 'South' | 'East' | 'West' | 'Central';
  city: string;
  storeFormat: 'Hypermarket' | 'Supermarket' | 'Express' | 'Flagship';
  category: 'Apparel' | 'Electronics' | 'Grocery' | 'Home & Living' | 'Beauty & Care' | 'Footwear';
  grossSales: number;
  discountAmount: number;
  netSales: number; // grossSales - discountAmount
  targetSales: number;
  unitsSold: number;
  totalTransactions: number;
  returnAmount: number;
  returnUnits: number;
  stockoutDays: number; // 0 - 7 days in the week
  inventoryLevel: number;
  footfall: number;
}

export interface StoreMaster {
  storeId: string;
  storeName: string;
  region: 'North' | 'South' | 'East' | 'West' | 'Central';
  city: string;
  storeFormat: 'Hypermarket' | 'Supermarket' | 'Express' | 'Flagship';
  managerName?: string;
  squareFeet?: number;
}

export interface FilterState {
  weeks: string[];
  regions: string[];
  stores: string[];
  cities: string[];
  storeFormats: string[];
  categories: string[];
  searchQuery: string;
}

export interface KPIMetrics {
  totalNetSales: number;
  totalGrossSales: number;
  totalTargetSales: number;
  targetAchievementRate: number; // (net / target) * 100
  salesVsTargetGap: number; // net - target
  averageTransactionValue: number; // net / totalTransactions
  totalReturnAmount: number;
  returnRate: number; // (returnAmount / netSales) * 100
  totalDiscountAmount: number;
  discountRate: number; // (discountAmount / grossSales) * 100
  totalTransactions: number;
  totalUnitsSold: number;
  avgStockoutDays: number;
  totalStockoutDays: number;
  highStockoutCount: number; // records with stockoutDays >= 3
}

export interface RegionSummary {
  region: string;
  netSales: number;
  targetSales: number;
  targetAchievement: number;
  returnRate: number;
  discountRate: number;
  atv: number;
  stockoutDays: number;
  storeCount: number;
}

export interface CategorySummary {
  category: string;
  netSales: number;
  grossSales: number;
  targetSales: number;
  targetAchievement: number;
  unitsSold: number;
  returnAmount: number;
  returnRate: number;
  discountAmount: number;
  discountRate: number;
  stockoutDays: number;
}

export interface StoreSummary {
  storeId: string;
  storeName: string;
  region: string;
  city: string;
  storeFormat: string;
  netSales: number;
  targetSales: number;
  targetAchievement: number;
  gap: number;
  atv: number;
  returnRate: number;
  discountRate: number;
  stockoutDays: number;
  isMeetingTarget: boolean;
}

export interface WeeklyTrendItem {
  week: string;
  weekNumber: number;
  netSales: number;
  targetSales: number;
  targetAchievement: number;
  transactions: number;
  returnRate: number;
  stockoutDays: number;
}

export interface BusinessInsight {
  id: string;
  type: 'best_region' | 'worst_region' | 'target_miss' | 'high_return' | 'stockout_risk' | 'general';
  severity: 'success' | 'warning' | 'danger' | 'info';
  title: string;
  description: string;
  metric?: string;
  recommendation?: string;
}
