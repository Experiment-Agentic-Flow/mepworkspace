import { ConditionCriteria, ConditionInfo, DataType, FormatParse as LocaleFormats } from "@hcworkspace/ecui/utils-common";
import { FilterCondition, FilterConditionTypes } from "libs/ecui/ui-common/src/lib/components/filters/filter-conditions/filter-conditions";
import { FilterSource } from "libs/ecui/ui-common/src/lib/components/filters/filter-conditions/filter-source";
import { FieldListDropdownComponent } from "libs/ecui/ui-common/src/lib/components/field-list-dropdown/field-list-dropdown.component";
import { ViewConditionInfo } from "libs/ecui/ui-common/src/lib/components/spreadsheet/view/view-info";

/* TODO: Uncomment when needed
export class FilterByValue {
    constructor(public id: string, public checked: boolean = true) {}
}
export class FilterByUnit extends FilterByValue {
    constructor(id: string, public unit: string) {
        super(id);
    }
}
export class FilterByWbs extends FilterByValue {
    constructor(id: string, public codeOrName: string) {
        super(id);
    }
}*/

export class FilterModel {
    condition: ViewConditionInfo;
    id: string;
    name: string;
    isRowSelected = false;
    fieldComboBox: FieldListDropdownComponent;
    divRow: HTMLElement;
    isExpanded = false;
    isCreateSave = false;
    filterSource: FilterSource;
    selectedOptionsToFilter: any[] = [];

    get isHidden(): boolean {
        return this.condition && this.condition.hidden;
    }

    get isNewRow(): boolean {
        return this.id == null || this.id === undefined;
    }

    static fromInfo(vci: ViewConditionInfo): FilterModel {
        const model: FilterModel = new FilterModel();
        model.condition = vci;
        model.name = vci.fieldDisplayName;
        model.filterSource = new FilterSource(vci.fieldName, vci.fieldDisplayName);
        model.filterSource.useCondition = true;

        // switch (vci.setOfValuesSourceType) {
        //     case SetOfValuesSourceTypes.Estimate:
        //         model.filterSource.textName = vci.fieldName;
        //         break;
        //     case SetOfValuesSourceTypes.Unit:
        //         model.filterSource.textName = FieldPath.nameof<FilterByUnit>('unit');
        //         break;
        //     default:
        //         model.filterSource.textName = FieldPath.nameof<FilterByWbs>('codeOrName');
        //         break;
        // }

        // Map data types
        // switch (vci.dataType) {
        //     case DataType.String:
        //         model.filterSource.dataType = ConditionDateTypes.Text;
        //         break;
        //     case DataType.Number:
        //         model.filterSource.dataType = ConditionDateTypes.Number;
        //         break;
        //     case DataType.Date:
        //         model.filterSource.dataType = ConditionDateTypes.Date;
        //         break;
        //     case DataType.Boolean:
        //         model.filterSource.dataType = ConditionDateTypes.Boolean;
        //         break;
        // }

        model.filterSource.dataType = vci.dataType;

        model.filterSource.conditionValue = null;
        model.filterSource.conditionValue2 = null;

        // data stored in the condition value and value1 is always in the actual type of data, not as a string      
        let value: string;
        let value2: string;
        if (vci.dataType === DataType.Number) {
            value = LocaleFormats.getFormattedNumberText(vci.value as number, "V8:S-:Z+");
            value2 = LocaleFormats.getFormattedNumberText(vci.value2 as number, "V8:S-:Z+");
        } else if (vci.dataType === DataType.Date) {
            value = LocaleFormats.getFormattedDateText(vci.value as Date, "");
            value2 = LocaleFormats.getFormattedDateText(vci.value2 as Date, "");
        } else if (vci.dataType === DataType.Boolean) {
            value = vci.value ? LocaleFormats.getTrueText() : LocaleFormats.getFalseText(); 
        } else if (vci.dataType === DataType.String) {
            value = vci.value ? vci.value as string: "";
            value2 = vci.value2 ? vci.value2 as string : "";
        }

        // Map ViewConditionInfo.criteria (except InSetOfValues) to editingInfo's
        switch (vci.criteria) {
            case ConditionCriteria.Contains:
                // Sigh, number vs string
                model.filterSource.conditionId = vci.not? 'NotContain' : 'Contain';
                model.filterSource.conditionValue = value;
                break;
            case ConditionCriteria.BeginsWith:
                model.filterSource.conditionId = 'StartWith';
                model.filterSource.conditionValue = value;
                break;
            case ConditionCriteria.EndsWith:
                model.filterSource.conditionId = 'EndWith';
                model.filterSource.conditionValue = value;
                break;
            case ConditionCriteria.LessThan:
                model.filterSource.conditionId = 'Less';
                model.filterSource.conditionValue = value;
                break;
            case ConditionCriteria.LessThanOrEqualTo:
                model.filterSource.conditionId = 'LessEqual';
                model.filterSource.conditionValue = value;
                break;
            case ConditionCriteria.GreaterThanOrEqualTo:
                model.filterSource.conditionId = 'GreaterEqual';
                model.filterSource.conditionValue = value;
                break;
            case ConditionCriteria.GreaterThan:
                model.filterSource.conditionId = 'Greater';
                model.filterSource.conditionValue = value;
                break;
            case ConditionCriteria.Between:
                model.filterSource.conditionId = vci.not? 'NotBetween' : 'Between';
                model.filterSource.conditionValue = value;
                model.filterSource.conditionValue2 = value2;
                break;
            case ConditionCriteria.EqualTo:
                // Treat string as other (than bool) for MEPTW-3675
                /*if (vci.dataType === DataType.String) {
                    model.filterSource.conditionId = vci.not? 'NotEqual' : 'Exact';
                } else*/ if (vci.dataType === DataType.Boolean) {
                    const isTrue = vci.not ? ! vci.value : vci.value;
                    model.filterSource.conditionId = isTrue ? 'IsTrue' : 'IsFalse';
                } else {
                    model.filterSource.conditionId = vci.not? 'NotEqual' : 'Equal';
                }
                model.filterSource.conditionValue = value;
                break;
            case ConditionCriteria.NotEqualTo:
                if (vci.dataType === DataType.String) {
                    model.filterSource.conditionId = vci.not? 'Exact' : 'NotEqual';
                } else {
                    model.filterSource.conditionId = vci.not? 'Equal' : 'NotEqual';
                }
                model.filterSource.conditionValue = value;
                break;
            case ConditionCriteria.IsAssigned:
                model.filterSource.conditionId = !vci.not? 'NotEmpty' : 'Empty';
                break;
            case ConditionCriteria.None:
                model.filterSource.conditionId = 'None';
                break;
        }
        return model;
    }

