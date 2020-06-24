import { ViewSortInfo, GroupOverrideDescripOrName, GroupMode } from "../view/ViewInfo";
import { FieldPath } from "../field/FieldPath";
import { WbsItem } from "@hcworkspace/twine-persist";
import { EstimateItem } from "../data/EstimateItem";
import { DataType } from "../field/DataType";
import { FieldInfo } from "../field/FieldInfo";

export class ViewSortOrGroup {
    static descriptionOrNameField = FieldPath.nameof<EstimateItem>("description");

    static createGroupOrSortHeadingTotals(selectedField: FieldInfo | ViewSortInfo, isGrouping?: boolean) {
        let sort: ViewSortInfo;
        if (selectedField) {
                if (selectedField.fieldName.indexOf("wbsItemsByCode.") > -1) {
                let fieldName = selectedField.fieldName.split(".", 2).join(".");
                sort = new ViewSortInfo(EstimateItem.typeId, selectedField.fieldName, selectedField.fieldDisplayName, selectedField.dataType, isGrouping ? GroupMode.HeadTotals : GroupMode.None);
                sort.groupHeadDescripOrName = new GroupOverrideDescripOrName(this.descriptionOrNameField, DataType.String, "{{" + fieldName + ".code}} - {{" + fieldName + ".name}}", "Unassigned", fieldName);
            }
            else {
                let fieldNameTestUnassigned = selectedField.dataType == DataType.Number ? undefined : selectedField.fieldName;
                let dataTypeMap = {};
                dataTypeMap[selectedField.fieldName] = selectedField.dataType;
                let groupHeadDescripOrName = new GroupOverrideDescripOrName(this.descriptionOrNameField, DataType.String, "{{" + selectedField.fieldName + "}}", "Unassigned", fieldNameTestUnassigned, dataTypeMap);
                sort = new ViewSortInfo(EstimateItem.typeId, selectedField.fieldName, selectedField.fieldDisplayName, selectedField.dataType, isGrouping ? GroupMode.HeadTotals : GroupMode.None, groupHeadDescripOrName, null, null, null);
            }
            return sort;
        }
    }
}