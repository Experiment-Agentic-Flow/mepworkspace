import { Component, Input, Output, EventEmitter } from "@angular/core";
import { FilterItem, FilterSource } from "../filter-conditions/filter-source";
import { TranslocoDirective } from "@jsverse/transloco";
import { InnerFilterComponent } from "../inner-filter.component/inner-filter.component";
import { SecondaryButtonComponent } from "../../buttons/secondary-button/secondary-button.component";
import { PrimaryButtonComponent } from "../../buttons/primary-button/primary-button.component";

@Component({
    selector: "filter-combobox",
    templateUrl: "./filter-combobox-component.html",
    styleUrls: [
        "./filter-combobox-component.css"
    ],
    imports: [TranslocoDirective, InnerFilterComponent, SecondaryButtonComponent, PrimaryButtonComponent]
})
export class FilterComboBoxComponent {

    @Input() id: string;
    @Input() filterSource: FilterSource;
    @Input() selectedOptionsToFilter: any[] = new Array();
    @Output() searchFilter = new EventEmitter();
    @Output() clearFilter = new EventEmitter<string>();
    // Fix MEPTW-1392: Backup for checked items to be used in next dropdown
    private backupItems: string[];
    isActiveState = false;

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
        this.isActiveState = false;
        const elem = document.getElementById(`${this.id}-dropdown`);
        if (elem)
            elem.classList.remove('show');
    }

    openDropDown() {
        // Reset these but not condition
        //TODO
        //this.input = "";
        this.isActiveState = true;
        if (this.backupItems) {
            // MEPTW-2980 To Bring checked checkboxes value on top of the list
            this.filterSource.dispalySource.sort((x:FilterItem,y:FilterItem) => Number(y.checked) - Number(x.checked));
            // Apply backed up items
            const temp = this.filterSource.foundItems;
            temp.forEach(fi => fi.checked = false);

            this.backupItems.forEach(bi => {
                const fi = temp.firstOrDefault(ti => ti.value === bi);
                if (fi)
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
        this.closeDropdown();
    }
}
