import React, { useMemo, useState } from 'react';
import { MapPin, Info, BarChart3 } from 'lucide-react';
import { SalesData } from '../types';
import { formatNumber } from '../utils/dataProcessing';
import {
  getGeoStatistics,
  generateGeoSuggestions
} from '../utils/geoUtils';
import { MAP_LEGEND_SCALES } from '../data/franceGeoData';

interface FranceMapProps {
  data: SalesData[];
}

export const FranceMap: React.FC<FranceMapProps> = ({ data }) => {
  const [viewMode, setViewMode] = useState<'map' | 'stats'>('stats'); // Start with stats view since map is simplified

  const geoStats = useMemo(() => getGeoStatistics(data), [data]);
  const suggestions = useMemo(() => generateGeoSuggestions(data), [data]);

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
        <div className="map-container">
          <div className="map-placeholder">
            <div className="placeholder-content">
              <MapPin size={64} />
              <h3>Carte Interactive France</h3>
              <p>Fonctionnalité de carte interactive en cours de développement.</p>
              <p>Utilisez l'onglet "Statistiques" pour voir les données géographiques détaillées.</p>

              {/* Légende simplifiée */}
              <div className="simple-legend">
                <h4>Volume des ventes</h4>
                {MAP_LEGEND_SCALES.slice(0, 4).map((scale, index) => (
                  <div key={index} className="legend-item">
                    <div
                      className="legend-color"
                      style={{ backgroundColor: scale.color, width: '20px', height: '20px', borderRadius: '3px' }}
                    ></div>
                    <span className="legend-label">{scale.label}</span>
                  </div>
                ))}
              </div>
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