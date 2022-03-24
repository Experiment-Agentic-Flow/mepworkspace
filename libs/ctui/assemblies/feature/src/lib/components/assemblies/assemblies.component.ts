import { Subject } from 'rxjs';
import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { AssembliesService } from '@hcworkspace/ctui/assemblies/data-access';
import { AssemblyFolder } from '@hcworkspace/ctui/assemblies/model';
import { createScrollOptions, MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { takeUntil } from 'rxjs/operators';
import { AssembliesGridColumnDefinition } from './configuration/assemblies-grid-column-definition';
import { AssembliesGridConfig } from './configuration/assemblies-grid-config';

@Component({
  selector: 'mep-assemblies',
  templateUrl: './assemblies.component.html',
  styleUrls: ['./assemblies.component.scss'],
  providers: [AssembliesGridConfig, AssembliesGridColumnDefinition],
})
export class AssembliesComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();

  gridOptions: MEPGridOptions;
  selectedFolderValue: AssemblyFolder;

  @Input() set selectedFolder(value: AssemblyFolder) {
    this.selectedFolderValue = value;

    if (value == undefined) {
      this.selectedFolderValue = {
        Id: '367c8f7c-c32e-4d75-9384-ba24652f56c8',
        ParentId: '',
        AssemblyFolderName: '',
      };
    }
    this.setupDataSource(this.selectedFolderValue.Id);
  }

  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  constructor(
    private gridConfig: AssembliesGridConfig,
    private assembliesService: AssembliesService,
  ) {
    this.setupGridOptions();
  }

  ngOnInit() {}

  setupDataSource(folderId) {
    this.assembliesService
      .getAssembliesGridDataSource(folderId)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((data) => {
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
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
