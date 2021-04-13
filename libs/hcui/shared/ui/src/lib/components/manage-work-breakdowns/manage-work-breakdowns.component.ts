import { Component, Input, Output, EventEmitter, OnInit, OnChanges } from '@angular/core';
import { WbsNode } from '@hcworkspace/data-models/estimate-models';
import DataSource from 'devextreme/data/data_source';
import { createColumnOptions } from '../mep-grid/options/column-options';
import { createGridOptions, MEPGridOptions } from '../mep-grid/options/grid-options';
import ArrayStore from 'devextreme/data/array_store';

@Component({
  selector: 'mep-manage-work-breakdowns',
  templateUrl: './manage-work-breakdowns.component.html',
  styleUrls: ['./manage-work-breakdowns.component.scss'],
})
export class ManageWorkBreakdownsComponent implements OnInit, OnChanges {
  @Input() isSliderOpened: boolean;
  @Input() wbsNodes: WbsNode[];
  @Input('panelHeight') public panelHeight: string = null;
  @Input('panelTopPosition') public panelTopPosition: string = null;
  @Input() showBusy: boolean;

  @Output() cancelManageWbs = new EventEmitter();

  tagName = createColumnOptions({
    dataField: 'nodeName',
    cssClass: 'read-only-cell',
    caption: 'Tag name',
  });
  gridOptions: MEPGridOptions = createGridOptions({
    columns: [this.tagName],
  });

  dataSource: DataSource;

  constructor() {}

  ngOnChanges() {
    this.updateDataSource();
  }

  ngOnInit() {
    this.updateDataSource();
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.editing.mode = 'cell';
  }

  onCancel() {
    this.cancelManageWbs.emit();
  }

  updateDataSource() {
    this.dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: this.wbsNodes,
      }),
    });
    this.gridOptions.dataSource = this.dataSource;
  }
}
