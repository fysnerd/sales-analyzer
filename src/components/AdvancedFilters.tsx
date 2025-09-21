import React, { useState, useMemo } from 'react';
import { Filter, Calendar, MapPin, User, Package, BarChart3, Download, X, Plus } from 'lucide-react';
import { SalesData, FilterOptions } from '../types';
import { formatNumber, getMonthName } from '../utils/dataProcessing';
import { SECTORS } from '../data/sectors';
import { FRENCH_REGIONS } from '../data/franceGeoData';

interface AdvancedFiltersProps {
  data: SalesData[];
}

interface ComparisonPeriod {
  id: string;
  label: string;
  filters: FilterOptions;
  data: SalesData[];
  color: string;
}

export const AdvancedFilters: React.FC<AdvancedFiltersProps> = ({ data }) => {
  const [comparisonPeriods, setComparisonPeriods] = useState<ComparisonPeriod[]>([]);
  const [activeFilter, setActiveFilter] = useState<FilterOptions>({});
  const [showCreateComparison, setShowCreateComparison] = useState(false);

  const availableOptions = useMemo(() => {
    const months = [...new Set(data.map(item => item.yearMonth))].sort();
    const years = [...new Set(months.map(m => m.slice(0, 4)))];
    const departments = [...new Set(data.map(item => item.dept))].sort();
    const products = [...new Set(data.map(item => item.designation))].sort();
    const sectors = SECTORS.map(s => s.name);
    const regions = Object.keys(FRENCH_REGIONS);

    return { months, years, departments, products, sectors, regions };
  }, [data]);

  const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA726', '#AB47BC', '#66BB6A'];

  const filterData = (filters: FilterOptions): SalesData[] => {
    return data.filter(item => {
      if (filters.month && item.yearMonth.slice(4) !== filters.month) return false;
      if (filters.year && item.yearMonth.slice(0, 4) !== filters.year) return false;
      if (filters.department && item.dept !== filters.department) return false;
      if (filters.sector && item.sector !== filters.sector) return false;
      if (filters.product && item.designation !== filters.product) return false;
      return true;
    });
  };

  const createComparison = () => {
    if (comparisonPeriods.length >= 6) return; // Limite à 6 comparaisons

    const filteredData = filterData(activeFilter);
    const label = generateLabel(activeFilter);

    const newComparison: ComparisonPeriod = {
      id: `comp_${Date.now()}`,
      label,
      filters: { ...activeFilter },
      data: filteredData,
      color: colors[comparisonPeriods.length % colors.length]
    };

    setComparisonPeriods(prev => [...prev, newComparison]);
    setActiveFilter({});
    setShowCreateComparison(false);
  };

  const removeComparison = (id: string) => {
    setComparisonPeriods(prev => prev.filter(comp => comp.id !== id));
  };

  const generateLabel = (filters: FilterOptions): string => {
    const parts: string[] = [];

    if (filters.year && filters.month) {
      parts.push(`${getMonthName(filters.month)} ${filters.year}`);
    } else if (filters.year) {
      parts.push(`Année ${filters.year}`);
    } else if (filters.month) {
      parts.push(`Mois ${getMonthName(filters.month)}`);
    }

    if (filters.sector) parts.push(filters.sector);
    if (filters.department) parts.push(`Dept. ${filters.department}`);
    if (filters.product) {
      const shortProduct = filters.product.length > 20
        ? filters.product.substring(0, 20) + '...'
        : filters.product;
      parts.push(shortProduct);
    }

    return parts.length > 0 ? parts.join(' - ') : 'Tous les critères';
  };

  const getComparisonStats = (comparison: ComparisonPeriod) => {
    const totalUnits = comparison.data.reduce((sum, item) => sum + item.unites, 0);
    const uniqueProducts = new Set(comparison.data.map(item => item.designation)).size;
    const uniqueDepartments = new Set(comparison.data.map(item => item.dept)).size;

    return { totalUnits, uniqueProducts, uniqueDepartments };
  };

  const exportComparisons = () => {
    if (comparisonPeriods.length === 0) {
      alert('Aucune comparaison à exporter');
      return;
    }

    // Créer un CSV avec les données comparatives
    const headers = ['Comparaison', 'Total Unités', 'Produits', 'Départements'];
    const rows = comparisonPeriods.map(comp => {
      const stats = getComparisonStats(comp);
      return [
        comp.label,
        stats.totalUnits.toString(),
        stats.uniqueProducts.toString(),
        stats.uniqueDepartments.toString()
      ];
    });

    const csvContent = [headers, ...rows]
      .map(row => row.join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `comparaisons_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="advanced-filters">
      <div className="filters-header">
        <h2>🔍 Filtres et Comparaisons Avancées</h2>
        <div className="header-actions">
          <button
            className="create-comparison-btn"
            onClick={() => setShowCreateComparison(!showCreateComparison)}
            disabled={comparisonPeriods.length >= 6}
          >
            <Plus size={16} />
            Nouvelle Comparaison
          </button>
          {comparisonPeriods.length > 0 && (
            <button className="export-btn" onClick={exportComparisons}>
              <Download size={16} />
              Exporter
            </button>
          )}
        </div>
      </div>

      {/* Interface de création de comparaison */}
      {showCreateComparison && (
        <div className="filter-builder">
          <h3>Créer une nouvelle comparaison</h3>

          <div className="filter-grid">
            <div className="filter-group">
              <label>
                <Calendar size={16} />
                Année
              </label>
              <select
                value={activeFilter.year || ''}
                onChange={(e) => setActiveFilter(prev => ({ ...prev, year: e.target.value || undefined }))}
              >
                <option value="">Toutes les années</option>
                {availableOptions.years.map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label>
                <Calendar size={16} />
                Mois
              </label>
              <select
                value={activeFilter.month || ''}
                onChange={(e) => setActiveFilter(prev => ({ ...prev, month: e.target.value || undefined }))}
              >
                <option value="">Tous les mois</option>
                {['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'].map(month => (
                  <option key={month} value={month}>{getMonthName(month)}</option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label>
                <User size={16} />
                Commercial
              </label>
              <select
                value={activeFilter.sector || ''}
                onChange={(e) => setActiveFilter(prev => ({ ...prev, sector: e.target.value || undefined }))}
              >
                <option value="">Tous les commerciaux</option>
                {availableOptions.sectors.map(sector => (
                  <option key={sector} value={sector}>{sector}</option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label>
                <MapPin size={16} />
                Département
              </label>
              <select
                value={activeFilter.department || ''}
                onChange={(e) => setActiveFilter(prev => ({ ...prev, department: e.target.value || undefined }))}
              >
                <option value="">Tous les départements</option>
                {availableOptions.departments.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label>
                <Package size={16} />
                Produit
              </label>
              <select
                value={activeFilter.product || ''}
                onChange={(e) => setActiveFilter(prev => ({ ...prev, product: e.target.value || undefined }))}
              >
                <option value="">Tous les produits</option>
                {availableOptions.products.slice(0, 50).map(product => (
                  <option key={product} value={product}>
                    {product.length > 40 ? product.substring(0, 40) + '...' : product}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="filter-preview">
            <h4>Aperçu:</h4>
            <p>{generateLabel(activeFilter)}</p>
            <p>Données: {formatNumber(filterData(activeFilter).length)} entrées</p>
          </div>

          <div className="filter-actions">
            <button onClick={createComparison} className="create-btn">
              Créer la comparaison
            </button>
            <button
              onClick={() => {
                setShowCreateComparison(false);
                setActiveFilter({});
              }}
              className="cancel-btn"
            >
              Annuler
            </button>
          </div>
        </div>
      )}

      {/* Liste des comparaisons */}
      {comparisonPeriods.length > 0 && (
        <div className="comparisons-section">
          <h3>Comparaisons actives ({comparisonPeriods.length}/6)</h3>

          <div className="comparisons-grid">
            {comparisonPeriods.map((comparison) => {
              const stats = getComparisonStats(comparison);

              return (
                <div key={comparison.id} className="comparison-card">
                  <div className="comparison-header">
                    <div
                      className="comparison-color"
                      style={{ backgroundColor: comparison.color }}
                    ></div>
                    <h4 className="comparison-title">{comparison.label}</h4>
                    <button
                      onClick={() => removeComparison(comparison.id)}
                      className="remove-comparison"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  <div className="comparison-stats">
                    <div className="stat-item">
                      <BarChart3 size={16} />
                      <span className="stat-label">Total unités:</span>
                      <span className="stat-value">{formatNumber(stats.totalUnits)}</span>
                    </div>

                    <div className="stat-item">
                      <Package size={16} />
                      <span className="stat-label">Produits:</span>
                      <span className="stat-value">{stats.uniqueProducts}</span>
                    </div>

                    <div className="stat-item">
                      <MapPin size={16} />
                      <span className="stat-label">Départements:</span>
                      <span className="stat-value">{stats.uniqueDepartments}</span>
                    </div>
                  </div>

                  <div className="comparison-filters">
                    <h5>Critères:</h5>
                    <div className="filter-tags">
                      {comparison.filters.year && (
                        <span className="filter-tag">Année: {comparison.filters.year}</span>
                      )}
                      {comparison.filters.month && (
                        <span className="filter-tag">Mois: {getMonthName(comparison.filters.month)}</span>
                      )}
                      {comparison.filters.sector && (
                        <span className="filter-tag">Commercial: {comparison.filters.sector}</span>
                      )}
                      {comparison.filters.department && (
                        <span className="filter-tag">Dept: {comparison.filters.department}</span>
                      )}
                      {comparison.filters.product && (
                        <span className="filter-tag">
                          Produit: {comparison.filters.product.length > 15
                            ? comparison.filters.product.substring(0, 15) + '...'
                            : comparison.filters.product}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Tableau comparatif */}
          <div className="comparison-table">
            <h3>Tableau Comparatif</h3>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Comparaison</th>
                    <th>Total Unités</th>
                    <th>Produits</th>
                    <th>Départements</th>
                    <th>Moy. par Produit</th>
                  </tr>
                </thead>
                <tbody>
                  {comparisonPeriods.map(comparison => {
                    const stats = getComparisonStats(comparison);
                    const avgPerProduct = stats.uniqueProducts > 0
                      ? stats.totalUnits / stats.uniqueProducts
                      : 0;

                    return (
                      <tr key={comparison.id}>
                        <td>
                          <div className="table-comparison">
                            <div
                              className="table-color"
                              style={{ backgroundColor: comparison.color }}
                            ></div>
                            {comparison.label}
                          </div>
                        </td>
                        <td className="number-cell">{formatNumber(stats.totalUnits)}</td>
                        <td className="number-cell">{stats.uniqueProducts}</td>
                        <td className="number-cell">{stats.uniqueDepartments}</td>
                        <td className="number-cell">{formatNumber(Math.round(avgPerProduct))}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {comparisonPeriods.length === 0 && (
        <div className="no-comparisons">
          <Filter size={48} />
          <h3>Aucune comparaison créée</h3>
          <p>Créez des comparaisons pour analyser différentes périodes, territoires ou segments côte à côte.</p>
          <button
            className="start-btn"
            onClick={() => setShowCreateComparison(true)}
          >
            Commencer une comparaison
          </button>
        </div>
      )}
    </div>
  );
};