import { ViewGroupRec, ViewRecGroupType } from './view-group-rec.interface';
import { GroupOverride } from './group-override';
import { ViewSortInfo } from './view-sort-info';

export class GroupOverrideUtils {
  static getOverrideFieldName(viewRec: ViewGroupRec, fieldName: string, sorts: ViewSortInfo[]): any {
    const groupType = viewRec.groupType;
    let groupOverrides: GroupOverride[] | undefined;
    let value = fieldName;

    if (sorts) {
      if (groupType === ViewRecGroupType.HeadTotal || groupType === ViewRecGroupType.Heading) {
        groupOverrides = sorts[viewRec.level].groupHeadOverrides;
      } else if (groupType === ViewRecGroupType.TailTotal) {
        groupOverrides = sorts[viewRec.level].groupTailOverrides;
      }
    }

    // This also checks null besides undefined
    if (groupOverrides) {
      for (const entry of groupOverrides) {
        if (entry.fieldNameOfColumn === fieldName) {
          value = entry.overrideFieldName;
          break;
        }
      }
    }
    return value;
  }
}
