import { Component, OnInit, Input, Output, EventEmitter, ViewChild, ElementRef } from '@angular/core';
import { Key } from 'wijmo/wijmo';
import { EstimateTakeOffItem } from '../add-estimate-item';

@Component({
  selector: 'hcworkspace-takeoff-items',
  templateUrl: './takeoff-items.component.html',
  styleUrls: ['./takeoff-items.component.scss']
})
export class TakeoffItemsComponent implements OnInit {

  @ViewChild('estimateTakeOffItem', { static: false })
  set setTakeOffItem(value: ElementRef) {
    this.item.divElement = value;
  }

  @Input() item: EstimateTakeOffItem;
  @Output() takeOffItemRemoveEvent = new EventEmitter<EstimateTakeOffItem>();

  focused = false;

  constructor() { }

  ngOnInit() {
  }

  removeTakeOffItem(item: EstimateTakeOffItem) {
    this.takeOffItemRemoveEvent.emit(item);
  }

  onKeyupRemoveTakeoffItems(event: KeyboardEvent, item: EstimateTakeOffItem) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.removeTakeOffItem(item);
      event.preventDefault();
      event.stopPropagation();
    }
  }

  onKeyupDeleteTakeoffItems(event: KeyboardEvent, item: EstimateTakeOffItem) {
    if (event.keyCode === Key.Delete) {
      this.removeTakeOffItem(item);
      event.preventDefault();
      event.stopPropagation();
    }
  }
}
