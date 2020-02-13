import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { LibraryDataVM } from '../../../../../../../../apps/twineui/src/app/viewModel/librarydata';
import { ItemDto } from 'apps/twineui/src/app/dto/item';
import { Key } from 'wijmo/wijmo';

@Component({
  selector: 'hcworkspace-estimate-cl-item-row',
  templateUrl: './estimate-cl-item-row.component.html',
  styleUrls: ['./estimate-cl-item-row.component.scss']
})
export class EstimateClItemRowComponent implements OnInit {
  @Input() item: ItemDto;
  @Output() selectedItem = new EventEmitter<any>();
  // preventSingleClick = false;
  // timer: any;
  // delay: Number;

  constructor() { }

  ngOnInit() { }

  selectedItems() {
    this.selectedItem.emit(this);
  }

  onKeyupSelectedItems(event: KeyboardEvent) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      this.selectedItems();
    }
  }

  // singleClick(event) {
  //   this.preventSingleClick = false;
  //   const delay = 200;
  //   this.timer = setTimeout(() => {
  //     if (!this.preventSingleClick) {
  //       //Navigate on single click
  //     }
  //   }, delay);
  // }

  // doubleClick(event) {
  //   this.preventSingleClick = true;
  //   clearTimeout(this.timer);
  //   //Navigate on double click
  // }
}
