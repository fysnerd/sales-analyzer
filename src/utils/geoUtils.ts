import { SalesData } from '../types';
import { DEPARTMENT_COORDINATES, getColorByVolume, getRegionByDepartment } from '../data/franceGeoData';

export interface DepartmentData {
  code: string;
  name: string;
  coordinates: { lat: number; lng: number };
  totalUnits: number;
  color: string;
  region: string;
  salesRep?: string;
  productCount: number;
  avgMonthlyUnits: number;
}

export interface RegionData {
  name: string;
  departments: string[];
  totalUnits: number;
  departmentCount: number;
  avgUnitsPerDept: number;
}

// Agréger les données par département
export const aggregateByDepartment = (data: SalesData[]): { [dept: string]: DepartmentData } => {
  const deptData: { [dept: string]: { units: number; products: Set<string>; periods: Set<string>; salesRep?: string } } = {};

  data.forEach(item => {
    if (!deptData[item.dept]) {
      deptData[item.dept] = {
        units: 0,
        products: new Set(),
        periods: new Set(),
        salesRep: item.sector
      };
    }

    deptData[item.dept].units += item.unites;
    deptData[item.dept].products.add(item.designation);
    deptData[item.dept].periods.add(item.yearMonth);
  });

  const result: { [dept: string]: DepartmentData } = {};

  Object.entries(deptData).forEach(([dept, stats]) => {
    const coordinates = DEPARTMENT_COORDINATES[dept];
    if (coordinates) {
      const avgMonthlyUnits = stats.periods.size > 0 ? stats.units / stats.periods.size : 0;

      result[dept] = {
        code: dept,
        name: coordinates.name,
        coordinates: coordinates,
        totalUnits: stats.units,
        color: getColorByVolume(stats.units),
        region: getRegionByDepartment(dept),
        salesRep: stats.salesRep,
        productCount: stats.products.size,
        avgMonthlyUnits: avgMonthlyUnits
      };
    }
  });

  return result;
};

// Agréger les données par région
export const aggregateByRegion = (departmentData: { [dept: string]: DepartmentData }): { [region: string]: RegionData } => {
  const regionData: { [region: string]: RegionData } = {};

  Object.values(departmentData).forEach(dept => {
    if (!regionData[dept.region]) {
      regionData[dept.region] = {
        name: dept.region,
        departments: [],
        totalUnits: 0,
        departmentCount: 0,
        avgUnitsPerDept: 0
      };
    }

    regionData[dept.region].departments.push(dept.code);
    regionData[dept.region].totalUnits += dept.totalUnits;
    regionData[dept.region].departmentCount += 1;
  });

  // Calculer les moyennes
  Object.values(regionData).forEach(region => {
    region.avgUnitsPerDept = region.departmentCount > 0 ? region.totalUnits / region.departmentCount : 0;
  });

  return regionData;
};

// Obtenir les départements les plus performants
export const getTopDepartments = (
  departmentData: { [dept: string]: DepartmentData },
  limit: number = 10
): DepartmentData[] => {
  return Object.values(departmentData)
    .sort((a, b) => b.totalUnits - a.totalUnits)
    .slice(0, limit);
};

// Obtenir les départements inactifs ou peu performants
export const getLowPerformingDepartments = (
  departmentData: { [dept: string]: DepartmentData },
  threshold: number = 100
): DepartmentData[] => {
  return Object.values(departmentData)
    .filter(dept => dept.totalUnits <= threshold)
    .sort((a, b) => a.totalUnits - b.totalUnits);
};

// Calculer les statistiques géographiques
export const getGeoStatistics = (data: SalesData[]) => {
  const departmentData = aggregateByDepartment(data);
  const regionData = aggregateByRegion(departmentData);

  const activeDepartments = Object.keys(departmentData);
  const totalDepartments = Object.keys(DEPARTMENT_COORDINATES).length;
  const coverage = (activeDepartments.length / totalDepartments) * 100;

  const topDepartments = getTopDepartments(departmentData, 5);
  const topRegions = Object.values(regionData)
    .sort((a, b) => b.totalUnits - a.totalUnits)
    .slice(0, 5);

  const totalUnits = Object.values(departmentData).reduce((sum, dept) => sum + dept.totalUnits, 0);
  const avgUnitsPerDept = activeDepartments.length > 0 ? totalUnits / activeDepartments.length : 0;

  return {
    departmentData,
    regionData,
    totalDepartments,
    activeDepartments: activeDepartments.length,
    coverage,
    topDepartments,
    topRegions,
    totalUnits,
    avgUnitsPerDept,
    activeRegions: Object.keys(regionData).length
  };
};

// Filtrer les données par zone géographique
export const filterByGeographicZone = (
  data: SalesData[],
  zone: {
    type: 'department' | 'region' | 'salesRep';
    value: string;
  }
): SalesData[] => {
  switch (zone.type) {
    case 'department':
      return data.filter(item => item.dept === zone.value);

    case 'region':
      const departmentData = aggregateByDepartment(data);
      const deptInRegion = Object.values(departmentData)
        .filter(dept => dept.region === zone.value)
        .map(dept => dept.code);
      return data.filter(item => deptInRegion.includes(item.dept));

    case 'salesRep':
      return data.filter(item => item.sector === zone.value);

    default:
      return data;
  }
};

// Calculer la densité de ventes par zone géographique
export const calculateSalesDensity = (
  departmentData: { [dept: string]: DepartmentData }
): { [density: string]: DepartmentData[] } => {
  const sortedDepts = Object.values(departmentData).sort((a, b) => b.totalUnits - a.totalUnits);
  const total = sortedDepts.length;

  return {
    'Très dense': sortedDepts.slice(0, Math.floor(total * 0.1)),
    'Dense': sortedDepts.slice(Math.floor(total * 0.1), Math.floor(total * 0.3)),
    'Moyen': sortedDepts.slice(Math.floor(total * 0.3), Math.floor(total * 0.7)),
    'Faible': sortedDepts.slice(Math.floor(total * 0.7), Math.floor(total * 0.9)),
    'Très faible': sortedDepts.slice(Math.floor(total * 0.9))
  };
};

// Générer des suggestions d'amélioration géographique
export const generateGeoSuggestions = (data: SalesData[]): string[] => {
  const stats = getGeoStatistics(data);
  const suggestions: string[] = [];

  // Couverture territoriale
  if (stats.coverage < 50) {
    suggestions.push(`Couverture territoriale faible (${stats.coverage.toFixed(1)}%). Considérez l'expansion vers de nouveaux départements.`);
  }

  // Déséquilibres régionaux
  const topRegion = stats.topRegions[0];
  const avgRegionalUnits = stats.totalUnits / stats.activeRegions;
  if (topRegion && topRegion.totalUnits > avgRegionalUnits * 3) {
    suggestions.push(`La région ${topRegion.name} représente une part disproportionnée des ventes. Diversifiez géographiquement.`);
  }

  // Départements peu performants
  const lowPerforming = getLowPerformingDepartments(stats.departmentData, stats.avgUnitsPerDept * 0.1);
  if (lowPerforming.length > 5) {
    suggestions.push(`${lowPerforming.length} départements sous-performent. Analysez les causes et renforcez l'action commerciale.`);
  }

  // Potentiel d'amélioration
  if (stats.activeDepartments < 50) {
    suggestions.push('Potentiel d\'expansion important dans les départements non couverts.');
  }

  return suggestions;
};