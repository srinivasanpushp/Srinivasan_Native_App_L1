import { SalesRecord, StoreMaster } from '../types';

export const INITIAL_STORES: StoreMaster[] = [
  // North Region
  { storeId: 'ST001', storeName: 'New York Flagship', region: 'North', city: 'New York', storeFormat: 'Flagship', managerName: 'Sarah Jenkins', squareFeet: 35000 },
  { storeId: 'ST002', storeName: 'Boston Central', region: 'North', city: 'Boston', storeFormat: 'Hypermarket', managerName: 'David Ross', squareFeet: 28000 },
  { storeId: 'ST003', storeName: 'Philadelphia Metro', region: 'North', city: 'Philadelphia', storeFormat: 'Supermarket', managerName: 'Amanda Vance', squareFeet: 18000 },
  { storeId: 'ST004', storeName: 'Pittsburgh Express', region: 'North', city: 'Pittsburgh', storeFormat: 'Express', managerName: 'Michael Chang', squareFeet: 9500 },

  // South Region
  { storeId: 'ST005', storeName: 'Atlanta Galleria', region: 'South', city: 'Atlanta', storeFormat: 'Flagship', managerName: 'Robert Taylor', squareFeet: 32000 },
  { storeId: 'ST006', storeName: 'Miami Supercenter', region: 'South', city: 'Miami', storeFormat: 'Hypermarket', managerName: 'Elena Gomez', squareFeet: 30000 },
  { storeId: 'ST007', storeName: 'Charlotte Square', region: 'South', city: 'Charlotte', storeFormat: 'Supermarket', managerName: 'James Wilson', squareFeet: 17500 },
  { storeId: 'ST008', storeName: 'Orlando QuickStop', region: 'South', city: 'Orlando', storeFormat: 'Express', managerName: 'Patricia Diaz', squareFeet: 8800 },

  // East Region
  { storeId: 'ST009', storeName: 'Chicago Downtown', region: 'East', city: 'Chicago', storeFormat: 'Flagship', managerName: 'Christopher Cole', squareFeet: 34000 },
  { storeId: 'ST010', storeName: 'Detroit Retail Hub', region: 'East', city: 'Detroit', storeFormat: 'Hypermarket', managerName: 'Jessica Martinez', squareFeet: 26000 },
  { storeId: 'ST011', storeName: 'Columbus Market', region: 'East', city: 'Columbus', storeFormat: 'Supermarket', managerName: 'Daniel Wright', squareFeet: 16500 },
  { storeId: 'ST012', storeName: 'Indianapolis Point', region: 'East', city: 'Indianapolis', storeFormat: 'Express', managerName: 'Laura Hughes', squareFeet: 9000 },

  // West Region
  { storeId: 'ST013', storeName: 'Los Angeles Prime', region: 'West', city: 'Los Angeles', storeFormat: 'Flagship', managerName: 'Kevin Anderson', squareFeet: 38000 },
  { storeId: 'ST014', storeName: 'San Francisco Bay', region: 'West', city: 'San Francisco', storeFormat: 'Hypermarket', managerName: 'Rachel Kim', squareFeet: 29000 },
  { storeId: 'ST015', storeName: 'Seattle Center', region: 'West', city: 'Seattle', storeFormat: 'Supermarket', managerName: 'Brian Miller', squareFeet: 19000 },
  { storeId: 'ST016', storeName: 'Phoenix Express', region: 'West', city: 'Phoenix', storeFormat: 'Express', managerName: 'Megan Scott', squareFeet: 10000 },

  // Central Region
  { storeId: 'ST017', storeName: 'Dallas Mega Mall', region: 'Central', city: 'Dallas', storeFormat: 'Flagship', managerName: 'Steven Baker', squareFeet: 36000 },
  { storeId: 'ST018', storeName: 'Houston Hyper', region: 'Central', city: 'Houston', storeFormat: 'Hypermarket', managerName: 'Maria Rodriguez', squareFeet: 27500 },
  { storeId: 'ST019', storeName: 'Denver Horizon', region: 'Central', city: 'Denver', storeFormat: 'Supermarket', managerName: 'Thomas Nelson', squareFeet: 17000 },
  { storeId: 'ST020', storeName: 'Kansas City Local', region: 'Central', city: 'Kansas City', storeFormat: 'Express', managerName: 'Hannah Patel', squareFeet: 8500 }
];

export const CATEGORIES = [
  'Apparel',
  'Electronics',
  'Grocery',
  'Home & Living',
  'Beauty & Care',
  'Footwear'
] as const;

// Seeded pseudo-random generator for deterministic, high-quality 1,920 dataset
function pseudoRandom(seed: number) {
  const x = Math.sin(seed++) * 10000;
  return x - Math.floor(x);
}

