// Données géographiques simplifiées pour la France métropolitaine
// Coordonnées approximatives des centres des départements
export const DEPARTMENT_COORDINATES: { [key: string]: { lat: number; lng: number; name: string } } = {
  '01': { lat: 46.2044, lng: 5.2256, name: 'Ain' },
  '02': { lat: 49.5672, lng: 3.6239, name: 'Aisne' },
  '03': { lat: 46.5651, lng: 3.3389, name: 'Allier' },
  '04': { lat: 44.2833, lng: 6.2333, name: 'Alpes-de-Haute-Provence' },
  '05': { lat: 44.6594, lng: 6.0742, name: 'Hautes-Alpes' },
  '06': { lat: 43.7382, lng: 7.0273, name: 'Alpes-Maritimes' },
  '07': { lat: 44.7372, lng: 4.3667, name: 'Ardèche' },
  '08': { lat: 49.7339, lng: 4.7167, name: 'Ardennes' },
  '09': { lat: 42.9667, lng: 1.6, name: 'Ariège' },
  '10': { lat: 48.2981, lng: 4.0794, name: 'Aube' },
  '11': { lat: 43.2167, lng: 2.35, name: 'Aude' },
  '12': { lat: 44.35, lng: 2.5667, name: 'Aveyron' },
  '13': { lat: 43.5283, lng: 5.4497, name: 'Bouches-du-Rhône' },
  '14': { lat: 49.1833, lng: -0.3667, name: 'Calvados' },
  '15': { lat: 45.0333, lng: 2.4167, name: 'Cantal' },
  '16': { lat: 45.65, lng: 0.15, name: 'Charente' },
  '17': { lat: 45.75, lng: -0.6333, name: 'Charente-Maritime' },
  '18': { lat: 47.0833, lng: 2.4, name: 'Cher' },
  '19': { lat: 45.2667, lng: 2.0333, name: 'Corrèze' },
  '21': { lat: 47.3167, lng: 4.9667, name: 'Côte-d\'Or' },
  '22': { lat: 48.5167, lng: -2.7833, name: 'Côtes-d\'Armor' },
  '23': { lat: 46.1667, lng: 2.0333, name: 'Creuse' },
  '24': { lat: 45.1833, lng: 0.7167, name: 'Dordogne' },
  '25': { lat: 47.2378, lng: 6.0241, name: 'Doubs' },
  '26': { lat: 44.7333, lng: 4.8833, name: 'Drôme' },
  '27': { lat: 49.0236, lng: 1.1508, name: 'Eure' },
  '28': { lat: 48.4439, lng: 1.4886, name: 'Eure-et-Loir' },
  '29': { lat: 48.2, lng: -4.1, name: 'Finistère' },
  '30': { lat: 43.8367, lng: 4.36, name: 'Gard' },
  '31': { lat: 43.6047, lng: 1.4442, name: 'Haute-Garonne' },
  '32': { lat: 43.6469, lng: 0.5881, name: 'Gers' },
  '33': { lat: 44.8378, lng: -0.5792, name: 'Gironde' },
  '34': { lat: 43.6119, lng: 3.8772, name: 'Hérault' },
  '35': { lat: 48.1119, lng: -1.6778, name: 'Ille-et-Vilaine' },
  '36': { lat: 46.8139, lng: 1.6914, name: 'Indre' },
  '37': { lat: 47.3936, lng: 0.6889, name: 'Indre-et-Loire' },
  '38': { lat: 45.1881, lng: 5.7256, name: 'Isère' },
  '39': { lat: 46.6769, lng: 5.5608, name: 'Jura' },
  '40': { lat: 44.0061, lng: -0.7667, name: 'Landes' },
  '41': { lat: 47.5906, lng: 1.3372, name: 'Loir-et-Cher' },
  '42': { lat: 45.4397, lng: 4.3872, name: 'Loire' },
  '43': { lat: 45.0431, lng: 3.8853, name: 'Haute-Loire' },
  '44': { lat: 47.2181, lng: -1.5528, name: 'Loire-Atlantique' },
  '45': { lat: 47.9022, lng: 1.9086, name: 'Loiret' },
  '46': { lat: 44.4478, lng: 1.4419, name: 'Lot' },
  '47': { lat: 44.2028, lng: 0.6161, name: 'Lot-et-Garonne' },
  '48': { lat: 44.5181, lng: 3.5019, name: 'Lozère' },
  '49': { lat: 47.4739, lng: -0.5614, name: 'Maine-et-Loire' },
  '50': { lat: 49.1167, lng: -1.3, name: 'Manche' },
  '51': { lat: 49.0431, lng: 4.0669, name: 'Marne' },
  '52': { lat: 48.1133, lng: 5.1397, name: 'Haute-Marne' },
  '53': { lat: 48.0667, lng: -0.7667, name: 'Mayenne' },
  '54': { lat: 48.6936, lng: 6.1847, name: 'Meurthe-et-Moselle' },
  '55': { lat: 49.1281, lng: 5.3931, name: 'Meuse' },
  '56': { lat: 47.7511, lng: -2.7233, name: 'Morbihan' },
  '57': { lat: 49.1197, lng: 6.1781, name: 'Moselle' },
  '58': { lat: 47.0667, lng: 3.5167, name: 'Nièvre' },
  '59': { lat: 50.6292, lng: 3.0572, name: 'Nord' },
  '60': { lat: 49.4175, lng: 2.8267, name: 'Oise' },
  '61': { lat: 48.6167, lng: 0.0833, name: 'Orne' },
  '62': { lat: 50.5, lng: 2.7833, name: 'Pas-de-Calais' },
  '63': { lat: 45.7797, lng: 3.0819, name: 'Puy-de-Dôme' },
  '64': { lat: 43.2951, lng: -0.3708, name: 'Pyrénées-Atlantiques' },
  '65': { lat: 43.2333, lng: 0.0833, name: 'Hautes-Pyrénées' },
  '66': { lat: 42.6986, lng: 2.8956, name: 'Pyrénées-Orientales' },
  '67': { lat: 48.5833, lng: 7.75, name: 'Bas-Rhin' },
  '68': { lat: 47.75, lng: 7.3333, name: 'Haut-Rhin' },
  '69': { lat: 45.7597, lng: 4.8422, name: 'Rhône' },
  '70': { lat: 47.6167, lng: 6.1667, name: 'Haute-Saône' },
  '71': { lat: 46.7806, lng: 4.8567, name: 'Saône-et-Loire' },
  '72': { lat: 48.0061, lng: 0.1992, name: 'Sarthe' },
  '73': { lat: 45.5644, lng: 6.3222, name: 'Savoie' },
  '74': { lat: 46.0633, lng: 6.1181, name: 'Haute-Savoie' },
  '75': { lat: 48.8566, lng: 2.3522, name: 'Paris' },
  '76': { lat: 49.4431, lng: 1.0994, name: 'Seine-Maritime' },
  '77': { lat: 48.5433, lng: 2.6608, name: 'Seine-et-Marne' },
  '78': { lat: 48.8044, lng: 2.1342, name: 'Yvelines' },
  '79': { lat: 46.3236, lng: -0.4686, name: 'Deux-Sèvres' },
  '80': { lat: 49.8942, lng: 2.3017, name: 'Somme' },
  '81': { lat: 43.9289, lng: 2.148, name: 'Tarn' },
  '82': { lat: 44.0178, lng: 1.3542, name: 'Tarn-et-Garonne' },
  '83': { lat: 43.4647, lng: 6.2372, name: 'Var' },
  '84': { lat: 44.1333, lng: 5.05, name: 'Vaucluse' },
  '85': { lat: 46.6706, lng: -1.4267, name: 'Vendée' },
  '86': { lat: 46.5803, lng: 0.3342, name: 'Vienne' },
  '87': { lat: 45.8333, lng: 1.2619, name: 'Haute-Vienne' },
  '88': { lat: 48.1667, lng: 6.45, name: 'Vosges' },
  '89': { lat: 47.7975, lng: 3.5681, name: 'Yonne' },
  '90': { lat: 47.6333, lng: 6.8667, name: 'Territoire de Belfort' },
  '91': { lat: 48.6308, lng: 2.4456, name: 'Essonne' },
  '92': { lat: 48.8308, lng: 2.2242, name: 'Hauts-de-Seine' },
  '93': { lat: 48.9356, lng: 2.3539, name: 'Seine-Saint-Denis' },
  '94': { lat: 48.7797, lng: 2.4642, name: 'Val-de-Marne' },
  '95': { lat: 49.0506, lng: 2.1069, name: 'Val-d\'Oise' },
  '2A': { lat: 41.9264, lng: 8.7369, name: 'Corse-du-Sud' },
  '2B': { lat: 42.3403, lng: 9.1553, name: 'Haute-Corse' }
};

