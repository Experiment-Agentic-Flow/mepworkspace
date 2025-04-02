import { Component, EventEmitter, Input, Output } from "@angular/core";

@Component({
    selector: 'mep-checkmark-list-item',
    templateUrl: './checkmark-list-item.component.html',
    styleUrl: './checkmark-list-item.component.scss',
})
export class CheckmarkListItemComponent {
    @Input() item: any;
    @Input() selectedItem: any;
    @Input() displayText: string;
    @Output() itemSelected = new EventEmitter<any>();

    onItemSelect(){
        this.itemSelected.emit(this.item);
    }
}