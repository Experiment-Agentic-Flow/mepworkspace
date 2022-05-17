import { TranslocoService } from '@ngneat/transloco';
import { ViewSortInfo, GroupOverrideDescripOrName, GroupMode } from "@hcworkspace/ecui/ui-common";
import { DataType } from "@hcworkspace/ecui/utils-common";
import { FieldInfo } from "@hcworkspace/ecui/utils-common";
import { FieldPath } from "@hcworkspace/ecui/utils-common";
import { EstimateItem } from "libs/ecui/twineui/estimates/feature/src/lib/data/EstimateItem";
import { WbsItem } from "libs/ecui/twineui/estimates/feature/src/lib/data/WbsItem";

export class EstimateViewSortOrGroup {
    static descriptionOrNameField = FieldPath.nameof<EstimateItem>("description");

    static createGroupOrSortHeadingTotals(selectedField: FieldInfo | ViewSortInfo, transloco: TranslocoService, isGrouping: boolean, descriptionOrNameField?: string, typeId = EstimateItem.typeId) {
        let sort: ViewSortInfo;
        if ( !descriptionOrNameField)
          descriptionOrNameField = EstimateViewSortOrGroup.descriptionOrNameField;
        if (selectedField) {
            const unassignedText = transloco ? transloco.translate("spreadsheet.headerText.unassigned") : "(Unassigned)";
            
            if (EstimateItem.isWbsItemFieldName(selectedField.fieldName)) {
                const fieldName = selectedField.fieldName.split(".", 2).join(".");
                sort = new ViewSortInfo(typeId, selectedField.fieldName, selectedField.fieldDisplayName, selectedField.dataType, isGrouping ? GroupMode.HeadTotals : GroupMode.None);
                sort.groupHeadDescripOrName = new GroupOverrideDescripOrName(descriptionOrNameField, DataType.String, "{{" + fieldName + ".code}} - {{" + fieldName + ".name}}", unassignedText, fieldName);
                // UT in DefaultTwineViews's
                sort.groupHeadDescripOrName.testUnassigned = (value: any) => {
                    //const isWbsItem = value && typeof value == "object" && value.hasOwnProperty("isUnassignedWbsItem");
                    if (value instanceof WbsItem)
                        return value.isUnassignedWbsItem;
                    else if (!value) // if we get rid of unasssignedWbsItems
                        return true;
                    else
                        return false;
                };
            }
            else {
                const fieldNameTestUnassigned = selectedField.dataType === DataType.Number ? undefined : selectedField.fieldName;
                const dataTypeMap = {};
                dataTypeMap[selectedField.fieldName] = selectedField.dataType;
                const groupHeadDescripOrName = new GroupOverrideDescripOrName(descriptionOrNameField, DataType.String, "{{" + selectedField.fieldName + "}}", unassignedText, fieldNameTestUnassigned, dataTypeMap);
                if (selectedField.dataType === DataType.Boolean) {
                  groupHeadDescripOrName.fieldNameTestUnassigned = undefined;
                  groupHeadDescripOrName.testUnassigned = (value) => groupHeadDescripOrName.defaultUnassignedTest(value);
                }
                sort = new ViewSortInfo(typeId, selectedField.fieldName, selectedField.fieldDisplayName, selectedField.dataType, isGrouping ? GroupMode.HeadTotals : GroupMode.None, groupHeadDescripOrName, null, null, null);
            }

            if (selectedField instanceof ViewSortInfo) {
                sort.descending = selectedField.descending;
            }
            return sort;
        }
    }
}
