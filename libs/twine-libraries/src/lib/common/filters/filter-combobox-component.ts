import { Component, Input, Output, EventEmitter } from "@angular/core";
import { FilterSource, FilterItem } from "./filter-source";
import * as fc from "./filter-conditions"
import { Key } from '@grapecity/wijmo';

@Component({
    selector: "filter-combobox",
    templateUrl: "./filter-combobox-component.html",
    styleUrls: [
        "./filter-combobox-component.css"
    ]
})
export class FilterComboBoxComponent {

    @Input() id: string;
    @Input() filterSource: FilterSource;
    @Input() selectedOptionsToFilter: any[] = new Array();
    @Output() searchFilter = new EventEmitter();
    @Output() clearFilter = new EventEmitter<string>();

    showFilterOptions = false;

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

        if (!this.filterSource.useCondition)
            return;

        const keys = Object.keys(fc.filterConditionInfos);
        const none = keys[0];
        let condInfo = fc.filterConditionInfos[none];
        this.conditions.push({id: none, name: condInfo.text});

        // Add 2 nullables if applicable
        if (this.filterSource.isDataNullable){
            [1, 2].forEach(ix => {
                let key = keys[ix];
                condInfo = fc.filterConditionInfos[key];
                this.conditions.push({id: key, name: condInfo.text});
            });
        }

        // Then mine
        for (let key in fc.filterConditionInfos){
            condInfo = fc.filterConditionInfos[key];
            if (condInfo.dataType == this.filterSource.dataType){
                this.conditions.push({id: key, name: condInfo.text});
            }
        }
        
        this.selectedConditionId = none;
        this.createCondition(none);
    }

    // Any custom check boxes clicked?
    private ccbClicked = false;

    filterChecked(filter: FilterItem) {
        filter.checked = !filter.checked;
        this.ccbClicked = true;

        if(!this.selectedOptionsToFilter){
            this.selectedOptionsToFilter = [];
        }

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

    onKeyUpFilterChecked(event: KeyboardEvent, filter: FilterItem) {
        if (event.keyCode == Key.Enter || event.keyCode == Key.Space) {
            this.filterChecked(filter);
        }
    }

    /* What is it for?
    searchfunction(x: any, filter: FilterItem) {
        return x.filterItem.value.toString().trim() == filter.value.toString().trim() && x.columnName === this.filterSource.displayName;
    }*/

    onExpandCollapseClick() {
        this.showFilterOptions = !this.showFilterOptions;
    }

    onKeyDownValue(event: KeyboardEvent) {
        if (event.keyCode == Key.Enter || event.keyCode == Key.Space) {
            this.onExpandCollapseClick();
        }
    }

    filterData() {
        this.searchFilter.emit();
        this.closeDropdown();
        // Commit checked items to backup
        this.backupItems.clear();
        this.filterSource.foundItems.forEach(fi => {
            if (fi.checked) this.backupItems.push(fi.value);
        });
    }

    private closeDropdown(){
        const elem = document.getElementById(`${this.id}-dropdown`);
        if (elem)
            elem.classList.remove('show');
    }

    // Select all in foundItems
    onKeyDownSelectAll(event: KeyboardEvent) {
        if (event.keyCode == Key.Enter || event.keyCode == Key.Space) {
            this.selectAll();
        }
    }

    selectAll(){
        this.filterSource.foundItems.forEach(filter => {
            filter.checked = true;
            if (!this.selectedOptionsToFilter.any(so => so.filterItem.value == filter.value))
                this.selectedOptionsToFilter.push({ filterItem: filter, columnName: this.filterSource.displayName });
        });
        this.ccbClicked = true;
    }

    // It just clears all checked in foundItems (and doesn't search)
    onKeyDownClear(event: KeyboardEvent) {
        if (event.keyCode == Key.Enter || event.keyCode == Key.Space) {
            this.clearFilterOption();
        }
    }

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
        // Reset these but not condition
        this.input = "";

        if (this.backupItems) {
            // Apply backed up items
            let temp = this.filterSource.foundItems;
            temp.forEach(fi => fi.checked = false);

            this.backupItems.forEach(bi => {
                let fi = temp.mustFind(ti => ti.value == bi);
                fi.checked = true;
            });
        } else {
            // Backup
            this.backupItems = [];
            this.filterSource.foundItems.forEach(fi => this.backupItems.push(fi.value));
        }

        setTimeout(() => {
            const elem = document.getElementById(`${this.id}-value-input`) as HTMLInputElement;
            if (elem)
                elem.focus();
        }, 250);
    }

    onClickEvent(event: MouseEvent) {
        event.stopPropagation();
    }

    cancelFilter() {
        this.clearFilter.emit(this.filterSource.displayName);
        this.closeDropdown();
        // Clear backup
        this.backupItems = [];
    }

    setClearAndFocus() {
        this.clearSearch();
        // Input has focus when clicking clear, so give time for focusout to finish
        setTimeout(() => {
            const elem = document.getElementById(`${this.id}-value-input`) as HTMLInputElement;
            if (elem) elem.focus()
        }, 250);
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

    onKeyDownCond(event: KeyboardEvent) {
        if (event.keyCode == Key.Enter || event.keyCode == Key.Space) {
            this.toggleCondition();
        }
    }

    onComboChanged(selected: { id: string, name: string }){
        this.selectedConditionId = selected.id;
        this.createCondition(selected.id);
    }

    private createCondition(key: string){
        const info = fc.filterConditionInfos[key];
        this.filterSource.condition = info.factory();
    }
    // End of Filter by Condition

    get okDisabled(){
        return this.filterSource.filterCount == 0 || this.filterSource.useCondition && !this.filterSource.condition.hasInputs;
    }

    // Fix MEPTW-1392: Backup for checked items to be used in next dropdown
    private backupItems: string[];
}
