import { Component, Input, Output, EventEmitter, SimpleChanges } from "@angular/core";
import { IFilterComponent, FilterSource} from './filter-source'
import * as fc from "./filter-conditions"
import { TranslocoService } from '@ngneat/transloco';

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

    constructor(private readonly translation: TranslocoService) {}

    ngOnChanges(changes: SimpleChanges){
        if (changes["source"] && changes["source"].currentValue){
            changes["source"].currentValue.forEach((fs: FilterSource) => fs.filterComponent = this);
        }
    }

    ngOnInit() {
        this.originalRecordSrc = Object.assign([], this.recordSrc);

        const values = Object.values(fc.FilterConditionTypes);
        for (let i = 0; i < values.length / 2; i++){
            let value = values[i];
            let text = this.translation.translate(`filter.FCT_${value}`);
            fc.filterConditionInfos[value].text = text;
        }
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
                data = data.filter(item => diffColumn.filterFunc(item, diffColumn.columnName, filterColumnValues, diffColumn.condition));
            }
        });
        this.filterResult.emit(data);
    }
}

