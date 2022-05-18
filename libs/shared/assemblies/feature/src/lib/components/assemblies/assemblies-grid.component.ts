import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AssembliesService } from '@hcworkspace/shared/assemblies/data-access';
import { AssemblyFolder } from '@hcworkspace/shared/assemblies/model';
import { createScrollOptions, MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { AssembliesGridColumnDefinition } from './configuration/assemblies-grid-column-definition';
import { AssembliesGridConfig } from './configuration/assemblies-grid-config';

@Component({
  selector: 'mep-assemblies-grid',
  templateUrl: './assemblies-grid.component.html',
  styleUrls: ['./assemblies-grid.component.scss'],
  providers: [AssembliesGridConfig, AssembliesGridColumnDefinition],
})
export class AssembliesGridComponent implements OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();

  hasAssemblies = false;
  isSpinnerVisible = false;

  gridOptions: MEPGridOptions;
  selectedFolderValue: AssemblyFolder;

  @Input() set selectedFolder(value: AssemblyFolder) {

    if(value){
      this.selectedFolderValue = value;
      this.isSpinnerVisible = true;
      this.setupDataSource(this.selectedFolderValue.id);
    }
  }

  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  constructor(
    private gridConfig: AssembliesGridConfig,
    private assembliesService: AssembliesService,
    private router: Router
  ) {
    this.setupGridOptions();
  }

  setupDataSource(folderId) {
    this.assembliesService
      .getAssembliesGridDataSource(folderId)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((data) => {
        this.isSpinnerVisible = false;
        this.hasAssemblies = data?.length > 0;
        this.gridOptions.dataSource = data;
      });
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
    this.gridOptions.onRowDblClick = this.onRowDblClick;
  }

  onRowDblClick = (e) => {
    this.router.navigateByUrl(`/assembly-builder/${e.data.id}`);
  };

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
