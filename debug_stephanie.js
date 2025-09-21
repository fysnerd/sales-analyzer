const XLSX = require('xlsx');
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

function analyzeStephanieData(filePath, monthName) {
  console.log(`\n=== ANALYSE ${monthName.toUpperCase()} - ${path.basename(filePath)} ===`);

  const workbook = XLSX.readFile(filePath);
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const jsonData = XLSX.utils.sheet_to_json(worksheet);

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

  // Filtrer uniquement les données de Stéphanie RONDEAU
  const stephanieData = salesData.filter(item => item.sector === 'Stéphanie RONDEAU');

  console.log(`Nombre total de lignes: ${salesData.length}`);
  console.log(`Lignes Stéphanie RONDEAU: ${stephanieData.length}`);
  console.log(`Total unités Stéphanie: ${stephanieData.reduce((sum, item) => sum + item.unites, 0)}`);

  // Grouper par produit
  const productMap = new Map();
  stephanieData.forEach(item => {
    const currentUnits = productMap.get(item.designation) || 0;
    productMap.set(item.designation, currentUnits + item.unites);
  });

  // Afficher les top 10 produits
  const sortedProducts = Array.from(productMap.entries())
    .sort(([,a], [,b]) => b - a)
    .slice(0, 10);

  console.log(`\n--- TOP 10 PRODUITS ${monthName.toUpperCase()} ---`);
  sortedProducts.forEach(([product, units], index) => {
    const shortProduct = product.length > 40 ? product.substring(0, 40) + '...' : product;
    console.log(`${index + 1}. ${shortProduct}: ${units} unités`);
  });

  // Retourner la map pour comparaison
  return productMap;
}

// Analyser les deux mois
const julyFile = '../UC-2 Teleflex/Ventes Teleflex 2025 07.xlsx';
const augustFile = '../UC-2 Teleflex/Ventes Teleflex 2025 08.xlsx';

const julyProducts = analyzeStephanieData(julyFile, 'Juillet');
const augustProducts = analyzeStephanieData(augustFile, 'Août');

// Comparaison détaillée
console.log('\n=== COMPARAISON DÉTAILLÉE JUILLET vs AOÛT ===');

// Tous les produits uniques
const allProducts = new Set([...julyProducts.keys(), ...augustProducts.keys()]);

console.log(`\nNombre de produits distincts:`);
console.log(`- Juillet: ${julyProducts.size}`);
console.log(`- Août: ${augustProducts.size}`);
console.log(`- Total unique: ${allProducts.size}`);

// Top 10 des différences
const differences = Array.from(allProducts).map(product => {
  const julyUnits = julyProducts.get(product) || 0;
  const augustUnits = augustProducts.get(product) || 0;
  const diff = augustUnits - julyUnits;

  return {
    product,
    july: julyUnits,
    august: augustUnits,
    difference: diff,
    percentChange: julyUnits === 0 ? (augustUnits > 0 ? 100 : 0) : ((augustUnits - julyUnits) / julyUnits * 100)
  };
});

const sortedDifferences = differences.sort((a, b) => Math.abs(b.difference) - Math.abs(a.difference)).slice(0, 10);

console.log('\n--- TOP 10 DES DIFFÉRENCES ---');
sortedDifferences.forEach((item, index) => {
  const shortProduct = item.product.length > 40 ? item.product.substring(0, 40) + '...' : item.product;
  console.log(`${index + 1}. ${shortProduct}`);
  console.log(`   Juillet: ${item.july}, Août: ${item.august}, Diff: ${item.difference}, Évol: ${item.percentChange.toFixed(1)}%`);
});

// Vérifier s'il y a beaucoup de produits avec les mêmes valeurs
const identicalProducts = differences.filter(item => item.difference === 0 && item.july > 0);
console.log(`\n--- PRODUITS IDENTIQUES (${identicalProducts.length}) ---`);
identicalProducts.slice(0, 5).forEach(item => {
  const shortProduct = item.product.length > 40 ? item.product.substring(0, 40) + '...' : item.product;
  console.log(`- ${shortProduct}: ${item.july} unités (identique)`);
});

if (identicalProducts.length > 5) {
  console.log(`... et ${identicalProducts.length - 5} autres produits identiques`);
}