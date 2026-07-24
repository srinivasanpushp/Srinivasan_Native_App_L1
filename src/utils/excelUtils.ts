import * as XLSX from 'xlsx';
import { SalesRecord, StoreMaster } from '../types';

/**
 * Flexible header normalizer for Excel/CSV parsing
 */
function normalizeKey(str: string): string {
  return str.toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Parses uploaded Excel or CSV file into SalesRecords or StoreMaster
 */
export async function parseExcelOrCsvFile(file: File): Promise<{
  salesRecords?: SalesRecord[];
  storeMasters?: StoreMaster[];
  rawSheetNames: string[];
}> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetNames = workbook.SheetNames;

        let salesRecords: SalesRecord[] | undefined;
        let storeMasters: StoreMaster[] | undefined;

        // Check sheets for sales or store master
        for (const sheetName of sheetNames) {
          const sheet = workbook.Sheets[sheetName];
          const jsonRows: any[] = XLSX.utils.sheet_to_json(sheet, { defval: '' });

          if (jsonRows.length === 0) continue;

          const firstRow = jsonRows[0];
          const keys = Object.keys(firstRow).map(normalizeKey);

          // Identify if sheet is Store Master or Weekly Sales
          const isStoreMasterSheet =
            keys.includes('storeid') && (keys.includes('managername') || keys.includes('squarefeet') || keys.includes('manager')) && !keys.includes('netsales');

          if (isStoreMasterSheet) {
            storeMasters = jsonRows.map((row) => parseStoreMasterRow(row));
          } else {
            // Assume sales sheet
            salesRecords = jsonRows.map((row, idx) => parseSalesRecordRow(row, idx));
          }
        }

        resolve({ salesRecords, storeMasters, rawSheetNames: sheetNames });
      } catch (err) {
        reject(err);
      }
    };

    reader.onerror = (err) => reject(err);
    reader.readAsArrayBuffer(file);
  });
}

function parseSalesRecordRow(row: any, index: number): SalesRecord {
  const getVal = (...possibleKeys: string[]) => {
    for (const rawKey of Object.keys(row)) {
      const norm = normalizeKey(rawKey);
      for (const pk of possibleKeys) {
        if (norm === normalizeKey(pk)) {
          return row[rawKey];
        }
      }
    }
    return undefined;
  };

  const getNum = (defaultVal: number, ...keys: string[]): number => {
    const val = getVal(...keys);
    if (val === undefined || val === null || val === '') return defaultVal;
    const num = Number(String(val).replace(/[^0-9.-]/g, ''));
    return isNaN(num) ? defaultVal : num;
  };

  const weekStr = String(getVal('week', 'week_id', 'weeklabel', 'week_number', 'w') || `Week ${(index % 16) + 1}`);
  let weekNum = getNum((index % 16) + 1, 'weeknumber', 'week_num', 'week_no', 'week_id');
  if (weekStr.match(/\d+/)) {
    const match = weekStr.match(/\d+/);
    if (match) weekNum = parseInt(match[0], 10);
  }

  const grossSales = getNum(0, 'gross_sales', 'grosssales', 'gross', 'gross_amount');
  const discountAmount = getNum(0, 'discount_amount', 'discountamount', 'discount', 'discounts');
  let netSales = getNum(0, 'net_sales', 'netsales', 'net', 'sales');
  if (netSales === 0 && grossSales > 0) {
    netSales = Math.max(0, grossSales - discountAmount);
  }

  const targetSales = getNum(netSales * 0.95, 'target_sales', 'targetsales', 'target', 'sales_target');
  const unitsSold = getNum(100, 'units_sold', 'unitssold', 'units', 'quantity');
  const totalTransactions = getNum(Math.max(1, Math.round(unitsSold / 2)), 'total_transactions', 'transactions', 'cust_count', 'orders');
  const returnAmount = getNum(0, 'return_amount', 'returnamount', 'returns', 'refund_amount');
  const returnUnits = getNum(0, 'return_units', 'returnunits', 'returned_units');
  const stockoutDays = getNum(0, 'stockout_days', 'stockoutdays', 'stockout_flag', 'stockouts', 'stockout_count');

  return {
    id: String(getVal('id', 'row_id', 'id_no') || `REC-${index + 1}`),
    week: weekStr.startsWith('Week') || weekStr.startsWith('W') ? weekStr : `Week ${weekStr}`,
    weekNumber: weekNum,
    storeId: String(getVal('store_id', 'storeid', 'store_code', 'store') || 'ST001').toUpperCase(),
    storeName: String(getVal('store_name', 'storename', 'store') || 'Store Branch'),
    region: (getVal('region', 'zone') || 'North') as any,
    city: String(getVal('city', 'location', 'town') || 'City Center'),
    storeFormat: (getVal('store_format', 'storeformat', 'format', 'type') || 'Hypermarket') as any,
    category: (getVal('product_category', 'category', 'product_group') || 'Apparel') as any,
    grossSales,
    discountAmount,
    netSales,
    targetSales,
    unitsSold,
    totalTransactions,
    returnAmount,
    returnUnits,
    stockoutDays: Math.min(7, Math.max(0, stockoutDays)),
    inventoryLevel: getNum(unitsSold * 2, 'inventory_level', 'inventory', 'stock_level'),
    footfall: getNum(totalTransactions * 3, 'footfall', 'traffic', 'visitors')
  };
}

