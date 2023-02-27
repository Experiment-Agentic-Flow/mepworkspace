import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { TakeoffLabor } from './takeoff-labor.model';
import { TakeoffPricing } from './takeoff-pricing.model';

export interface Takeoff {
  id: string;
  catalog: string;
  count: number | null;
  length: number | null;
  measureType: ItemMeasureType;
  description: string;
  itemId: string;
  itemType: string;
  manufacturer: string;
  catalogNumber: string;
  pricing: TakeoffPricing;
  labor: TakeoffLabor;
}
