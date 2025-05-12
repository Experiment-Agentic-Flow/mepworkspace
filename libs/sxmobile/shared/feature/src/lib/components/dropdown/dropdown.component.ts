import { Component, EventEmitter, Input, Output } from "@angular/core";

@Component({
    selector: 'mep-dropdown',
    templateUrl: './dropdown.component.html',
    styleUrls: ['./dropdown.component.scss'],
})
export class DrowpdownComponent<T> {
    @Input() iconClass: any;
    @Input() items: T[] = [];
    @Input() displayText: keyof T; //property to display in the dropdown list
    @Input() buttonText: string;
    @Input() selectedItem: T;
    @Output() itemSelected = new EventEmitter<T>();
    @Output() onDropdownStateChange = new EventEmitter<boolean>();
    isOpen: boolean = false

    toggleDropdown() {
        this.isOpen = !this.isOpen;
        this.onDropdownStateChange.emit(this.isOpen);
    }

    selectItem(item: T){
        this.itemSelected.emit(item);
        this.isOpen = false;
    }
}