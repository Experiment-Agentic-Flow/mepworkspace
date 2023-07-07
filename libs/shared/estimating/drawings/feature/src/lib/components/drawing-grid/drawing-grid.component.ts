import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NOT_SET_SCALE_ID, Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { DialogFnsType } from '@hcworkspace/shared/legacy/util';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import {
  defaultCreateToolbarItem,
  defaultCustomButtonToolbarItem,
  defaultCustomHtmlToolbarItem,
  defaultDeleteToolbarItem,
  MEPToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { custom } from 'devextreme/ui/dialog';
import ScrollView from 'devextreme/ui/scroll_view';
import { BehaviorSubject, combineLatest, Observable, Subject } from 'rxjs';
import { distinctUntilChanged, map, take, takeUntil, tap } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { ScalesService } from '../../services/scales.service';
import { scopeName } from '../../transloco.scope';
import { DrawingGridConfig } from './configuration/drawing-grid.config';

@Component({
  selector: 'mep-drawing-grid',
  templateUrl: './drawing-grid.component.html',
  styleUrls: ['./drawing-grid.component.scss'],
})
export class DrawingGridComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;
  @ViewChild('connectFoldersDropdown', { static: true }) connectFoldersDropdown: any;

  private unsubscribe$ = new Subject();
  gridOptions: MEPGridOptions;
  drawings$: Observable<Drawing[]>;
  drawings: Drawing[];
  filteredDrawings: Drawing[];
  disableDeleteDrawing$ = new BehaviorSubject(true);
  newDrawingName: string;
  oldDrawingName: string;
  scalesData: Array<Scale> = [];
  oldScales: Array<Scale> = [];
  scalesMenuData;
  scaleMultiplier = null;
  selectAll = false;
  userId: string = undefined;
  selectedEstimateId: string;
  selectedEstimateName: string;
  uploadButtonId = 'new-drawing-list-upload-button';
  noDigitalDrawingsSelected$ = new BehaviorSubject(true);

  private isExportInProgress$ = new BehaviorSubject(false);
  isBusy$ = combineLatest([this.drawingsFacade.busy$, this.isExportInProgress$]).pipe(
    map(([drawingsBusy, isExportInProgress]) => drawingsBusy || isExportInProgress)
  );

  isDialogVisible = false;
  currentOrDefaultSortOrder: { sortBy: string; sortOrder: 'asc' | 'desc' } = undefined;
  enableOrganizeDrawings: boolean;
  enableTrimbleConnectProjects: boolean;
  isAddDrawingsModalVisible = false;

  private readonly connectDropdownToolbarItemId = 'connect-folders-dropdown';

  constructor(
    private drawingsFacade: DrawingsFacade,
    private newDrawingsListGridConfig: DrawingGridConfig,
    private scalesService: ScalesService,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private stateService: StateService,
    private dialogService: MepDialogService,
    private router: Router
  ) {
    this.stateService.enableOrganizeDrawings$.subscribe((enableState) => {
      this.enableOrganizeDrawings = enableState;
    });

    this.stateService.enableTrimbleConnectProjects$.subscribe((enableState) => {
      this.enableTrimbleConnectProjects = enableState;
    });

    this.configureGridOptions();

    this.stateService.userId$
      .pipe(
        take(1),
        tap((userId) => (this.userId = userId)),
        map((userId) => `new-drawing-grid-user-state-${userId}`)
      )
      .subscribe((gridStorageKey) => (this.gridOptions.stateStoring.storageKey = gridStorageKey));

    this.drawingsFacade.activeSort$
      .pipe(takeUntil(this.unsubscribe$), distinctUntilChanged())
      .subscribe((activeSort) => {
        if (!activeSort || this.currentOrDefaultSortOrder === activeSort) {
          return;
        }
        this.currentOrDefaultSortOrder = activeSort;

        const { columns } = this.gridOptions;
        columns.forEach((c) => {
          delete c.sortOrder;
        });
        const newCol = columns.find((c) => c.dataField === activeSort.sortBy);
        newCol.sortOrder = activeSort.sortOrder as any;
        setTimeout(() => {
          if (this.currentOrDefaultSortOrder.sortBy !== 'name') {
            this.mepGrid.dxGrid?.instance?.columnOption(this.currentOrDefaultSortOrder.sortBy, 'sortIndex', 0);
            this.mepGrid.dxGrid?.instance?.columnOption(
              this.currentOrDefaultSortOrder.sortBy,
              'sortOrder',
              this.currentOrDefaultSortOrder.sortOrder
            );

            this.mepGrid.dxGrid?.instance?.columnOption('name', 'sortIndex', 1);
            this.mepGrid.dxGrid?.instance?.columnOption('name', 'sortOrder', this.currentOrDefaultSortOrder.sortOrder);
          }
        }, 0);

        this.gridOptions = {
          ...this.gridOptions,
          columns: [...columns, newCol],
        };
        this.configureGridOptions();
      });
  }

  dialogFns: DialogFnsType = { alert, custom };

  ngOnInit(): void {
    this.drawings$ = combineLatest([this.drawingsFacade.allDrawings$, this.drawingsFacade.convertingDrawings$]).pipe(
      map(([all, converting]) => [
        ...all.filter((d) => d.isDigitalDrawing || (!d.imagePath && !d.pngPath)),
        ...(converting as Drawing[]),
      ])
    );

    combineLatest([
      this.drawings$,
      this.drawingsFacade.allScales$,
      this.drawingsFacade.connectSelectedDrawingFiles$,
      this.scalesService.scales$,
    ])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([allDrawings, oldScales, includedFiles, allScales]) => {
        this.drawings = allDrawings.map((drawing) => {
          const oldScale = oldScales.find((x) => x.id === drawing?.scaleId);
          const orphanedScale = this.oldScales.find((x) => x.id === oldScale?.id);
          const scale = allScales.find((x) => x.id === drawing?.scaleId);

          drawing = { ...drawing };

          if (!drawing.imagePath && !drawing.pngPath) {
            drawing.createdDate = null;
          }

          if (!drawing.scaleId || drawing.scaleId === NOT_SET_SCALE_ID) {
            drawing.scaleId = this.translocoService.translate('drawingsFeature.newDrawingList.noScaleSelected');
          } else if (!drawing.scale && drawing.scaleId !== NOT_SET_SCALE_ID && !orphanedScale && oldScale && !scale) {
            this.oldScales.push(oldScale);
          }

          return drawing;
        });
        this.filteredDrawings = includedFiles
          ? this.drawings.filter((drawing) => includedFiles.some((file) => file.id === drawing.connectFileId))
          : this.drawings;
        this.scalesData = [...this.oldScales, ...allScales];
        this.mepGrid.dxGrid?.instance?.columnOption('scaleId', 'lookup.dataSource', this.scalesData);
        this.mepGrid.dxGrid?.instance?.option('dataSource', this.filteredDrawings);
      });

    this.scalesService.scales$.pipe(takeUntil(this.unsubscribe$)).subscribe((scaleData) => {
      this.scalesMenuData = scaleData.map((scale) => {
        return {
          id: scale.id,
          text: scale.name,
          scale,
        };
      });
    });

    this.stateService.selectedEstimate$.pipe(take(1)).subscribe((selectedEstimate) => {
      this.selectedEstimateId = selectedEstimate.id;
      this.selectedEstimateName = selectedEstimate.name;
    });
  }

  private configureGridOptions() {
    this.gridOptions = this.newDrawingsListGridConfig.getGridOptions();
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.scrolling.mode = 'infinite';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.sorting.mode = 'multiple';
    this.gridOptions.keyExpr = 'id';
    this.gridOptions.selection.mode = 'multiple';
    this.gridOptions.selection.selectAll = this.selectAll;
    this.gridOptions.selection.selectAllMode = 'allPages';
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.selection.showCheckBoxesMode = 'always';
    this.gridOptions.noDataInfoGraphic = {
      imageSrc: 'assets/estimation/images/no-overlays.svg',
      title: this.translocoService.translate(`${scopeName}.noDrawingList.title`),
      message: this.translocoService.translate(`${scopeName}.noDrawingList.message`),
      showOnlyOnInitialLoad: false,
    };
    this.gridOptions.selection.selectionValueChanged = (e) => this.onHeaderCheckboxSelectionValueChanged(e);
    this.gridOptions.selection.contextMenuItems = [
      {
        text: this.translocoService.translate('drawingsFeature.newDrawingList.selectContextMenu.all'),
        menuType: 'all',
      },
      {
        text: this.translocoService.translate('drawingsFeature.newDrawingList.selectContextMenu.hasAnnotations'),
        menuType: 'hasAnnotations',
      },
    ];
    this.gridOptions.selection.menuItemClick = (e) => this.onMenuItemClick(e);
    this.gridOptions.onSelectionChanged = (e) => this.onRowSelectionChanged(e);
    this.gridOptions.hoverStateEnabled = true;
    this.gridOptions.searchPanel = {
      visible: true,
      width: 240,
      placeholder: this.translocoService.translate('drawingsFeature.newDrawingList.search'),
    };
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultCustomButtonToolbarItem,
        id: 'setScaleOnDrawingsMenuButton',
        disableItem$: this.noDigitalDrawingsSelected$,
        tooltipText: this.translocoService.translate('drawingsFeature.newDrawingList.setScale'),
        templateCssClass: 'ticons-scale',
      },
      {
        ...defaultCustomButtonToolbarItem,
        id: 'downloadDrawingsMenuButton',
        disableItem$: this.noDigitalDrawingsSelected$,
        tooltipText: this.translocoService.translate('drawingsFeature.newDrawingList.download'),
        templateCssClass: 'ticons ticons-file_download',
        iconOnly: true,
        itemClicked: () => this.download(),
      },
      {
        ...defaultDeleteToolbarItem,
        id: 'new-drawing-list-delete-button',
        disableItem$: this.disableDeleteDrawing$,
        tooltipText: this.translocoService.translate('deleteButton'),
        itemClicked: (_) => this.deleteDrawings(),
      },
      this.getDrawingUploadToolbarItem(),
    ];
    if (this.enableOrganizeDrawings) {
      this.gridOptions.toolbarOptions.items.push({
        ...defaultCustomHtmlToolbarItem,
        location: 'before',
        id: this.connectDropdownToolbarItemId,
      });
    }
    this.gridOptions.onToolbarPreparing = (event) => this.onToolbarPreparing(event);
    this.gridOptions.onRowUpdating = this.onRowUpdating;
    this.gridOptions.onRowUpdated = this.onRowUpdated;
    this.gridOptions.onEditorPreparing = (event) => this.onEditorPreparing(event);
    this.gridOptions.onCellClick = (event) => this.onCellClick(event);

    this.gridOptions.onContentReady = ({ component }) => this.setSortingOrderInState(component);
    this.gridOptions.onOptionChanged = (event) => this.onOptionChanged(event);
  }

  setSortingOrderInState(component) {
    const state = component.state();
    const col = state.columns.find((c) => c.sortOrder);
    const { sortBy, sortOrder } = this.currentOrDefaultSortOrder;
    if (sortBy !== col.name || sortOrder !== col.sortOrder) {
      this.currentOrDefaultSortOrder = {
        sortBy: col.name,
        sortOrder: col.sortOrder,
      };
      if (col.sortIndex === 0) {
        this.drawingsFacade.sortDrawings(col.name, col.sortOrder);
      }
    }
  }

  onToolbarPreparing(e) {
    const { items } = e.toolbarOptions;
    const searchPanelIndex = items.findIndex((item) => item.name === 'searchPanel');
    items[searchPanelIndex].location = 'before';
    items.unshift(items.splice(searchPanelIndex, 1)[0]);

    const connectDropdownIndex = items.findIndex((item) => item.id === this.connectDropdownToolbarItemId);
    if (connectDropdownIndex != -1) {
      items[connectDropdownIndex].htmlTemplateRef = this.connectFoldersDropdown;
    }
  }

  onOptionChanged(e) {
    if (e?.name === 'editing') {
      if (e.value?.length === 1 && e.value[0].data?.scaleId) {
        const selectedScale = this.scalesData.find((item) => item.id === e.value[0].data.scaleId);
        const previousValue = this.drawings.find((x) => x.id === e.value[0].key).scale as Scale;
        this.drawingsFacade.editDrawingScale(e.value[0].key, selectedScale, previousValue?.id);
        const previousScale = previousValue || selectedScale;
        if (selectedScale?.scaleType !== ScaleType.NoScale && previousScale?.scaleType !== ScaleType.NoScale) {
          //note: no-scale can be selected only when there is no annotations exist,
          //in this case no need to make un-necessory call to update
          this.updateAnnotations(selectedScale, previousScale, e.value[0].key);
        }
      } else if (e.value?.length === 1 && e.value[0].data?.status) {
        this.drawingsFacade.editDrawingStatus(e.value[0].key, e.value[0].data.status, e.previousValue[0]?.data.status);
      }
    }
  }

  onRowUpdating = (event) => {
    const updatePropertyName = Object.keys(event.newData)[0];
    if (updatePropertyName === 'name') {
      this.newDrawingName = event.newData[updatePropertyName];
      this.oldDrawingName = event.oldData[updatePropertyName];
    }
  };

  onRowUpdated = (event) => {
    if (this.newDrawingName) {
      this.drawingsFacade.editDrawingName(event.data.id, this.newDrawingName, this.oldDrawingName);
      this.newDrawingName = undefined;
      this.oldDrawingName = undefined;
    }
  };

  updateAnnotations(newScale, oldScale, activeDrawingId) {
    const scaleMultiplier = this.calculateScaleMultiplierRatio(newScale, oldScale);
    this.updateAnnotationsForScaleChange(activeDrawingId, scaleMultiplier);
    this.updateEstimateItemsForScaleChange(activeDrawingId, scaleMultiplier);
  }

  updateAnnotationsForScaleChange(drawingId, scaleMultiplier) {
    if (scaleMultiplier !== 1 && scaleMultiplier !== Infinity) {
      this.scaleMultiplier = scaleMultiplier;
      this.stateService.updateAnnotationsScale(drawingId, scaleMultiplier);
    }
  }

  calculateScaleMultiplierRatio = (newScale: Scale, oldScale: Scale) =>
    this.getScaleMultiplier(newScale) / this.getScaleMultiplier(oldScale);

  getScaleMultiplier(scale: Scale) {
    if (!scale) {
      return null;
    }
    const imageDpiValue = 96;
    const inchToCmFactorValue = 2.54;
    const scaleMultiplier = scale.drawingLength / scale.screenLength / imageDpiValue;
    return scale.drawingUoM?.isMetric ? scaleMultiplier * inchToCmFactorValue : scaleMultiplier;
  }

  updateEstimateItemsForScaleChange(drawingId, scaleMultiplier) {
    if (scaleMultiplier !== 1 && scaleMultiplier !== Infinity) {
      this.stateService.updateEstimateItemsScale(drawingId, scaleMultiplier);
    }
  }

  private onEditorPreparing({ parentType, editorOptions, row, dataField, disabled }: any) {
    if (parentType === 'dataRow' && row.data?.isConverting) {
      editorOptions.disabled = true;
    }
    if (parentType === 'dataRow' && dataField === 'status') {
      editorOptions.searchEnabled = false;
      editorOptions.placeholder = this.translocoService.translate('drawingsFeature.newDrawingList.drawingStatus.none');
    } else if (parentType === 'dataRow' && dataField === 'scaleId') {
      const scalesData = this.getScalesData(row.data);
      editorOptions.searchEnabled = false;
      const orphanedScale = this.scalesData.find((drawing) => drawing.id === row.data?.scaleId);

      if (
        (row.data?.scale?.scaleType === ScaleType.NoScale && row.data?.hasAnnotations) ||
        (!row.data?.imagePath && !row.data?.pngPath)
      ) {
        editorOptions.disabled = true;
      } else if (row.data?.scale && row.data?.scaleId !== NOT_SET_SCALE_ID && !orphanedScale) {
        editorOptions.dataSource = [row.data?.scale, ...scalesData];
      } else {
        editorOptions.dataSource = scalesData;
      }

      editorOptions.placeholder = this.translocoService.translate('drawingsFeature.newDrawingList.noScaleSelected');
    } else if (parentType === 'dataRow' && dataField === 'name') {
      editorOptions.maxLength = 250;
    }
  }

  onCellClick(e: any) {
    if (e.rowType === 'data' && e.row.data?.isConverting) return;
    if (e.rowType === 'data' && e.column.dataField === 'thumbnailPath') {
      this.drawingsFacade.selectDrawing(e.key);
      this.router.navigate(['/graphical-takeoff']);
    }
  }
  getScalesData(drawing) {
    if (drawing?.hasAnnotations && drawing?.scale?.scaleType !== ScaleType.NoScale) {
      return this.scalesData.filter((x) => x.scaleType !== ScaleType.NoScale);
    }
    return this.scalesData;
  }

  //Emits when a context menu item next to the header checkbox is selected
  onMenuItemClick({ itemData: { menuType } }: any): void {
    if (this.mepGrid === undefined || this.mepGrid.dxGrid === undefined) {
      return;
    }

    const grid = this.mepGrid.dxGrid.instance;

    switch (menuType) {
      case 'all': {
        this.selectAll = true;
        grid.selectAll();
        break;
      }
      case 'hasAnnotations': {
        grid
          .getDataSource()
          .store()
          .load()
          .then((result) => {
            const keys = (result as Drawing[]).filter((x) => x.hasAnnotations).map((data) => data.id);
            grid.selectRows(keys, false);
          });
        break;
      }
    }
    //Doing this just to kick off the change detection.
    this.gridOptions = { ...this.gridOptions, selection: { ...this.gridOptions.selection, selectAll: this.selectAll } };
  }

  //Emits when the header checkbox's value is changed.
  onHeaderCheckboxSelectionValueChanged({ value: selectAllChecked }: any) {
    const grid = this.mepGrid?.dxGrid?.instance;

    if (selectAllChecked === true) {
      grid.selectAll();
    } else if (selectAllChecked === false) {
      grid.deselectAll();
    }
  }

  //Emits when a checkbox on a row is checked/unchecked
  onRowSelectionChanged({ selectedRowKeys, component, selectedRowsData }: any) {
    if (selectedRowsData.some((x) => x.isConverting)) {
      return;
    }

    if (selectedRowKeys.length === component.totalCount()) {
      this.selectAll = true; //sets the header checkbox in a checked mode
      this.noDigitalDrawingsSelected$.next(false);
      this.disableDeleteDrawing$.next(false);
    } else if (selectedRowKeys.length === 0) {
      this.selectAll = false; //sets the header checkbox in a unchecked mode
      this.noDigitalDrawingsSelected$.next(true);
      this.disableDeleteDrawing$.next(true);
    } else {
      this.selectAll = undefined; //sets the header checkbox in a 'mixed' mode.
      this.noDigitalDrawingsSelected$.next(false);
      this.disableDeleteDrawing$.next(false);
    }
    this.noDigitalDrawingsSelected$.next(this.selectAll === false);
    this.disableDeleteDrawing$.next(this.selectAll === false);

    if (selectedRowsData.every((x) => !x.isDigitalDrawing)) {
      this.noDigitalDrawingsSelected$.next(true);
    }
    // Angular change detection does not kick in when you simply change a property of a complex object bound to the grid's 'gridOptions' property.
    this.gridOptions = {
      ...this.gridOptions,
      selection: {
        ...this.gridOptions.selection,
        selectAll: this.selectAll,
      },
    };
  }

  deleteDrawings() {
    const selectedDrawingIds = this.mepGrid.dxGrid.selectedRowKeys;
    const drawingContainsAnnotations = this.drawings
      .filter((x) => selectedDrawingIds.includes(x.id))
      .some((x) => x.hasAnnotations);
    if (drawingContainsAnnotations) {
      const confirmDelete: Promise<boolean> = this.dialogFns
        .custom({
          messageHtml: this.translocoService.translate(
            'drawingsFeature.newDrawingList.deleteDrawing.cannotDeleteDrawing'
          ),
          buttons: [
            {
              text: this.translocoService.translate('drawingsFeature.newDrawingList.deleteDrawing.ok'),
              elementAttr: { id: 'okButton', class: 'modal-blue-button' },
              onClick: () => true,
            },
          ],
          showTitle: false,
        })
        .show();
    } else {
      const deleteDialog = this.dialogService.deleteConfirmation();
      deleteDialog.afterClosed$.subscribe((deleteConfirmed) => {
        if (deleteConfirmed) {
          this.drawingsFacade.deleteDrawings(selectedDrawingIds);
          this.mepGrid.dxGrid?.instance?.deselectAll();
        }
      });
    }
  }

  setScaleOnSelectedDrawings({ itemData: { scale } }, selectedDrawingIds = []) {
    const selectedDrawings = this.drawings.filter(
      (x) => selectedDrawingIds.includes(x.id) && (x.imagePath || x.pngPath)
    );
    const filteredDrawingIds = selectedDrawings.map((f) => f.id);

    if (!filteredDrawingIds.length || !scale) {
      return;
    }

    const drawingContainsAnnotations = selectedDrawings.some((x) => x.hasAnnotations);

    if (drawingContainsAnnotations) {
      this.toggleDialog(true);
      return;
    }

    this.drawingsFacade.editMultipleDrawingsScale(filteredDrawingIds, scale);
  }

  public toggleDialog(visible: boolean) {
    this.isDialogVisible = visible;
  }

  onItemRendered(e) {
    //Ref: https://supportcenter.devexpress.com/ticket/details/t964992/contextmenu-unable-to-add-scrollbar-for-a-long-context-menu
    const el = e.itemElement.closest('.dx-submenu');

    // check if instance already exists
    if (!((ScrollView.getInstance(el) as ScrollView) === undefined)) {
      return;
    }
    // define height
    el.style.height = '250px';
    // create scroll view
    return new ScrollView(el, {});
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

  uploadChunk = (file: File) => {
    return this.drawingsFacade.uploadDrawings(
      [{ blob: file, fileName: file.name, connectFileId: null }],
      this.selectedEstimateId
    );
  };

  onChunkUploaded(e) {
    this.resetDxFileUploaderIfAllLoaded(e.component);
  }

  private resetDxFileUploaderIfAllLoaded(dxFileUploaderComponent: {
    _files: { _isLoaded: boolean }[];
    reset: () => void;
  }) {
    if (dxFileUploaderComponent._files.every((file) => file._isLoaded)) {
      dxFileUploaderComponent.reset();
    }
  }

  download() {
    const selectedDrawingIds = this.mepGrid.dxGrid.selectedRowKeys;
    const selectedDigitalDrawings = this.drawings.filter(
      (drawing) => drawing.isDigitalDrawing && selectedDrawingIds.includes(drawing.id)
    );
    const selectedDigitalDrawingIds = selectedDigitalDrawings.map((drawing) => drawing.id);

    this.isExportInProgress$.next(true);
    this.stateService
      .exportDrawings(selectedDigitalDrawingIds, this.selectedEstimateName)
      .catch((err) => {
        console.error(err);
        this.toastService.error(this.translocoService.translate('drawings.drawingExportError'));
      })
      .then(() => {
        this.isExportInProgress$.next(false);
      });
  }

  private getDrawingUploadToolbarItem(): MEPToolbarItem {
    return this.enableTrimbleConnectProjects && this.enableOrganizeDrawings
      ? {
          ...defaultCreateToolbarItem,
          id: 'add-drawings-button',
          text: this.translocoService.translate('drawingsFeature.newDrawingList.addDrawings'),
          itemClicked: () => this.toggleAddDrawingModal(),
        }
      : {
          ...defaultCreateToolbarItem,
          id: this.uploadButtonId,
          text: this.translocoService.translate('drawingsFeature.newDrawingList.uploadDrawing'),
        };
  }

  toggleAddDrawingModal() {
    this.isAddDrawingsModalVisible = !this.isAddDrawingsModalVisible;
  }
}
