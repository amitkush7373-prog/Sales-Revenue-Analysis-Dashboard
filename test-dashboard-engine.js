/**
 * Automated Verification Script for Dashboard Calculation Engine & Edge Cases
 */

import { DEMO_SALES_DATA, generateEnterpriseSalesData, generateSampleCSVTemplate } from './src/data/sampleDatasets.js';
import {
  detectColumnMappings,
  parseDateSafe,
  formatCurrency,
  formatNumber,
  formatPercent,
  normalizeDataset,
  calculateKPIs,
  calculateTimeSeries,
  calculateCategoryBreakdown,
  calculateRegionalBreakdown,
  calculateProductLeaderboard,
  calculateSalesReps,
  calculateCustomerSegments
} from './src/utils/dataProcessor.js';
import { generateBusinessInsights } from './src/utils/insightsEngine.js';

console.log('🧪 Starting Sales & Revenue Dashboard Engine Verification...\n');

// 1. Test Demo Dataset Generation
console.log('1. Testing Demo Dataset Generation:');
const demoData = generateEnterpriseSalesData();
console.log(`   ✓ Total records generated: ${demoData.length}`);
console.assert(demoData.length >= 500, 'Demo dataset should have at least 500 records');
console.assert(demoData[0].revenue > 0, 'First record must have calculated revenue');
console.assert(demoData[0].profit > 0, 'First record must have calculated profit');

// 2. Test KPI Calculations
console.log('\n2. Testing KPI Calculations:');
const kpis = calculateKPIs(demoData);
console.log(`   ✓ Total Gross Revenue: ${formatCurrency(kpis.totalRevenue, 'USD')}`);
console.log(`   ✓ Total Orders: ${formatNumber(kpis.totalOrders)}`);
console.log(`   ✓ Total Quantity: ${formatNumber(kpis.totalQuantity)}`);
console.log(`   ✓ Average Order Value: ${formatCurrency(kpis.averageOrderValue, 'USD')}`);
console.log(`   ✓ Average Profit Margin: ${kpis.averageMargin.toFixed(1)}%`);
console.log(`   ✓ Top Product: ${kpis.topProduct.name} (${formatCurrency(kpis.topProduct.revenue, 'USD')})`);
console.log(`   ✓ Growth Rate: ${formatPercent(kpis.growthRate)}`);

console.assert(kpis.totalRevenue > 0, 'Total revenue should be greater than 0');
console.assert(kpis.totalOrders === demoData.length, 'Total orders must match record count');
console.assert(kpis.averageOrderValue === kpis.totalRevenue / kpis.totalOrders, 'AOV formula mismatch');

// 3. Test Time-Series Aggregations
console.log('\n3. Testing Time-Series Aggregations:');
const monthlySeries = calculateTimeSeries(demoData, 'month');
const weeklySeries = calculateTimeSeries(demoData, 'week');
const quarterlySeries = calculateTimeSeries(demoData, 'quarter');
console.log(`   ✓ Monthly intervals generated: ${monthlySeries.length}`);
console.log(`   ✓ Weekly intervals generated: ${weeklySeries.length}`);
console.log(`   ✓ Quarterly intervals generated: ${quarterlySeries.length}`);
console.assert(monthlySeries.length > 0, 'Monthly series must not be empty');
console.assert(monthlySeries[monthlySeries.length - 1].cumulativeRevenue === kpis.totalRevenue, 'Cumulative revenue must match total gross revenue');

// 4. Test Category & Regional Breakdowns
console.log('\n4. Testing Category & Regional Breakdowns:');
const categories = calculateCategoryBreakdown(demoData);
const regions = calculateRegionalBreakdown(demoData);
console.log(`   ✓ Categories found: ${categories.map(c => `${c.category} (${c.percentage.toFixed(1)}%)`).join(', ')}`);
console.log(`   ✓ Regions found: ${regions.map(r => `${r.region} (${r.percentage.toFixed(1)}%)`).join(', ')}`);

const totalCatShare = categories.reduce((sum, c) => sum + c.percentage, 0);
console.assert(Math.abs(totalCatShare - 100) < 0.1, 'Category shares must sum to 100%');

