import { Signal } from '@angular/core';
import { PropertyInfo } from '@hcworkspace/livecount/models/model';

export interface MergeablePropertyItem extends PropertyInfo {
  selected: Signal<boolean>;
  disabled: Signal<boolean>;
}
