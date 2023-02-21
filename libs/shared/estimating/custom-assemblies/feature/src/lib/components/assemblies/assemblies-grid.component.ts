import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { AssembliesFacade, AssembliesService } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { createDialogOptions, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { createScrollOptions, MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import {
  createToolbarItem,
  defaultCreateToolbarItem,
  defaultCustomButtonToolbarItem,
  defaultDeleteToolbarItem,
  MEPToolbarItem
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import cloneDeep from 'lodash/cloneDeep';
import { Observable, of, Subject } from 'rxjs';
import { map, take, takeUntil, withLatestFrom } from 'rxjs/operators';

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
  assembliesLoaded$: Observable<boolean>;

  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  @Input() dragAndDropGroup = 'none';
  constructor(
    private gridConfig: AssembliesGridConfig,
    private assembliesService: AssembliesService,
    private translocoService: TranslocoService,
    private mepDialog: MepDialogService,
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
      this.clearDataSource();
      this.selectedFolderId = folder?.id;
      if (folder) {
        this.isSpinnerVisible = true;
        this.assembliesFacade.loadAssemblies(this.selectedFolderId);
        this.folderNameItem.text = this.translocoService.translate('assemblies.assembliesGrid.viewAssemblyInFolder', {
          folder: folder.folderName,
        });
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

    this.assembliesFacade.assemblies$.pipe(
      takeUntil(this.unsubscribe$),
      withLatestFrom(this.assembliesFacade.selectedAssembly$))
      .subscribe(([assemblies, selectedAssembly]) => {
        this.hasAssemblies = assemblies?.length > 0;
        //TODO: Remove cloneDeep for grid data source
        //Because not all actions for assemblies have state this needs to be used here to avoid immutability issues
        //This should be removed after all actions are part of state
        const assembliesCopy = cloneDeep(assemblies);
        this.gridOptions.dataSource = assembliesCopy;
        const hasSelectedKey = selectedAssembly && assemblies.filter((item) => item.id === selectedAssembly.id).length > 0;
        if (hasSelectedKey) {
          this.gridOptions.selectedRowKeys = [selectedAssembly.id];
        } else {
          this.gridOptions.selectedRowKeys = [];
          this.assembliesFacade.selectAssembly(null);
        }
        this.isSpinnerVisible = false;
      });

    this.assembliesLoaded$ = this.assembliesFacade.assembliesLoaded$;
  }

  deleteSelectedAssembly(assemblyId: string) {
    const dialogOptions = createDialogOptions({
      message: this.translocoService.translate('assemblies.assembliesGrid.permanentlyDeleteAssembly'),
      primaryButtonText: this.translocoService.translate('assemblies.deleteConfirmButtonText'),
      secondaryButtonText: this.translocoService.translate('assemblies.deleteCancelButtonText'),
    });
    const deleteDialog = this.mepDialog.customDialog(dialogOptions);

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
    this.assembliesService
      .duplicateAssembly(assemblyId)
      .pipe(take(1))
      .subscribe(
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

  private clearDataSource() {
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
    this.gridOptions.stateStoring.enabled = false;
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
        id: 'deleteAssemblyButton',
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
    this.assembliesFacade.loadAssemblyItems(this.selectedAssemblyId);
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
    this.assembliesFacade.loadAssemblyItems(this.selectedAssemblyId);
  }
}
