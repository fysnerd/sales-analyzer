export interface SalesData {
  id: string;
  dept: string;
  yearMonth: string;
  designation: string;
  unites: number;
  sector?: string;
  date?: Date;
  fileId: string;
  filePeriod: string;
}

export interface Sector {
  name: string;
  departments: string[];
  color?: string;
}

export interface FileUpload {
  id: string;
  name: string;
  data: SalesData[];
  month: string;
  year: string;
  period: string;
}

export interface ComparisonResult {
  product: string;
  period1Value: number;
  period2Value: number;
  difference: number;
  percentageChange: number;
}

export interface FilterOptions {
  month?: string;
  year?: string;
  department?: string;
  sector?: string;
  product?: string;
}

export interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor?: string;
    borderColor?: string;
    borderWidth?: number;
  }[];
}