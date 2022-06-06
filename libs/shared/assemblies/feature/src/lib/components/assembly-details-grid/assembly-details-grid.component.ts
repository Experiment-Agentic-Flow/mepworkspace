import { Component, EventEmitter, Output, ViewChild } from '@angular/core';
import { AssembliesService } from '@hcworkspace/shared/assemblies/data-access';
import { createScrollOptions, MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';

import { AssemblyDetailsGridColumnDefinition } from './configuration/assembly-details-grid-column-definition';
import { AssemblyDetailsGridConfig } from './configuration/assembly-details-grid-config';

@Component({
  selector: 'mep-assembly-details-grid',
  templateUrl: './assembly-details-grid.component.html',
  styleUrls: ['./assembly-details-grid.component.scss'],
  providers: [AssemblyDetailsGridConfig, AssemblyDetailsGridColumnDefinition],
})
export class AssemblyDetailsGridComponent {
  @Output() validateAssembly = new EventEmitter<boolean>();
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  gridOptions: MEPGridOptions;

  constructor(private gridConfig: AssemblyDetailsGridConfig, private service: AssembliesService) {
    this.setupGridOptions();
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [];
    this.gridOptions.wordWrapEnabled = true;
    this.gridOptions.onRowValidating = this.onRowValidating;
    this.gridOptions.scrolling = createScrollOptions({
      showScrollbar: 'onHover',
      mode: 'virtual',
      rowRenderingMode: 'virtual',
    });

    this.gridOptions.dataSource = this.service.getAssemblyItems();
  }

  onRowValidating = (e)=> {
    this.validateAssembly.emit(e.isValid);
  }
}