export function generateSampleSalesData(): SalesRecord[] {
  const records: SalesRecord[] = [];
  const TOTAL_WEEKS = 16;
  let idCounter = 1;

  for (let weekNum = 1; weekNum <= TOTAL_WEEKS; weekNum++) {
    const weekLabel = `Week ${weekNum < 10 ? '0' + weekNum : weekNum}`;

    for (const store of INITIAL_STORES) {
      // Store performance weight factor
      const storeWeight =
        store.storeFormat === 'Flagship'
          ? 1.45
          : store.storeFormat === 'Hypermarket'
          ? 1.25
          : store.storeFormat === 'Supermarket'
          ? 0.95
          : 0.7;

      // Region seasonality modifier
      let regionMod = 1.0;
      if (store.region === 'West') regionMod = 1.15; // Top performer
      if (store.region === 'North') regionMod = 1.08;
      if (store.region === 'South') regionMod = 1.02;
      if (store.region === 'East') regionMod = 0.96;
      if (store.region === 'Central') regionMod = 0.88; // Lower performer / challenge area

      for (const category of CATEGORIES) {
        const seed = weekNum * 10000 + parseInt(store.storeId.replace('ST', '')) * 100 + CATEGORIES.indexOf(category);
        const r1 = pseudoRandom(seed);
        const r2 = pseudoRandom(seed + 1);
        const r3 = pseudoRandom(seed + 2);
        const r4 = pseudoRandom(seed + 3);

        // Base sales according to category
        let categoryBase = 12000;
        let baseReturnRate = 0.05;
        let baseDiscountRate = 0.10;

        if (category === 'Electronics') {
          categoryBase = 22000;
          baseReturnRate = 0.085; // higher returns
          baseDiscountRate = 0.12;
        } else if (category === 'Apparel') {
          categoryBase = 16000;
          baseReturnRate = 0.11; // high returns in fashion
          baseDiscountRate = 0.18; // promotions
        } else if (category === 'Grocery') {
          categoryBase = 24000;
          baseReturnRate = 0.02; // very low returns
          baseDiscountRate = 0.06;
        } else if (category === 'Home & Living') {
          categoryBase = 14000;
          baseReturnRate = 0.06;
          baseDiscountRate = 0.14;
        } else if (category === 'Beauty & Care') {
          categoryBase = 11000;
          baseReturnRate = 0.035;
          baseDiscountRate = 0.08;
        } else if (category === 'Footwear') {
          categoryBase = 13000;
          baseReturnRate = 0.095;
          baseDiscountRate = 0.15;
        }

        // Weekly growth trend
        const weekTrend = 1.0 + (weekNum - 1) * 0.015 + Math.sin(weekNum / 2) * 0.06;

        // Calculate Gross Sales
        const grossSales = Math.round(categoryBase * storeWeight * regionMod * weekTrend * (0.85 + r1 * 0.3));

        // Discount
        const discountRate = Math.min(0.35, Math.max(0.02, baseDiscountRate + (r2 - 0.5) * 0.08));
        const discountAmount = Math.round(grossSales * discountRate);

        // Net Sales
        const netSales = grossSales - discountAmount;

        // Target Sales (Some stores beat, some miss target)
        const targetMultiplier = 0.92 + pseudoRandom(seed + 5) * 0.22;
        const targetSales = Math.round(netSales * targetMultiplier);

        // Transactions & Units
        const avgItemPrice = category === 'Electronics' ? 180 : category === 'Apparel' ? 45 : category === 'Grocery' ? 12 : 35;
        const unitsSold = Math.max(10, Math.round(netSales / avgItemPrice));
        const totalTransactions = Math.max(5, Math.round(unitsSold / (1.8 + r3 * 1.2)));

        // Return Amount
        const returnRate = Math.min(0.25, Math.max(0.01, baseReturnRate + (r4 - 0.5) * 0.05));
        const returnAmount = Math.round(netSales * returnRate);
        const returnUnits = Math.round(unitsSold * returnRate);

        // Stockout Days (0 - 6 days in a week)
        // High stockout in certain categories like Electronics or Grocery
        let stockoutProbability = r1;
        let stockoutDays = 0;
        if (stockoutProbability > 0.65) {
          stockoutDays = Math.floor(1 + r2 * 4); // 1 to 4 days
        }
        if (category === 'Electronics' && store.region === 'Central' && weekNum > 8) {
          stockoutDays = Math.min(6, stockoutDays + 2); // specific supply issue pattern
        }

        const inventoryLevel = Math.round(unitsSold * (1.5 + r3 * 2.5));
        const footfall = Math.round(totalTransactions * (3.2 + r4 * 2.1));

        records.push({
          id: `REC-${idCounter++}`,
          week: weekLabel,
          weekNumber: weekNum,
          storeId: store.storeId,
          storeName: store.storeName,
          region: store.region,
          city: store.city,
          storeFormat: store.storeFormat,
          category: category as any,
          grossSales,
          discountAmount,
          netSales,
          targetSales,
          unitsSold,
          totalTransactions,
          returnAmount,
          returnUnits,
          stockoutDays,
          inventoryLevel,
          footfall
        });
      }
    }
  }

  return records;
}
