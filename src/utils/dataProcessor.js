/**
 * Core Data Processing & Calculation Engine for Sales & Revenue Analytics
 */

// Helper to sanitize and normalize text keys for matching
function normalizeKey(key) {
  if (!key) return '';
  return String(key).trim().toLowerCase().replace(/[\s_\-\.%/]+/g, '');
}

// Column alias dictionary for intelligent auto-mapping
const COLUMN_ALIASES = {
  orderId: ['orderid', 'orderno', 'order_id', 'id', 'transactionid', 'txnid', 'invoiceno', 'receiptno', 'transno'],
  date: ['orderdate', 'date', 'transactiondate', 'purchdate', 'purchasedate', 'txndate', 'salesdate', 'invoicedate', 'timestamp', 'createdat'],
  product: ['product', 'productname', 'item', 'itemname', 'sku', 'productdescription', 'itemdescription', 'description', 'title'],
  category: ['category', 'productcategory', 'dept', 'department', 'group', 'productline', 'classification', 'type'],
  region: ['region', 'territory', 'salesterritory', 'zone', 'area', 'market', 'salesregion', 'geographicregion'],
  country: ['country', 'nation', 'state', 'location'],
  quantity: ['quantity', 'qty', 'units', 'unitssold', 'volume', 'count', 'items', 'amountofitems'],
  unitPrice: ['unitprice', 'itemprice', 'price', 'unit_price', 'sellingprice', 'rate', 'priceperunit', 'msrp'],
  revenue: ['revenue', 'sales', 'totalsales', 'totalrevenue', 'totalamount', 'amount', 'linetotal', 'total', 'netrevenue', 'salesamount', 'grossamount'],
  cost: ['cost', 'totalcost', 'unitcost', 'cogs', 'purchasecost', 'basecost'],
  profit: ['profit', 'netprofit', 'grossprofit', 'netgain', 'marginamount', 'earnings'],
  profitMargin: ['profitmargin', 'margin', 'marginpercentage', 'profitmargin%'],
  discount: ['discount', 'disc', 'discountrate', 'discountpercentage', 'disc%'],
  customer: ['customer', 'customername', 'accountname', 'client', 'clientname', 'account', 'buyer', 'company', 'organization'],
  customerSegment: ['customersegment', 'segment', 'clienttype', 'accounttype', 'tier', 'customertype'],
  salesperson: ['salesperson', 'salespersonname', 'salesrep', 'rep', 'representative', 'agent', 'employee', 'seller', 'accountexecutive'],
  paymentMethod: ['paymentmethod', 'paymenttype', 'payment', 'modeofpayment', 'paymode', 'terms'],
  status: ['status', 'orderstatus', 'deliverystatus', 'fulfillmentstatus', 'state']
};

/**
 * Identify column mappings from uploaded raw object keys
 */
export function detectColumnMappings(sampleRow = {}) {
  const keys = Object.keys(sampleRow);
  const mapping = {};
  const usedKeys = new Set();
  
  // Pass 1: Exact matches
  for (const [field, aliases] of Object.entries(COLUMN_ALIASES)) {
    for (const key of keys) {
      if (usedKeys.has(key)) continue;
      const normalized = normalizeKey(key);
      if (aliases.includes(normalized)) {
        mapping[field] = key;
        usedKeys.add(key);
        break;
      }
    }
  }
  
  // Pass 2: Boundary/Prefix/Suffix matches for unmapped fields
  for (const [field, aliases] of Object.entries(COLUMN_ALIASES)) {
    if (mapping[field]) continue;
    for (const key of keys) {
      if (usedKeys.has(key)) continue;
      const normalized = normalizeKey(key);
      const matched = aliases.some(alias => {
        if (alias.length <= 2) return false;
        // Avoid 'count' matching 'account'
        if (alias === 'count' && normalized.includes('account')) return false;
        return normalized.startsWith(alias) || normalized.endsWith(alias) || normalized.includes(alias);
      });
      if (matched) {
        mapping[field] = key;
        usedKeys.add(key);
        break;
      }
    }
  }
  
  return mapping;
}

/**
 * Robust date parser handling ISO strings, DD/MM/YYYY, MM/DD/YYYY, and Excel serial dates
 */
