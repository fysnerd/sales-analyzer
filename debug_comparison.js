const XLSX = require('xlsx');
const path = require('path');

// Fonction pour extraire la période du nom de fichier (copiée du code React)
const extractPeriodFromFileName = (fileName) => {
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

function processExcelFileDebug(filePath) {
  console.log(`\n=== TRAITEMENT DU FICHIER: ${path.basename(filePath)} ===`);

  const workbook = XLSX.readFile(filePath);
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const jsonData = XLSX.utils.sheet_to_json(worksheet);

  // Extraire la période du nom de fichier
  const fileName = path.basename(filePath);
  const filePeriodInfo = extractPeriodFromFileName(fileName);
  const fileId = `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  console.log(`Nom de fichier: ${fileName}`);
  console.log(`Période extraite: ${filePeriodInfo.period} (${filePeriodInfo.month}/${filePeriodInfo.year})`);
  console.log(`File ID: ${fileId}`);
  console.log(`Nombre de lignes de données: ${jsonData.length}`);

  // Traiter quelques lignes d'exemple
  const salesData = jsonData.slice(0, 5).map((row, index) => {
    const fullDept = String(row['DEPT'] || '');
    const dept = fullDept.slice(0, 2);
    const yearMonth = String(row['Year Month'] || '');

    return {
      id: `${fileId}-${index}`,
      dept: dept,
      yearMonth: yearMonth,
      designation: row['DESIGNATION ARTICLE'] || '',
      unites: Number(row['UNITES']) || 0,
      fileId: fileId,
      filePeriod: filePeriodInfo.period
    };
  });

  console.log('\n--- ÉCHANTILLON DES DONNÉES TRAITÉES ---');
  salesData.forEach(item => {
    console.log(`YearMonth des données: ${item.yearMonth}, FilePeriod: ${item.filePeriod}, Produit: ${item.designation.substring(0, 30)}..., Unités: ${item.unites}`);
  });

  return {
    fileName,
    filePeriod: filePeriodInfo.period,
    dataCount: jsonData.length,
    sampleData: salesData
  };
}

// Analyser les fichiers Mai et Juin
const maiFile = 'C:\\Users\\vmsan\\Desktop\\FREE\\PB\\CLAUDE\\UC-2 Teleflex\\Ventes Teleflex 2025 05.xlsx';
const juinFile = 'C:\\Users\\vmsan\\Desktop\\FREE\\PB\\CLAUDE\\UC-2 Teleflex\\Ventes Teleflex 2025 06.xlsx';

console.log('=== ANALYSE DE COMPARAISON DE FICHIERS ===');

const maiResult = processExcelFileDebug(maiFile);
const juinResult = processExcelFileDebug(juinFile);

console.log('\n=== RÉSUMÉ DE COMPARAISON ===');
console.log(`Fichier Mai - Période: ${maiResult.filePeriod}, Données: ${maiResult.dataCount} lignes`);
console.log(`Fichier Juin - Période: ${juinResult.filePeriod}, Données: ${juinResult.dataCount} lignes`);

console.log('\n=== VÉRIFICATION LOGIQUE DE COMPARAISON ===');
console.log(`Si on filtre par filePeriod:`);
console.log(`- Données Mai (filePeriod === "${maiResult.filePeriod}"): uniquement les données du fichier Mai`);
console.log(`- Données Juin (filePeriod === "${juinResult.filePeriod}"): uniquement les données du fichier Juin`);

if (maiResult.filePeriod === juinResult.filePeriod) {
  console.log('\n⚠️  PROBLÈME DÉTECTÉ: Les deux fichiers ont la même filePeriod!');
} else {
  console.log('\n✅ OK: Les deux fichiers ont des filePeriod différentes, la comparaison devrait fonctionner');
}