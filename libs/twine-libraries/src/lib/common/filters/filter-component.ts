import { Component, Input, Output, EventEmitter, SimpleChanges } from "@angular/core";

export class FilterItem {
    value: string;
    text: string;
    checked = false;
    // Item matches input given in filter-combobox?
    found = true;
}

export type FilterFunc = (item: any, columnName: string, filterColumnValues: any[]) => boolean;

export interface IFilterComponent {
    originalRecordSrc: any[];
}

export class FilterSource {
    filterComponent: IFilterComponent;

    // These two apply to FilterComponent.recordSrc
    columnName: string;
    displayName: string;

    // It may be different than recordSrc
    source: any[];
    // These two apply to source
    // Property name of value, e.g. Role/Division/CostType's id; allows different prop like User's email/firstname
    valueName = "id";
    // Property name of text display, e.g. Role/Division/CostType's name; allows different prop like Item's code
    textName = "name";

    // Filter function provided by caller
    filterFunc: FilterFunc;

    dispalySource: FilterItem[] = [];
    // Found items
    get foundItems(){
        return this.dispalySource.filter(i => i.found);
    }

    get filterCount(): number {
        const fCount = this.dispalySource.filter(filter => filter.checked == true);
        return fCount.length;
    }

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

@Component({
    selector: "filters",
    templateUrl: "./filter-component.html",
    styleUrls: [
        "./filter-component.css"
    ]
})
export class FilterComponent implements IFilterComponent {

    @Input() recordSrc: any[];
    @Input() source: FilterSource[];
    @Input() selectedOptionsToFilter: any[];
    @Output() filterResult = new EventEmitter<any>();

    // Can't remove it since UsersComponent uses activeUsers as filtered view
    originalRecordSrc: any[];

    ngOnChanges(changes: SimpleChanges){
        if (changes["source"] && changes["source"].currentValue){
            changes["source"].currentValue.forEach((fs: FilterSource) => fs.filterComponent = this);
        }
    }

    ngOnInit() {
        this.originalRecordSrc = Object.assign([], this.recordSrc);
    }

    ngOnDestroy(){
        // Clear result
        this.filterResult.emit(this.originalRecordSrc);
    }

    clearFilters(filterColumnName: string) {
        let columnFilterToBeCleared = this.selectedOptionsToFilter.filter(x => x.columnName === filterColumnName);
        if (columnFilterToBeCleared && columnFilterToBeCleared.length > 0) {
            columnFilterToBeCleared.forEach(item => {
                item.filterItem.checked = false;
            });
            for (var i = this.selectedOptionsToFilter.length - 1; i >= 0; --i) {
                if (this.selectedOptionsToFilter[i].filterItem.checked === false) {
                    this.selectedOptionsToFilter.splice(i, 1);
                }
            }

            if (this.selectedOptionsToFilter.length > 0) {
                this.search();
            }
            else {
                this.filterResult.emit(this.originalRecordSrc);
            }
        }
    }

    search() {
        let data: any[] = [];
        Object.assign(data, this.originalRecordSrc);
        this.source.forEach(diffColumn => {
            
            // selectedOptionsToFilter={filterItem, columnName}
            // Use diffColumn's filters
            var filterColumnsToBeSearchedForColumn = this.selectedOptionsToFilter.filter(item => { return item.columnName.includes(diffColumn.displayName) });
            var filterColumnValues: any[] = [];
            //console.log(`search: diffColumn(cn=${diffColumn.columnName}, dn=${diffColumn.displayName}, tn=${diffColumn.textName}, vn=${diffColumn.valueName}), ${filterColumnsToBeSearchedForColumn.length} filters`)
            //console.log("selectedOptionsToFilter", this.selectedOptionsToFilter)

            // May be IDs of checked filters
            filterColumnsToBeSearchedForColumn.forEach(item => {
                filterColumnValues.push(item.filterItem.value.toString());
            });

            if (filterColumnValues.length > 0) {
                //console.log("filterColumnValues", filterColumnValues)
                data = data.filter(item => diffColumn.filterFunc(item, diffColumn.columnName, filterColumnValues));
            }
        });
        this.filterResult.emit(data);
    }
}

