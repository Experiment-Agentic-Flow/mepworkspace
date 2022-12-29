import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AssembliesFacade, AssembliesService } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { Assembly, AssemblyFolder } from '@hcworkspace/shared/estimating/custom-assemblies/model';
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
import { BehaviorSubject, of, Subject } from 'rxjs';
import { filter, map, takeUntil, withLatestFrom } from 'rxjs/operators';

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
  selectedFolderValue: AssemblyFolder;
  selectedRow = new BehaviorSubject<Assembly>(undefined);
  toolbarItems = [];
  draggedRowIndex = -1;
  folderNameItem: MEPToolbarItem;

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
      const countWithoutDefaultFolders = folders.filter(e => e.parentId !== null).length;

      this.hasNoFolders = countWithoutDefaultFolders === 0;
    });

    this.assembliesFacade.selectedFolder$.pipe(takeUntil(this.unsubscribe$)).subscribe((folder) => {
      this.selectedRow.next(undefined);

      if (folder) {
        this.selectedFolderValue = folder;
        this.isSpinnerVisible = true;
        // hasAssemblies is set as true because when selecting a folder with considerate number of assemblies 
        // the message with no assemblies would appear until the grid it's populated with data
        this.hasAssemblies = true;
        this.setupDataSource(this.selectedFolderValue.id);
      } else {
        this.selectedFolderValue = null;
        this.clearDataSource();
      }
    });

    this.assembliesFacade.isAssemblyMovedSuccessfully$.pipe(takeUntil(this.unsubscribe$)).subscribe((wasMoved) => {
      if (wasMoved && this.draggedRowIndex >= 0) {
        this.mepGrid.dxGrid.instance.deleteRow(this.draggedRowIndex);
      }
    });

    this.assembliesFacade.selectedAssembly$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((selectedAssembly) => this.mepGrid?.dxGrid.instance.selectRows([selectedAssembly?.id], false));
  }

  deleteSelectedAssembly(assemblyToDelete: Assembly) {
    const deleteDialog = this.confirmationDialog.deleteConfirmation(
      this.translocoService.translate('assemblies.assembliesGrid.permanentlyDeleteAssembly')
    );

    deleteDialog.afterClosed$.subscribe((dialogResult) => {
      if (dialogResult) {
        this.deleteSelectedAssemblyAction(assemblyToDelete);
      }
    });
  }

  deleteSelectedAssemblyAction(assemblyToDelete: Assembly) {
    this.isSpinnerVisible = true;
    this.assembliesService.deleteAssembly(assemblyToDelete.id).subscribe(
      () => {
        const selectedRowKey = this.mepGrid.dxGrid.instance.getSelectedRowKeys()[0];
        this.deleteRowFromGridDataSource(selectedRowKey);
        this.selectedRow.next(undefined);
        this.toastService.success(this.translocoService.translate('assemblies.assembliesGrid.successDelete'));
        this.isSpinnerVisible = false;
      },
      () => {
        this.toastService.error(this.translocoService.translate('assemblies.assembliesGrid.failureDelete'));
        this.isSpinnerVisible = false;
      }
    );
  }

  duplicateSelectedAssembly(duplicateAssembly: Assembly) {
    this.isSpinnerVisible = true;
    this.assembliesService.duplicateAssembly(duplicateAssembly.id).subscribe(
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
    this.setFolderName();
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

        this.gridOptions.keyExpr = 'id';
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
    this.gridOptions.scrolling = createScrollOptions({
      showScrollbar: 'onHover',
      columnRenderingMode: 'virtual',
    });
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultCustomButtonToolbarItem,
        disableItem$: this.selectedRow.asObservable().pipe(map((row) => !row)),
        tooltipText$: this.selectedRow
          .asObservable()
          .pipe(
            map((row) =>
              row
                ? this.translocoService.translate('assemblies.assembliesGrid.duplicateButtonTooltip')
                : this.translocoService.translate('assemblies.assembliesGrid.duplicateButtonDisabledTooltip')
            )
          ),
        itemClicked: (action: MEPToolbarItem) => {
          this.duplicateSelectedAssembly(this.selectedRow.value);
        },
        id: 'duplicateAssembly',
        templateCssClass: 't-input-icon ticons ticons-content_copy action-icon',
      },
      {
        ...defaultDeleteToolbarItem,
        disableItem$: this.selectedRow.asObservable().pipe(map((row) => !row)),
        tooltipText$: this.selectedRow
          .asObservable()
          .pipe(
            map((row) =>
              row
                ? this.translocoService.translate('assemblies.assembliesGrid.deleteButtonTooltip')
                : this.translocoService.translate('assemblies.assembliesGrid.deleteButtonDisabledTooltip')
            )
          ),
        itemClicked: (action: MEPToolbarItem) => {
          this.deleteSelectedAssembly(this.selectedRow.value);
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
    this.selectedRow.next(e.selectedRowsData ? e.selectedRowsData[0] : undefined);
  }

  onDragStart = (e) => {
    this.draggedRowIndex = e.fromIndex;
    const assembly = this.mepGrid.dxGrid.instance.getDataSource().items()[e.fromIndex];
    this.assembliesFacade.selectAssembly(assembly);
  };

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  deleteRowFromGridDataSource(key: any) {
    this.hasAssemblies = this.mepGrid.dxGrid.instance.getDataSource().items().length > 1;

    const rowIndex = this.mepGrid.dxGrid.instance.getRowIndexByKey(key);
    this.mepGrid.dxGrid.instance.deleteRow(rowIndex);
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
    this.setFolderName();
  }

  setFolderName() {
    let currentFolder: string;
    this.assembliesFacade.selectedFolder$
      .pipe(
        filter((folder) => Boolean(folder)),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((folder) => {
        currentFolder = folder.folderName;
      });
    this.folderNameItem.text = this.translocoService.translate('assemblies.assembliesGrid.viewAssemblyInFolder', {
      folder: currentFolder,
    });
  }
}
