import * as XLSX from 'xlsx';
import { SalesData, FileUpload } from '../types';
import { getSectorByDepartment } from '../data/sectors';

// Fonction pour extraire la période du nom de fichier
const extractPeriodFromFileName = (fileName: string): { year: string; month: string; period: string } => {
  // Pattern pour "Ventes Teleflex 2025 05.xlsx" ou similaire
  const match = fileName.match(/(\d{4})\s+(\d{2})/);
  if (match) {
    const year = match[1];
    const month = match[2];
    return {
      year,
      month,
      period: `${year}${month}`
    };
  }

  // Fallback: essayer de trouver l'année et le mois
  const yearMatch = fileName.match(/20\d{2}/);
  const monthMatch = fileName.match(/\b(0?[1-9]|1[0-2])\b/);

  if (yearMatch && monthMatch) {
    const year = yearMatch[0];
    const month = monthMatch[0].padStart(2, '0');
    return {
      year,
      month,
      period: `${year}${month}`
    };
  }

  // Dernière solution: utiliser la date actuelle
  const now = new Date();
  const year = now.getFullYear().toString();
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  return {
    year,
    month,
    period: `${year}${month}`
  };
};

export const processExcelFile = async (file: File): Promise<FileUpload> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);

        // Extraire la période du nom de fichier
        const filePeriodInfo = extractPeriodFromFileName(file.name);
        const fileId = `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        const salesData: SalesData[] = jsonData.map((row: any, index: number) => {
          const fullDept = String(row['DEPT'] || '');
          const dept = fullDept.slice(0, 2); // Prendre les 2 premiers chiffres du code postal
          const yearMonth = String(row['Year Month'] || '');
          const year = yearMonth.slice(0, 4);
          const month = yearMonth.slice(4);

          return {
            id: `${fileId}-${index}`,
            dept: dept,
            yearMonth: yearMonth,
            designation: row['DESIGNATION ARTICLE'] || '',
            unites: Number(row['UNITES']) || 0,
            sector: getSectorByDepartment(dept),
            date: new Date(Number(year), Number(month) - 1, 1),
            fileId: fileId,
            filePeriod: filePeriodInfo.period
          };
        });

        resolve({
          id: fileId,
          name: file.name,
          data: salesData,
          month: filePeriodInfo.month,
          year: filePeriodInfo.year,
          period: filePeriodInfo.period
        });
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = reject;
    reader.readAsBinaryString(file);
  });
};

export const aggregateBySector = (data: SalesData[]): { [key: string]: number } => {
  return data.reduce((acc, item) => {
    const sector = item.sector || 'Non défini';
    acc[sector] = (acc[sector] || 0) + item.unites;
    return acc;
  }, {} as { [key: string]: number });
};

export const aggregateByProduct = (data: SalesData[]): { [key: string]: number } => {
  return data.reduce((acc, item) => {
    acc[item.designation] = (acc[item.designation] || 0) + item.unites;
    return acc;
  }, {} as { [key: string]: number });
};

export const aggregateByDepartment = (data: SalesData[]): { [key: string]: number } => {
  return data.reduce((acc, item) => {
    acc[item.dept] = (acc[item.dept] || 0) + item.unites;
    return acc;
  }, {} as { [key: string]: number });
};

export const getTopProducts = (data: SalesData[], limit: number = 10): { name: string; units: number }[] => {
  const aggregated = aggregateByProduct(data);
  return Object.entries(aggregated)
    .map(([name, units]) => ({ name, units }))
    .sort((a, b) => b.units - a.units)
    .slice(0, limit);
};

export const getMonthName = (month: string): string => {
  const months = [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ];
  return months[Number(month) - 1] || month;
};

export const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('fr-FR').format(num);
};

export const calculatePercentageChange = (oldValue: number, newValue: number): number => {
  if (oldValue === 0) return newValue === 0 ? 0 : 100;
  return ((newValue - oldValue) / oldValue) * 100;
};

export const getInactiveDepartments = (data: SalesData[]): string[] => {
  const { ALL_DEPARTMENTS } = require('../data/allDepartments');
  const activeDepartments = new Set(data.map(item => item.dept));
  return ALL_DEPARTMENTS.filter((dept: string) => !activeDepartments.has(dept));
};

export const getDepartmentCoverage = (data: SalesData[]): { active: number; inactive: number; total: number; coverage: number } => {
  const { ALL_DEPARTMENTS } = require('../data/allDepartments');
  const activeDepartments = new Set(data.map(item => item.dept));
  const active = activeDepartments.size;
  const total = ALL_DEPARTMENTS.length;
  const inactive = total - active;
  const coverage = (active / total) * 100;

  return { active, inactive, total, coverage };
};

