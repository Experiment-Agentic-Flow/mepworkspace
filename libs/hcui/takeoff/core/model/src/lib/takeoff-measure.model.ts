import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

export interface TakeoffMeasure {
  count: number | null;
  length: number | null;
  measureType: ItemMeasureType;
  parallelRuns: number;
  /**
   * True if linked with a measurement (one or more annotation groups).
   */
  isLinked: boolean;
}
