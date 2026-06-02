import { EstimateItem } from '../../../../data/estimate-item';
import { PassWithOutOfSyncMeasurements } from './pass-with-out-of-sync-measurements.interface';

export interface EstimateItemWithOutOfSyncMeasurements
{
  estimateItem: EstimateItem,
  passes: Map<string, PassWithOutOfSyncMeasurements>, // the key is the pass number
}
