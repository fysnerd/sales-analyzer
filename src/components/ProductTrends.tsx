import React, { useMemo, useState } from 'react';
import { Doughnut } from 'react-chartjs-2';
import { TrendingUp, TrendingDown, Minus, Target, Filter } from 'lucide-react';
import { SalesData } from '../types';
import { formatNumber, getMonthName } from '../utils/dataProcessing';
import {
  analyzeProductTrends,
  getTopTrends,
  getTrendSummary,
  ProductTrend,
  TrendAnalysisConfig
} from '../utils/trendAnalysis';

interface ProductTrendsProps {
  data: SalesData[];
}

export const ProductTrends: React.FC<ProductTrendsProps> = ({ data }) => {
  const [selectedTrend, setSelectedTrend] = useState<'all' | 'growth' | 'decline' | 'stable'>('all');
  const [minPeriods, setMinPeriods] = useState<number>(3);
  const [growthThreshold, setGrowthThreshold] = useState<number>(10);

  const { trends, summary, chartData } = useMemo(() => {
    const config: TrendAnalysisConfig = {
      growthThreshold,
      declineThreshold: -growthThreshold,
      strongThreshold: growthThreshold * 2.5,
      minPeriods
    };

    const allTrends = analyzeProductTrends(data, config);
    const summary = getTrendSummary(allTrends);

    // Données pour le graphique en secteurs
    const pieData = {
      labels: ['Croissance', 'Déclin', 'Stable'],
      datasets: [{
        data: [summary.growthProducts, summary.declineProducts, summary.stableProducts],
        backgroundColor: ['#22c55e', '#ef4444', '#6b7280'],
        borderWidth: 2,
        borderColor: '#ffffff'
      }]
    };

    return { trends: allTrends, summary, chartData: pieData };
  }, [data, minPeriods, growthThreshold]);

  const filteredTrends = selectedTrend === 'all'
    ? trends
    : trends.filter(t => t.trend === selectedTrend);

  const getTrendIcon = (trend: ProductTrend) => {
    switch (trend.trend) {
      case 'growth':
        return <TrendingUp className={`trend-icon ${trend.trendStrength}`} />;
      case 'decline':
        return <TrendingDown className={`trend-icon ${trend.trendStrength}`} />;
      default:
        return <Minus className="trend-icon stable" />;
    }
  };

  const getTrendColor = (trend: ProductTrend) => {
    if (trend.trend === 'growth') return '#22c55e';
    if (trend.trend === 'decline') return '#ef4444';
    return '#6b7280';
  };

  const getTrendLabel = (trend: ProductTrend) => {
    const strength = trend.trendStrength === 'strong' ? 'forte' :
                    trend.trendStrength === 'moderate' ? 'modérée' : 'faible';
    const type = trend.trend === 'growth' ? 'croissance' :
                 trend.trend === 'decline' ? 'déclin' : 'stabilité';
    return `${type} ${strength}`;
  };

  return (
    <div className="product-trends">
      <div className="trends-header">
        <h2>📈 Analyse des Tendances Produits</h2>

        <div className="trends-controls">
          <div className="control-group">
            <label>
              <Filter size={16} />
              Seuil de tendance:
            </label>
            <input
              type="range"
              min="5"
              max="25"
              value={growthThreshold}
              onChange={(e) => setGrowthThreshold(Number(e.target.value))}
              className="threshold-slider"
            />
            <span className="threshold-value">±{growthThreshold}%</span>
          </div>

          <div className="control-group">
            <label>Périodes min:</label>
            <select
              value={minPeriods}
              onChange={(e) => setMinPeriods(Number(e.target.value))}
              className="period-select"
            >
              <option value={2}>2 mois</option>
              <option value={3}>3 mois</option>
              <option value={4}>4 mois</option>
              <option value={6}>6 mois</option>
            </select>
          </div>

          <div className="filter-tabs">
            <button
              className={selectedTrend === 'all' ? 'active' : ''}
              onClick={() => setSelectedTrend('all')}
            >
              Toutes
            </button>
            <button
              className={selectedTrend === 'growth' ? 'active' : ''}
              onClick={() => setSelectedTrend('growth')}
            >
              <TrendingUp size={16} />
              Croissance
            </button>
            <button
              className={selectedTrend === 'decline' ? 'active' : ''}
              onClick={() => setSelectedTrend('decline')}
            >
              <TrendingDown size={16} />
              Déclin
            </button>
            <button
              className={selectedTrend === 'stable' ? 'active' : ''}
              onClick={() => setSelectedTrend('stable')}
            >
              <Minus size={16} />
              Stable
            </button>
          </div>
        </div>
      </div>

      <div className="trends-summary">
        <div className="summary-stats">
          <div className="summary-card">
            <h3>Vue d'ensemble</h3>
            <div className="summary-content">
              <div className="chart-container">
                <Doughnut
                  data={chartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        position: 'bottom' as const
                      }
                    }
                  }}
                />
              </div>
              <div className="summary-numbers">
                <div className="summary-item">
                  <span className="summary-label">Total produits</span>
                  <span className="summary-value">{summary.totalProducts}</span>
                </div>
                <div className="summary-item growth">
                  <span className="summary-label">En croissance</span>
                  <span className="summary-value">{summary.growthProducts}</span>
                  <span className="summary-percent">({summary.growthPercentage.toFixed(1)}%)</span>
                </div>
                <div className="summary-item decline">
                  <span className="summary-label">En déclin</span>
                  <span className="summary-value">{summary.declineProducts}</span>
                  <span className="summary-percent">({summary.declinePercentage.toFixed(1)}%)</span>
                </div>
              </div>
            </div>
          </div>

          <div className="highlight-trends">
            <div className="highlight-section">
              <h4>🚀 Top Croissances</h4>
              {getTopTrends(trends, 'growth', 3).map((trend, index) => (
                <div key={trend.product} className="highlight-item growth">
                  <span className="highlight-rank">#{index + 1}</span>
                  <div className="highlight-info">
                    <span className="highlight-product">{trend.product}</span>
                    <span className="highlight-change">+{trend.avgChange.toFixed(1)}%</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="highlight-section">
              <h4>📉 Top Déclins</h4>
              {getTopTrends(trends, 'decline', 3).map((trend, index) => (
                <div key={trend.product} className="highlight-item decline">
                  <span className="highlight-rank">#{index + 1}</span>
                  <div className="highlight-info">
                    <span className="highlight-product">{trend.product}</span>
                    <span className="highlight-change">{trend.avgChange.toFixed(1)}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="trends-list">
        <h3>
          Détail des Tendances
          {selectedTrend !== 'all' && ` - ${selectedTrend === 'growth' ? 'Croissance' : selectedTrend === 'decline' ? 'Déclin' : 'Stable'}`}
          <span className="trends-count">({filteredTrends.length} produits)</span>
        </h3>

        <div className="trends-grid">
          {filteredTrends.map((trend) => (
            <div key={trend.product} className={`trend-card ${trend.trend}`}>
              <div className="trend-header">
                <div className="trend-icon-wrapper">
                  {getTrendIcon(trend)}
                </div>
                <div className="trend-info">
                  <h4 className="trend-product">{trend.product}</h4>
                  <span className="trend-label">{getTrendLabel(trend)}</span>
                </div>
              </div>

              <div className="trend-metrics">
                <div className="metric-row">
                  <div className="metric">
                    <span className="metric-label">Évolution moyenne</span>
                    <span className={`metric-value ${trend.trend}`}>
                      {trend.avgChange >= 0 ? '+' : ''}{trend.avgChange.toFixed(1)}%
                    </span>
                  </div>
                  <div className="metric">
                    <span className="metric-label">Dernière période</span>
                    <span className={`metric-value ${trend.lastPeriodChange >= 0 ? 'growth' : 'decline'}`}>
                      {trend.lastPeriodChange >= 0 ? '+' : ''}{trend.lastPeriodChange.toFixed(1)}%
                    </span>
                  </div>
                </div>

                <div className="metric-row">
                  <div className="metric">
                    <span className="metric-label">Total unités</span>
                    <span className="metric-value">{formatNumber(trend.totalUnits)}</span>
                  </div>
                  <div className="metric">
                    <span className="metric-label">Consistance</span>
                    <span className="metric-value">{(trend.consistency * 100).toFixed(0)}%</span>
                  </div>
                </div>

                <div className="metric-row">
                  <div className="metric full-width">
                    <span className="metric-label">Périodes analysées</span>
                    <span className="metric-value">{trend.periodCount} mois</span>
                  </div>
                </div>
              </div>

              <div className="trend-chart">
                <div className="mini-chart">
                  {Object.entries(trend.monthlyData).sort().map(([period, value], index, arr) => {
                    const maxValue = Math.max(...arr.map(([, v]) => v));
                    const height = (value / maxValue) * 40;
                    return (
                      <div
                        key={period}
                        className="chart-bar"
                        style={{
                          height: `${height}px`,
                          backgroundColor: getTrendColor(trend)
                        }}
                        title={`${getMonthName(period.slice(4))} ${period.slice(0, 4)}: ${formatNumber(value)}`}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredTrends.length === 0 && (
          <div className="no-trends">
            <Target size={48} />
            <p>Aucun produit ne correspond aux critères de tendance sélectionnés.</p>
            <p>Essayez d'ajuster les seuils ou le nombre minimum de périodes.</p>
          </div>
        )}
      </div>
    </div>
  );
};