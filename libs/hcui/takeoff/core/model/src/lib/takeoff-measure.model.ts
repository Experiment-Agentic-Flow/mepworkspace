import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

export interface TakeoffMeasure {
  count: number | null;
  length: number | null;
  measureType: ItemMeasureType;
  isLinked: boolean
}
