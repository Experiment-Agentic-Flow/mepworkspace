
import { EstimateLineItem } from './../../../../../../../data-models/estimate-models/src/lib/models/estimate-takeoff/estimate-line-item';
import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import DataSource from 'devextreme/data/data_source';
import { TakeoffItemToReplaceGridColumnDefinition } from './configuration/takeoff-item-to-replace-grid-column-definition';
import { TakeoffItemToReplaceGridConfig } from './configuration/takeoff-item-to-replace-grid.config';
import ArrayStore from 'devextreme/data/array_store';


@Component({
  selector: 'mep-takeoff-item-to-replace-grid',
  templateUrl: './takeoff-item-to-replace-grid.component.html',
  styleUrls: ['./takeoff-item-to-replace-grid.component.scss'],
  providers: [TakeoffItemToReplaceGridConfig, TakeoffItemToReplaceGridColumnDefinition],
})
export class TakeoffItemToReplaceGridComponent implements OnInit {
  gridOptions: MEPGridOptions;

  dataSource: DataSource;
  // replaceSelectedRowClicked;
  @Input() itemToReplace: EstimateLineItem;

  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  constructor(private gridConfig: TakeoffItemToReplaceGridConfig) {
    this.gridOptions = this.gridConfig.options;

  }

  ngOnInit(): void {
    this.dataSource = new DataSource({
      store: new ArrayStore({
        key: 'id',
        data: [this.itemToReplace],
      }),
    });
    this.gridOptions.dataSource = this.dataSource;
  }
}
