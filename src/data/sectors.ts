
export const SECTORS = [
  {
    name: 'Stéphanie RONDEAU',
    departments: ['22', '29', '35', '44', '49', '50', '53', '56', '61', '72', '85'],
    color: '#90EE90'
  },
  {
    name: 'Pauline DA SILVA COELHO',
    departments: ['14', '27', '28', '37', '41', '45', '59', '60', '62', '76', '80', '95'],
    color: '#FFB6C1'
  },
  {
    name: 'Jonathan PEREIRA',
    departments: ['75', '77', '78', '91', '92', '93', '94'],
    color: '#FFFFE0'
  },
  {
    name: 'Manuel BANCAREL',
    departments: ['02', '08', '10', '21', '25', '39', '51', '52', '54', '55', '57', '67', '68', '70', '88', '89', '90'],
    color: '#9370DB'
  },
  {
    name: 'Claire SPAENLE',
    departments: ['18', '36', '58'],
    color: '#87CEEB'
  },
  {
    name: 'Anne-Lise DUBY',
    departments: ['16', '17', '19', '23', '24', '33', '40', '47', '64', '65', '79', '86', '87'],
    color: '#FFA500'
  },
  {
    name: 'Nelly LAVILLE',
    departments: ['09', '11', '12', '31', '32', '46', '81', '82'],
    color: '#20B2AA'
  },
  {
    name: 'Stéphane PAULUS',
    departments: ['01', '03', '15', '42', '43', '63', '69', '71', '73', '74'],
    color: '#CD5C5C'
  },
  {
    name: 'Ines MARTINEZ',
    departments: ['04', '05', '06', '07', '13', '20', '26', '30', '34', '38', '48', '66', '83', '84', '2A', '2B'],
    color: '#2E8B57'
  }
];

export const getSectorByDepartment = (dept: string): string => {
  const sector = SECTORS.find(s =>
    s.departments.includes(dept) ||
    s.departments.includes(dept.padStart(2, '0'))
  );
  return sector?.name || 'Non défini';
};

export const getSectorColor = (sectorName: string): string => {
  const sector = SECTORS.find(s => s.name === sectorName);
  return sector?.color || '#808080';
};