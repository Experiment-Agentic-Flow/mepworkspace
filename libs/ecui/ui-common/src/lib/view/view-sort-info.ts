import {
  DataType,
  SortCompareMode,
  SortInfo,
} from '@hcworkspace/ecui/utils-common-model';
import { GroupMode } from './group-mode';
import { GroupOverride } from './group-override';
import { GroupOverrideDescripOrName } from './group-override-descrip-or-name';

// something like a WinEst sort
export class ViewSortInfo implements SortInfo {
  fieldName: string;
  fieldDisplayName: string;
  dataType: DataType;
  descending = false;
  compareMode: SortCompareMode = SortCompareMode.Normal;
  separators = 0;
  grouping: GroupMode = GroupMode.None;
  groupHeadOverrides: GroupOverride[] | undefined;
  groupTailOverrides: GroupOverride[] | undefined;
  groupHeadDescripOrName: GroupOverrideDescripOrName | undefined;
  groupTailDescripOrName: GroupOverrideDescripOrName | undefined;

  recTypeId = ""; // TODO: a way of detecting that a ViewInfo is approproate to display records of a particular type

  // better to not have this
  //viewInfo: ViewInfo; // wire this up when sort is added to a viewInfo

  constructor(
    recTypeId: string,
    fieldName: string,
    fieldDisplayName: string,
    dataType: DataType,
    grouping: GroupMode = GroupMode.None,
    groupHeadDescripOrName?: GroupOverrideDescripOrName,
    groupHeadOverrides?: GroupOverride[],
    groupTailDescripOrName?: GroupOverrideDescripOrName,
    groupTailOverrides?: GroupOverride[]
  ) {
    this.recTypeId = recTypeId;
    this.dataType = dataType;
    this.fieldName = fieldName;
    this.fieldDisplayName = fieldDisplayName;
    this.grouping = grouping;
    this.groupHeadDescripOrName = groupHeadDescripOrName;
    this.groupTailDescripOrName = groupTailDescripOrName;
    this.groupHeadOverrides = groupHeadOverrides;
    this.groupTailOverrides = groupTailOverrides;
  }

  static sortsMatch(sort1: ViewSortInfo, sort2: ViewSortInfo): boolean {
    if (sort1.fieldName !== sort2.fieldName) {
      return false;
    }

    if (sort1.descending !== sort2.descending) {
      return false;
    }
    if (sort1.dataType !== sort2.dataType) {
      return false;
    }
    if (sort1.separators !== sort2.separators) {
      return false;
    }

    if (sort1.grouping !== sort2.grouping) {
      return false;
    }

    if (sort1.compareMode !== sort2.compareMode) {
      return false;
    }

    return true;
  }
}
