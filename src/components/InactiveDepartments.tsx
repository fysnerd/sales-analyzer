import React, { useMemo } from 'react';
import { AlertTriangle, MapPin, Info } from 'lucide-react';
import { SalesData } from '../types';
import { getInactiveDepartments, getDepartmentCoverage } from '../utils/dataProcessing';
import { getSectorByDepartment } from '../data/sectors';
import { DEPARTMENT_NAMES } from '../data/allDepartments';

interface InactiveDepartmentsProps {
  data: SalesData[];
}

export const InactiveDepartments: React.FC<InactiveDepartmentsProps> = ({ data }) => {
  const analysis = useMemo(() => {
    const inactiveDepartments = getInactiveDepartments(data);
    const coverage = getDepartmentCoverage(data);

    const inactiveByCommercial = inactiveDepartments.reduce((acc, dept) => {
      const commercial = getSectorByDepartment(dept);
      if (!acc[commercial]) {
        acc[commercial] = [];
      }
      acc[commercial].push(dept);
      return acc;
    }, {} as { [key: string]: string[] });

    return {
      inactiveDepartments,
      coverage,
      inactiveByCommercial
    };
  }, [data]);

  const getDepartmentDisplay = (dept: string) => {
    const name = DEPARTMENT_NAMES[dept] || dept;
    return `${dept} - ${name}`;
  };

  return (
    <div className="inactive-departments">
      <h2>Couverture Territoriale</h2>

      <div className="coverage-stats">
        <div className="coverage-card">
          <div className="coverage-icon">
            <MapPin size={24} />
          </div>
          <div className="coverage-content">
            <p className="coverage-label">Couverture Totale</p>
            <p className="coverage-value">{analysis.coverage.coverage.toFixed(1)}%</p>
            <p className="coverage-detail">
              {analysis.coverage.active} départements actifs sur {analysis.coverage.total}
            </p>
          </div>
        </div>

        <div className="coverage-card warning">
          <div className="coverage-icon">
            <AlertTriangle size={24} />
          </div>
          <div className="coverage-content">
            <p className="coverage-label">Départements Inactifs</p>
            <p className="coverage-value">{analysis.coverage.inactive}</p>
            <p className="coverage-detail">Territoires sans ventes</p>
          </div>
        </div>
      </div>

      {analysis.coverage.inactive > 0 && (
        <div className="inactive-sections">
          <div className="info-banner">
            <Info size={20} />
            <span>
              Ces départements n'apparaissent pas dans vos données de ventes.
              Ils représentent des opportunités potentielles d'expansion.
            </span>
          </div>

          <div className="inactive-by-commercial">
            <h3>Départements Inactifs par Commercial</h3>
            {Object.entries(analysis.inactiveByCommercial).map(([commercial, departments]) => (
              <div key={commercial} className="commercial-section">
                <h4>{commercial}</h4>
                <div className="departments-grid">
                  {departments.map(dept => (
                    <div key={dept} className="department-item">
                      {getDepartmentDisplay(dept)}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="all-inactive">
            <h3>Liste Complète des Départements Inactifs</h3>
            <div className="departments-list">
              {analysis.inactiveDepartments.map(dept => (
                <span key={dept} className="department-chip">
                  {dept}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {analysis.coverage.inactive === 0 && (
        <div className="success-banner">
          <MapPin size={24} />
          <span>🎉 Félicitations ! Vous couvrez tous les départements français.</span>
        </div>
      )}
    </div>
  );
};