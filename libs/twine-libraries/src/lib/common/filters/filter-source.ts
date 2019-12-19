import { FilterCondition, ConditionDateTypes } from "./filter-conditions"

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

export class FilterSource {
    filterComponent: IFilterComponent;

    // These two apply to FilterComponent.recordSrc
    constructor(public columnName: string, public displayName: string) {}

    // It may be different than recordSrc
    source: any[];
    // These two apply to source
    // Property name of value, e.g. Role/Division/CostType's id; allows different prop like User's email/firstname
    valueName = "id";
    // Property name of text display, e.g. Role/Division/CostType's name; allows different prop like Item's code
    textName = "name";
    dataType = ConditionDateTypes.Text;
    isDataNullable = true;

    // Filter function provided by caller
    filterFunc: FilterFunc;

    dispalySource: FilterItem[] = [];
    // Items found by filter
    get foundItems(){
        return this.dispalySource.filter(i => i.found);
    }

    get filterCount(): number {
        const fCount = this.dispalySource.filter(filter => filter.checked == true);
        return fCount.length;
    }

    // No condition by default (or require extra effort for existing stuff)
    useCondition = false;
    // Condition is applied after filtered by value. See CL filterByItemCode for example
    condition: FilterCondition;

    toFilterItem(item: any){
        const filter = new FilterItem();
        // Store value from valueName prop
        filter.value = item[this.valueName];
        filter.text = item[this.textName];
        return filter;
    }

    initDisplaySource(){
        this.dispalySource.clear();
        this.source.forEach(item => this.dispalySource.push(this.toFilterItem(item)));
    }

    // Find filters that contain input in texts (not starting with as G Sheet does)
    findItems(inputLowerCase: string){
        this.dispalySource.forEach(i => {
            i.found = i.text.toLocaleLowerCase().indexOf(inputLowerCase) > -1;
        });
    }

    addItem(item: any){
        const filter = this.toFilterItem(item);
        this.dispalySource.push(filter);
    }
}