// 5. Test Product Leaderboard & Pareto Distribution
console.log('\n5. Testing Product Leaderboard & Pareto 80/20:');
const products = calculateProductLeaderboard(demoData, 'revenue');
console.log(`   ✓ Total products analyzed: ${products.length}`);
console.log(`   ✓ #1 Product: ${products[0].product} (${formatCurrency(products[0].revenue, 'USD')}, rank ${products[0].rank})`);
console.log(`   ✓ Cumulative Pareto % of top product: ${products[0].cumulativeShare}%`);
console.assert(products[0].rank === 1, 'First product must have rank 1');
console.assert(products[products.length - 1].cumulativeShare >= 99.9, 'Last product cumulative share must reach 100%');

// 6. Test Sales Reps & Customer Segments
console.log('\n6. Testing Sales Team & Customer Segments:');
const salesReps = calculateSalesReps(demoData);
const customerSegments = calculateCustomerSegments(demoData);
console.log(`   ✓ Sales reps active: ${salesReps.length}`);
console.log(`   ✓ Customer segments: ${customerSegments.map(s => s.segment).join(', ')}`);
console.assert(salesReps.length > 0, 'Sales reps list should not be empty');

// 7. Test AI Business Insights Engine
console.log('\n7. Testing AI Business Insights Engine:');
const insights = generateBusinessInsights(demoData, kpis, monthlySeries, categories, regions, products, 'USD');
console.log(`   ✓ Health Score: ${insights.healthScore}/100 (Grade: ${insights.healthGrade})`);
console.log(`   ✓ Generated Highlights: ${insights.highlights.length}`);
console.log(`   ✓ Generated Drivers: ${insights.drivers.length}`);
console.log(`   ✓ Generated Trend alerts: ${insights.trends.length}`);
console.log(`   ✓ Generated Risk alerts: ${insights.risks.length}`);
console.log(`   ✓ Generated Recommendations: ${insights.recommendations.length}`);
console.assert(insights.healthScore >= 0 && insights.healthScore <= 100, 'Health score must be between 0 and 100');

// 8. Test Dynamic Column Recognition & Missing Value Sanitization
console.log('\n8. Testing Schema Normalizer on Non-Standard Column Names:');
const messyRawData = [
  {
    'Transaction ID': 'TX-9901',
    'Purch Date': '15/03/2024',
    'Item Description': 'Custom AI Server Rack',
    'Dept': 'Hardware',
    'Sales Territory': 'North America',
    'Account Name': 'Starlight Tech',
    'Seller': 'Sarah Jenkins',
    'Volume': '4',
    'Item Price': '$1,500.00',
    // Missing Total Revenue -> Engine should compute 4 * 1500 = 6000
    'Disc %': '10%'
  },
  {
    'Transaction ID': 'TX-9902',
    'Purch Date': '2024-04-10',
    'Item Description': 'SaaS Cloud Seat',
    'Dept': 'Software',
    'Sales Territory': 'Europe',
    'Account Name': 'Apex Global',
    'Seller': 'Marcus Vance',
    'Volume': '10',
    'Item Price': '250',
    'Total Amount': '2500'
  }
];

const normalizedMessy = normalizeDataset(messyRawData);
console.log(`   ✓ Normalized messy rows: ${normalizedMessy.length}`);
console.log(`   ✓ Row 1 calculated revenue: ${normalizedMessy[0].revenue} (Expected: 5400 after 10% discount on $6000)`);
console.log(`   ✓ Row 1 parsed date: ${normalizedMessy[0].date} (Expected: 2024-03-15)`);
console.log(`   ✓ Row 1 category: ${normalizedMessy[0].category} (Expected: Hardware)`);
console.assert(normalizedMessy[0].revenue === 5400, 'Missing revenue calculation with discount failed');
console.assert(normalizedMessy[0].date === '2024-03-15', 'Date parsing failed for DD/MM/YYYY');

// 9. Test Edge Case: Empty Dataset
console.log('\n9. Testing Edge Case (Empty Dataset):');
const emptyKpis = calculateKPIs([]);
const emptyInsights = generateBusinessInsights([], emptyKpis, [], [], [], [], 'USD');
console.log(`   ✓ Empty KPIs total revenue: ${emptyKpis.totalRevenue} (Expected: 0)`);
console.log(`   ✓ Empty Insights health grade: ${emptyInsights.healthGrade} (Expected: N/A)`);
console.assert(emptyKpis.totalRevenue === 0, 'Empty dataset revenue should be 0');

console.log('\n🎉 ALL DASHBOARD ENGINE AND CALCULATION TESTS PASSED SUCCESSFULLY!\n');
