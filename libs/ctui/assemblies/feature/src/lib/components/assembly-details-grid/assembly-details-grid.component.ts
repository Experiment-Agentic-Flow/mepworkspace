import { AssemblyDetailsGridConfig } from './configuration/assembly-details-grid-config';
import { Component, OnInit, ViewChild } from '@angular/core';
import { createScrollOptions, MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { AssemblyDetailsGridColumnDefinition } from './configuration/assembly-details-grid-column-definition';

@Component({
  selector: 'mep-assembly-details-grid',
  templateUrl: './assembly-details-grid.component.html',
  styleUrls: ['./assembly-details-grid.component.scss'],
  providers: [AssemblyDetailsGridConfig, AssemblyDetailsGridColumnDefinition],
})
export class AssemblyDetailsGridComponent implements OnInit {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  gridOptions: MEPGridOptions;

  constructor(private gridConfig: AssemblyDetailsGridConfig) {
    this.setupGridOptions();
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [];
    this.gridOptions.scrolling = createScrollOptions({
      showScrollbar: 'onHover',
      columnRenderingMode: 'virtual',
    });

    this.gridOptions.dataSource = [
      {
        itemDescription: 'Item description',
        size: '1/2',
        base: 'Cnt',
        qty: 10,
      },
    ];
  }
  ngOnInit() {}
}
