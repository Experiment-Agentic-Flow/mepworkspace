import { AfterContentChecked, Component, Input, OnChanges, SimpleChanges, Output, EventEmitter } from "@angular/core";

/**
 * Represents a data source that maintains a current selected item.
 */
@Component({
    selector: "selected-item-data-source",
    template: ""
})
export class SelectedItemDataSourceComponent implements OnChanges {

    ngOnChanges(changes: SimpleChanges) {
        
        if(changes.selectedItem)
            this.itemSelected.emit(this.selectedItem);

        if(changes.items && (!changes.items.currentValue || !changes.items.currentValue.any(i => i === this.selectedItem))) {            
            this.selectedItem = undefined;
            this.itemSelected.emit(undefined);
        }
    }

    @Input() selectedItem: any | undefined;
    @Input() items: any;

    @Output() readonly itemSelected = new EventEmitter<any>();
}