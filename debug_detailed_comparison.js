const XLSX = require('xlsx');
const path = require('path');

function analyzeFileData(filePath) {
  const workbook = XLSX.readFile(filePath);
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const jsonData = XLSX.utils.sheet_to_json(worksheet);

  // Agréger par produit
  const productMap = new Map();

  jsonData.forEach(row => {
    const designation = row['DESIGNATION ARTICLE'] || '';
    const unites = Number(row['UNITES']) || 0;

    if (productMap.has(designation)) {
      productMap.set(designation, productMap.get(designation) + unites);
    } else {
      productMap.set(designation, unites);
    }
  });

  return {
    fileName: path.basename(filePath),
    totalProducts: productMap.size,
    productMap: productMap,
    totalUnits: Array.from(productMap.values()).reduce((sum, units) => sum + units, 0)
  };
}

// Analyser les fichiers
const maiFile = 'C:\\Users\\vmsan\\Desktop\\FREE\\PB\\CLAUDE\\UC-2 Teleflex\\Ventes Teleflex 2025 05.xlsx';
const juinFile = 'C:\\Users\\vmsan\\Desktop\\FREE\\PB\\CLAUDE\\UC-2 Teleflex\\Ventes Teleflex 2025 06.xlsx';

console.log('=== ANALYSE DÉTAILLÉE DE COMPARAISON DES DONNÉES ===\n');

const maiData = analyzeFileData(maiFile);
const juinData = analyzeFileData(juinFile);

console.log(`Fichier Mai: ${maiData.fileName}`);
console.log(`- Nombre de produits uniques: ${maiData.totalProducts}`);
console.log(`- Total des unités: ${maiData.totalUnits}`);

console.log(`\nFichier Juin: ${juinData.fileName}`);
console.log(`- Nombre de produits uniques: ${juinData.totalProducts}`);
console.log(`- Total des unités: ${juinData.totalUnits}`);

// Comparaison produit par produit
console.log('\n=== COMPARAISON PRODUIT PAR PRODUIT (TOP 10) ===');

const allProducts = new Set([...maiData.productMap.keys(), ...juinData.productMap.keys()]);
const comparisons = [];

allProducts.forEach(product => {
  const maiUnits = maiData.productMap.get(product) || 0;
  const juinUnits = juinData.productMap.get(product) || 0;
  const difference = juinUnits - maiUnits;

  comparisons.push({
    product,
    mai: maiUnits,
    juin: juinUnits,
    difference,
    percentChange: maiUnits === 0 ? (juinUnits === 0 ? 0 : 100) : ((difference / maiUnits) * 100)
  });
});

// Trier par différence absolue la plus importante
comparisons.sort((a, b) => Math.abs(b.difference) - Math.abs(a.difference));

console.log('Produit | Mai | Juin | Différence | % Change');
console.log(''.padEnd(80, '-'));

comparisons.slice(0, 10).forEach(comp => {
  const product = comp.product.substring(0, 30).padEnd(30);
  const mai = comp.mai.toString().padStart(6);
  const juin = comp.juin.toString().padStart(6);
  const diff = comp.difference.toString().padStart(6);
  const pct = comp.percentChange.toFixed(1).padStart(8);

  console.log(`${product} | ${mai} | ${juin} | ${diff} | ${pct}%`);
});

// Statistiques globales
const identicalProducts = comparisons.filter(c => c.difference === 0).length;
const changedProducts = comparisons.filter(c => c.difference !== 0).length;

console.log('\n=== STATISTIQUES GLOBALES ===');
console.log(`Produits identiques (différence = 0): ${identicalProducts}`);
console.log(`Produits avec des changements: ${changedProducts}`);
console.log(`Pourcentage de produits identiques: ${((identicalProducts / comparisons.length) * 100).toFixed(1)}%`);

if (identicalProducts === comparisons.length) {
  console.log('\n⚠️  PROBLÈME DÉTECTÉ: TOUS LES PRODUITS ONT DES VALEURS IDENTIQUES!');
  console.log('Cela signifie que les fichiers Excel contiennent exactement les mêmes données.');
} else {
  console.log('\n✅ OK: Il y a des différences entre les fichiers, la comparaison devrait fonctionner');
}