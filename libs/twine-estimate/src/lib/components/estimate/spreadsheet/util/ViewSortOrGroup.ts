import { ViewSortInfo, GroupOverrideDescripOrName, GroupMode } from "../view/ViewInfo";
import { FieldPath } from "../field/FieldPath";
import { WbsItem } from "@hcworkspace/twine-persist";
import { EstimateItem } from "../data/EstimateItem";
import { DataType } from "../field/DataType";
import { FieldInfo } from "../field/FieldInfo";
import { EstimateFieldInfoTemplates } from "../data/EstimateFieldInfoTemplates";
import { EstimateFieldsLoader } from "../data/EstimateFieldsLoader";

export class ViewSortOrGroup {
    private makeWbsFieldName(wbsTypeCode: string, fieldName: string) {
        let path = FieldPath.nameof<EstimateItem>("wbsItemsByCode") + "." + wbsTypeCode;
        if (fieldName != undefined)
            path += ("." + fieldName);

        return path;
    }
    private descriptionOrNameField = FieldPath.nameof<EstimateItem>("description");

    createGroupOrSort(selectedField: FieldInfo | ViewSortInfo, isGrouping?: boolean) {
        let sort: ViewSortInfo;
        if (selectedField) {
            let fieldNameCode = this.makeWbsFieldName(selectedField.fieldName, FieldPath.nameof<WbsItem>("code"));
            let fieldNameName = this.makeWbsFieldName(selectedField.fieldName, FieldPath.nameof<WbsItem>("name"));
            let fieldNameItem = this.makeWbsFieldName(selectedField.fieldName, undefined);
            let display = "{{" + fieldNameCode + "}} - {{" + fieldNameName + "}}";  // double curly brackets are parsed by FieldUtils.resolveFieldNameCurlyKeys()

            if (selectedField.fieldName.indexOf("wbsItemsByCode.") > -1) {
                sort = new ViewSortInfo(EstimateItem.typeId, selectedField.fieldName, selectedField.fieldDisplayName, selectedField.dataType, isGrouping ? GroupMode.HeadTotals : GroupMode.None);
                sort.groupHeadDescripOrName = new GroupOverrideDescripOrName(this.descriptionOrNameField, DataType.String, display, "Unassigned", fieldNameItem);
            }
            else {
                let fieldNameTestUnassigned = selectedField.dataType == DataType.Number ? undefined : selectedField.fieldName;
                let dataTypeMap = {};
                dataTypeMap[selectedField.fieldName] = selectedField.dataType;
                sort = new ViewSortInfo(EstimateItem.typeId, selectedField.fieldName, selectedField.fieldDisplayName, selectedField.dataType, isGrouping ? GroupMode.HeadTotals : GroupMode.None);
                let groupHeadDescripOrName = new GroupOverrideDescripOrName(this.descriptionOrNameField, DataType.String, "{{" + selectedField.fieldName + "}}", "Unassigned", fieldNameTestUnassigned, dataTypeMap);
                sort = new ViewSortInfo(EstimateItem.typeId, selectedField.fieldName, selectedField.fieldDisplayName, selectedField.dataType, isGrouping ? GroupMode.HeadTotals : GroupMode.None, groupHeadDescripOrName, null, null, null);
            }
            return sort;
        }
    }
}