export function parseDateSafe(rawVal) {
  if (rawVal === null || rawVal === undefined || rawVal === '') {
    return new Date();
  }
  
  // Excel Serial Number (e.g. 45312)
  if (typeof rawVal === 'number' && rawVal > 25000 && rawVal < 60000) {
    const excelEpoch = new Date(Date.UTC(1899, 11, 30));
    return new Date(excelEpoch.getTime() + rawVal * 86400000);
  }
  
  const str = String(rawVal).trim();
  
  // Clean ISO date format YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
    const [y, m, d] = str.split('T')[0].split('-').map(Number);
    const dateObj = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
    if (!isNaN(dateObj.getTime())) return dateObj;
  }
  
  // Formats like DD/MM/YYYY or MM/DD/YYYY or DD-MM-YYYY
  const parts = str.split(/[/.\- ]+/);
  if (parts.length >= 3) {
    const p0 = parseInt(parts[0], 10);
    const p1 = parseInt(parts[1], 10);
    const p2 = parseInt(parts[2], 10);
    
    // YYYY/MM/DD
    if (p0 > 1900 && p0 < 2100) {
      const d = new Date(Date.UTC(p0, p1 - 1, p2, 12, 0, 0));
      if (!isNaN(d.getTime())) return d;
    }
    // DD/MM/YYYY vs MM/DD/YYYY heuristic
    if (p2 > 1900 && p2 < 2100) {
      if (p0 > 12) {
        // Definitely DD/MM/YYYY
        return new Date(Date.UTC(p2, p1 - 1, p0, 12, 0, 0));
      } else {
        // Default to MM/DD/YYYY or DD/MM/YYYY depending on plausible month
        return new Date(Date.UTC(p2, p0 - 1, p1, 12, 0, 0));
      }
    }
  }
  
  const fallback = new Date(str);
  return isNaN(fallback.getTime()) ? new Date() : fallback;
}

/**
 * Format currency with locale and symbol
 */
export function formatCurrency(value, currency = 'USD', decimals = 0) {
  const num = Number(value) || 0;
  
  const symbols = {
    USD: '$',
    EUR: '€',
    GBP: '£',
    INR: '₹',
    JPY: '¥',
    CAD: 'C$',
    AUD: 'A$'
  };
  
  const sym = symbols[currency] || '$';
  
  if (Math.abs(num) >= 1_000_000) {
    return `${sym}${(num / 1_000_000).toFixed(1)}M`;
  }
  if (Math.abs(num) >= 10_000 && decimals === 0) {
    return `${sym}${(num / 1_000).toFixed(1)}k`;
  }
  
  return `${sym}${num.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  })}`;
}

/**
 * Format standard number with commas
 */
