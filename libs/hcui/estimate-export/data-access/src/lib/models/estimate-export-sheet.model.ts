import { ColumnTemplate } from './column-template.model';
import { RowTemplate } from './row-template.model';
export interface FinalPricingSheetTemplate {
  averageCrewRate: RowTemplate;
  directLabourSubTotal: RowTemplate;
  estimateExport: RowTemplate;
  estimateName: RowTemplate;
  estimateNumber: RowTemplate;
  submitByDate: RowTemplate;
  exportDate: RowTemplate;
  companyName: RowTemplate;
  companyContact: RowTemplate;
  clientCompany: RowTemplate;
  clientCompanyContact: RowTemplate;
  workDescription: RowTemplate;
  contentLanguage: RowTemplate;
  laborUnits: RowTemplate;
  measurementUnits: RowTemplate;
  globalFinalMarkupsAndTotal: RowTemplate;
  projectSubTotal: RowTemplate;
  totalLabourHours: RowTemplate;
  projectTotal: RowTemplate;
  finalTotalMarkup: RowTemplate;
  footerTax: RowTemplate;
  footerOverhead: RowTemplate;
  footerMarkup: RowTemplate;
  material: RowTemplate;
  materialPricing_subtotal: RowTemplate;
  materialPricing_tax: RowTemplate;
  materialPricing_overhead: RowTemplate;
  materialPricing_markup: RowTemplate;
  materialPricing_total: RowTemplate;
  labor: RowTemplate;
  directLabour: RowTemplate;
  laborPricing_subtotal: RowTemplate;
  laborPricing_tax: RowTemplate;
  laborPricing_overhead: RowTemplate;
  laborPricing_markup: RowTemplate;
  laborPricing_total: RowTemplate;
  indirectLabour: RowTemplate;
  indirectLabourSubTotal: RowTemplate;
  equipment: RowTemplate;
  equipment_total: RowTemplate;
  equipment_subtotal: RowTemplate;
  equipment_adjustment: RowTemplate;
  expenses: RowTemplate;
  expenses_total: RowTemplate;
  expenses_subtotal: RowTemplate;
  expenses_adjustment: RowTemplate;
  subContractors: RowTemplate;
  subContractors_total: RowTemplate;
  subContractors_subtotal: RowTemplate;
  subContractors_adjustment: RowTemplate;
  quotes: RowTemplate;
  quotes_total: RowTemplate;
  quotes_subtotal: RowTemplate;
  quotes_adjustment: RowTemplate;
}

export interface DrawingsSheetTemplate {
  drawingName: ColumnTemplate;
  uploadedDate: ColumnTemplate;
}

export interface BomSheetTemplateOld {
  itemType: ColumnTemplate;
  catalogNumber: ColumnTemplate;
  itemDescription: ColumnTemplate;
  size: ColumnTemplate;
  manufacturer: ColumnTemplate;
  vendor: ColumnTemplate;
  quantity: ColumnTemplate;
  price: ColumnTemplate;
  discountMultiplier: ColumnTemplate;
  netPrice: ColumnTemplate;
  priceUnit: ColumnTemplate;
  laborUnit: ColumnTemplate;
  labor: ColumnTemplate;
  totalPrice: ColumnTemplate;
  totalLabor: ColumnTemplate;
}

export interface BomSheetTemplate {
  itemType: ColumnTemplate;
  catalogNumber: ColumnTemplate;
  itemDescription: ColumnTemplate;
  size: ColumnTemplate;
  installType: ColumnTemplate;
  material: ColumnTemplate;
  color: ColumnTemplate;
  finish: ColumnTemplate;
  manufacturer: ColumnTemplate;
  vendor: ColumnTemplate;
  quantity: ColumnTemplate;
  quantityCount: ColumnTemplate;
  quantityLength: ColumnTemplate;
  price: ColumnTemplate;
  discountMultiplier: ColumnTemplate;
  netPrice: ColumnTemplate;
  priceUnit: ColumnTemplate;
  laborUnit: ColumnTemplate;
  labor: ColumnTemplate;
  totalPrice: ColumnTemplate;
  totalLabor: ColumnTemplate;
  totalFactoredLabor: ColumnTemplate;
}