// Polygones simplifiés pour les contours des départements (échantillon)
// En production, utilisez des données géographiques complètes
export const FRANCE_BOUNDARIES = {
  type: "FeatureCollection",
  features: [
    // Exemple pour Paris (75)
    {
      type: "Feature",
      properties: { code: "75", name: "Paris" },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [2.2241, 48.8155],
          [2.4699, 48.8155],
          [2.4699, 48.9021],
          [2.2241, 48.9021],
          [2.2241, 48.8155]
        ]]
      }
    }
    // Ajoutez d'autres départements selon vos besoins
  ]
};

// Données pour la légende de la carte
export const MAP_LEGEND_SCALES = [
  { min: 0, max: 100, color: '#f0f9ff', label: '0-100' },
  { min: 101, max: 500, color: '#bae6fd', label: '101-500' },
  { min: 501, max: 1000, color: '#7dd3fc', label: '501-1K' },
  { min: 1001, max: 5000, color: '#38bdf8', label: '1K-5K' },
  { min: 5001, max: 10000, color: '#0ea5e9', label: '5K-10K' },
  { min: 10001, max: 50000, color: '#0284c7', label: '10K-50K' },
  { min: 50001, max: Infinity, color: '#0369a1', label: '50K+' }
];

// Fonction pour obtenir la couleur selon le volume
export const getColorByVolume = (volume: number): string => {
  for (const scale of MAP_LEGEND_SCALES) {
    if (volume >= scale.min && volume <= scale.max) {
      return scale.color;
    }
  }
  return '#f0f9ff'; // Couleur par défaut
};

