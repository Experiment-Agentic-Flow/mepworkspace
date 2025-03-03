import { TranslocoService } from '@ngneat/transloco';
import { FilterCondition, FilterConditionTypes, FilterConditionTypeUtils } from "./filter-conditions"
// tslint:disable-next-line: nx-enforce-module-boundaries
import { FieldPath, ProvidedValue, FieldUtils } from '@hcworkspace/ecui/utils-common';
import { DataType } from '@hcworkspace/ecui/utils-common-model';

export class FilterItem {
    value: string;
    text: string;
    checked = false;
    // Item matches input given in filter-combobox?
    found = true;
}

// condition may be undefined
export type FilterFunc = (item: any, columnName: string, filterColumnValues: any[], condition: FilterCondition) => boolean;

export interface IFilterComponent {
    originalRecordSrc: any[];
}

export class ValueChecked { 
    constructor(public checked: boolean, public filterValue?: ProvidedValue) {
        if (this.filterValue === undefined)
            this.filterValue = new ProvidedValue();
    } 
}

export class FilterSource {
    static blanks = "(Blanks)";

    filterComponent: IFilterComponent;

    // These two apply to FilterComponent.recordSrc
    constructor(public columnName: string, public displayName: string) {}

    // It may be different than recordSrc
    source: any[] = [];
    // These two apply to source
    // Property name of value, e.g. Role/Division/CostType's id; allows different prop like User's email/firstname
    valueName = "id";
    // Property name of text display, e.g. Role/Division/CostType's name; allows different prop like Item's code
    textName = "name";
    dataType = DataType.String;
    isDataNullable = true;
    // Check all boxes by default?
    checkAll = true;
    isUnique = false;

    // Filter function provided by caller
    filterFunc: FilterFunc;

    filterByValueChecked: { [displayValue: string]: ValueChecked } = {};

    dispalySource: FilterItem[] = [];
    // Items found by filter
    get foundItems() {
        return this._foundItems;
    }
    private _foundItems: FilterItem[] = [];

    get filterCount(): number {
        const fCount = this.dispalySource.filter(filter => filter.checked === true);
        return fCount.length;
    }

    // Turn off if not displaying values
    useValue = true;
    // No condition by default (or require extra effort for existing stuff)
    useCondition = false;
    // Condition is applied after filtered by value. See CL filterByItemCode for example
    condition: FilterCondition;
    conditionId = 'None';
    // TODO: Make them typed? For now, users will have to learn quickly from their mistake
    conditionValue: any;
    conditionValue2: any;

    private toFilterItem(item: object) {
        if (item instanceof FilterItem) {
            return item;
        }

        const filter = new FilterItem();
        // Store value from valueName prop
        filter.value = item[this.valueName];
        const value = FieldPath.getValueFromPropertyPath(item, this.textName);
        filter.text = (value !== undefined && value !== null)? value.toString() : FilterSource.blanks;
        if (item.hasOwnProperty("checked")) {
            filter.checked = item["checked"]
        }
        return filter;
    }

    initDisplaySource() {
        this.dispalySource.clear();
        this.source.forEach(item => this.dispalySource.push(this.toFilterItem(item)));
        this.updateFoundItems();
    }

    // Find filters that contain input in texts (not starting with as G Sheet does)
    // And by "find filters", we mean mark the FilterByValue items (that are bound to the checkboxes) as 'found' or not by
    // the text search capability.  This will restrict which checkboxes are visible to the user
    findItems(inputLowerCase: string) {
        this.dispalySource.forEach(i => {
            i.found = FieldUtils.toLocaleLowerCase(i.text).indexOf(inputLowerCase) > -1;
        });
        this.updateFoundItems();
    }

    addItem(item: any) {
        const filter = this.toFilterItem(item);
        this.dispalySource.push(filter);
    }

    updateFoundItems() {
        let filtered = this.dispalySource.filter(i => i.found);
        if (this.isUnique) {
            const map = new Map();
            const temp = [];
            filtered.forEach(fi => {
                if (!map.has(fi.text)) {
                    map.set(fi.text, true);    // set any value to Map
                    temp.push(fi);
                }
            });
            filtered = temp;
        }
        this._foundItems = [...filtered];
    }

    getCheckedValues(): (string | number | boolean | Date)[] {
        const values: (string | number | boolean | Date)[] = [];
        Object.keys(this.filterByValueChecked).forEach(key => {
            const value = this.filterByValueChecked[key];
            if (value.checked)
                values.push(value.filterValue.value);
        });
        return values;
    }
}

export enum FilterChangeTypes {
    ItemChecked,
    ItemUnchecked,
    ClearAll,
    SelectAll,
    ConditionChanged,
    ConditionInputChanged,
    AndOr
}

export class FilterChangeEvent {
    constructor(public fieldName: string, public changeType: FilterChangeTypes) {}
    data: any;
}

export function updateConditionTexts(translation: TranslocoService) {
    const values = Object.values(FilterConditionTypes);
    for (let i = 0; i < values.length / 2; i++) {
        const value = values[i];
        const text = translation.translate(`filterCriteria.FCT_${value}`);
        FilterConditionTypeUtils.filterConditionInfos[value].text = text;
    }
    FilterSource.blanks = translation.translate('filterBlank');
}
