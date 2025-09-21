const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

// Secteurs mapping (copié du code React)
const SECTORS = [
  {
    name: 'Stéphanie RONDEAU',
    departments: ['22', '29', '35', '44', '49', '50', '53', '56', '61', '72', '85']
  },
  {
    name: 'Pauline DA SILVA COELHO',
    departments: ['14', '27', '28', '37', '41', '45', '59', '60', '62', '76', '80', '95']
  },
  {
    name: 'Jonathan PEREIRA',
    departments: ['75', '77', '78', '91', '92', '93', '94']
  },
  {
    name: 'Manuel BANCAREL',
    departments: ['02', '08', '10', '21', '25', '39', '51', '52', '54', '55', '57', '67', '68', '70', '88', '89', '90']
  },
  {
    name: 'Claire SPAENLE',
    departments: ['18', '36', '58']
  },
  {
    name: 'Anne-Lise DUBY',
    departments: ['16', '17', '19', '23', '24', '33', '40', '47', '64', '65', '79', '86', '87']
  },
  {
    name: 'Nelly LAVILLE',
    departments: ['09', '11', '12', '31', '32', '46', '81', '82']
  },
  {
    name: 'Stéphane PAULUS',
    departments: ['01', '03', '15', '42', '43', '63', '69', '71', '73', '74']
  },
  {
    name: 'Ines MARTINEZ',
    departments: ['04', '05', '06', '07', '13', '20', '26', '30', '34', '38', '48', '66', '83', '84', '2A', '2B']
  }
];

const getSectorByDepartment = (dept) => {
  const sector = SECTORS.find(s =>
    s.departments.includes(dept) ||
    s.departments.includes(dept.padStart(2, '0'))
  );
  return sector?.name || 'Non défini';
};

function analyzeExcelFile(filePath) {
  console.log(`\n=== ANALYSE DU FICHIER: ${path.basename(filePath)} ===`);

  const workbook = XLSX.readFile(filePath);
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const jsonData = XLSX.utils.sheet_to_json(worksheet);

  console.log(`Nombre de lignes: ${jsonData.length}`);

  // Afficher les colonnes disponibles
  if (jsonData.length > 0) {
    console.log('Colonnes disponibles:', Object.keys(jsonData[0]));
  }

  // Traitement des données comme dans l'application
  const salesData = jsonData.map((row, index) => {
    const fullDept = String(row['DEPT'] || '');
    const dept = fullDept.slice(0, 2);
    const yearMonth = String(row['Year Month'] || '');

    return {
      id: `${path.basename(filePath)}-${index}`,
      dept: dept,
      yearMonth: yearMonth,
      designation: row['DESIGNATION ARTICLE'] || '',
      unites: Number(row['UNITES']) || 0,
      sector: getSectorByDepartment(dept),
      fullDept: fullDept
    };
  });

  // Statistiques par secteur
  const sectorStats = {};
  salesData.forEach(item => {
    if (!sectorStats[item.sector]) {
      sectorStats[item.sector] = {
        count: 0,
        totalUnits: 0,
        departments: new Set(),
        yearMonths: new Set()
      };
    }
    sectorStats[item.sector].count++;
    sectorStats[item.sector].totalUnits += item.unites;
    sectorStats[item.sector].departments.add(item.dept);
    sectorStats[item.sector].yearMonths.add(item.yearMonth);
  });

  console.log('\n--- STATISTIQUES PAR SECTEUR ---');
  Object.entries(sectorStats).forEach(([sector, stats]) => {
    console.log(`${sector}:`);
    console.log(`  - Lignes: ${stats.count}`);
    console.log(`  - Total unités: ${stats.totalUnits}`);
    console.log(`  - Départements: [${Array.from(stats.departments).sort().join(', ')}]`);
    console.log(`  - Périodes: [${Array.from(stats.yearMonths).join(', ')}]`);
  });

  // Focus sur Jonathan PEREIRA
  const jonathanData = salesData.filter(item => item.sector === 'Jonathan PEREIRA');
  console.log(`\n--- DONNÉES JONATHAN PEREIRA ---`);
  console.log(`Nombre de lignes pour Jonathan: ${jonathanData.length}`);
  console.log(`Total unités pour Jonathan: ${jonathanData.reduce((sum, item) => sum + item.unites, 0)}`);

  if (jonathanData.length > 0) {
    console.log('Échantillon de données Jonathan:');
    jonathanData.slice(0, 5).forEach(item => {
      console.log(`  - Dept: ${item.dept}, YearMonth: ${item.yearMonth}, Product: ${item.designation.substring(0, 30)}..., Units: ${item.unites}`);
    });
  }

  return salesData;
}

// Analyser les fichiers Juillet et Août 2025
const julyFile = 'C:\\Users\\vmsan\\Desktop\\FREE\\PB\\CLAUDE\\UC-2 Teleflex\\Ventes Teleflex 2025 07.xlsx';
const augustFile = 'C:\\Users\\vmsan\\Desktop\\FREE\\PB\\CLAUDE\\UC-2 Teleflex\\Ventes Teleflex 2025 08.xlsx';

const julyData = analyzeExcelFile(julyFile);
const augustData = analyzeExcelFile(augustFile);

// Comparaison spécifique pour Jonathan PEREIRA
console.log('\n=== COMPARAISON JONATHAN PEREIRA JUILLET vs AOÛT ===');
const jonathanJuly = julyData.filter(item => item.sector === 'Jonathan PEREIRA');
const jonathanAugust = augustData.filter(item => item.sector === 'Jonathan PEREIRA');

console.log(`Jonathan Juillet: ${jonathanJuly.length} lignes, ${jonathanJuly.reduce((sum, item) => sum + item.unites, 0)} unités`);
console.log(`Jonathan Août: ${jonathanAugust.length} lignes, ${jonathanAugust.reduce((sum, item) => sum + item.unites, 0)} unités`);

// Vérifier les yearMonth
const julyYearMonths = new Set(julyData.map(item => item.yearMonth));
const augustYearMonths = new Set(augustData.map(item => item.yearMonth));

console.log('\n=== VÉRIFICATION DES YEAR MONTH ===');
console.log('Juillet yearMonths:', Array.from(julyYearMonths));
console.log('Août yearMonths:', Array.from(augustYearMonths));