// Régions de France pour regroupement
export const FRENCH_REGIONS: { [key: string]: string[] } = {
  'Île-de-France': ['75', '77', '78', '91', '92', '93', '94', '95'],
  'Auvergne-Rhône-Alpes': ['01', '03', '07', '15', '26', '38', '42', '43', '63', '69', '73', '74'],
  'Hauts-de-France': ['02', '59', '60', '62', '80'],
  'Provence-Alpes-Côte d\'Azur': ['04', '05', '06', '13', '83', '84'],
  'Grand Est': ['08', '10', '51', '52', '54', '55', '57', '67', '68', '88'],
  'Occitanie': ['09', '11', '12', '30', '31', '32', '34', '46', '48', '65', '66', '81', '82'],
  'Normandie': ['14', '27', '50', '61', '76'],
  'Nouvelle-Aquitaine': ['16', '17', '19', '23', '24', '33', '40', '47', '64', '79', '86', '87'],
  'Centre-Val de Loire': ['18', '28', '36', '37', '41', '45'],
  'Bourgogne-Franche-Comté': ['21', '25', '39', '58', '70', '71', '89', '90'],
  'Bretagne': ['22', '29', '35', '56'],
  'Pays de la Loire': ['44', '49', '53', '72', '85'],
  'Corse': ['2A', '2B']
};

// Fonction pour obtenir la région d'un département
export const getRegionByDepartment = (dept: string): string => {
  for (const [region, departments] of Object.entries(FRENCH_REGIONS)) {
    if (departments.includes(dept)) {
      return region;
    }
  }
  return 'Région inconnue';
};