import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { ItemDto } from 'apps/twineui/src/app/dto/item';
import { Key } from 'wijmo/wijmo';

@Component({
  selector: 'hcworkspace-takeoff-items',
  templateUrl: './takeoff-items.component.html',
  styleUrls: ['./takeoff-items.component.scss']
})
export class TakeoffItemsComponent implements OnInit {

  @Input() item: ItemDto;
  @Output() takeOffItemRemoveEvent = new EventEmitter<ItemDto>();
  constructor() { }

  ngOnInit() {
  }

  removeTakeOffItem(item: ItemDto) {
    this.takeOffItemRemoveEvent.emit(item);
  }

  onKeyupRemoveTakeoffItems(event: KeyboardEvent, item: ItemDto) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.removeTakeOffItem(item);
      event.preventDefault();
      event.stopPropagation();
    }
  }

  onKeyupDeleteTakeoffItems(event: KeyboardEvent, item: ItemDto) {
    if (event.keyCode === Key.Delete) {
      this.removeTakeOffItem(item);
      event.preventDefault();
      event.stopPropagation();
    }
  }
}
