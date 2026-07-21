import { TranslocoService } from '@jsverse/transloco';
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { FieldInfo } from '@hcworkspace/ecui/utils-common-model';
import { GroupMode } from './group-mode';
import { GroupOverrideDescripOrName } from './group-override-descrip-or-name';
import { ViewSortInfo } from './view-sort-info';

export class ViewSortOrGroup {
  static descriptionOrNameField = 'description';

  static createGroupOrSortHeadingTotals(
    selectedField: FieldInfo | ViewSortInfo,
    transloco: TranslocoService,
    isGrouping: boolean,
    descriptionOrNameField?: string,
    typeId = ''
  ) {
    let sort: ViewSortInfo;
    if (!descriptionOrNameField) {
      descriptionOrNameField = ViewSortOrGroup.descriptionOrNameField;
    }
    if (selectedField) {
      const unassignedText = transloco ? transloco.translate('spreadsheet.headerText.unassigned') : '(Unassigned)';

      const fieldNameTestUnassigned = selectedField.dataType === DataType.Number ? undefined : selectedField.fieldName;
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

      if (selectedField instanceof ViewSortInfo) {
        sort.descending = selectedField.descending;
      }
      return sort;
    }
  }
}
