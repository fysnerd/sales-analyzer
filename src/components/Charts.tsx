import React, { useState, useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { Bar, Line, Pie } from 'react-chartjs-2';
import { SalesData } from '../types';
import { aggregateBySector, aggregateByProduct, getMonthName } from '../utils/dataProcessing';
import { getSectorColor } from '../data/sectors';
import { Calendar, CheckSquare, Square, TrendingUp, X, Plus } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

interface ChartsProps {
  data: SalesData[];
  onChartReady?: (title: string, element: HTMLElement) => void;
}

export const Charts: React.FC<ChartsProps> = ({ data, onChartReady }) => {
  const [selectedPeriods, setSelectedPeriods] = useState<string[]>([]);
  const [showAllTime, setShowAllTime] = useState(true);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [showMultiProduct, setShowMultiProduct] = useState(false);
  const sectorChartRef = React.useRef<HTMLDivElement>(null);
  const productsChartRef = React.useRef<HTMLDivElement>(null);
  const trendChartRef = React.useRef<HTMLDivElement>(null);
  const multiProductChartRef = React.useRef<HTMLDivElement>(null);

  const availablePeriods = useMemo(() => {
    const uniquePeriods = new Set(data.map(item => item.yearMonth));
    return Array.from(uniquePeriods).sort();
  }, [data]);

  const availableProducts = useMemo(() => {
    const productStats = aggregateByProduct(data);
    return Object.entries(productStats)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 20) // Top 20 produits pour éviter la surcharge
      .map(([name]) => name);
  }, [data]);

  const filteredData = useMemo(() => {
    if (showAllTime) return data;
    if (selectedPeriods.length === 0) return data;
    return data.filter(item => selectedPeriods.includes(item.yearMonth));
  }, [data, selectedPeriods, showAllTime]);

  const handlePeriodToggle = (period: string) => {
    setSelectedPeriods(prev => {
      if (prev.includes(period)) {
        return prev.filter(p => p !== period);
      } else {
        return [...prev, period];
      }
    });
    setShowAllTime(false);
  };

  const handleAllTimeToggle = () => {
    setShowAllTime(!showAllTime);
    if (!showAllTime) {
      setSelectedPeriods([]);
    }
  };

  const handleSelectAll = () => {
    setSelectedPeriods([...availablePeriods]);
    setShowAllTime(false);
  };

  const handleSelectNone = () => {
    setSelectedPeriods([]);
    setShowAllTime(false);
  };

  const handleProductToggle = (product: string) => {
    setSelectedProducts(prev => {
      if (prev.includes(product)) {
        return prev.filter(p => p !== product);
      } else if (prev.length < 5) { // Limite à 5 produits
        return [...prev, product];
      }
      return prev;
    });
  };

  const handleRemoveProduct = (product: string) => {
    setSelectedProducts(prev => prev.filter(p => p !== product));
  };

  const getPeriodLabel = (yearMonth: string) => {
    const year = yearMonth.slice(0, 4);
    const month = yearMonth.slice(4);
    return `${getMonthName(month)} ${year}`;
  };

  // Enregistrer les graphiques pour l'export
  React.useEffect(() => {
    if (onChartReady) {
      if (sectorChartRef.current) {
        onChartReady('Répartition par Secteur', sectorChartRef.current);
      }
      if (productsChartRef.current) {
        onChartReady('Top 10 Produits', productsChartRef.current);
      }
      if (trendChartRef.current) {
        onChartReady('Évolution Mensuelle', trendChartRef.current);
      }
      if (multiProductChartRef.current) {
        onChartReady('Comparaison Multi-Produits', multiProductChartRef.current);
      }
    }
  }, [onChartReady, filteredData]);
  const sectorData = React.useMemo(() => {
    const aggregated = aggregateBySector(filteredData);
    const labels = Object.keys(aggregated);
    const values = Object.values(aggregated);
    const colors = labels.map(label => getSectorColor(label));

    return {
      labels,
      datasets: [{
        label: 'Unités vendues',
        data: values,
        backgroundColor: colors.map(c => c + '80'),
        borderColor: colors,
        borderWidth: 2
      }]
    };
  }, [filteredData]);

  const topProductsData = React.useMemo(() => {
    const aggregated = aggregateByProduct(filteredData);
    const sorted = Object.entries(aggregated)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10);

    return {
      labels: sorted.map(([name]) =>
        name.length > 30 ? name.substring(0, 30) + '...' : name
      ),
      datasets: [{
        label: 'Unités vendues',
        data: sorted.map(([, value]) => value),
        backgroundColor: '#4ECDC480',
        borderColor: '#4ECDC4',
        borderWidth: 2
      }]
    };
  }, [filteredData]);

  const monthlyTrendData = React.useMemo(() => {
    const monthlyData: { [key: string]: number } = {};

    filteredData.forEach(item => {
      const key = item.yearMonth;
      monthlyData[key] = (monthlyData[key] || 0) + item.unites;
    });

    const sorted = Object.entries(monthlyData).sort(([a], [b]) => a.localeCompare(b));

    return {
      labels: sorted.map(([yearMonth]) => {
        const year = yearMonth.slice(0, 4);
        const month = yearMonth.slice(4);
        return `${getMonthName(month)} ${year}`;
      }),
      datasets: [{
        label: 'Total unités vendues',
        data: sorted.map(([, value]) => value),
        borderColor: '#FF6B6B',
        backgroundColor: '#FF6B6B20',
        tension: 0.1,
        fill: true
      }]
    };
  }, [filteredData]);

  // Données pour le graphique multi-produits
  const multiProductData = React.useMemo(() => {
    if (selectedProducts.length === 0) return null;

    const monthlyData: { [period: string]: { [product: string]: number } } = {};

    filteredData.forEach(item => {
      if (selectedProducts.includes(item.designation)) {
        if (!monthlyData[item.yearMonth]) {
          monthlyData[item.yearMonth] = {};
        }
        if (!monthlyData[item.yearMonth][item.designation]) {
          monthlyData[item.yearMonth][item.designation] = 0;
        }
        monthlyData[item.yearMonth][item.designation] += item.unites;
      }
    });

    const periods = Object.keys(monthlyData).sort();
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA726', '#AB47BC',
      '#66BB6A', '#FF7043', '#26A69A', '#EC407A', '#8BC34A'
    ];

    const datasets = selectedProducts.map((product, index) => ({
      label: product.length > 30 ? product.substring(0, 30) + '...' : product,
      data: periods.map(period => monthlyData[period]?.[product] || 0),
      borderColor: colors[index % colors.length],
      backgroundColor: colors[index % colors.length] + '20',
      tension: 0.1,
      borderWidth: 2,
      pointRadius: 4,
      pointHoverRadius: 6
    }));

    return {
      labels: periods.map(period => {
        const year = period.slice(0, 4);
        const month = period.slice(4);
        return `${getMonthName(month)} ${year}`;
      }),
      datasets
    };
  }, [filteredData, selectedProducts]);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top' as const,
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            return `${context.dataset.label}: ${new Intl.NumberFormat('fr-FR').format(context.parsed.y || context.parsed)}`;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: (value: any) => new Intl.NumberFormat('fr-FR').format(value)
        }
      }
    }
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right' as const,
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const label = context.label || '';
            const value = new Intl.NumberFormat('fr-FR').format(context.parsed);
            const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
            const percentage = ((context.parsed / total) * 100).toFixed(1);
            return `${label}: ${value} (${percentage}%)`;
          }
        }
      }
    }
  };

  return (
    <div className="charts-container">
      <h2>Visualisations</h2>

      <div className="charts-filters">
        <div className="filter-header">
          <Calendar size={20} />
          <span>Filtrage par Période</span>
        </div>

        <div className="period-controls">
          <div className="all-time-control">
            <button
              className={`period-btn ${showAllTime ? 'active' : ''}`}
              onClick={handleAllTimeToggle}
            >
              {showAllTime ? <CheckSquare size={16} /> : <Square size={16} />}
              All Time
            </button>
          </div>

          {!showAllTime && (
            <div className="period-actions">
              <button onClick={handleSelectAll} className="action-btn">
                Tout sélectionner
              </button>
              <button onClick={handleSelectNone} className="action-btn">
                Tout désélectionner
              </button>
            </div>
          )}
        </div>

        {!showAllTime && (
          <div className="periods-list">
            {availablePeriods.map(period => (
              <button
                key={period}
                className={`period-item ${selectedPeriods.includes(period) ? 'selected' : ''}`}
                onClick={() => handlePeriodToggle(period)}
              >
                {selectedPeriods.includes(period) ? <CheckSquare size={16} /> : <Square size={16} />}
                {getPeriodLabel(period)}
              </button>
            ))}
          </div>
        )}

        <div className="filter-summary">
          {showAllTime ? (
            <span>📊 Affichage de toutes les périodes ({availablePeriods.length} mois)</span>
          ) : (
            <span>
              📊 Période(s) sélectionnée(s): {selectedPeriods.length === 0 ? 'Aucune' : selectedPeriods.length}
              {selectedPeriods.length > 0 && ` sur ${availablePeriods.length}`}
            </span>
          )}
        </div>
      </div>

      {/* Section Multi-Produits */}
      <div className="multi-product-section">
        <div className="section-header">
          <h3>
            <TrendingUp size={20} />
            Comparaison Multi-Produits
          </h3>
          <button
            className={`toggle-btn ${showMultiProduct ? 'active' : ''}`}
            onClick={() => setShowMultiProduct(!showMultiProduct)}
          >
            {showMultiProduct ? 'Masquer' : 'Afficher'}
          </button>
        </div>

        {showMultiProduct && (
          <div className="multi-product-controls">
            <div className="selected-products">
              <h4>Produits sélectionnés ({selectedProducts.length}/5):</h4>
              <div className="selected-list">
                {selectedProducts.map(product => (
                  <div key={product} className="selected-product">
                    <span className="product-name">
                      {product.length > 25 ? product.substring(0, 25) + '...' : product}
                    </span>
                    <button
                      onClick={() => handleRemoveProduct(product)}
                      className="remove-btn"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
                {selectedProducts.length === 0 && (
                  <p className="no-products">Aucun produit sélectionné</p>
                )}
              </div>
            </div>

            <div className="product-selector">
              <h4>Ajouter des produits:</h4>
              <div className="products-grid">
                {availableProducts
                  .filter(product => !selectedProducts.includes(product))
                  .slice(0, 10)
                  .map(product => (
                  <button
                    key={product}
                    className="product-option"
                    onClick={() => handleProductToggle(product)}
                    disabled={selectedProducts.length >= 5}
                  >
                    <Plus size={14} />
                    {product.length > 20 ? product.substring(0, 20) + '...' : product}
                  </button>
                ))}
              </div>
              {selectedProducts.length >= 5 && (
                <p className="limit-message">Limite de 5 produits atteinte</p>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="charts-grid">
        <div className="chart-card" ref={sectorChartRef}>
          <h3>Répartition par Secteur</h3>
          <div className="chart-wrapper" style={{ height: '400px' }}>
            <Pie data={sectorData} options={pieOptions} />
          </div>
        </div>

        <div className="chart-card" ref={productsChartRef}>
          <h3>Top 10 Produits</h3>
          <div className="chart-wrapper" style={{ height: '400px' }}>
            <Bar data={topProductsData} options={chartOptions} />
          </div>
        </div>

        {monthlyTrendData.labels.length > 1 && (
          <div className="chart-card full-width" ref={trendChartRef}>
            <h3>Évolution Mensuelle</h3>
            <div className="chart-wrapper" style={{ height: '300px' }}>
              <Line data={monthlyTrendData} options={chartOptions} />
            </div>
          </div>
        )}

        {/* Graphique Multi-Produits */}
        {showMultiProduct && multiProductData && (
          <div className="chart-card full-width" ref={multiProductChartRef}>
            <h3>📈 Comparaison Évolution Multi-Produits</h3>
            <div className="chart-wrapper" style={{ height: '400px' }}>
              <Line
                data={multiProductData}
                options={{
                  ...chartOptions,
                  plugins: {
                    ...chartOptions.plugins,
                    legend: {
                      display: true,
                      position: 'top' as const,
                      labels: {
                        usePointStyle: true,
                        padding: 20,
                        generateLabels: function(chart) {
                          const original = ChartJS.defaults.plugins.legend.labels.generateLabels;
                          const labels = original.call(this, chart);

                          labels.forEach((label, index) => {
                            label.pointStyle = 'line';
                            label.lineWidth = 3;
                          });

                          return labels;
                        }
                      }
                    },
                    tooltip: {
                      mode: 'index',
                      intersect: false,
                      callbacks: {
                        title: (context) => {
                          return context[0].label;
                        },
                        label: (context) => {
                          return `${context.dataset.label}: ${new Intl.NumberFormat('fr-FR').format(context.parsed.y)} unités`;
                        }
                      }
                    }
                  },
                  interaction: {
                    mode: 'nearest',
                    axis: 'x',
                    intersect: false
                  },
                  elements: {
                    point: {
                      radius: 4,
                      hoverRadius: 8
                    },
                    line: {
                      tension: 0.1
                    }
                  }
                }}
              />
            </div>
            <div className="chart-info">
              <p>Comparaison des évolutions temporelles de {selectedProducts.length} produit(s) sélectionné(s)</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};