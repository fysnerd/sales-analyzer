import React, { useState, useMemo } from 'react';
import { TrendingUp, TrendingDown, Minus, Calendar, MapPin, CheckSquare, Square } from 'lucide-react';
import { SalesData, FileUpload } from '../types';
import { formatNumber, getMonthName, calculatePercentageChange } from '../utils/dataProcessing';
import { SECTORS } from '../data/sectors';

interface ComparisonProps {
  data: SalesData[];
  uploadedFiles: FileUpload[];
  onComparisonReady?: (comparisonData: any) => void;
}

export const Comparison: React.FC<ComparisonProps> = ({ data, uploadedFiles, onComparisonReady }) => {
  const [comparisonType, setComparisonType] = useState<'period' | 'zone'>('period');
  const [period1, setPeriod1] = useState('');
  const [period2, setPeriod2] = useState('');
  const [zone1, setZone1] = useState('');
  const [zone2, setZone2] = useState('');
  const [selectedProduct, setSelectedProduct] = useState('');
  const [selectedSectors, setSelectedSectors] = useState<string[]>([]);
  const [showAllFrance, setShowAllFrance] = useState(true);

  const availablePeriods = useMemo(() => {
    // Utiliser les périodes des fichiers uploadés au lieu des yearMonth des données
    const periods = uploadedFiles.map(file => ({
      period: file.period,
      label: `${getMonthName(file.month)} ${file.year}`,
      name: file.name
    }));
    return periods.sort((a, b) => a.period.localeCompare(b.period));
  }, [uploadedFiles]);

  const availableProducts = useMemo(() => {
    const uniqueProducts = new Set(data.map(item => item.designation));
    const products = Array.from(uniqueProducts).sort();
    return products;
  }, [data]);

  const handleSectorToggle = (sectorName: string) => {
    setSelectedSectors(prev => {
      if (prev.includes(sectorName)) {
        return prev.filter(s => s !== sectorName);
      } else {
        return [...prev, sectorName];
      }
    });
    setShowAllFrance(false);
  };

  const handleAllFranceToggle = () => {
    setShowAllFrance(!showAllFrance);
    if (!showAllFrance) {
      setSelectedSectors([]);
    }
  };

  const handleSelectAllSectors = () => {
    setSelectedSectors(SECTORS.map(s => s.name));
    setShowAllFrance(false);
  };

  const handleSelectNoSectors = () => {
    setSelectedSectors([]);
    setShowAllFrance(false);
  };

  const comparisonResults = useMemo(() => {
    if (comparisonType === 'period' && period1 && period2) {
      // Filtrer par filePeriod au lieu de yearMonth
      let data1 = data.filter(item => item.filePeriod === period1);
      let data2 = data.filter(item => item.filePeriod === period2);

      // Apply sector filtering if not showing all France
      if (!showAllFrance && selectedSectors.length > 0) {
        data1 = data1.filter(item => item.sector && selectedSectors.includes(item.sector));
        data2 = data2.filter(item => item.sector && selectedSectors.includes(item.sector));
      }

      if (selectedProduct) {
        const product1 = data1.filter(item => item.designation === selectedProduct);
        const product2 = data2.filter(item => item.designation === selectedProduct);

        const units1 = product1.reduce((acc, item) => acc + item.unites, 0);
        const units2 = product2.reduce((acc, item) => acc + item.unites, 0);

        return [{
          label: selectedProduct,
          value1: units1,
          value2: units2,
          difference: units2 - units1,
          percentageChange: calculatePercentageChange(units1, units2)
        }];
      } else {
        const productMap1 = new Map<string, number>();
        const productMap2 = new Map<string, number>();

        data1.forEach(item => {
          productMap1.set(item.designation, (productMap1.get(item.designation) || 0) + item.unites);
        });

        data2.forEach(item => {
          productMap2.set(item.designation, (productMap2.get(item.designation) || 0) + item.unites);
        });

        const allProducts = new Set([...Array.from(productMap1.keys()), ...Array.from(productMap2.keys())]);

        return Array.from(allProducts).map(product => {
          const value1 = productMap1.get(product) || 0;
          const value2 = productMap2.get(product) || 0;
          return {
            label: product,
            value1,
            value2,
            difference: value2 - value1,
            percentageChange: calculatePercentageChange(value1, value2)
          };
        }).sort((a, b) => Math.abs(b.difference) - Math.abs(a.difference));
      }
    } else if (comparisonType === 'zone' && zone1 && zone2 && period1) {
      const periodData = data.filter(item => item.filePeriod === period1);
      const data1 = periodData.filter(item => item.sector === zone1);
      const data2 = periodData.filter(item => item.sector === zone2);

      if (selectedProduct) {
        const product1 = data1.filter(item => item.designation === selectedProduct);
        const product2 = data2.filter(item => item.designation === selectedProduct);

        const units1 = product1.reduce((acc, item) => acc + item.unites, 0);
        const units2 = product2.reduce((acc, item) => acc + item.unites, 0);

        return [{
          label: selectedProduct,
          value1: units1,
          value2: units2,
          difference: units2 - units1,
          percentageChange: calculatePercentageChange(units1, units2)
        }];
      } else {
        const productMap1 = new Map<string, number>();
        const productMap2 = new Map<string, number>();

        data1.forEach(item => {
          productMap1.set(item.designation, (productMap1.get(item.designation) || 0) + item.unites);
        });

        data2.forEach(item => {
          productMap2.set(item.designation, (productMap2.get(item.designation) || 0) + item.unites);
        });

        const allProducts = new Set([...Array.from(productMap1.keys()), ...Array.from(productMap2.keys())]);

        return Array.from(allProducts).map(product => {
          const value1 = productMap1.get(product) || 0;
          const value2 = productMap2.get(product) || 0;
          return {
            label: product,
            value1,
            value2,
            difference: value2 - value1,
            percentageChange: calculatePercentageChange(value1, value2)
          };
        }).sort((a, b) => Math.abs(b.difference) - Math.abs(a.difference));
      }
    }

    return [];
  }, [data, comparisonType, period1, period2, zone1, zone2, selectedProduct, selectedSectors, showAllFrance]);

  // Enregistrer les données de comparaison pour l'export
  React.useEffect(() => {
    if (onComparisonReady && comparisonResults.length > 0) {
      const title = comparisonType === 'period' ?
        `Comparaison ${period1} vs ${period2}` :
        `Comparaison ${zone1} vs ${zone2}`;

      const headers = comparisonType === 'period' ?
        ['Produit', getPeriodLabel(period1), getPeriodLabel(period2), 'Différence', 'Évolution'] :
        ['Produit', zone1, zone2, 'Différence', 'Évolution'];

      const rows = comparisonResults.slice(0, 20).map(result => [
        result.label,
        result.value1,
        result.value2,
        result.difference,
        `${result.percentageChange > 0 ? '+' : ''}${result.percentageChange.toFixed(1)}%`
      ]);

      const summary = comparisonType === 'period' ?
        `Comparaison entre ${getPeriodLabel(period1)} et ${getPeriodLabel(period2)}` :
        `Comparaison entre ${zone1} et ${zone2} pour ${getPeriodLabel(period1)}`;

      onComparisonReady({
        title,
        headers,
        rows,
        summary
      });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [comparisonResults, comparisonType, period1, period2, zone1, zone2, onComparisonReady]);

  const getPeriodLabel = (period: string) => {
    const periodInfo = availablePeriods.find(p => p.period === period);
    if (periodInfo) {
      return periodInfo.label;
    }
    // Fallback si pas trouvé
    const year = period.slice(0, 4);
    const month = period.slice(4);
    return `${getMonthName(month)} ${year}`;
  };

  const getTrendIcon = (change: number) => {
    if (change > 0) return <TrendingUp className="trend-up" size={20} />;
    if (change < 0) return <TrendingDown className="trend-down" size={20} />;
    return <Minus className="trend-neutral" size={20} />;
  };

  const getChangeClass = (change: number) => {
    if (change > 0) return 'positive';
    if (change < 0) return 'negative';
    return 'neutral';
  };

  return (
    <div className="comparison-container">
      <h2>Comparaison</h2>

      <div className="comparison-controls">
        <div className="comparison-type">
          <button
            className={comparisonType === 'period' ? 'active' : ''}
            onClick={() => setComparisonType('period')}
          >
            <Calendar size={18} />
            Comparer des périodes
          </button>
          <button
            className={comparisonType === 'zone' ? 'active' : ''}
            onClick={() => setComparisonType('zone')}
          >
            <MapPin size={18} />
            Comparer des zones
          </button>
        </div>

        <div className="comparison-selects">
          {comparisonType === 'period' ? (
            <>
              <select
                value={period1}
                onChange={(e) => setPeriod1(e.target.value)}
              >
                <option value="">Sélectionner période 1</option>
                {availablePeriods.map(periodInfo => (
                  <option key={periodInfo.period} value={periodInfo.period}>
                    {periodInfo.label}
                  </option>
                ))}
              </select>

              <select
                value={period2}
                onChange={(e) => setPeriod2(e.target.value)}
              >
                <option value="">Sélectionner période 2</option>
                {availablePeriods.map(periodInfo => (
                  <option key={periodInfo.period} value={periodInfo.period}>
                    {periodInfo.label}
                  </option>
                ))}
              </select>
            </>
          ) : (
            <>
              <select
                value={period1}
                onChange={(e) => setPeriod1(e.target.value)}
              >
                <option value="">Sélectionner la période</option>
                {availablePeriods.map(periodInfo => (
                  <option key={periodInfo.period} value={periodInfo.period}>
                    {periodInfo.label}
                  </option>
                ))}
              </select>

              <select
                value={zone1}
                onChange={(e) => setZone1(e.target.value)}
              >
                <option value="">Sélectionner zone 1</option>
                {SECTORS.map(sector => (
                  <option key={sector.name} value={sector.name}>
                    {sector.name}
                  </option>
                ))}
              </select>

              <select
                value={zone2}
                onChange={(e) => setZone2(e.target.value)}
              >
                <option value="">Sélectionner zone 2</option>
                {SECTORS.map(sector => (
                  <option key={sector.name} value={sector.name}>
                    {sector.name}
                  </option>
                ))}
              </select>
            </>
          )}

          <select
            value={selectedProduct}
            onChange={(e) => setSelectedProduct(e.target.value)}
          >
            <option value="">Tous les produits</option>
            {availableProducts.map(product => (
              <option key={product} value={product}>
                {product}
              </option>
            ))}
          </select>
        </div>

        {comparisonType === 'period' && (
          <div className="sector-filters">
            <div className="filter-header">
              <MapPin size={20} />
              <span>Filtrage par Secteurs</span>
            </div>

            <div className="sector-controls">
              <div className="all-france-control">
                <button
                  className={`sector-btn ${showAllFrance ? 'active' : ''}`}
                  onClick={handleAllFranceToggle}
                >
                  {showAllFrance ? <CheckSquare size={16} /> : <Square size={16} />}
                  Toute la France entière
                </button>
              </div>

              {!showAllFrance && (
                <div className="sector-actions">
                  <button onClick={handleSelectAllSectors} className="action-btn">
                    Tout sélectionner
                  </button>
                  <button onClick={handleSelectNoSectors} className="action-btn">
                    Tout désélectionner
                  </button>
                </div>
              )}
            </div>

            {!showAllFrance && (
              <div className="sectors-list">
                {SECTORS.map(sector => (
                  <button
                    key={sector.name}
                    className={`sector-item ${selectedSectors.includes(sector.name) ? 'selected' : ''}`}
                    onClick={() => handleSectorToggle(sector.name)}
                  >
                    {selectedSectors.includes(sector.name) ? <CheckSquare size={16} /> : <Square size={16} />}
                    {sector.name}
                  </button>
                ))}
              </div>
            )}

            <div className="filter-summary">
              {showAllFrance ? (
                <span>🇫🇷 Analyse de toute la France ({SECTORS.length} secteurs)</span>
              ) : (
                <span>
                  🎯 Secteur(s) sélectionné(s): {selectedSectors.length === 0 ? 'Aucun' : selectedSectors.length}
                  {selectedSectors.length > 0 && ` sur ${SECTORS.length}`}
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {comparisonResults.length > 0 && (
        <div className="comparison-results">
          <div className="comparison-header">
            <div className="comparison-labels">
              {comparisonType === 'period' ? (
                <>
                  <span className="label-1">{period1 && getPeriodLabel(period1)}</span>
                  <span className="vs">VS</span>
                  <span className="label-2">{period2 && getPeriodLabel(period2)}</span>
                  {!showAllFrance && selectedSectors.length > 0 && (
                    <span className="sector-info">
                      (Secteurs: {selectedSectors.length === SECTORS.length ? 'Tous' : selectedSectors.length})
                    </span>
                  )}
                </>
              ) : (
                <>
                  <span className="label-1">{zone1}</span>
                  <span className="vs">VS</span>
                  <span className="label-2">{zone2}</span>
                  <span className="period-info">({period1 && getPeriodLabel(period1)})</span>
                </>
              )}
            </div>
          </div>

          <div className="comparison-table">
            <table>
              <thead>
                <tr>
                  <th>Produit</th>
                  <th className="number">
                    {comparisonType === 'period' ? period1 && getPeriodLabel(period1) : zone1}
                  </th>
                  <th className="number">
                    {comparisonType === 'period' ? period2 && getPeriodLabel(period2) : zone2}
                  </th>
                  <th className="number">Différence</th>
                  <th className="number">Évolution</th>
                </tr>
              </thead>
              <tbody>
                {comparisonResults.slice(0, 20).map((result, index) => (
                  <tr key={index}>
                    <td>{result.label}</td>
                    <td className="number">{formatNumber(result.value1)}</td>
                    <td className="number">{formatNumber(result.value2)}</td>
                    <td className={`number ${getChangeClass(result.difference)}`}>
                      {getTrendIcon(result.difference)}
                      {formatNumber(Math.abs(result.difference))}
                    </td>
                    <td className={`number ${getChangeClass(result.percentageChange)}`}>
                      {result.percentageChange > 0 && '+'}
                      {result.percentageChange.toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};