/**
 * AI-Style Business Insights & Analytics Engine
 * Calculates real-world business conclusions, anomaly detections,
 * revenue drivers, and strategic recommendations strictly from active dataset metrics.
 */

import { formatCurrency, formatNumber, formatPercent } from './dataProcessor.js';

export function generateBusinessInsights(data = [], kpis = {}, timeSeries = [], categories = [], regions = [], products = [], currency = 'USD') {
  if (!data || data.length === 0) {
    return {
      highlights: [],
      drivers: [],
      trends: [],
      risks: [],
      recommendations: [],
      healthScore: 0,
      healthGrade: 'N/A',
      healthSummary: 'No data available to generate insights.'
    };
  }

  const highlights = [];
  const drivers = [];
  const trends = [];
  const risks = [];
  const recommendations = [];

  const totalRev = kpis.totalRevenue || 0;
  const totalOrders = kpis.totalOrders || 0;
  const aov = kpis.averageOrderValue || 0;

  // 1. CATEGORY INSIGHTS
  if (categories.length > 0) {
    const topCat = categories[0];
    const topCatShare = topCat.percentage.toFixed(1);
    
    drivers.push({
      id: 'top-category',
      type: 'positive',
      category: 'Category Performance',
      title: `${topCat.category} is the #1 Revenue Engine`,
      metric: `${topCatShare}% of Total Sales`,
      description: `${topCat.category} generated ${formatCurrency(topCat.revenue, currency)} across ${formatNumber(topCat.orders)} orders, representing ${topCatShare}% of total gross revenue.`,
      action: `Maintain robust inventory levels and explore bundled product offerings in ${topCat.category}.`
    });

    if (categories.length >= 2) {
      const lowestCat = categories[categories.length - 1];
      const lowestShare = lowestCat.percentage.toFixed(1);
      
      risks.push({
        id: 'low-category',
        type: 'warning',
        category: 'Underperforming Segment',
        title: `${lowestCat.category} Lagging in Sales`,
        metric: `${lowestShare}% Market Share`,
        description: `${lowestCat.category} contributed only ${formatCurrency(lowestCat.revenue, currency)} (${lowestShare}% of revenue), which is ${(topCat.revenue / (lowestCat.revenue || 1)).toFixed(1)}x smaller than ${topCat.category}.`,
        action: `Evaluate customer demand, review product pricing, or run targeted promotional campaigns for ${lowestCat.category}.`
      });

      // Find highest margin category
      const highestMarginCat = [...categories].sort((a, b) => b.margin - a.margin)[0];
      if (highestMarginCat && highestMarginCat.margin > 0) {
        highlights.push({
          id: 'best-margin-cat',
          type: 'info',
          title: `Highest Profit Margin: ${highestMarginCat.category}`,
          metric: `${highestMarginCat.margin.toFixed(1)}% Gross Margin`,
          description: `${highestMarginCat.category} delivers the highest profitability rate (${highestMarginCat.margin.toFixed(1)}% margin vs ${kpis.averageMargin.toFixed(1)}% overall average).`
        });
      }
    }
  }

  // 2. REGIONAL INSIGHTS
  if (regions.length > 0) {
    const topReg = regions[0];
    const topRegShare = topReg.percentage.toFixed(1);

    drivers.push({
      id: 'top-region',
      type: 'positive',
      category: 'Geographic Distribution',
      title: `${topReg.region} Dominates Regional Revenue`,
      metric: `${topRegShare}% Total Share`,
      description: `${topReg.region} accounts for ${formatCurrency(topReg.revenue, currency)} with a strong Average Order Value of ${formatCurrency(topReg.aov, currency)}.`,
      action: `Leverage successful marketing channels from ${topReg.region} to expand presence in adjacent territories.`
    });

    // Check region with highest AOV
    const highestAovRegion = [...regions].sort((a, b) => b.aov - a.aov)[0];
    if (highestAovRegion && highestAovRegion.region !== topReg.region && highestAovRegion.aov > topReg.aov) {
      recommendations.push({
        id: 'high-aov-region',
        type: 'opportunity',
        category: 'Market Expansion',
        title: `Capitalize on High Order Values in ${highestAovRegion.region}`,
        metric: `${formatCurrency(highestAovRegion.aov, currency)} AOV`,
        description: `Customers in ${highestAovRegion.region} have the highest average basket size (${formatCurrency(highestAovRegion.aov, currency)}/order), ${((highestAovRegion.aov / (aov || 1) - 1) * 100).toFixed(0)}% higher than the global baseline.`,
        action: `Increase marketing budget in ${highestAovRegion.region} to acquire more high-value accounts.`
      });
    }
  }

  // 3. PRODUCT & PARETO INSIGHTS
  if (products.length > 0) {
    const topProd = products[0];
    const topProdShare = topProd.share.toFixed(1);

    highlights.push({
      id: 'top-product',
      type: 'positive',
      title: `Top Performer: ${topProd.product}`,
      metric: `${formatCurrency(topProd.revenue, currency)} Revenue`,
      description: `${topProd.product} is your best-selling product, generating ${topProdShare}% of total company sales with ${formatNumber(topProd.quantity)} units sold.`
    });

    // 80/20 Pareto Analysis
    const pareto80Products = products.filter(p => p.cumulativeShare <= 80);
    const paretoCount = Math.max(1, pareto80Products.length);
    const paretoPercent = ((paretoCount / products.length) * 100).toFixed(0);

    drivers.push({
      id: 'pareto-concentration',
      type: paretoPercent < 30 ? 'warning' : 'info',
      category: 'Portfolio Concentration',
      title: `80/20 Product Rule: ${paretoPercent}% Drives 80% Revenue`,
      metric: `${paretoCount} of ${products.length} Products`,
      description: `Just ${paretoCount} products generate 80% of your total revenue. ${paretoPercent < 25 ? 'High revenue concentration indicates reliance on a small catalog core.' : 'Revenue is reasonably distributed across multiple key offerings.'}`,
      action: paretoPercent < 25 ? 'Diversify catalog promotions to reduce dependency on top 2 items.' : 'Continue cross-selling secondary tier items.'
    });
  }

  // 4. TIME SERIES & SEASONALITY TRENDS
  if (timeSeries.length >= 2) {
    // Find best month/period
    const bestPeriod = [...timeSeries].sort((a, b) => b.revenue - a.revenue)[0];
    const worstPeriod = [...timeSeries].sort((a, b) => a.revenue - b.revenue)[0];
    
    const latestPeriod = timeSeries[timeSeries.length - 1];
    const prevPeriod = timeSeries[timeSeries.length - 2];

    trends.push({
      id: 'peak-period',
      type: 'positive',
      category: 'Sales Velocity',
      title: `Peak Record Period: ${bestPeriod.label}`,
      metric: `${formatCurrency(bestPeriod.revenue, currency)} Revenue`,
      description: `${bestPeriod.label} achieved the highest sales volume on record (${formatNumber(bestPeriod.orders)} orders, ${formatNumber(bestPeriod.quantity)} units).`,
      action: 'Analyze promotions and seasonal triggers during this window to replicate in upcoming quarters.'
    });

    if (latestPeriod && prevPeriod) {
      const growth = latestPeriod.growth || 0;
      const isPositive = growth >= 0;
      
      trends.push({
        id: 'recent-momentum',
        type: isPositive ? 'positive' : 'warning',
        category: 'Current Momentum',
        title: `Period-over-Period Revenue ${isPositive ? 'Surge' : 'Contraction'}`,
        metric: `${formatPercent(growth)} Growth`,
        description: `Revenue moved from ${formatCurrency(prevPeriod.revenue, currency)} (${prevPeriod.label}) to ${formatCurrency(latestPeriod.revenue, currency)} (${latestPeriod.label}).`,
        action: isPositive ? 'Maintain sales campaign velocity and monitor fulfillment capacity.' : 'Investigate customer churn or seasonal lulls to re-engage accounts.'
      });
    }
  }

  // 5. STRATEGIC RECOMMENDATIONS
  if (kpis.averageMargin > 40) {
    recommendations.push({
      id: 'healthy-margins',
      type: 'opportunity',
      category: 'Profit Strategy',
      title: 'Strong Margin Envelope Permits Re-investment',
      metric: `${kpis.averageMargin.toFixed(1)}% Avg Margin`,
      description: `Your portfolio operates with a healthy ${kpis.averageMargin.toFixed(1)}% gross margin. This gives you financial flexibility to offer promotional pricing or increase ad spend.`,
      action: 'Test introductory promotional bundles on newer product SKUs to accelerate market adoption.'
    });
  }

  // 6. OVERALL HEALTH SCORE CALCULATION (0 - 100)
  let healthScore = 70; // baseline
  if (kpis.growthRate > 15) healthScore += 12;
  else if (kpis.growthRate > 0) healthScore += 6;
  else if (kpis.growthRate < -10) healthScore -= 10;

  if (kpis.averageMargin > 45) healthScore += 10;
  else if (kpis.averageMargin > 30) healthScore += 5;
  else healthScore -= 5;

  if (categories.length >= 3) healthScore += 4;
  if (regions.length >= 3) healthScore += 4;

  healthScore = Math.min(98, Math.max(35, healthScore));

  let healthGrade = 'A-';
  let healthSummary = 'Healthy commercial operations with consistent growth indicators.';
  if (healthScore >= 90) {
    healthGrade = 'A+';
    healthSummary = 'Exceptional business performance with strong margin profiles and diversified revenue streams.';
  } else if (healthScore >= 80) {
    healthGrade = 'A';
    healthSummary = 'Robust financial health with steady sales velocity and sound category distribution.';
  } else if (healthScore >= 70) {
    healthGrade = 'B+';
    healthSummary = 'Solid baseline performance with clear opportunities to optimize underperforming segments.';
  } else if (healthScore >= 60) {
    healthGrade = 'B';
    healthSummary = 'Moderate operational stability. Recommended to address margin leakage and regional disparities.';
  } else {
    healthGrade = 'C';
    healthSummary = 'Action required to reverse revenue decline and improve catalog concentration.';
  }

  return {
    highlights,
    drivers,
    trends,
    risks,
    recommendations,
    healthScore,
    healthGrade,
    healthSummary
  };
}
