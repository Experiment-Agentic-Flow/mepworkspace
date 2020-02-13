import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { ItemDto } from 'apps/twineui/src/app/dto/item';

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
}