export function formatNumber(value, decimals = 0) {
  const num = Number(value) || 0;
  if (Math.abs(num) >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(1)}M`;
  }
  if (Math.abs(num) >= 10_000 && decimals === 0) {
    return `${(num / 1_000).toFixed(1)}k`;
  }
  return num.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}

/**
 * Format percentage
 */
export function formatPercent(value, decimals = 1) {
  const num = Number(value) || 0;
  return `${num >= 0 ? '+' : ''}${num.toFixed(decimals)}%`;
}

/**
 * Normalize and sanitize uploaded raw dataset into clean schema
 */
export function normalizeDataset(rawData = [], customMapping = null) {
  if (!Array.isArray(rawData) || rawData.length === 0) {
    return [];
  }
  
  const mapping = customMapping || detectColumnMappings(rawData[0]);
  
  return rawData.map((row, index) => {
    // Extract raw values using detected map or direct property
    const getVal = (field) => {
      const colName = mapping[field];
      if (colName && row[colName] !== undefined && row[colName] !== null) {
        return row[colName];
      }
      return row[field];
    };
    
    // Numeric sanitizers
    const parseNum = (val, defaultVal = 0) => {
      if (val === undefined || val === null || val === '') return defaultVal;
      if (typeof val === 'number') return isNaN(val) ? defaultVal : val;
      const cleaned = String(val).replace(/[^0-9.-]/g, '');
      const parsed = parseFloat(cleaned);
      return isNaN(parsed) ? defaultVal : parsed;
    };
    
    const parsedDate = parseDateSafe(getVal('date'));
    const isoDate = parsedDate.toISOString().split('T')[0];
    
    let quantity = Math.max(1, Math.round(parseNum(getVal('quantity'), 1)));
    let unitPrice = parseNum(getVal('unitPrice'), 0);
    let discount = parseNum(getVal('discount'), 0);
    if (discount > 1 && discount <= 100) discount = discount / 100; // normalize 15% -> 0.15
    
    let revenue = parseNum(getVal('revenue'), 0);
    
    // Fallback: Calculate revenue if missing
    if (!revenue && unitPrice > 0) {
      revenue = Math.round(quantity * unitPrice * (1 - discount) * 100) / 100;
    } else if (revenue > 0 && (!unitPrice || unitPrice === 0)) {
      unitPrice = Math.round((revenue / quantity) * 100) / 100;
    }
    
    let cost = parseNum(getVal('cost'), 0);
    if (!cost && unitPrice > 0) {
      // Estimated 60% standard COGS baseline if cost is absent
      cost = Math.round(quantity * (unitPrice * 0.6) * 100) / 100;
    }
    
    let profit = parseNum(getVal('profit'), 0);
    if (!profit) {
      profit = Math.round((revenue - cost) * 100) / 100;
    }
    
    const profitMargin = revenue > 0 ? Number(((profit / revenue) * 100).toFixed(1)) : 0;
    
    const rawCategory = String(getVal('category') || 'General').trim();
    const rawProduct = String(getVal('product') || `Item #${index + 1}`).trim();
    const rawRegion = String(getVal('region') || 'Unassigned').trim();
    const rawCountry = String(getVal('country') || '').trim();
    const rawCustomer = String(getVal('customer') || 'Direct Customer').trim();
    const rawSegment = String(getVal('customerSegment') || 'Standard').trim();
    const rawSalesperson = String(getVal('salesperson') || 'Online Channel').trim();
    const rawPayment = String(getVal('paymentMethod') || 'Credit Card').trim();
    const rawStatus = String(getVal('status') || 'Completed').trim();
    const rawOrderId = String(getVal('orderId') || `ORD-${index + 1000}`).trim();
    
    return {
      orderId: rawOrderId,
      date: isoDate,
      orderDate: isoDate,
      timestamp: parsedDate.getTime(),
      year: parsedDate.getFullYear(),
      month: parsedDate.getMonth() + 1,
      monthName: parsedDate.toLocaleString('default', { month: 'short' }),
      quarter: `Q${Math.floor(parsedDate.getMonth() / 3) + 1} ${parsedDate.getFullYear()}`,
      dayOfWeek: parsedDate.toLocaleString('default', { weekday: 'short' }),
      customer: rawCustomer,
      customerSegment: rawSegment,
      country: rawCountry,
      region: rawRegion,
      salesperson: rawSalesperson,
      category: rawCategory,
      product: rawProduct,
      quantity,
      unitPrice,
      discount,
      sales: revenue,
      revenue,
      cost,
      profit,
      profitMargin,
      paymentMethod: rawPayment,
      status: rawStatus,
      rawRow: row
    };
  }).sort((a, b) => a.timestamp - b.timestamp);
}

/**
 * Calculate core high-level KPI metrics from dataset
 */
