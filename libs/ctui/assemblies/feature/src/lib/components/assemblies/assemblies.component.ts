import { Component, OnInit, ViewChild } from '@angular/core';
import { createScrollOptions, MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { AssembliesGridColumnDefinition } from './configuration/assemblies-grid-column-definition';
import { AssembliesGridConfig } from './configuration/assemblies-grid-config';

@Component({
  selector: 'mep-assemblies',
  templateUrl: './assemblies.component.html',
  styleUrls: ['./assemblies.component.scss'],
  providers: [AssembliesGridConfig, AssembliesGridColumnDefinition],
})
export class AssembliesComponent implements OnInit {
  gridOptions: MEPGridOptions;

  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  constructor(private gridConfig: AssembliesGridConfig) {
    this.setupGridOptions();

    this.gridOptions.dataSource = [
      {
        description: 'test assembly description',
        creationDate: '55',
        ownerName: 'owner name',
        modificationDate: '85',
        modifiedBy: 'name',
      },
    ];
  }

  ngOnInit() {}

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [];
    this.gridOptions.scrolling = createScrollOptions({
      showScrollbar: 'onHover',
      columnRenderingMode: 'virtual',
    });
  }
}
