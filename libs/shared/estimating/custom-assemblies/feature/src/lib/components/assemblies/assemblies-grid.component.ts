import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AssembliesFacade, AssembliesService } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { ConfirmationDialog } from '@hcworkspace/shared/legacy/ui';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { createScrollOptions, MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import {
  createToolbarItem,
  defaultCreateToolbarItem,
  defaultCustomButtonToolbarItem,
  defaultDeleteToolbarItem,
  MEPToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { of, Subject } from 'rxjs';
import { map, takeUntil, withLatestFrom } from 'rxjs/operators';

import { AssembliesGridConfig } from './configuration/assemblies-grid-config';

@Component({
  selector: 'mep-assemblies-grid',
  templateUrl: './assemblies-grid.component.html',
  styleUrls: ['./assemblies-grid.component.scss'],
})
export class AssembliesGridComponent implements OnDestroy, OnInit {
  private readonly unsubscribe$ = new Subject<void>();
  displayFolderNameToolbarItem: MEPToolbarItem = {
    location: 'before',
  };

  hasNoFolders: boolean;
  hasAssemblies = false;
  isSpinnerVisible = false;
  gridOptions: MEPGridOptions;
  selectedFolderId: string;
  private selectedAssemblyId: string;
  toolbarItems = [];
  draggedRowIndex = -1;
  private folderNameItem: MEPToolbarItem;

  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  @Input() dragAndDropGroup = 'none';
  constructor(
    private gridConfig: AssembliesGridConfig,
    private assembliesService: AssembliesService,
    private router: Router,
    private translocoService: TranslocoService,
    private confirmationDialog: ConfirmationDialog,
    private toastService: ToastService,
    private assembliesFacade: AssembliesFacade
  ) {
    this.setToolbarItems();
  }

  ngOnInit(): void {
    this.setupGridOptions();
    this.assembliesFacade.folders$.pipe(takeUntil(this.unsubscribe$)).subscribe((folders) => {
      const countWithoutDefaultFolders = folders.filter((e) => e.parentId !== null).length;

      this.hasNoFolders = countWithoutDefaultFolders === 0;
    });

    this.assembliesFacade.selectedFolder$.pipe(takeUntil(this.unsubscribe$)).subscribe((folder) => {
      if (folder) {
        this.selectedFolderId = folder.id;
        this.isSpinnerVisible = true;
        // hasAssemblies is set as true because when selecting a folder with considerate number of assemblies
        // the message with no assemblies would appear until the grid it's populated with data
        this.hasAssemblies = true;
        this.setupDataSource(this.selectedFolderId);
        this.folderNameItem.text = this.translocoService.translate('assemblies.assembliesGrid.viewAssemblyInFolder', {
          folder: folder.folderName,
        });
      } else {
        this.selectedFolderId = null;
        this.clearDataSource();
      }
    });

    this.assembliesFacade.isAssemblyMovedSuccessfully$.pipe(takeUntil(this.unsubscribe$)).subscribe((wasMoved) => {
      if (wasMoved && this.draggedRowIndex >= 0) {
        this.mepGrid.dxGrid.instance.deleteRow(this.draggedRowIndex);
      }
    });

    this.assembliesFacade.selectedAssembly$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedAssembly) => {
      this.mepGrid?.dxGrid.instance.selectRows([selectedAssembly?.id], false);
      this.selectedAssemblyId = selectedAssembly?.id;
    });
  }

  deleteSelectedAssembly(assemblyId: string) {
    const deleteDialog = this.confirmationDialog.deleteConfirmation(
      this.translocoService.translate('assemblies.assembliesGrid.permanentlyDeleteAssembly')
    );

    deleteDialog.afterClosed$.subscribe((dialogResult) => {
      if (dialogResult) {
        this.deleteSelectedAssemblyAction(assemblyId);
      }
    });
  }

  deleteSelectedAssemblyAction(assemblyId: string) {
    this.isSpinnerVisible = true;
    this.assembliesService.deleteAssembly(assemblyId).subscribe(
      () => {
        const selectedRowKey = this.mepGrid.dxGrid.instance.getSelectedRowKeys()[0];
        this.deleteRowFromGridDataSource(selectedRowKey);
        this.toastService.success(this.translocoService.translate('assemblies.assembliesGrid.successDelete'));
        this.isSpinnerVisible = false;
      },
      () => {
        this.toastService.error(this.translocoService.translate('assemblies.assembliesGrid.failureDelete'));
        this.isSpinnerVisible = false;
      }
    );
  }

  deleteRowFromGridDataSource(key: any) {
    this.hasAssemblies = this.mepGrid.dxGrid.instance.getDataSource().items().length > 1;

    const rowIndex = this.mepGrid.dxGrid.instance.getRowIndexByKey(key);
    this.mepGrid.dxGrid.instance.deleteRow(rowIndex);
  }

  duplicateSelectedAssembly(assemblyId: string) {
    this.isSpinnerVisible = true;
    this.assembliesService.duplicateAssembly(assemblyId).subscribe(
      (item) => {
        let assembliesOld = this.mepGrid.dxGrid.instance.getDataSource().items();
        let assembliesNew = [item];
        let assembliesDataSource = assembliesNew.concat(assembliesOld);
        this.gridOptions.dataSource = assembliesDataSource;
        setTimeout(() => {
          this.mepGrid.dxGrid.instance.selectRows([item.id], false);
        }, 500);

        this.isSpinnerVisible = false;
      },
      () => {
        this.isSpinnerVisible = false;
      }
    );
  }

  setupDataSource(folderId) {
    this.assembliesService
      .getAssembliesGridDataSource(folderId)
      .pipe(takeUntil(this.unsubscribe$), withLatestFrom(this.assembliesFacade.selectedAssembly$))
      .subscribe(([data, selectedAssembly]) => {
        this.hasAssemblies = data?.length > 0;
        this.gridOptions.dataSource = data;
        const hasSelectedKey = selectedAssembly && data.filter((item) => item.id === selectedAssembly.id).length > 0;
        if (hasSelectedKey) {
          this.gridOptions.selectedRowKeys = [selectedAssembly.id];
        } else {
          this.gridOptions.selectedRowKeys = [];
          this.assembliesFacade.selectAssembly(null);
        }

        this.isSpinnerVisible = false;
      });
  }

  clearDataSource() {
    this.isSpinnerVisible = false;
    this.hasAssemblies = false;
    if (this.gridOptions) {
      this.gridOptions.dataSource = null;
    }
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.columnAutoWidth = false;
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [];
    this.gridOptions.onSelectionChanged = (event) => this.onSelectionChanged(event);
    this.gridOptions.keyExpr = 'id';
    this.gridOptions.scrolling = createScrollOptions({
      showScrollbar: 'onHover',
      columnRenderingMode: 'virtual',
    });
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultCustomButtonToolbarItem,
        disableItem$: this.assembliesFacade.selectedAssembly$.pipe(map((row) => !Boolean(row))),
        tooltipText$: this.assembliesFacade.selectedAssembly$.pipe(
          map((row) =>
            row
              ? this.translocoService.translate('assemblies.assembliesGrid.editButtonTooltip')
              : this.translocoService.translate('assemblies.assembliesGrid.editButtonDisabledTooltip')
          )
        ),
        itemClicked: (action: MEPToolbarItem) => {
          this.editAssembly();
        },
        id: 'editAssembly',
        templateCssClass: 't-input-icon t-input-icon-new ticons ticons-edit action-icon',
      },
      {
        ...defaultCustomButtonToolbarItem,
        disableItem$: this.assembliesFacade.selectedAssembly$.pipe(map((row) => !Boolean(row))),
        tooltipText$: this.assembliesFacade.selectedAssembly$.pipe(
          map((row) =>
            row
              ? this.translocoService.translate('assemblies.assembliesGrid.duplicateButtonTooltip')
              : this.translocoService.translate('assemblies.assembliesGrid.duplicateButtonDisabledTooltip')
          )
        ),
        itemClicked: (action: MEPToolbarItem) => {
          this.duplicateSelectedAssembly(this.selectedAssemblyId);
        },
        id: 'duplicateAssembly',
        templateCssClass: 't-input-icon ticons ticons-content_copy action-icon',
      },
      {
        ...defaultDeleteToolbarItem,
        disableItem$: this.assembliesFacade.selectedAssembly$.pipe(map((row) => !Boolean(row))),
        tooltipText$: this.assembliesFacade.selectedAssembly$.pipe(
          map((row) =>
            row
              ? this.translocoService.translate('assemblies.assembliesGrid.deleteButtonTooltip')
              : this.translocoService.translate('assemblies.assembliesGrid.deleteButtonDisabledTooltip')
          )
        ),
        itemClicked: (action: MEPToolbarItem) => {
          this.deleteSelectedAssembly(this.selectedAssemblyId);
        },
      },
      this.createAssemblyButton(),
      this.folderNameItem,
    ];
    this.gridOptions.onRowDblClick = this.onRowDblClick;
    this.gridOptions.rowDragging = {
      group: this.dragAndDropGroup,
      allowDropInsideItem: false,
      allowReordering: false,
      showDragIcons: false,
      onDragStart: this.onDragStart,
      container: '#assembliesGrid',
    };
  }

  setToolbarItems() {
    this.displayFolderName();
    this.toolbarItems = [this.createAssemblyButton(), this.folderNameItem] as MEPToolbarItem[];
  }

  createDisplayFolderNameToolbarItem = (item: Partial<MEPToolbarItem>): MEPToolbarItem => {
    return { ...this.displayFolderNameToolbarItem, ...item };
  };

  onRowDblClick = (e) => {
    this.router.navigate(['/assembly-builder', e.data.id]);
  };

  onSelectionChanged(e) {
    this.assembliesFacade.selectAssembly(e.selectedRowsData ? e.selectedRowsData[0] : null);
  }

  onDragStart = (e) => {
    this.draggedRowIndex = e.fromIndex;
    const assembly = this.mepGrid.dxGrid.instance.getDataSource().items()[e.fromIndex];
    this.assembliesFacade.selectAssembly(assembly);
  };

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  createAssembly() {
    this.assembliesFacade.createAssembly();
  }

  createAssemblyButton() {
    return createToolbarItem({
      ...defaultCreateToolbarItem,
      disableItem$: of(false),
      id: 'createAssembly',
      text: this.translocoService.translate('assemblies.assembliesGrid.createAssemblyButton'),
      itemClicked: (action: MEPToolbarItem) => {
        this.createAssembly();
      },
    });
  }

  displayFolderName() {
    this.folderNameItem = this.createDisplayFolderNameToolbarItem({
      cssClass: 'displayFolderName',
    });
  }

  private editAssembly() {
    this.router.navigate(['/assembly-builder', this.selectedAssemblyId]);
  }
}