export function calculateKPIs(data = []) {
  if (!data || data.length === 0) {
    return {
      totalRevenue: 0,
      totalOrders: 0,
      totalQuantity: 0,
      averageOrderValue: 0,
      averageSellingPrice: 0,
      totalProfit: 0,
      averageMargin: 0,
      topProduct: { name: 'N/A', revenue: 0, units: 0 },
      topCategory: { name: 'N/A', revenue: 0 },
      topRegion: { name: 'N/A', revenue: 0 },
      topSalesperson: { name: 'N/A', revenue: 0 },
      growthRate: 0
    };
  }
  
  let totalRevenue = 0;
  let totalQuantity = 0;
  let totalProfit = 0;
  const productRevenueMap = {};
  const productQtyMap = {};
  const categoryRevenueMap = {};
  const regionRevenueMap = {};
  const repRevenueMap = {};
  
  data.forEach(item => {
    const rev = item.revenue || 0;
    const qty = item.quantity || 0;
    const prof = item.profit || 0;
    
    totalRevenue += rev;
    totalQuantity += qty;
    totalProfit += prof;
    
    productRevenueMap[item.product] = (productRevenueMap[item.product] || 0) + rev;
    productQtyMap[item.product] = (productQtyMap[item.product] || 0) + qty;
    categoryRevenueMap[item.category] = (categoryRevenueMap[item.category] || 0) + rev;
    regionRevenueMap[item.region] = (regionRevenueMap[item.region] || 0) + rev;
    repRevenueMap[item.salesperson] = (repRevenueMap[item.salesperson] || 0) + rev;
  });
  
  const totalOrders = data.length;
  const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
  const averageSellingPrice = totalQuantity > 0 ? totalRevenue / totalQuantity : 0;
  const averageMargin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;
  
  // Find top product
  let topProductName = 'N/A';
  let topProductRevenue = 0;
  for (const [prod, rev] of Object.entries(productRevenueMap)) {
    if (rev > topProductRevenue) {
      topProductRevenue = rev;
      topProductName = prod;
    }
  }
  
  // Find top category
  let topCatName = 'N/A';
  let topCatRevenue = 0;
  for (const [cat, rev] of Object.entries(categoryRevenueMap)) {
    if (rev > topCatRevenue) {
      topCatRevenue = rev;
      topCatName = cat;
    }
  }
  
  // Find top region
  let topRegName = 'N/A';
  let topRegRevenue = 0;
  for (const [reg, rev] of Object.entries(regionRevenueMap)) {
    if (rev > topRegRevenue) {
      topRegRevenue = rev;
      topRegName = reg;
    }
  }
  
  // Find top rep
  let topRepName = 'N/A';
  let topRepRevenue = 0;
  for (const [rep, rev] of Object.entries(repRevenueMap)) {
    if (rev > topRepRevenue) {
      topRepRevenue = rev;
      topRepName = rep;
    }
  }
  
  // Calculate period-over-period growth rate
  // Split dataset in half chronologically to measure trend
  let growthRate = 0;
  if (data.length >= 4) {
    const midIndex = Math.floor(data.length / 2);
    const firstHalfRevenue = data.slice(0, midIndex).reduce((sum, d) => sum + (d.revenue || 0), 0);
    const secondHalfRevenue = data.slice(midIndex).reduce((sum, d) => sum + (d.revenue || 0), 0);
    if (firstHalfRevenue > 0) {
      growthRate = ((secondHalfRevenue - firstHalfRevenue) / firstHalfRevenue) * 100;
    }
  }
  
  return {
    totalRevenue,
    totalOrders,
    totalQuantity,
    averageOrderValue,
    averageSellingPrice,
    totalProfit,
    averageMargin,
    topProduct: {
      name: topProductName,
      revenue: topProductRevenue,
      units: productQtyMap[topProductName] || 0
    },
    topCategory: {
      name: topCatName,
      revenue: topCatRevenue,
      percentage: totalRevenue > 0 ? (topCatRevenue / totalRevenue) * 100 : 0
    },
    topRegion: {
      name: topRegName,
      revenue: topRegRevenue,
      percentage: totalRevenue > 0 ? (topRegRevenue / totalRevenue) * 100 : 0
    },
    topSalesperson: {
      name: topRepName,
      revenue: topRepRevenue
    },
    growthRate
  };
}

/**
 * Calculate aggregated time series for charts (by day, week, month, quarter, year)
 */
