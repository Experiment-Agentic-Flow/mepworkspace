import { PropertyInfo } from '@hcworkspace/livecount/models/model';

export interface MergeablePropertyItem extends PropertyInfo {
  selected: boolean;
  disabled: boolean;
}
