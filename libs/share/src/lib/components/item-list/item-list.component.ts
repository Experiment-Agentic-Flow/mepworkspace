import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'mep-item-list',
  templateUrl: './item-list.component.html',
  styleUrls: ['./item-list.component.scss']
})
export class ItemListComponent implements OnInit {
  @Input() listStyle: string; /* can only be 'card' or 'tile */
  @Input() items: any[];
  @Input() activeElement: string;
  @Input() title: string;
  @Input() cssClass: string = 'folder' || 'list';
  @Output() setActiveElement = new EventEmitter(); //emits an event with item.id when an item is selected
  constructor() {}

  ngOnInit() {}

  selectActiveElement = (selectedItemId: string) => this.setActiveElement.emit(selectedItemId);

  get isCardView() {
    return this.listStyle === 'card';
  }

  get isTileView() {
    return this.listStyle === 'tile';
  }
}