export function calculateTimeSeries(data = [], granularity = 'month') {
  if (!data || data.length === 0) return [];
  
  const map = {};
  
  data.forEach(item => {
    const d = new Date(item.date);
    let key = '';
    let sortKey = '';
    let displayLabel = '';
    
    if (granularity === 'day') {
      key = item.date;
      sortKey = item.date;
      displayLabel = d.toLocaleDateString('default', { month: 'short', day: 'numeric' });
    } else if (granularity === 'week') {
      // Calculate start of week (Sunday or Monday)
      const day = d.getDay();
      const diff = d.getDate() - day + (day === 0 ? -6 : 1);
      const startOfWeek = new Date(d.setDate(diff));
      const isoWeek = startOfWeek.toISOString().split('T')[0];
      key = isoWeek;
      sortKey = isoWeek;
      displayLabel = `Wk of ${startOfWeek.toLocaleDateString('default', { month: 'short', day: 'numeric' })}`;
    } else if (granularity === 'quarter') {
      const q = Math.floor(d.getMonth() / 3) + 1;
      key = `${d.getFullYear()}-Q${q}`;
      sortKey = `${d.getFullYear()}-Q${q}`;
      displayLabel = `Q${q} ${d.getFullYear()}`;
    } else if (granularity === 'year') {
      key = `${d.getFullYear()}`;
      sortKey = `${d.getFullYear()}`;
      displayLabel = `${d.getFullYear()}`;
    } else {
      // Default: month
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      key = `${y}-${m}`;
      sortKey = `${y}-${m}`;
      displayLabel = `${d.toLocaleString('default', { month: 'short' })} ${y}`;
    }
    
    if (!map[key]) {
      map[key] = {
        key,
        sortKey,
        label: displayLabel,
        revenue: 0,
        sales: 0,
        orders: 0,
        quantity: 0,
        profit: 0,
        cumulativeRevenue: 0
      };
    }
    
    map[key].revenue += (item.revenue || 0);
    map[key].sales += (item.sales || 0);
    map[key].orders += 1;
    map[key].quantity += (item.quantity || 0);
    map[key].profit += (item.profit || 0);
  });
  
  const series = Object.values(map).sort((a, b) => a.sortKey.localeCompare(b.sortKey));
  
  let cumulative = 0;
  series.forEach((point, idx) => {
    cumulative += point.revenue;
    point.cumulativeRevenue = cumulative;
    point.aov = point.orders > 0 ? Math.round(point.revenue / point.orders) : 0;
    
    // MoM / Period-over-Period growth rate
    if (idx > 0 && series[idx - 1].revenue > 0) {
      point.growth = ((point.revenue - series[idx - 1].revenue) / series[idx - 1].revenue) * 100;
    } else {
      point.growth = 0;
    }
  });
  
  return series;
}

/**
 * Calculate category breakdown with profit margins & share of total
 */
export function calculateCategoryBreakdown(data = []) {
  if (!data || data.length === 0) return [];
  
  const map = {};
  let totalRevenue = 0;
  
  data.forEach(item => {
    const cat = item.category || 'Other';
    totalRevenue += (item.revenue || 0);
    
    if (!map[cat]) {
      map[cat] = {
        category: cat,
        revenue: 0,
        quantity: 0,
        orders: 0,
        profit: 0
      };
    }
    
    map[cat].revenue += (item.revenue || 0);
    map[cat].quantity += (item.quantity || 0);
    map[cat].orders += 1;
    map[cat].profit += (item.profit || 0);
  });
  
  return Object.values(map).map(c => ({
    ...c,
    percentage: totalRevenue > 0 ? (c.revenue / totalRevenue) * 100 : 0,
    margin: c.revenue > 0 ? (c.profit / c.revenue) * 100 : 0,
    aov: c.orders > 0 ? c.revenue / c.orders : 0
  })).sort((a, b) => b.revenue - a.revenue);
}

/**
 * Calculate regional market share and performance
 */
export function calculateRegionalBreakdown(data = []) {
  if (!data || data.length === 0) return [];
  
  const map = {};
  let totalRevenue = 0;
  
  data.forEach(item => {
    const reg = item.region || 'Unassigned';
    totalRevenue += (item.revenue || 0);
    
    if (!map[reg]) {
      map[reg] = {
        region: reg,
        revenue: 0,
        quantity: 0,
        orders: 0,
        profit: 0,
        products: {}
      };
    }
    
    map[reg].revenue += (item.revenue || 0);
    map[reg].quantity += (item.quantity || 0);
    map[reg].orders += 1;
    map[reg].profit += (item.profit || 0);
    map[reg].products[item.product] = (map[reg].products[item.product] || 0) + (item.revenue || 0);
  });
  
  return Object.values(map).map(r => {
    let topProd = 'N/A';
    let maxProdRev = 0;
    for (const [p, rev] of Object.entries(r.products)) {
      if (rev > maxProdRev) {
        maxProdRev = rev;
        topProd = p;
      }
    }
    
    return {
      region: r.region,
      revenue: r.revenue,
      quantity: r.quantity,
      orders: r.orders,
      profit: r.profit,
      topProduct: topProd,
      percentage: totalRevenue > 0 ? (r.revenue / totalRevenue) * 100 : 0,
      margin: r.revenue > 0 ? (r.profit / r.revenue) * 100 : 0,
      aov: r.orders > 0 ? r.revenue / r.orders : 0
    };
  }).sort((a, b) => b.revenue - a.revenue);
}

