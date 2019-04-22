import { Component, Input, Output, EventEmitter, HostListener, AfterViewInit } from "@angular/core";
import { FilterComponent } from "../../common/components/FilterComponent";


class FilterItem {
    value: string;
    text: string;
    checked = false;
}

@Component({
    selector: "filter-combobox",
    templateUrl: "./FilterComboBoxComponent.html",
    styleUrls: [
        "./FilterComboBoxComponent.css"
    ]
})
export class FilterComboBoxComponent implements AfterViewInit{

    @Input() id: any;
    @Input() source: any;
    @Input() displayColumnName: string;
    dispalySource: FilterItem[] = [];
    selectAllCheckbox: boolean = false;
    @Input() selectedOptionsToFilter: any[] = new Array();
    showFilterOptions: boolean;
    @Input() recordSource: any[];
    @Output() searchFilter = new EventEmitter();
    @Output() clearFilter = new EventEmitter<any>();
    hideFilter = false;
    hideFilterChange = new EventEmitter();

    constructor() {
        this.showFilterOptions = false;
    }

    ngOnInit() {

        this.source.forEach(item => {
            const filter = new FilterItem();
            filter.value = item.id;
            filter.text = item.name;
            this.dispalySource.push(filter);
        });

    }

    get filterCount(): number {
        const fCount = this.dispalySource.filter(filter => filter.checked == true);
        return fCount.length;
    }

    // Any custom check boxes clicked?
    private ccbClicked = false;

    filterChecked(filter: FilterItem) {
        filter.checked = !filter.checked;
        this.ccbClicked = true;

        if (filter.checked) {
            this.selectedOptionsToFilter.push({ filterItem: filter, columnName: this.displayColumnName });
        }
        else {
            for (var i = 0; i <= this.selectedOptionsToFilter.length - 1; i++) {
                if (this.selectedOptionsToFilter[i].filterItem.checked ===false) {
                    this.selectedOptionsToFilter.splice(i, 1);
                    break;
                }
            }
        }
    }

    searchfunction(x: any, filter: FilterItem) {
        return x.filterItem.value.toString().trim() == filter.value.toString().trim() && x.columnName === this.displayColumnName;
    }

    onExpandCollapseClick() {
        this.showFilterOptions = !this.showFilterOptions;
    }

    filterData() {
        this.searchFilter.emit();
        this.hideFilter = false;
    }

    clearFilterOption() {
        this.clearFilter.emit(this.displayColumnName);
    }

    // This handler is needed since custom-checkbox uses span in place of checkbox, and Bootstrap 4 treats clicking on the span as clicking outside the checkbox, hence closing the dropdown
    onClick(event: MouseEvent) {
        if (this.ccbClicked) {
            // Stop the event to keep dropdown showing
            // TODO: Don't do it for single select
            event.stopPropagation();
            // Clear it for next click
            this.ccbClicked = false;
            event.preventDefault();
        }
    }

    openDropDown(event: MouseEvent) {
        this.hideFilter = !this.hideFilter;
    }

    onClickEvent(event: MouseEvent) {
        event.stopPropagation();
    }

    cancelFilter() {
        this.hideFilter = false;
        this.clearFilterOption();
        this.hideFilterChange.emit(this.hideFilter);        
    }

    ngAfterViewInit() {
        this.divCombo = Object.throwIfUndefined(document.getElementById(`${this.id}`));
        this.divComboItems = Object.throwIfUndefined(document.getElementById(`${this.id}`));

    }

    private divCombo: HTMLElement;
    private divComboItems: HTMLElement;

    @HostListener("document:click", ["$event"])
    private onDocClick(event: MouseEvent) {
        if (this.hideFilter) {
            const r0 = this.divCombo.getBoundingClientRect();
            const r1 = this.divComboItems.getBoundingClientRect();

            if (event.clientX > r1.right || event.clientX < r1.left || event.clientY > r1.bottom || event.clientY < r0.top)
                this.hideFilter = false;
        }
    }
}
