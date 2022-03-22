import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { Assemblie } from '@hcworkspace/ctui/assemblies/model';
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

  selectedFolderValue: Assemblie;
  @Input() set selectedFolder(value: Assemblie) {
    this.selectedFolderValue = value;
  }

  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  constructor(private gridConfig: AssembliesGridConfig) {
    this.setupGridOptions();
    this.setupDatasource();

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

  private setupDatasource() {
    // this.distributorManagementFacade.myDistributors$.pipe(takeUntil(this.unsubscribe)).subscribe((myDistributors) => {
    //   //this.gridOptions.dataSource = myDistributors;

    // });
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
}
