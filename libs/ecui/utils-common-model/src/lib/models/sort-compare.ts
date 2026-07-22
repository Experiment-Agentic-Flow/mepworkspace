import { DataType } from '@mescius/wijmo';
import { SortCompareMode } from './sort-compare-mode';

export interface SortCompare {
  fieldName: string;
  dataType: DataType;
  descending: boolean;
  compareMode: SortCompareMode;
}
