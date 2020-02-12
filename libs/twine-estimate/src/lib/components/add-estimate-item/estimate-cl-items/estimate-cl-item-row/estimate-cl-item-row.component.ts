import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { LibraryDataVM } from '../../../../../../../../apps/twineui/src/app/viewModel/librarydata';

@Component({
  selector: 'hcworkspace-estimate-cl-item-row',
  templateUrl: './estimate-cl-item-row.component.html',
  styleUrls: ['./estimate-cl-item-row.component.scss']
})
export class EstimateClItemRowComponent implements OnInit {
  // TODO
  @Input() item: any;
  @Output() selectedItem = new EventEmitter<any>();
  // preventSingleClick = false;
  // timer: any;
  // delay: Number;

  constructor() {}

  ngOnInit() {}

  selectedItems() {
    this.selectedItem.emit(this);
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
