import { Component, Input, Output, EventEmitter, HostListener, AfterViewInit } from "@angular/core";
import { FilterSource, FilterItem } from "./filter-source";
import * as fc from "./filter-conditions"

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
    @Output() searchFilter = new EventEmitter();
    @Output() clearFilter = new EventEmitter<string>();

    showFilterOptions = false;
    hideFilter = false;

    showFilterCondition = true;
    // These can be in FS tied to prop type
    condition = new fc.NoneCondition();
    conditions: {id: string, name: string}[] = [];
    selectedConditionId: string;

    // Input to find items
    private _input = "";
    get input(){ return this._input; }
    set input(value: string){
        if (value.length > 0)
            value = value.trim();
        if (value.length === 0) {
            if (this.filterSource.foundItems.length > 0)
                this.clearSearch();
            return;
        }

        this._input = value;
        this.filterSource.findItems(value.toLocaleLowerCase());
    }

    ngOnInit() {
        this.filterSource.initDisplaySource();
        // Check all boxes by default
        this.filterSource.dispalySource.forEach(f => this.filterChecked(f));

        for (let key in fc.filterConditionTexts){
            // TODO: Dividers
            this.conditions.push({id: key, name: fc.filterConditionTexts[key]});
        }
        
        this.selectedConditionId = this.conditions[0].id;
        this.createCondition(fc.FilterConditionTypes.None);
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

    /* What is it for?
    searchfunction(x: any, filter: FilterItem) {
        return x.filterItem.value.toString().trim() == filter.value.toString().trim() && x.columnName === this.filterSource.displayName;
    }*/

    onExpandCollapseClick() {
        this.showFilterOptions = !this.showFilterOptions;
    }

    filterData() {
        this.searchFilter.emit();
        this.hideFilter = false;
    }

    // Select all in foundItems
    selectAll(){
        this.filterSource.foundItems.forEach(filter => {
            filter.checked = true;
            if (!this.selectedOptionsToFilter.any(so => so.filterItem.value == filter.value))
                this.selectedOptionsToFilter.push({ filterItem: filter, columnName: this.filterSource.displayName });
        });
        this.ccbClicked = true;
    }

    // It just clears all checked in foundItems (and doesn't search)
    clearFilterOption() {
        this.filterSource.foundItems.forEach(i => {
            if (i.checked)
                this.filterChecked(i);
        });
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

    openDropDown() {
        if (!this.hideFilter){
            this.input = "";
            setTimeout(() => {
                const elem = document.getElementById("value-input") as HTMLInputElement;
                if (elem)
                    elem.focus();
            }, 250);
        }
            
        this.hideFilter = !this.hideFilter;
    }

    onClickEvent(event: MouseEvent) {
        event.stopPropagation();
    }

    cancelFilter() {
        this.hideFilter = false;
        this.clearFilter.emit(this.filterSource.displayName);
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
        this.filterSource.dispalySource.forEach(i => i.found = true);
    }

    // Filter by Condition
    toggleCondition() {
        this.showFilterCondition = !this.showFilterCondition;
    }

    onComboChanged(selected: { id: string, name: string }){
        this.selectedConditionId = selected.id;
        const values = Object.values(fc.FilterConditionTypes);
        const type = values.indexOf(selected.id) as fc.FilterConditionTypes;
        this.createCondition(type);
    }

    private createCondition(type: fc.FilterConditionTypes){
        switch (type){
            case fc.FilterConditionTypes.None:
                this.filterSource.condition = new fc.NoneCondition();
                break;
            case fc.FilterConditionTypes.IsEmpty:
                this.filterSource.condition = new fc.EmptyCondition();
                break;
            case fc.FilterConditionTypes.NotEmpty:
                this.filterSource.condition = new fc.NotEmptyCondition();
                break;
            case fc.FilterConditionTypes.Contain:
                this.filterSource.condition = new fc.ContainCondition();
                break;
            case fc.FilterConditionTypes.DateIs:
                this.filterSource.condition = new fc.DateIsCondition();
                break;
            case fc.FilterConditionTypes.Greater:
                this.filterSource.condition = new fc.GreaterCondition();
                break;
            case fc.FilterConditionTypes.IsBetween:
                this.filterSource.condition = new fc.IsBetweenCondition();
                break;
        }

        //console.log("created", this.filterSource.condition)
    }
    // End of Filter by Condition
}
