export interface AssemblyComponent {
  accubid?: {
    labor: number;
    uom: string;
  }
  quantity: number;
  traser?: {
    column3Price: number;
    currency: string;
    uom: string;
  }
  componentId: string;
  componentName: string;
  catalogNumber: string;
  componentGroup: string;
  manufacturerName: string;
  material: string;
  measureType: string;
  productClass: string;
  productLine: string;
  productName: string;
  productType: string;
}