/**
 * Calculate Product Ranking Leaderboard with sorting and Pareto 80/20 metrics
 */
export function calculateProductLeaderboard(data = [], sortBy = 'revenue') {
  if (!data || data.length === 0) return [];
  
  const map = {};
  let totalRevenue = 0;
  
  data.forEach(item => {
    const prod = item.product || 'Unknown';
    totalRevenue += (item.revenue || 0);
    
    if (!map[prod]) {
      map[prod] = {
        product: prod,
        category: item.category || 'General',
        revenue: 0,
        quantity: 0,
        orders: 0,
        profit: 0,
        unitPrices: []
      };
    }
    
    map[prod].revenue += (item.revenue || 0);
    map[prod].quantity += (item.quantity || 0);
    map[prod].orders += 1;
    map[prod].profit += (item.profit || 0);
    if (item.unitPrice) map[prod].unitPrices.push(item.unitPrice);
  });
  
  let products = Object.values(map).map(p => {
    const avgPrice = p.quantity > 0 ? p.revenue / p.quantity : 0;
    const margin = p.revenue > 0 ? (p.profit / p.revenue) * 100 : 0;
    const share = totalRevenue > 0 ? (p.revenue / totalRevenue) * 100 : 0;
    
    return {
      ...p,
      avgPrice,
      margin,
      share
    };
  });
  
  // Sort according to requested metric
  if (sortBy === 'quantity') {
    products.sort((a, b) => b.quantity - a.quantity);
  } else if (sortBy === 'profit') {
    products.sort((a, b) => b.profit - a.profit);
  } else if (sortBy === 'orders') {
    products.sort((a, b) => b.orders - a.orders);
  } else {
    products.sort((a, b) => b.revenue - a.revenue);
  }
  
  // Add Pareto cumulative share and ranks
  let cumulativeRev = 0;
  products = products.map((p, idx) => {
    cumulativeRev += p.revenue;
    const cumulativeShare = totalRevenue > 0 ? (cumulativeRev / totalRevenue) * 100 : 0;
    return {
      ...p,
      rank: idx + 1,
      cumulativeShare: Number(cumulativeShare.toFixed(1))
    };
  });
  
  return products;
}

/**
 * Calculate Sales Representative Leaderboard
 */
export function calculateSalesReps(data = []) {
  if (!data || data.length === 0) return [];
  
  const map = {};
  let totalRevenue = 0;
  
  data.forEach(item => {
    const rep = item.salesperson || 'Direct / Unassigned';
    totalRevenue += (item.revenue || 0);
    
    if (!map[rep]) {
      map[rep] = {
        salesperson: rep,
        region: item.region || 'Various',
        revenue: 0,
        orders: 0,
        quantity: 0,
        profit: 0
      };
    }
    
    map[rep].revenue += (item.revenue || 0);
    map[rep].orders += 1;
    map[rep].quantity += (item.quantity || 0);
    map[rep].profit += (item.profit || 0);
  });
  
  return Object.values(map).map((r, idx) => ({
    ...r,
    aov: r.orders > 0 ? r.revenue / r.orders : 0,
    margin: r.revenue > 0 ? (r.profit / r.revenue) * 100 : 0,
    share: totalRevenue > 0 ? (r.revenue / totalRevenue) * 100 : 0
  })).sort((a, b) => b.revenue - a.revenue).map((r, idx) => ({
    ...r,
    rank: idx + 1
  }));
}

/**
 * Calculate Customer Segment Distribution
 */
export function calculateCustomerSegments(data = []) {
  if (!data || data.length === 0) return [];
  
  const map = {};
  let totalRevenue = 0;
  
  data.forEach(item => {
    const seg = item.customerSegment || 'Standard';
    totalRevenue += (item.revenue || 0);
    
    if (!map[seg]) {
      map[seg] = {
        segment: seg,
        revenue: 0,
        orders: 0,
        quantity: 0
      };
    }
    map[seg].revenue += (item.revenue || 0);
    map[seg].orders += 1;
    map[seg].quantity += (item.quantity || 0);
  });
  
  return Object.values(map).map(s => ({
    ...s,
    percentage: totalRevenue > 0 ? (s.revenue / totalRevenue) * 100 : 0,
    aov: s.orders > 0 ? s.revenue / s.orders : 0
  })).sort((a, b) => b.revenue - a.revenue);
}