function parseStoreMasterRow(row: any): StoreMaster {
  const getVal = (...possibleKeys: string[]) => {
    for (const rawKey of Object.keys(row)) {
      const norm = normalizeKey(rawKey);
      for (const pk of possibleKeys) {
        if (norm === normalizeKey(pk)) {
          return row[rawKey];
        }
      }
    }
    return undefined;
  };

  return {
    storeId: String(getVal('store_id', 'storeid', 'store_code') || 'ST001').toUpperCase(),
    storeName: String(getVal('store_name', 'storename', 'store') || 'Store Branch'),
    region: (getVal('region', 'zone') || 'North') as any,
    city: String(getVal('city', 'location') || 'City'),
    storeFormat: (getVal('store_format', 'storeformat', 'format') || 'Hypermarket') as any,
    managerName: getVal('manager_name', 'managername', 'manager'),
    squareFeet: Number(getVal('square_feet', 'squarefeet', 'sqft')) || undefined
  };
}

/**
 * Downloads data as XLSX file
 */
export function exportToExcel(records: SalesRecord[], fileName: string = 'Filtered_Retail_Sales.xlsx') {
  const exportRows = records.map((r) => ({
    'Week': r.week,
    'Store ID': r.storeId,
    'Store Name': r.storeName,
    'Region': r.region,
    'City': r.city,
    'Store Format': r.storeFormat,
    'Product Category': r.category,
    'Gross Sales ($)': r.grossSales,
    'Discount Amount ($)': r.discountAmount,
    'Net Sales ($)': r.netSales,
    'Target Sales ($)': r.targetSales,
    'Target Achievement (%)': r.targetSales > 0 ? Number(((r.netSales / r.targetSales) * 100).toFixed(1)) : 0,
    'Units Sold': r.unitsSold,
    'Transactions': r.totalTransactions,
    'ATV ($)': r.totalTransactions > 0 ? Number((r.netSales / r.totalTransactions).toFixed(2)) : 0,
    'Return Amount ($)': r.returnAmount,
    'Return Rate (%)': r.netSales > 0 ? Number(((r.returnAmount / r.netSales) * 100).toFixed(1)) : 0,
    'Stockout Days': r.stockoutDays,
    'Inventory Level': r.inventoryLevel
  }));

  const worksheet = XLSX.utils.json_to_sheet(exportRows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Filtered Sales');
  XLSX.writeFile(workbook, fileName);
}

/**
 * Downloads sample template Excel file for user reference
 */
export function downloadSampleTemplate() {
  const sampleSales = [
    {
      'week': 'Week 01',
      'store_id': 'ST001',
      'store_name': 'New York Flagship',
      'region': 'North',
      'city': 'New York',
      'store_format': 'Flagship',
      'product_category': 'Electronics',
      'gross_sales': 25000,
      'discount_amount': 2500,
      'net_sales': 22500,
      'target_sales': 20000,
      'units_sold': 150,
      'total_transactions': 110,
      'return_amount': 1800,
      'return_units': 12,
      'stockout_days': 1,
      'inventory_level': 400
    },
    {
      'week': 'Week 01',
      'store_id': 'ST002',
      'store_name': 'Boston Central',
      'region': 'North',
      'city': 'Boston',
      'store_format': 'Hypermarket',
      'product_category': 'Apparel',
      'gross_sales': 18000,
      'discount_amount': 3000,
      'net_sales': 15000,
      'target_sales': 16000,
      'units_sold': 350,
      'total_transactions': 210,
      'return_amount': 1650,
      'return_units': 38,
      'stockout_days': 0,
      'inventory_level': 850
    }
  ];

  const sampleStores = [
    {
      'store_id': 'ST001',
      'store_name': 'New York Flagship',
      'region': 'North',
      'city': 'New York',
      'store_format': 'Flagship',
      'manager_name': 'Sarah Jenkins',
      'square_feet': 35000
    },
    {
      'store_id': 'ST002',
      'store_name': 'Boston Central',
      'region': 'North',
      'city': 'Boston',
      'store_format': 'Hypermarket',
      'manager_name': 'David Ross',
      'square_feet': 28000
    }
  ];

  const wb = XLSX.utils.book_new();
  const wsSales = XLSX.utils.json_to_sheet(sampleSales);
  const wsStores = XLSX.utils.json_to_sheet(sampleStores);

  XLSX.utils.book_append_sheet(wb, wsSales, 'retail_weekly_sales');
  XLSX.utils.book_append_sheet(wb, wsStores, 'store_master');

  XLSX.writeFile(wb, 'retail_weekly_sales_template.xlsx');
}
