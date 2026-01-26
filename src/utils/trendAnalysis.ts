import { SalesData } from '../types';
import { calculatePercentageChange } from './dataProcessing';

export interface ProductTrend {
  product: string;
  trend: 'growth' | 'decline' | 'stable';
  trendStrength: 'strong' | 'moderate' | 'weak';
  avgChange: number;
  totalUnits: number;
  periodCount: number;
  monthlyData: { [key: string]: number };
  lastPeriodChange: number;
  consistency: number; // 0-1, how consistent the trend is
}

export interface TrendAnalysisConfig {
  growthThreshold: number; // % pour considérer comme croissance
  declineThreshold: number; // % pour considérer comme déclin
  strongThreshold: number; // % pour trend fort
  minPeriods: number; // Nombre min de périodes pour analyser
}

const DEFAULT_CONFIG: TrendAnalysisConfig = {
  growthThreshold: 10,
  declineThreshold: -10,
  strongThreshold: 25,
  minPeriods: 3
};

// Calculer la tendance d'un produit
export const calculateProductTrend = (
  productData: { [period: string]: number },
  config: TrendAnalysisConfig = DEFAULT_CONFIG
): ProductTrend => {
  const periods = Object.keys(productData).sort();
  const values = periods.map(p => productData[p]);

  if (periods.length < config.minPeriods) {
    return {
      product: '',
      trend: 'stable',
      trendStrength: 'weak',
      avgChange: 0,
      totalUnits: values.reduce((sum, val) => sum + val, 0),
      periodCount: periods.length,
      monthlyData: productData,
      lastPeriodChange: 0,
      consistency: 0
    };
  }

  // Calculer les changements période par période
  const changes: number[] = [];
  for (let i = 1; i < values.length; i++) {
    const change = calculatePercentageChange(values[i - 1], values[i]);
    changes.push(change);
  }

  // Moyenne des changements
  const avgChange = changes.reduce((sum, change) => sum + change, 0) / changes.length;

  // Changement de la dernière période
  const lastPeriodChange = changes.length > 0 ? changes[changes.length - 1] : 0;

  // Calculer la consistance (combien de changements vont dans la même direction)
  const positiveChanges = changes.filter(c => c > 0).length;
  const negativeChanges = changes.filter(c => c < 0).length;
  const consistency = Math.max(positiveChanges, negativeChanges) / changes.length;

  // Déterminer la tendance
  let trend: 'growth' | 'decline' | 'stable';
  if (avgChange >= config.growthThreshold) {
    trend = 'growth';
  } else if (avgChange <= config.declineThreshold) {
    trend = 'decline';
  } else {
    trend = 'stable';
  }

  // Déterminer la force de la tendance
  let trendStrength: 'strong' | 'moderate' | 'weak';
  const absAvgChange = Math.abs(avgChange);
  if (absAvgChange >= config.strongThreshold && consistency >= 0.7) {
    trendStrength = 'strong';
  } else if (absAvgChange >= config.growthThreshold && consistency >= 0.5) {
    trendStrength = 'moderate';
  } else {
    trendStrength = 'weak';
  }

  return {
    product: '',
    trend,
    trendStrength,
    avgChange,
    totalUnits: values.reduce((sum, val) => sum + val, 0),
    periodCount: periods.length,
    monthlyData: productData,
    lastPeriodChange,
    consistency
  };
};

// Analyser tous les produits
export const analyzeProductTrends = (
  data: SalesData[],
  config: TrendAnalysisConfig = DEFAULT_CONFIG
): ProductTrend[] => {
  // Grouper par produit et période
  const productData: { [product: string]: { [period: string]: number } } = {};

  data.forEach(item => {
    if (!productData[item.designation]) {
      productData[item.designation] = {};
    }
    if (!productData[item.designation][item.yearMonth]) {
      productData[item.designation][item.yearMonth] = 0;
    }
    productData[item.designation][item.yearMonth] += item.unites;
  });

  // Analyser chaque produit
  const trends: ProductTrend[] = Object.entries(productData)
    .map(([product, monthlyData]) => ({
      ...calculateProductTrend(monthlyData, config),
      product
    }))
    .filter(trend => trend.periodCount >= config.minPeriods)
    .sort((a, b) => Math.abs(b.avgChange) - Math.abs(a.avgChange));

  return trends;
};

// Filtrer par type de tendance
export const filterTrendsByType = (
  trends: ProductTrend[],
  trendType: 'growth' | 'decline' | 'stable'
): ProductTrend[] => {
  return trends.filter(trend => trend.trend === trendType);
};

// Obtenir les top tendances
export const getTopTrends = (
  trends: ProductTrend[],
  trendType: 'growth' | 'decline',
  limit: number = 10
): ProductTrend[] => {
  const filtered = filterTrendsByType(trends, trendType);
  return filtered
    .sort((a, b) => {
      if (trendType === 'growth') {
        return b.avgChange - a.avgChange;
      } else {
        return a.avgChange - b.avgChange;
      }
    })
    .slice(0, limit);
};

// Analyser les tendances par secteur/commercial
export const analyzeTrendsBySector = (
  data: SalesData[],
  config: TrendAnalysisConfig = DEFAULT_CONFIG
): { [sector: string]: ProductTrend[] } => {
  const sectorData: { [sector: string]: SalesData[] } = {};

  data.forEach(item => {
    const sector = item.sector || 'Non défini';
    if (!sectorData[sector]) {
      sectorData[sector] = [];
    }
    sectorData[sector].push(item);
  });

  const sectorTrends: { [sector: string]: ProductTrend[] } = {};
  Object.entries(sectorData).forEach(([sector, sectorItems]) => {
    sectorTrends[sector] = analyzeProductTrends(sectorItems, config);
  });

  return sectorTrends;
};

// Calculer les métriques de tendance globale
export const getTrendSummary = (trends: ProductTrend[]) => {
  const growth = trends.filter(t => t.trend === 'growth');
  const decline = trends.filter(t => t.trend === 'decline');
  const stable = trends.filter(t => t.trend === 'stable');

  const strongGrowth = growth.filter(t => t.trendStrength === 'strong');
  const strongDecline = decline.filter(t => t.trendStrength === 'strong');

  const avgGrowthRate = growth.length > 0
    ? growth.reduce((sum, t) => sum + t.avgChange, 0) / growth.length
    : 0;

  const avgDeclineRate = decline.length > 0
    ? decline.reduce((sum, t) => sum + t.avgChange, 0) / decline.length
    : 0;

  return {
    totalProducts: trends.length,
    growthProducts: growth.length,
    declineProducts: decline.length,
    stableProducts: stable.length,
    strongGrowthProducts: strongGrowth.length,
    strongDeclineProducts: strongDecline.length,
    avgGrowthRate,
    avgDeclineRate,
    growthPercentage: trends.length > 0 ? (growth.length / trends.length) * 100 : 0,
    declinePercentage: trends.length > 0 ? (decline.length / trends.length) * 100 : 0
  };
};