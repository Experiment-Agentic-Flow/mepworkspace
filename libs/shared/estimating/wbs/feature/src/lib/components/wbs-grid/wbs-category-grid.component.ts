import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MEPGridOptions, SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-wbs-category-grid',
  templateUrl: './wbs-category-grid.component.html',
  styleUrls: ['./wbs-category-grid.component.scss'],
  standalone: true,
  imports: [CommonModule, SharedUserInterfaceMepGridModule],
})
export class WbsCategoryGridComponent implements OnInit {
  @Input() gridOptions: MEPGridOptions;
  @Output() rowDblClickEvent = new EventEmitter<string>;

  constructor() {}

  ngOnInit() {
    this.gridOptions.onRowDblClick = this.onRowDblClick;
    this.gridOptions.scrolling.showScrollbar = 'onHover';
  }

  onRowDblClick = (event) => {
    if (event == null || event.data == null) {
      return;
    }
    this.rowDblClickEvent.emit(event.data);
  }
}