    static updateCondInfoByFilterCond(condition: ConditionInfo, filter: FilterCondition) {
        let input1: string | number | boolean | Date;
        let input2: string | number | boolean | Date;
        // data stored in the condition value and value1 is always in the actual type of data, not as a string
        if (condition.dataType === DataType.Number) {
            input1 = LocaleFormats.parseFloat(filter.input1);
            input2 = LocaleFormats.parseFloat(filter.input2);
        } else if (condition.dataType === DataType.Date) {
            input1 = LocaleFormats.parseDate(filter.input1, "");
            input2 = LocaleFormats.parseDate(filter.input2, "");
        } else if (condition.dataType === DataType.Boolean) {
            input1 = filter.input1 === "true" ? true : false; // TODO: localize
        } else if (condition.dataType === DataType.String) {
            input1 = filter.input1 ? filter.input1 : "";
            input2 = filter.input2 ? filter.input2 : "";
        }

        condition.not = false;
        condition.value = undefined;
        condition.value2 = undefined;

        // TODO: Date when needed
        switch (filter.type) {
            case FilterConditionTypes.None:
                condition.criteria = ConditionCriteria.None;
                break;
            case FilterConditionTypes.IsTrue:
            case FilterConditionTypes.IsFalse:
                condition.criteria = ConditionCriteria.EqualTo;
                condition.value = filter.type === FilterConditionTypes.IsTrue;
                break;
            case FilterConditionTypes.NotEmpty:
            case FilterConditionTypes.Empty:
                condition.criteria = ConditionCriteria.IsAssigned;
                condition.not = filter.type === FilterConditionTypes.Empty;
                break;
            case FilterConditionTypes.Contain:
            case FilterConditionTypes.NotContain:
                condition.criteria = ConditionCriteria.Contains;
                condition.value = input1;
                condition.not = filter.type === FilterConditionTypes.NotContain;
                break;
            case FilterConditionTypes.StartWith:
                condition.criteria = ConditionCriteria.BeginsWith;
                condition.value = input1;
                break;
            case FilterConditionTypes.EndWith:
                condition.criteria = ConditionCriteria.EndsWith;
                condition.value = input1;
                break;
            /*case FilterConditionTypes.Exact:
                condition.criteria = ConditionCriteria.EqualTo;
                condition.value = input1;
                break;*/
            case FilterConditionTypes.Greater:
                condition.criteria = ConditionCriteria.GreaterThan;
                condition.value = input1;
                break;
            case FilterConditionTypes.GreaterEqual:
                condition.criteria = ConditionCriteria.GreaterThanOrEqualTo;
                condition.value = input1;
                break;
            case FilterConditionTypes.Less:
                condition.criteria = ConditionCriteria.LessThan;
                condition.value = input1;
                break;
            case FilterConditionTypes.LessEqual:
                condition.criteria = ConditionCriteria.LessThanOrEqualTo;
                condition.value = input1;
                break;
            case FilterConditionTypes.Equal:
                condition.criteria = ConditionCriteria.EqualTo;
                condition.value = input1;
                break;
            case FilterConditionTypes.NotEqual:
                condition.criteria = ConditionCriteria.NotEqualTo;
                condition.value = input1;
                break;
            case FilterConditionTypes.Between:
            case FilterConditionTypes.NotBetween:
                condition.criteria = ConditionCriteria.Between;
                condition.value = input1;
                condition.value2 = input2;
                condition.not = filter.type === FilterConditionTypes.NotBetween;
                break;
        }
    }

    updateCondition() {
        if (this.condition)
            FilterModel.updateCondInfoByFilterCond(this.condition, this.filterSource.condition);
    }

    // copySource() {
    //     if (this.condition.setOfValuesSourceType === SetOfValuesSourceTypes.Estimate) {
    //         this.filterSource.source = this.condition.setOfValues;
    //         this.filterSource.initDisplaySource();
    //         for (let i = 0; i < this.condition.setOfValues.length; i++) {
    //             this.filterSource.dispalySource[i].checked = this.condition.setOfValues[i].checked;
    //         }
    //     }
    // }
}