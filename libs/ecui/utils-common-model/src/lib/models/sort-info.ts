import { FieldInfoBase } from './field-info-base';
import { SortCompareMode } from './sort-compare-mode';

// minimum info on a sort
export interface SortInfo extends FieldInfoBase {
  descending: boolean;
  compareMode: SortCompareMode;
}
