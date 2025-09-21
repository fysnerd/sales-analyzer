import React, { useMemo } from 'react';
import { TrendingUp, Package, MapPin, Calendar } from 'lucide-react';
import { SalesData } from '../types';
import { formatNumber, aggregateBySector, getTopProducts, getDepartmentCoverage } from '../utils/dataProcessing';

interface DashboardProps {
  data: SalesData[];
}

export const Dashboard: React.FC<DashboardProps> = ({ data }) => {
  const stats = useMemo(() => {
    const totalUnits = data.reduce((acc, item) => acc + item.unites, 0);
    const uniqueProducts = new Set(data.map(item => item.designation)).size;
    const uniqueMonths = new Set(data.map(item => item.yearMonth)).size;
    const coverage = getDepartmentCoverage(data);

    const sectorStats = aggregateBySector(data);
    const topSector = Object.entries(sectorStats)
      .sort(([, a], [, b]) => b - a)[0];

    const topProducts = getTopProducts(data, 5);

    return {
      totalUnits,
      uniqueProducts,
      coverage,
      uniqueMonths,
      topSector,
      topProducts
    };
  }, [data]);

  return (
    <div className="dashboard">
      <h2>Tableau de Bord</h2>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <Package size={24} />
          </div>
          <div className="stat-content">
            <p className="stat-label">Total Unités Vendues</p>
            <p className="stat-value">{formatNumber(stats.totalUnits)}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <TrendingUp size={24} />
          </div>
          <div className="stat-content">
            <p className="stat-label">Produits Différents</p>
            <p className="stat-value">{formatNumber(stats.uniqueProducts)}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <MapPin size={24} />
          </div>
          <div className="stat-content">
            <p className="stat-label">Couverture Territoriale</p>
            <p className="stat-value">{stats.coverage.coverage.toFixed(1)}%</p>
            <p className="stat-detail">{stats.coverage.active}/{stats.coverage.total} départements</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <Calendar size={24} />
          </div>
          <div className="stat-content">
            <p className="stat-label">Mois Analysés</p>
            <p className="stat-value">{stats.uniqueMonths}</p>
          </div>
        </div>
      </div>

      <div className="dashboard-sections">
        {stats.topSector && (
          <div className="dashboard-section">
            <h3>Meilleur Secteur</h3>
            <div className="highlight-card">
              <p className="highlight-title">{stats.topSector[0]}</p>
              <p className="highlight-value">{formatNumber(stats.topSector[1])} unités</p>
            </div>
          </div>
        )}

        <div className="dashboard-section">
          <h3>Top 5 Produits</h3>
          <div className="top-list">
            {stats.topProducts.map((product, index) => (
              <div key={index} className="top-item">
                <span className="top-rank">{index + 1}</span>
                <div className="top-info">
                  <p className="top-name">{product.name}</p>
                  <p className="top-value">{formatNumber(product.units)} unités</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};