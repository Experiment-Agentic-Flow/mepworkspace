import { Component, Input, OnDestroy, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AssembliesService } from '@hcworkspace/ctui/assemblies/data-access';
import { Assembly, AssemblyFolder } from '@hcworkspace/ctui/assemblies/model';
import { ConfirmationDialog } from '@hcworkspace/shared/ui';
import { createScrollOptions, MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { defaultDeleteToolbarItem, MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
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
  private selectedRow = new BehaviorSubject<Assembly>(undefined);

  @Input() set selectedFolder(value: AssemblyFolder) {

    if (value) {
      this.selectedFolderValue = value;
      this.isSpinnerVisible = true;
      this.setupDataSource(this.selectedFolderValue.id);
    }
  }

  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  constructor(
    private gridConfig: AssembliesGridConfig,
    private assembliesService: AssembliesService,
    private router: Router,
    private translocoService: TranslocoService,
    private confirmationDialog: ConfirmationDialog,
    private toastService: ToastService,
  ) {
    this.setupGridOptions();
  }

  deleteSelectedAssembly() {
    const deleteDialog = this.confirmationDialog.deleteConfirmation();

    const selectedRowData = this.mepGrid.dxGrid.instance.getSelectedRowsData();
    if (!selectedRowData || !selectedRowData[0]) {
      return;
    }
    deleteDialog.afterClosed$.subscribe((dialogResult) => {
      if (dialogResult) {
        this.isSpinnerVisible = true;
        this.assembliesService.deleteAssembly(selectedRowData[0].id, this.selectedFolderValue.path).subscribe(
          () => {
            const selectedRowKey = (this.mepGrid.dxGrid.instance.getSelectedRowKeys()[0]);
            this.deleteRowFromGridDataSource(selectedRowKey);
            this.toastService.success(
              this.translocoService.translate('assemblies.assembliesGrid.successDelete')
            );
            this.isSpinnerVisible = false;
          },
          () => {
            this.toastService.error(
              this.translocoService.translate('assemblies.assembliesGrid.failureDelete')
            );
            this.isSpinnerVisible = false;
          });
      }
    });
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
    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
    this.gridOptions.scrolling = createScrollOptions({
      showScrollbar: 'onHover',
      columnRenderingMode: 'virtual',
    });
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultDeleteToolbarItem,
        disableItem$: this.selectedRow.asObservable().pipe(map((row) => !row)),
        tooltipText$: this.selectedRow
          .asObservable()
          .pipe(
            map((row) =>
              row ?
                this.translocoService.translate('assemblies.assembliesGrid.deleteButtonTooltip')
                : this.translocoService.translate('assemblies.assembliesGrid.deleteButtonDisabledTooltip')
            )
          ),
        itemClicked: (action: MEPToolbarItem) => {
          this.deleteSelectedAssembly();
        },
      },
    ];
    this.gridOptions.onRowDblClick = this.onRowDblClick;
  }

  onRowDblClick = (e) => {
    this.router.navigateByUrl(`/assembly-builder/${e.data.id}`);
  };

  onSelectionChanged(e) {
    this.selectedRow.next(e.selectedRowsData ? e.selectedRowsData[0] : undefined);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  deleteRowFromGridDataSource(key: any) {
    const rowIndex = this.mepGrid.dxGrid.instance.getRowIndexByKey(key);
    this.mepGrid.dxGrid.instance.deleteRow(rowIndex);
  }
}
