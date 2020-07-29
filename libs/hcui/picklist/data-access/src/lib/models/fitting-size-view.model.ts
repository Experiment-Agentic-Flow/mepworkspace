import { FittingDataDecimalSizeViewModel } from "./fitting-data-decimal-size-view.model";

export interface FittingSizeViewModel {
  nominalSize: string;
  nominalSizeDN: string;
  orderNumber: string;
  weightImperial: number | null;
  weightMetric: number | null;
  decimalSizes: number | null[];
  sizeID: number | null;
  stdLaborID: number | null;
  stdLaborHours: number | null;
  decSizes: FittingDataDecimalSizeViewModel[];
  harrisonPriceData?: number;
  calculatedPriceUnit: string;
}
