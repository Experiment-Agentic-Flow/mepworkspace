import { LuckinsFittingDataDecimalSizeViewModel } from "./luckins-fitting-data-decimal-size-view.model";

export interface LuckinsFittingSizeViewModel {
  nominalSize: string;
  nominalSizeDN: string;
  orderNumber: string;
  weightImperial: number | null;
  weightMetric: number | null;
  decimalSizes: number | null[];
  sizeID: number | null;
  stdLaborID: number | null;
  stdLaborHours: number | null;
  decSizes: LuckinsFittingDataDecimalSizeViewModel[];
  harrisonPriceData?: number;
  calculatedPriceUnit: string;
  priceUnit: string;
  priceQuantity?: number
}
