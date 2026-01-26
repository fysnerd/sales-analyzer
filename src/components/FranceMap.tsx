import React, { useMemo, useState, useCallback } from 'react';
import { ComposableMap, Geographies, Geography, ZoomableGroup } from 'react-simple-maps';
import { MapPin, Info, BarChart3, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import { SalesData } from '../types';
import { formatNumber } from '../utils/dataProcessing';
import {
  getGeoStatistics,
  generateGeoSuggestions
} from '../utils/geoUtils';
import { getSectorByDepartment } from '../data/sectors';

// GeoJSON des départements français (source officielle)
const FRANCE_GEO_URL = 'https://raw.githubusercontent.com/gregoiredavid/france-geojson/master/departements.geojson';

interface FranceMapProps {
  data: SalesData[];
}

interface TooltipData {
  name: string;
  code: string;
  units: number;
  salesRep: string;
  x: number;
  y: number;
}

// Échelle de couleurs pour le dark theme
const COLOR_SCALE = [
  { min: 0, max: 0, color: '#1e293b', label: 'Aucune vente' },
  { min: 1, max: 50, color: '#1e3a5f', label: '1-50' },
  { min: 51, max: 100, color: '#1d4ed8', label: '51-100' },
  { min: 101, max: 200, color: '#3b82f6', label: '101-200' },
  { min: 201, max: 500, color: '#60a5fa', label: '201-500' },
  { min: 501, max: Infinity, color: '#93c5fd', label: '500+' },
];

const getColorByUnits = (units: number): string => {
  for (const scale of COLOR_SCALE) {
    if (units >= scale.min && units <= scale.max) {
      return scale.color;
    }
  }
  return '#1e293b';
};

export const FranceMap: React.FC<FranceMapProps> = ({ data }) => {
  const [viewMode, setViewMode] = useState<'map' | 'stats'>('map');
  const [tooltip, setTooltip] = useState<TooltipData | null>(null);
  const [zoom, setZoom] = useState(1);
  const [center, setCenter] = useState<[number, number]>([2.5, 46.5]);

  const geoStats = useMemo(() => getGeoStatistics(data), [data]);
  const suggestions = useMemo(() => generateGeoSuggestions(data), [data]);

  // Calculer les ventes par département
  const salesByDept = useMemo(() => {
    const result: { [key: string]: number } = {};
    data.forEach(item => {
      const dept = item.dept.padStart(2, '0');
      result[dept] = (result[dept] || 0) + item.unites;
    });
    return result;
  }, [data]);

  // Trouver le max pour la normalisation
  const maxSales = useMemo(() => {
    const values = Object.values(salesByDept);
    return values.length > 0 ? Math.max(...values) : 0;
  }, [salesByDept]);

  const handleZoomIn = useCallback(() => {
    setZoom(prev => Math.min(prev * 1.5, 8));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoom(prev => Math.max(prev / 1.5, 1));
  }, []);

  const handleReset = useCallback(() => {
    setZoom(1);
    setCenter([2.5, 46.5]);
  }, []);

  const handleMouseEnter = useCallback((geo: any, event: React.MouseEvent) => {
    const deptCode = geo.properties.code;
    const deptName = geo.properties.nom;
    const units = salesByDept[deptCode] || 0;
    const salesRep = getSectorByDepartment(deptCode);

    setTooltip({
      name: deptName,
      code: deptCode,
      units,
      salesRep: salesRep || 'Non assigné',
      x: event.clientX,
      y: event.clientY
    });
  }, [salesByDept]);

  const handleMouseLeave = useCallback(() => {
    setTooltip(null);
  }, []);

  return (
    <div className="france-map">
      <div className="map-header">
        <h2>🗺️ Cartographie des Ventes France</h2>

        <div className="map-controls">
          <div className="view-toggle">
            <button
              className={viewMode === 'map' ? 'active' : ''}
              onClick={() => setViewMode('map')}
            >
              <MapPin size={16} />
              Carte
            </button>
            <button
              className={viewMode === 'stats' ? 'active' : ''}
              onClick={() => setViewMode('stats')}
            >
              <BarChart3 size={16} />
              Statistiques
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'map' ? (
        <div className="map-view-container">
          <div className="map-main">
            <div className="map-canvas">
              {/* Contrôles de zoom */}
              <div className="map-zoom-controls">
                <button onClick={handleZoomIn} title="Zoom avant">
                  <ZoomIn size={18} />
                </button>
                <button onClick={handleZoomOut} title="Zoom arrière">
                  <ZoomOut size={18} />
                </button>
                <button onClick={handleReset} title="Réinitialiser">
                  <RotateCcw size={18} />
                </button>
              </div>

              <ComposableMap
                projection="geoMercator"
                projectionConfig={{
                  center: [2.5, 46.5],
                  scale: 2800
                }}
                width={800}
                height={600}
              >
                <ZoomableGroup
                  zoom={zoom}
                  center={center}
                >
                  <Geographies geography={FRANCE_GEO_URL}>
                    {({ geographies }) =>
                      geographies.map((geo) => {
                        const deptCode = geo.properties.code;
                        const units = salesByDept[deptCode] || 0;
                        const fillColor = getColorByUnits(units);

                        return (
                          <Geography
                            key={geo.rsmKey}
                            geography={geo}
                            fill={fillColor}
                            stroke="#334155"
                            strokeWidth={0.5}
                            style={{
                              default: {
                                outline: 'none',
                                transition: 'all 0.2s ease'
                              },
                              hover: {
                                fill: '#f59e0b',
                                stroke: '#fbbf24',
                                strokeWidth: 1.5,
                                outline: 'none',
                                cursor: 'pointer'
                              },
                              pressed: {
                                fill: '#d97706',
                                outline: 'none'
                              }
                            }}
                            onMouseEnter={(e) => handleMouseEnter(geo, e)}
                            onMouseLeave={handleMouseLeave}
                          />
                        );
                      })
                    }
                  </Geographies>
                </ZoomableGroup>
              </ComposableMap>

              {/* Tooltip */}
              {tooltip && (
                <div
                  className="map-tooltip"
                  style={{
                    left: tooltip.x + 10,
                    top: tooltip.y - 10,
                    position: 'fixed'
                  }}
                >
                  <div className="tooltip-header">
                    <span className="tooltip-name">{tooltip.name}</span>
                    <span className="tooltip-code">({tooltip.code})</span>
                  </div>
                  <div className="tooltip-stats">
                    <div className="tooltip-stat">
                      <span className="tooltip-value">{formatNumber(tooltip.units)}</span>
                      <span className="tooltip-label">unités vendues</span>
                    </div>
                  </div>
                  <div className="tooltip-rep">
                    <span className="tooltip-rep-label">Commercial:</span>
                    <span className="tooltip-rep-name">{tooltip.salesRep}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Légende */}
            <div className="map-legend">
              <h4>Volume des ventes</h4>
              <div className="legend-items">
                {COLOR_SCALE.map((scale, index) => (
                  <div key={index} className="legend-item">
                    <div
                      className="legend-color"
                      style={{ backgroundColor: scale.color }}
                    />
                    <span className="legend-label">{scale.label}</span>
                  </div>
                ))}
              </div>
              <div className="legend-info">
                <p>Max: <strong>{formatNumber(maxSales)}</strong> unités</p>
                <p>Départements actifs: <strong>{geoStats.activeDepartments}</strong></p>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="map-quick-stats">
            <div className="quick-stat">
              <span className="quick-stat-value">{geoStats.activeDepartments}</span>
              <span className="quick-stat-label">Départements</span>
            </div>
            <div className="quick-stat">
              <span className="quick-stat-value">{geoStats.coverage.toFixed(0)}%</span>
              <span className="quick-stat-label">Couverture</span>
            </div>
            <div className="quick-stat">
              <span className="quick-stat-value">{geoStats.activeRegions}</span>
              <span className="quick-stat-label">Régions</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="map-stats">
          <div className="stats-overview">
            <h3>📊 Vue d'ensemble géographique</h3>
            <div className="overview-grid">
              <div className="overview-card">
                <div className="overview-metric">
                  <span className="overview-value">{geoStats.activeDepartments}</span>
                  <span className="overview-label">Départements actifs</span>
                </div>
                <div className="overview-detail">
                  sur {geoStats.totalDepartments} départements
                </div>
              </div>

              <div className="overview-card">
                <div className="overview-metric">
                  <span className="overview-value">{geoStats.coverage.toFixed(1)}%</span>
                  <span className="overview-label">Couverture territoriale</span>
                </div>
              </div>

              <div className="overview-card">
                <div className="overview-metric">
                  <span className="overview-value">{geoStats.activeRegions}</span>
                  <span className="overview-label">Régions couvertes</span>
                </div>
                <div className="overview-detail">
                  sur 13 régions
                </div>
              </div>

              <div className="overview-card">
                <div className="overview-metric">
                  <span className="overview-value">{formatNumber(Math.round(geoStats.avgUnitsPerDept))}</span>
                  <span className="overview-label">Unités/département</span>
                </div>
                <div className="overview-detail">
                  en moyenne
                </div>
              </div>
            </div>
          </div>

          <div className="stats-sections">
            <div className="stats-section">
              <h4>🏆 Top 5 Départements</h4>
              <div className="ranking-list">
                {geoStats.topDepartments.map((dept, index) => (
                  <div key={dept.code} className="ranking-item">
                    <span className="ranking-position">#{index + 1}</span>
                    <div className="ranking-info">
                      <span className="ranking-name">{dept.name} ({dept.code})</span>
                      <span className="ranking-value">{formatNumber(dept.totalUnits)} unités</span>
                    </div>
                    <span className="ranking-rep">{dept.salesRep}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="stats-section">
              <h4>🌍 Top 5 Régions</h4>
              <div className="ranking-list">
                {geoStats.topRegions.map((region, index) => (
                  <div key={region.name} className="ranking-item">
                    <span className="ranking-position">#{index + 1}</span>
                    <div className="ranking-info">
                      <span className="ranking-name">{region.name}</span>
                      <span className="ranking-value">{formatNumber(region.totalUnits)} unités</span>
                    </div>
                    <span className="ranking-detail">{region.departmentCount} départements</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {suggestions.length > 0 && (
            <div className="geo-suggestions">
              <h4>
                <Info size={16} />
                Recommandations Géographiques
              </h4>
              <div className="suggestions-list">
                {suggestions.map((suggestion, index) => (
                  <div key={index} className="suggestion-item">
                    <span className="suggestion-icon">💡</span>
                    <span className="suggestion-text">{suggestion}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
