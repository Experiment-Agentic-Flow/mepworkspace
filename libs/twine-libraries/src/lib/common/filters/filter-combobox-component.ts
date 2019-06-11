import { Component, Input, Output, EventEmitter, HostListener, AfterViewInit } from "@angular/core";
import { FilterSource, FilterItem } from "./filter-component";

@Component({
    selector: "filter-combobox",
    templateUrl: "./filter-combobox-component.html",
    styleUrls: [
        "./filter-combobox-component.css"
    ]
})
export class FilterComboBoxComponent implements AfterViewInit{

    @Input() id: string;
    @Input() filterSource: FilterSource;
    @Input() selectedOptionsToFilter: any[] = new Array();    
    @Input() recordSource: any[];
    @Output() searchFilter = new EventEmitter();
    @Output() clearFilter = new EventEmitter<any>();

    dispalySource: FilterItem[] = [];
    selectAllCheckbox: boolean = false;
    showFilterOptions = false;
    hideFilter = false;
    hideFilterChange = new EventEmitter();

    // Input to find items
    private _input = "";
    get input(){ return this._input; }
    set input(value: string){
        if (value.length > 0)
            value = value.trim();
        if (value.length === 0) {
            if (this.foundItems.length > 0)
                this.clearSearch();
            return;
        }

        this._input = value;
        this.findItems();
    }

    // Found items
    get foundItems(){
        return this.dispalySource.filter(i => i.found);
    }

    ngOnInit() {
        this.filterSource.source.forEach(item => this.dispalySource.push(this.filterSource.toFilterItem(item)));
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
            this.selectedOptionsToFilter.push({ filterItem: filter, columnName: this.filterSource.displayName });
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

    // What for?
    searchfunction(x: any, filter: FilterItem) {
        return x.filterItem.value.toString().trim() == filter.value.toString().trim() && x.columnName === this.filterSource.displayName;
    }

    onExpandCollapseClick() {
        this.showFilterOptions = !this.showFilterOptions;
    }

    filterData() {
        this.searchFilter.emit();
        this.hideFilter = false;
    }

    // Select all in foundItems
    selectAll(){
        this.foundItems.forEach(filter => {
            filter.checked = true;
            if (!this.selectedOptionsToFilter.any(so => so.filterItem.value == filter.value))
                this.selectedOptionsToFilter.push({ filterItem: filter, columnName: this.filterSource.displayName });
        });
        this.ccbClicked = true;
    }

    clearFilterOption() {
        this.clearFilter.emit(this.filterSource.displayName);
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

    setClearAndFocus() {
        this.clearSearch();
        // Input has focus when clicking clear, so give time for focusout to finish
        setTimeout(() => (document.getElementById("value-input") as HTMLInputElement).focus(), 250);
    }

    // Clear checked IN dispalySource
    clearSearch() {
        this._input = "";
        this.dispalySource.forEach(i => i.found = true);
    }

    private findItems(){
        const li = this._input.toLocaleLowerCase();
        this.dispalySource.forEach(i => {
            i.found = i.text.toLocaleLowerCase().indexOf(li) > -1;
        });
    }
}
