import { Component, Input, Output, EventEmitter } from "@angular/core";

export class FilterSource {
    source: any[];
    columnName: string;
    displayName: string;
    // Property name of text display
    textName = "name";
}

@Component({
    selector: "filters",
    templateUrl: "./filter-component.html",
    styleUrls: [
        "./filter-component.css"
    ]
})
export class FilterComponent {

    @Input() recordSrc: any[];
    @Input() source: FilterSource[];
    @Input() selectedOptionsToFilter: any[];
    @Output() filterResult = new EventEmitter<any>();

    originalRecordSrc: any[];

    ngOnInit() {
        this.originalRecordSrc = Object.assign([], this.recordSrc);
    }

    get hasFilters(): boolean {

        if (this.selectedOptionsToFilter && this.selectedOptionsToFilter.length > 0) {
            return true;
        } else {
            return false;
        }
    }

    clearFilters(filterColumnName: any) {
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

            if (this.selectedOptionsToFilter.length >0) {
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
            var filterColumnsToBeSearchedForColumn = this.selectedOptionsToFilter.filter(item => { return item.columnName.includes(diffColumn.displayName) });
            var filterColumnValues: any[] = [];

            filterColumnsToBeSearchedForColumn.forEach(item => {
                filterColumnValues.push(item.filterItem.value.toString());
            });

            if (filterColumnValues.length > 0) {
                data = data.filter(function (item) {
                    if (item[diffColumn.columnName]) {
                        if (item["id"]) {
                            return filterColumnValues.includes(item["id"].toString());
                        }
                        else {
                            const prop = item[diffColumn.columnName];
                            return filterColumnValues.includes(prop.toString());
                        }
                    }
                    else {
                        return false;
                    }
                });
            }
        });
        // TODO: Remove
        console.log("data", data)
        this.filterResult.emit(data);
    }   
}

