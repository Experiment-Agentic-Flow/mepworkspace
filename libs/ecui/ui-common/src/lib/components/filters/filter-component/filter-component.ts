import { Component, Input, Output, EventEmitter, SimpleChanges, OnInit, OnChanges, OnDestroy } from "@angular/core";
import { TranslocoService } from '@jsverse/transloco';
import { Subject } from 'rxjs';
import { takeUntil, filter } from 'rxjs/operators';
import { IFilterComponent, FilterSource, updateConditionTexts } from "../filter-conditions/filter-source";
import { NgFor } from "@angular/common";
import { FilterComboBoxComponent } from "../filter-combobox-component/filter-combobox-component";

@Component({
    selector: "filters",
    templateUrl: "./filter-component.html",
    styleUrls: [
        "./filter-component.css"
    ],
    imports: [NgFor, FilterComboBoxComponent]
})
export class FilterComponent implements IFilterComponent, OnChanges, OnInit, OnDestroy {

    @Input() recordSrc: any[];
    @Input() source: FilterSource[];
    // Input from CL only; TODO: Remove in future?
    @Input() selectedOptionsToFilter: any[];
    @Output() filterResult = new EventEmitter<any>();

    // Can't remove it since UsersComponent uses activeUsers as filtered view
    originalRecordSrc: any[];
    private unsubscribe = new Subject<void>();

    constructor(private readonly translation: TranslocoService) {
        // Received when languange changes, data is just the language like en-US
        this.translation.langChanges$.pipe(takeUntil(this.unsubscribe)).subscribe(() => updateConditionTexts(this.translation));

        // Received after language changes, # of languages, e.g. nl then en-US after switching to nl from en (in AppComp)
        this.translation.events$
            .pipe(filter(e => e.type === 'translationLoadSuccess'))
            .pipe(takeUntil(this.unsubscribe))
            .subscribe(() => updateConditionTexts(this.translation));
    }

    ngOnChanges(changes: SimpleChanges) {
        if (changes["source"] && changes["source"].currentValue) {
            changes["source"].currentValue.forEach((fs: FilterSource) => fs.filterComponent = this);
        }
    }

    ngOnInit() {
        this.originalRecordSrc = Object.assign([], this.recordSrc);
        updateConditionTexts(this.translation);
    }

    ngOnDestroy(){
        // Clear result
        this.filterResult.emit(this.originalRecordSrc);
    }

    clearFilters(filterColumnName: string) {
        const columnFilterToBeCleared = this.selectedOptionsToFilter.filter(x => x.columnName === filterColumnName);
        if (columnFilterToBeCleared && columnFilterToBeCleared.length > 0) {
            columnFilterToBeCleared.forEach(item => {
                item.filterItem.checked = false;
            });
            for (let i = this.selectedOptionsToFilter.length - 1; i >= 0; --i) {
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
            const filterColumnsToBeSearchedForColumn = this.selectedOptionsToFilter.filter(item => item.columnName.includes(diffColumn.displayName) );
            const filterColumnValues: any[] = [];
            //console.log(`search: diffColumn(cn=${diffColumn.columnName}, dn=${diffColumn.displayName}, tn=${diffColumn.textName}, vn=${diffColumn.valueName}), ${filterColumnsToBeSearchedForColumn.length} filters`)
            //console.log("selectedOptionsToFilter", this.selectedOptionsToFilter)

            // May be IDs of checked filters
            filterColumnsToBeSearchedForColumn.forEach(item => {
                filterColumnValues.push(item.filterItem.value.toString());
            });

            if (filterColumnValues.length > 0) {
                //console.log("filterColumnValues", filterColumnValues)
                // This is AND by default
                // TODO: Handle OR
                data = data.filter(item => diffColumn.filterFunc(item, diffColumn.columnName, filterColumnValues, diffColumn.condition));
            }
        });
        this.filterResult.emit(data);
    }
}

