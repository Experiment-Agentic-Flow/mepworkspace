import { CalculationBaseType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

export interface CalculateAssemblyPriceLaborRequest {
  assemblyQuantity?: number;
  assemblyLength?: number;
  assemblyCount?: number;
  assemblyContents: [
    {
      assemblyProperties?: {
        itemFrequency: number;
        itemQuantity: number;
        calculationBase: CalculationBaseType;
      };
      discountMultiplier: number;
      quantity: number;
      unitPrice: number;
      netPrice: number;
      priceLaborUnit: number;
      labor: number;
      measureType?: ItemMeasureType;
      priceQuantity: number;
      laborQuantity: number;
    },
  ];
}
