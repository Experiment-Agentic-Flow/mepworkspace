import { Component, EventEmitter, Input, OnInit, Output, ChangeDetectionStrategy } from '@angular/core';

import { MEPGridOptions, SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-wbs-category-grid',
  templateUrl: './wbs-category-grid.component.html',
  styleUrls: ['./wbs-category-grid.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [SharedUserInterfaceMepGridModule],
})
export class WbsCategoryGridComponent implements OnInit {
  @Input() gridOptions: MEPGridOptions;
  @Output() rowClickEvent = new EventEmitter<string>();

  constructor() {}

  ngOnInit() {
    this.gridOptions.onRowClick = this.onRowClick;
    this.gridOptions.scrolling.showScrollbar = 'onHover';
  }

  onRowClick = (event) => {
    if (event == null || event.data == null) {
      return;
    }
    this.rowClickEvent.emit(event.data);
  };
}
