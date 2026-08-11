import { CalculationBaseType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { PriceOrigin } from 'libs/hcui/takeoff/estimate/model/src/lib/models/price-origin.enum';

export interface CalculateAssemblyRequest {
  estimateId: string;
  body: CalculateAssemblyBody;
}

export interface CalculateAssemblyBody {
  assemblyLength?: number;
  assemblyCount?: number;
  assemblyCategory?: string;
  components: [
    {
      itemFrequency: number;
      itemQuantity: number;
      calculationBase: CalculationBaseType;
      discountMultiplier: number;
      quantity: number;
      unitPrice: number;
      netPrice: number;
      labor: number;
      measureType?: ItemMeasureType;
      priceQuantity: number;
      laborQuantity: number;
      priceOrigin?: PriceOrigin;
    },
  ];
}
