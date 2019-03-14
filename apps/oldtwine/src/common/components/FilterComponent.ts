import { Component, Input, Output, AfterViewInit, AfterContentChecked, EventEmitter, HostListener, OnChanges, SimpleChanges } from "@angular/core";
import { LocalizationManager } from "../../common/localization/LocalizationManager";
import { retry } from "rxjs/operators";
import { Key } from "wijmo/wijmo";
import { forEach } from "@angular/router/src/utils/collection";

export class FilterSource {
    source: any[];
    columnName: string;
    displayName: string;
}

@Component({
    selector: "filters",
    templateUrl: "./FilterComponent.html",
    styleUrls: [
        "./FilterComponent.css"
    ]
})
export class FilterComponent {

    @Input() recordSrc: any[];
    originalRecordSrc: any[];
    @Input() source: FilterSource[];
    @Input() selectedOptionsToFilter: any[];
    @Output() filterResult = new EventEmitter<any>();

    constructor() { }

    ngOnInit() {
        let i = 1;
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

            var filterColumnsToBeSearchedForColumn = this.selectedOptionsToFilter.filter(item => { return item.columnName.includes(diffColumn.displayName) });
            var filterColumnValues: any[] = [];

            filterColumnsToBeSearchedForColumn.forEach(item => {
                filterColumnValues.push(item.filterItem.value.toString());
            });

            if (filterColumnValues.length > 0) {
                data = data.filter(function (item) {
                    if (item[diffColumn.columnName]) {
                        if (item[diffColumn.columnName]["id"]) {
                            return filterColumnValues.includes(item[diffColumn.columnName]["id"].toString());
                        }
                        else {
                            return filterColumnValues.includes(item[diffColumn.columnName].toString());
                        }
                    }
                    else {
                        return false;
                    }
                });
            }
        });
        this.filterResult.emit(data);
    }   
}

