import { Component, OnInit, ViewChild } from '@angular/core';
import {
  createScrollOptions,
  createSelectionOptions,
  MEPGridComponent,
  MEPGridOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { mockBomItemData } from './bom-grid-data.mock';
import { BomGridColumnDefinition } from './configuration/bom-grid-column-definition';
import { BomGridConfig } from './configuration/bom-grid.config';

@Component({
  selector: 'mep-cxui-bom-grid',
  templateUrl: './bom-grid.component.html',
  styleUrls: ['./bom-grid.component.scss'],
  providers: [BomGridConfig, BomGridColumnDefinition],
})
export class BomGridComponent implements OnInit {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  gridOptions: MEPGridOptions;
  constructor(private gridConfig: BomGridConfig) {}

  ngOnInit(): void {
    this.setupGridOptions();
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.width = '100%';
    this.gridOptions.scrolling = createScrollOptions({
      showScrollbar: 'onHover',
      mode: 'virtual',
      rowRenderingMode: 'virtual',
    });
    this.gridOptions.selection = createSelectionOptions({
      mode: 'multiple',
      showCheckBoxesMode: 'always',
      allowSelectAll: true,
    });
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.showColumnPicker = true;
    this.gridOptions.dataSource = mockBomItemData;
  }
}
