import { Component, OnInit, Input, Output, EventEmitter, ContentChild, TemplateRef, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'mep-item-list',
  templateUrl: './item-list.component.html',
  styleUrls: ['./item-list.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class ItemListComponent implements OnInit {
  @Input() listStyle: string = 'card' || 'tile';
  @Input() iconClass: string; // any trimble icon suffix i.e ticons-folder = folder
  @Input() items: any[];
  @Input() selectedItem: any;
  @Input() title: string;
  @Input() displayName: string;
  @Output() selectedItemChanged = new EventEmitter(); //emits an event with item.id when an item is selected
  @ContentChild('itemIcon',{static: false}) iconTemplateRef: TemplateRef<any>; // look for a custom icon element provided by <ng-Template #itemIcon></ng-template>
  
  constructor() {
    this.iconClass = ''
  }

  ngOnInit() {}

  itemSelected = (selectedItem: any) => this.selectedItemChanged.emit(selectedItem);

  get isCardView() {
    return this.listStyle === 'card';
  }

  get isTileView() {
    return this.listStyle === 'tile';
  }
}
