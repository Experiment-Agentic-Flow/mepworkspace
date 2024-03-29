import { TakeoffContext } from './takeoff-context.enum';
import { TakeoffDetail } from './takeoff-detail.model';
import { TakeoffLabor } from './takeoff-labor.model';
import { TakeoffMeasure } from './takeoff-measure.model';
import { TakeoffPricing } from './takeoff-pricing.model';

export interface ActiveTakeoff extends TakeoffDetail, TakeoffMeasure {
  id: string;
  context: TakeoffContext,
  labor: TakeoffLabor;
  pricing: TakeoffPricing;
}
