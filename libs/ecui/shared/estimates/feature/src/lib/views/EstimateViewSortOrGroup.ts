import { TranslocoService } from '@jsverse/transloco';
import { ViewSortInfo, GroupOverrideDescripOrName, GroupMode } from '@hcworkspace/ecui/ui-common';
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { FieldInfo } from '@hcworkspace/ecui/utils-common-model';
import { FieldPath } from '@hcworkspace/ecui/utils-common';
import { EstimateItem } from '../data/estimate-item';
import { WbsItem } from '../data/WbsItem';

export class EstimateViewSortOrGroup {
  static descriptionOrNameField = FieldPath.nameof<EstimateItem>('description');

  static createGroupOrSortHeadingTotals(
    selectedField: FieldInfo | ViewSortInfo,
    transloco: TranslocoService,
    isGrouping: boolean,
    descriptionOrNameField?: string,
    typeId = EstimateItem.typeId
  ): ViewSortInfo {
    let sort: ViewSortInfo;
    if (!descriptionOrNameField) {
      descriptionOrNameField = EstimateViewSortOrGroup.descriptionOrNameField;
    }

    if (selectedField) {
      const unassignedText = transloco ? transloco.translate('spreadsheet.headerText.unassigned') : '(Unassigned)';

      if (EstimateItem.isWbsItemFieldName(selectedField.fieldName)) {
        const fieldNameWbsItem = selectedField.fieldName.split('.', 2).join('.');
        sort = new ViewSortInfo(
          typeId,
          selectedField.fieldName,
          selectedField.fieldDisplayName,
          selectedField.dataType,
          isGrouping ? GroupMode.HeadTotals : GroupMode.None
        );
        sort.groupHeadDescripOrName = new GroupOverrideDescripOrName(
          descriptionOrNameField,
          DataType.String,
          '{{' +
            fieldNameWbsItem +
            '.' +
            WbsItem.nameof('code') +
            '}} - {{' +
            fieldNameWbsItem +
            '.' +
            WbsItem.nameof('name') +
            '}}',
          unassignedText,
          fieldNameWbsItem,
          true
        );
        sort.groupHeadDescripOrName.fieldNameTestUnassigned =
          fieldNameWbsItem + '.' + WbsItem.nameof('isUnassignedWbsItem');
      } else {
        // not sure if this is incomplete!
        const fieldNameTestUnassigned =
          selectedField.dataType === DataType.Number ? undefined : selectedField.fieldName;
        const dataTypeMap = {};
        dataTypeMap[selectedField.fieldName] = selectedField.dataType;
        const groupHeadDescripOrName = new GroupOverrideDescripOrName(
          descriptionOrNameField,
          DataType.String,
          '{{' + selectedField.fieldName + '}}',
          unassignedText,
          fieldNameTestUnassigned,
          false,
          dataTypeMap
        );
        if (selectedField.dataType === DataType.Boolean) {
          groupHeadDescripOrName.fieldNameTestUnassigned = selectedField.fieldName;
        }
        sort = new ViewSortInfo(
          typeId,
          selectedField.fieldName,
          selectedField.fieldDisplayName,
          selectedField.dataType,
          isGrouping ? GroupMode.HeadTotals : GroupMode.None,
          groupHeadDescripOrName,
          null,
          null,
          null
        );
      }

      if (selectedField instanceof ViewSortInfo) {
        sort.descending = selectedField.descending;
      }
      return sort;
    }
  }
}
