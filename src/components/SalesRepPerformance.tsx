import React, { useMemo, useState } from 'react';
import { Line } from 'react-chartjs-2';
import { TrendingUp, TrendingDown, Award, User } from 'lucide-react';
import { SalesData } from '../types';
import { formatNumber, getMonthName, calculatePercentageChange } from '../utils/dataProcessing';
import { SECTORS } from '../data/sectors';

interface SalesRepPerformanceProps {
  data: SalesData[];
}

interface RepStats {
  name: string;
  totalUnits: number;
  avgMonthly: number;
  growth: number;
  monthlyData: { [key: string]: number };
  color: string;
}

export const SalesRepPerformance: React.FC<SalesRepPerformanceProps> = ({ data }) => {
  const [selectedPeriod, setSelectedPeriod] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'ranking' | 'evolution'>('ranking');

  const { repStats, periodOptions, chartData } = useMemo(() => {
    // Grouper par commercial et période
    const repData: { [key: string]: { [key: string]: number } } = {};
    const allPeriods = new Set<string>();

    data.forEach(item => {
      const rep = item.sector || 'Non défini';
      const period = item.yearMonth;

      if (!repData[rep]) repData[rep] = {};
      if (!repData[rep][period]) repData[rep][period] = 0;

      repData[rep][period] += item.unites;
      allPeriods.add(period);
    });

    const sortedPeriods = Array.from(allPeriods).sort();

    // Calculer les statistiques par commercial
    const stats: RepStats[] = Object.entries(repData).map(([name, monthlyData]) => {
      const sector = SECTORS.find(s => s.name === name);
      const periods = Object.keys(monthlyData);
      const totalUnits = Object.values(monthlyData).reduce((sum, val) => sum + val, 0);
      const avgMonthly = totalUnits / periods.length;

      // Calculer la croissance (comparaison premier vs dernier mois)
      const firstPeriod = periods.sort()[0];
      const lastPeriod = periods.sort()[periods.length - 1];
      const growth = firstPeriod && lastPeriod && firstPeriod !== lastPeriod
        ? calculatePercentageChange(monthlyData[firstPeriod], monthlyData[lastPeriod])
        : 0;

      return {
        name,
        totalUnits,
        avgMonthly,
        growth,
        monthlyData,
        color: sector?.color || '#808080'
      };
    }).sort((a, b) => b.totalUnits - a.totalUnits);

    // Données pour le graphique d'évolution
    const chartData = {
      labels: sortedPeriods.map(p => {
        const year = p.slice(0, 4);
        const month = p.slice(4);
        return `${getMonthName(month)} ${year}`;
      }),
      datasets: stats.map(rep => ({
        label: rep.name,
        data: sortedPeriods.map(period => rep.monthlyData[period] || 0),
        borderColor: rep.color,
        backgroundColor: rep.color + '20',
        borderWidth: 2,
        tension: 0.1
      }))
    };

    const periodOptions = [
      { value: 'all', label: 'Toutes les périodes' },
      ...sortedPeriods.map(p => ({
        value: p,
        label: `${getMonthName(p.slice(4))} ${p.slice(0, 4)}`
      }))
    ];

    return { repStats: stats, periodOptions, chartData };
  }, [data]);

  const filteredStats = selectedPeriod === 'all'
    ? repStats
    : repStats.map(rep => ({
        ...rep,
        totalUnits: rep.monthlyData[selectedPeriod] || 0
      })).sort((a, b) => b.totalUnits - a.totalUnits);

  return (
    <div className="sales-rep-performance">
      <div className="performance-header">
        <h2>📊 Performance des Commerciaux</h2>

        <div className="performance-controls">
          <div className="control-group">
            <label>Période :</label>
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="period-select"
            >
              {periodOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="view-toggle">
            <button
              className={viewMode === 'ranking' ? 'active' : ''}
              onClick={() => setViewMode('ranking')}
            >
              <Award size={16} />
              Classement
            </button>
            <button
              className={viewMode === 'evolution' ? 'active' : ''}
              onClick={() => setViewMode('evolution')}
            >
              <TrendingUp size={16} />
              Évolution
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'ranking' ? (
        <div className="ranking-view">
          <div className="top-performers">
            {filteredStats.slice(0, 3).map((rep, index) => (
              <div key={rep.name} className={`podium-card rank-${index + 1}`}>
                <div className="podium-rank">
                  {index === 0 && '🥇'}
                  {index === 1 && '🥈'}
                  {index === 2 && '🥉'}
                </div>
                <div className="podium-info">
                  <h3>{rep.name}</h3>
                  <p className="podium-value">{formatNumber(rep.totalUnits)} unités</p>
                  {selectedPeriod === 'all' && (
                    <div className="podium-stats">
                      <span className="avg-monthly">
                        Moy. mensuelle: {formatNumber(Math.round(rep.avgMonthly))}
                      </span>
                      <span className={`growth ${rep.growth >= 0 ? 'positive' : 'negative'}`}>
                        {rep.growth >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                        {rep.growth.toFixed(1)}%
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="full-ranking">
            <h3>Classement Complet</h3>
            <div className="ranking-table">
              {filteredStats.map((rep, index) => (
                <div key={rep.name} className="ranking-row">
                  <div className="rank-position">#{index + 1}</div>
                  <div className="rep-info">
                    <div className="rep-name">
                      <User size={16} style={{ color: rep.color }} />
                      {rep.name}
                    </div>
                    <div className="rep-stats">
                      <span className="total-units">{formatNumber(rep.totalUnits)} unités</span>
                      {selectedPeriod === 'all' && (
                        <>
                          <span className="avg-monthly">
                            Moy: {formatNumber(Math.round(rep.avgMonthly))}
                          </span>
                          <span className={`growth ${rep.growth >= 0 ? 'positive' : 'negative'}`}>
                            {rep.growth >= 0 ? '+' : ''}{rep.growth.toFixed(1)}%
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${(rep.totalUnits / filteredStats[0].totalUnits) * 100}%`,
                        backgroundColor: rep.color
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="evolution-view">
          <div className="chart-container">
            <h3>📈 Évolution Mensuelle par Commercial</h3>
            <div className="chart-wrapper">
              <Line
                data={chartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'top' as const,
                      labels: {
                        usePointStyle: true,
                        padding: 20
                      }
                    },
                    tooltip: {
                      mode: 'index',
                      intersect: false,
                      callbacks: {
                        label: (context) => {
                          return `${context.dataset.label}: ${formatNumber(context.parsed.y)} unités`;
                        }
                      }
                    }
                  },
                  scales: {
                    y: {
                      beginAtZero: true,
                      ticks: {
                        callback: (value) => formatNumber(Number(value))
                      }
                    }
                  },
                  interaction: {
                    mode: 'nearest',
                    axis: 'x',
                    intersect: false
                  }
                }}
              />
            </div>
          </div>

          <div className="evolution-stats">
            <h3>Tendances par Commercial</h3>
            <div className="trends-grid">
              {repStats.map(rep => (
                <div key={rep.name} className="trend-card">
                  <div className="trend-header">
                    <User size={16} style={{ color: rep.color }} />
                    <span className="trend-name">{rep.name}</span>
                  </div>
                  <div className="trend-metrics">
                    <div className="metric">
                      <span className="metric-label">Total</span>
                      <span className="metric-value">{formatNumber(rep.totalUnits)}</span>
                    </div>
                    <div className="metric">
                      <span className="metric-label">Moyenne</span>
                      <span className="metric-value">{formatNumber(Math.round(rep.avgMonthly))}</span>
                    </div>
                    <div className="metric">
                      <span className="metric-label">Évolution</span>
                      <span className={`metric-value ${rep.growth >= 0 ? 'positive' : 'negative'}`}>
                        {rep.growth >= 0 ? '+' : ''}{rep.growth.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};