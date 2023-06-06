import { TakeoffDetail } from './takeoff-detail.model';
import { TakeoffLabor } from './takeoff-labor.model';
import { TakeoffMeasure } from './takeoff-measure.model';
import { TakeoffPricing } from './takeoff-pricing.model';
import { TakeoffSize } from './takeoff-size.model';

export interface ActiveTakeoff extends TakeoffDetail, TakeoffMeasure {
  id: string;
  labor: TakeoffLabor;
  pricing: TakeoffPricing;
  size: TakeoffSize;
}
