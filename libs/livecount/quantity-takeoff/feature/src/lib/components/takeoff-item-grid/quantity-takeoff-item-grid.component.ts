import {
  Component,
  EventEmitter,
  OnInit,
  Output,
  ViewChild,
  OnDestroy,
  TemplateRef,
  AfterViewInit,
} from '@angular/core';
import { MEPColumnOptions, MEPGridComponent, MEPGridOptions, createExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffItemGridConfig, ValidEditOperations } from './configuration/takeoff-item-grid-config';
import { TranslocoService } from '@ngneat/transloco';
import { QuantityTakeoffItem, UpdateItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import {
  defaultCreateToolbarItem,
  defaultCustomButtonToolbarItem,
  defaultCustomHtmlToolbarItem,
  defaultDeleteToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import {
  QuantityTakeoffFacade,
  QuantityTakeoffManagerFacade,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { filter, first, map, skip, startWith, take, takeUntil } from 'rxjs/operators';
import { BehaviorSubject, combineLatest, Subject } from 'rxjs';
import { QuantityTakeoffGridExtensionMethods } from './configuration/quantity-takeoff-grid-extension-methods';
import DataSource from 'devextreme/data/data_source';
import $ from 'jquery';
import { StateService } from '../../application-services/state.service';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { CellClickEvent } from 'devextreme/ui/data_grid';
import { USER_SELECTED_VIEW, View } from '@hcworkspace/livecount/mep-grid-views/model';
import { Guid } from 'guid-typescript';
import { formatDate } from '@angular/common';
import { Workbook } from 'exceljs';
import { exportDataGrid } from 'devextreme/excel_exporter';
import saveAs from 'file-saver';
import { featureScopeName } from '../../transloco.scope';
import { QuantityNames } from '../../assets/default-data/quantity-names';
import { createDialogOptions, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SessionStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { MepGridViewsApi } from '@hcworkspace/livecount/mep-grid-views/api';

type fileSaverType = { saveAs: Function };
type excelExporterType = { exportDataGrid };

@Component({
  selector: 'mep-quantity-takeoff-item-grid',
  templateUrl: './quantity-takeoff-item-grid.component.html',
  styleUrls: ['./quantity-takeoff-item-grid.component.scss'],
})
export class TakeoffItemGridComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;
  @ViewChild('viewSelector', { static: true }) viewSelector: TemplateRef<any>;
  @ViewChild('viewMenus', { static: true }) viewMenus: TemplateRef<any>;
  @ViewChild('columnOptions', { static: true }) columnOptionsTemplate: TemplateRef<any>;
  @ViewChild('columnOptionsButton', { static: true }) columnOptionsButtonTemplate: TemplateRef<any>;
  gridOptions: MEPGridOptions;
  selectedRow: QuantityTakeoffItem;
  private selectedRows = new BehaviorSubject<QuantityTakeoffItem[]>([]);
  private isTakeoffItemsAvailable = new BehaviorSubject<boolean>(false);
  private unsubscribe$ = new Subject<void>();
  private isColumnFilterActive = false;
  takeoffItems: DataSource;
  hasQuantityTakeoffIds: boolean;
  selectedView: View;
  defaultView: View = {
    id: Guid.create().toString(),
    name: this.translocoService.translate('quantityTakeoffFeature.views.defaultView'),
    gridConfig: {},
    isDefaultView: true,
  };
  isGridEdited: boolean;
  isGridLoaded: boolean;
  currentGridStateInfo: any;
  visibleColumnsList: { id: string; text: string }[] = [];
  hiddenColumnsList: { id: string; text: string }[] = [];
  isColumnOptionsChangesPending: boolean;
  updatedVisibleColumnsList: { id: string; text: string }[] = [];
  private visibleColumnsListChange$ = new BehaviorSubject<{ id: string; text: string }[]>([]);
  selectedEstimateId: string;
  loaderEnabled: boolean;
  ExpandedRowKeys: string[] = [];
  isRowSelected: boolean;
  elementRowSelected: boolean;
  scrollLeft: number;
  areColumnOptionsLoaded: boolean = false;
  fileSaver: fileSaverType = { saveAs };
  excelExporter: excelExporterType = { exportDataGrid };

  @Output() addTakeoff: EventEmitter<{ isTakeoffElementButtonClick?: boolean }> = new EventEmitter();
  @Output() selectedTakeoffId: EventEmitter<string> = new EventEmitter();
  @Output() viewHiddenColumnInfo: EventEmitter<{ hiddenColumnInfo?: string[] }> = new EventEmitter();
  @Output() selectedTakeoffRow: EventEmitter<QuantityTakeoffItem> = new EventEmitter();

  constructor(
    private gridConfig: TakeoffItemGridConfig,
    private translocoService: TranslocoService,
    private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade,
    private stateService: StateService,
    private quantityTakeoffFacade: QuantityTakeoffFacade,
    private toastService: MepToastService,
    private dialogService: MepDialogService,
    private sessionStorage: SessionStorageService,
    private mepGridViewsApiService: MepGridViewsApi
  ) {
    this.mepGridViewsApiService.setDefaultView(this.defaultView)
  }

  ngOnInit(): void {
    this.quantityTakeoffManagerFacade.setGridEdited(false);

    this.stateService.selectedEstimateId$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((selectedEstimateId) => selectedEstimateId != null)
      )
      .subscribe((selectedEstimateId) => {
        this.selectedEstimateId = selectedEstimateId;
        //takeoff manager items fetch call
        this.takeoffItems = this.gridConfig.getDataSourceConfiguration(selectedEstimateId);
        //grid options set up
        this.setUpGridOptions();
      });

    this.quantityTakeoffManagerFacade.columnOptions$
      .pipe(
        filter((columnOptions) => columnOptions != undefined),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((columnOptions) => {
        this.areColumnOptionsLoaded = true;
        this.isGridLoaded = false;
        this.takeoffItems.reload();
      });

    this.quantityTakeoffFacade.quantityTakeoffCommitted$
      .pipe(
        filter((item) => item != undefined),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((item) => {
        if (this.gridConfig.jobItemTypes.includes(item.payload.itemType)) {
          this.takeoffItems.reload();
        } else {
          this.quantityTakeoffManagerFacade.loadColumnOptions(this.selectedEstimateId);
        }
      });

    this.initializeOnTakeoffManagerLoaded();

    this.quantityTakeoffManagerFacade.selectedRowItem$.pipe(takeUntil(this.unsubscribe$)).subscribe((row) => {
      this.elementRowSelected = false;
      if (row) {
        this.selectedRow = row;
        this.selectedRows.next([row]);
        this.fetchTakeoffItemDetails();
        if (row.parentId) {
          this.elementRowSelected = true;
          this.mepGrid.dxGrid?.instance?.deselectAll();
        }
      }
    });

    combineLatest([
      this.quantityTakeoffManagerFacade.isTakeoffItemDeleted$,
      this.quantityTakeoffManagerFacade.quantityTakeoffIdsForDeletion$,
    ])
      .pipe(
        filter(([isTakeoffItemDeleted, quantityTakeoffIds]) => isTakeoffItemDeleted === true && quantityTakeoffIds != undefined),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(([isTakeoffItemDeleted, quantityTakeoffIds]) => {
        this.hasQuantityTakeoffIds = quantityTakeoffIds.length > 0;
        if (this.hasQuantityTakeoffIds) {
          this.stateService.deleteAnnotationGroupsByQuantityTakeoffIds(quantityTakeoffIds);
        }
        this.quantityTakeoffManagerFacade.loadColumnOptions(this.selectedEstimateId);
        this.quantityTakeoffManagerFacade.isTakeoffManagerLoaded$
          .pipe(
            skip(1),
            take(1),
            filter((loaded) => loaded),
            takeUntil(this.unsubscribe$)
          )
          .subscribe(() => {
            if (!this.hasQuantityTakeoffIds) {
              this.quantityTakeoffManagerFacade.resetQuantityTakeoffIdsAndIsTakeoffItemDeleted();
              this.toastService.success(
                this.translocoService.translate('quantityTakeoffFeature.deleteTakeoff.deleteSuccessful')
              );
            }
            this.onSelectionChanged({ currentDeselectedRowKeys: [], selectedRowsData: [] });
          });
      });

    combineLatest([
      this.quantityTakeoffManagerFacade.isTakeoffItemDeleted$,
      this.stateService.isAnnotationGroupDeleted$,
    ])
      .pipe(
        filter(([isTakeoffItemDeleted, isAnnotationGroupDeleted]) => isAnnotationGroupDeleted === true),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(([isTakeoffItemDeleted, isAnnotationGroupDeleted]) => {
        this.quantityTakeoffManagerFacade.resetQuantityTakeoffIdsAndIsTakeoffItemDeleted();
        if (isTakeoffItemDeleted && this.hasQuantityTakeoffIds) {
          this.toastService.success(
            this.translocoService.translate('quantityTakeoffFeature.deleteTakeoff.deleteSuccessful')
          );
        }
      });

    combineLatest([
      this.quantityTakeoffManagerFacade.isTakeoffItemDeleted$,
      this.stateService.isAnnotationGroupDeletionFailed$,
    ])
      .pipe(
        filter(
          ([isTakeoffItemDeleted, isAnnotationGroupDeletionFailed]) => isAnnotationGroupDeletionFailed === true
        ),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(([isTakeoffItemDeleted, isAnnotationGroupDeletionFailed]) => {
        this.quantityTakeoffManagerFacade.resetQuantityTakeoffIdsAndIsTakeoffItemDeleted();
        if (isTakeoffItemDeleted && this.hasQuantityTakeoffIds) {
          this.toastService.error(this.translocoService.translate('quantityTakeoffFeature.deleteTakeoff.deleteFailed'));
        }
      });

    this.stateService.isApplicationSettingsGroupExists$
      .pipe(
        filter((exists) => exists !== undefined),
        take(1)
      )
      .subscribe((exists) => {
        if (exists) {
          this.stateService.getAllMepGridViews();
        } else {
          this.stateService.setSelectedView(this.defaultView);
        }
      });

    this.stateService.selectedView$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((selectedView) => !!selectedView)
      )
      .subscribe((selectedView) => {
        const previousSelectedView = this.selectedView;
        this.selectedView = selectedView;
        this.sessionStorage.set(USER_SELECTED_VIEW, selectedView.name);
        if (previousSelectedView && selectedView.isDefaultView && !selectedView.gridConfig?.columns) {
          this.mepGridViewsApiService.setDefaultView({ ...this.selectedView, gridConfig: { ...this.selectedView.gridConfig, columns: this.getDefaultViewColumns() } });
          this.stateService.setSelectedView({ ...this.selectedView, gridConfig: { ...this.selectedView.gridConfig, columns: this.getDefaultViewColumns() } });
          return;
        }
        this.updateGridState();
      });

    this.stateService.isGridViewUpdated$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((updated) => updated && !this.selectedView.isDefaultView)
      )
      .subscribe((updated) => {
        const message = this.translocoService.translate('quantityTakeoffFeature.views.viewUpdatedSuccessfully', {
          viewName: this.selectedView?.name,
        });
        this.toastService.success(message);
        this.stateService.setIsGridUpdated(false);
      });

    this.quantityTakeoffManagerFacade.isGridEdited$.pipe(takeUntil(this.unsubscribe$)).subscribe((isGridEdited) => {
      this.isGridEdited = isGridEdited;
    });

    this.visibleColumnsListChange$.pipe(takeUntil(this.unsubscribe$)).subscribe((visibleColumnsList) => {
      if (visibleColumnsList && this.mepGrid.dxGrid && this.mepGrid.dxGrid.dataSource instanceof DataSource) {
        const idField: keyof QuantityTakeoffItem = 'id';
        const estimateIdField: keyof QuantityTakeoffItem = 'estimateId';
        const jobModelIdField: keyof QuantityTakeoffItem = 'jobModelId';
        let visibleColumns: string[] = [idField, estimateIdField, jobModelIdField];
        visibleColumns = visibleColumns.concat(
          visibleColumnsList
            .filter((col) => col.id !== 'documentName' && col.id !== this.gridConfig.rowSelector)
            .map((col) => col.id)
        );
        this.mepGrid.dxGrid.dataSource.loadOptions().select = visibleColumns;
        this.mepGrid.dxGrid.dataSource.reload();
      }
    });

    this.quantityTakeoffManagerFacade.isQuantityRestored$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((isQuantityRestored) => isQuantityRestored !== undefined)
      )
      .subscribe((isQuantityRestored) => {
        (this.mepGrid.dxGrid.dataSource as DataSource).reload();
      });

    window.onresize = () => this.addNoDataText({ component: this.mepGrid.dxGrid.instance });
  }

  ngAfterViewInit(): void {
    this.mepGrid.dxGrid?.instance.on('cellClick', this.onCellClick);
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

  /* This method is specifically designed to initialize the Quantity takeoff manager on isTakeoffManagerLoaded subscription.
 It is crucial that this method is not invoked from any other part of the codebase.
 Calling this method from elsewhere could lead to unintended behavior or system instability.
 Ensure that all initialization logic on isTakeoffManagerLoaded subscription is contained within this method. */
  initializeOnTakeoffManagerLoaded() {
    this.quantityTakeoffManagerFacade.isTakeoffManagerLoaded$
      .pipe(
        filter((loaded) => loaded),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        if (this.isColumnOptionsChangesPending) {
          this.handleColumnOptionChanges();
          this.updateVisibleAndHiddenList();
          this.viewHiddenColumnInfo.emit({
            hiddenColumnInfo: this.hiddenColumnsList ? this.hiddenColumnsList.map((col) => col.id) : [],
          });
        } else if (this.loaderEnabled) {
          this.mepGrid.dxGrid.instance.instance().endCustomLoading();
          this.loaderEnabled = false;
        } else {
          if (this.selectedView?.isDefaultView && (this.areColumnOptionsLoaded || !this.isGridLoaded)) {
            this.setUpColumns();
            this.areColumnOptionsLoaded = false;
          }
          // rowselector column needs to be fixed in order to sh ow up as a first column
          this.mepGrid.dxGrid?.instance.columnOption(this.gridConfig.rowSelector, 'fixed', true);
          //on grid setup, all collumns are not available so do this after populating columns
          this.mepGrid.dxGrid?._setOption('filterRow.visible', true);
          this.hasQuantityTakeoffIds = false;
          this.quantityTakeoffManagerFacade.resetIsTakeoffManagerLoaded();
          this.isGridLoaded = true;
          this.isTakeoffItemsAvailable.next(this.takeoffItems.items().length > 0);
          this.updateVisibleAndHiddenList();
        }
      });
  }

  private fetchTakeoffItemDetails() {
    let itemRowDetails: QuantityTakeoffItem;
    if (this.selectedRow.parentId === null || !this.selectedRow.hasOwnProperty('parentId')) {
      itemRowDetails = this.selectedRow;
    } else {
      itemRowDetails = this.takeoffItems.items().find((item) => item.id === this.selectedRow.parentId);
    }
    this.selectedTakeoffRow.emit(itemRowDetails);
  }

  private setUpGridOptions() {
    this.gridOptions = this.gridConfig.options;
    this.gridOptions.masterDetail = {
      enabled: true,
      template: 'takeoffElementGridTemplate',
    };
    this.gridOptions.scrolling = {
      showScrollbar: 'onHover',
      rowRenderingMode: 'virtual',
      mode: 'virtual',
    };
    this.gridOptions.columnAutoWidth = false;
    this.gridOptions.paging.pageSize = 100;
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.disabled = false;
    this.gridOptions.sorting.mode = 'multiple';
    this.gridOptions.remoteOperations = true;
    this.gridOptions.dataSource = this.takeoffItems;
    this.gridOptions.editing.trimValues = true;
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.stateStoring.customLoad = async () => {
      console.log('Loading');
      return this.stateService.loadSelectedViewGridConfig
    };
    this.gridOptions.stateStoring.customSave = (e) => this.currentGridState(e);

    this.gridOptions.extensionMethods = createExtensionMethods(<QuantityTakeoffGridExtensionMethods>{
      loadCellLookupData: this.gridConfig.loadItemTypeCellLookupData,
      customCellDisplayValue: this.gridConfig.getCustomCellDisplayValue,
    });
    this.gridOptions.onSelectionChanged = (e) => this.onSelectionChanged(e);
    this.gridOptions.onContentReady = this.onContentReady;
    this.gridOptions.onOptionChanged = this.onOptionChanged;
    this.gridOptions.onCellPrepared = (e) => this.onCellPrepared(e);
    this.gridOptions.onRowUpdating = (e) => this.onRowUpdating(e);
    this.gridOptions.onRowUpdated = (e) => this.onRowUpdated(e);
    this.setUpToolbarOptions();
  }

  onRowUpdating(e) {
    if (e.newData && 'itemType' in e.newData) {
      const updateItemTypeRequest: UpdateItemType = {
        estimateId: e.oldData.estimateId,
        itemId: e.key,
        proposedItemTypeChange: e.newData.itemType,
      };
      this.quantityTakeoffManagerFacade.updateItemType(updateItemTypeRequest);
    }
  }

  onRowUpdated(e) {
    if (e.data && 'itemType' in e.data) {
      this.mepGrid.dxGrid.instance.closeEditCell();
      this.quantityTakeoffManagerFacade.quantityTakeoffIdsForDeletion$
        .pipe(first(), takeUntil(this.unsubscribe$))
        .subscribe((quantityTakeoffIds) => {
          if (quantityTakeoffIds?.length > 0) {
            this.stateService.deleteAnnotationGroupsByQuantityTakeoffIds(quantityTakeoffIds);
          }
          this.quantityTakeoffManagerFacade.loadColumnOptions(this.selectedEstimateId);
        });
    }
  }

  private onSelectionChanged(e) {
    if (this.isRowSelected || this.rowDeselected(e)) {
      this.quantityTakeoffManagerFacade.rowSelected(e.selectedRowsData[0]);
      this.selectedRows.next(e.selectedRowsData || []);
    }
  }

  private rowDeselected(e): boolean {
    return !this.elementRowSelected && e.currentDeselectedRowKeys.length > 0;
  }

  private onContentReady = (event) => {
    setTimeout(() => {
      let scroll = event.component.getScrollable();
      scroll.on('scroll', () => {
        this.scrollLeft = scroll.scrollLeft();
      });
    });
    if (this.ExpandedRowKeys.length > 0) {
      this.updatedCurrentGridStateInfo();
    }
    if (this.isColumnFilterActive) {
      this.addNoDataText(event);
    }
  };

  private onOptionChanged = (event) => {
    if (this.isGridLoaded)
    this.validateIsGridEditEvent(event);
    if (event.fullName.match(/columns\[\d+].filterValue/)) {
      this.isColumnFilterActive = event.value !== null;
    } else if (event.fullName.includes(ValidEditOperations.orderChange)) {
      this.getVisibleColumnsList();
    }
  };

  private onCellPrepared(e: any) {
    if (!!e.row && e.row.isExpanded && !this.ExpandedRowKeys.includes(e.row.key)) {
      this.ExpandedRowKeys.push(e.row.key);
      this.mepGrid.dxGrid.instance.instance().beginCustomLoading('');
      this.loaderEnabled = true;
      setTimeout(() => {
        this.updatedCurrentGridStateInfo();
      }, 2000);
    }
  }

  onElementUpdated(e: string) {
    (this.mepGrid.dxGrid.dataSource as DataSource).reload();
  }

  private currentGridState(gridState: any) {
    if (this.validGridStateUpdate()) {
      if (this.selectedView?.id === this.defaultView.id && Object.keys(this.selectedView.gridConfig).length === 0) {
        console.log('setting Gridstate', gridState);
        this.mepGridViewsApiService.setDefaultView({ ...this.defaultView, gridConfig: gridState });
      }
      this.currentGridStateInfo = gridState;
      this.currentGridStateInfo.columns.forEach((col) => {
        const visibleWidth = this.mepGrid.dxGrid.instance.columnOption(col.dataField).visibleWidth;
        if (visibleWidth !== undefined) {
          col.visibleWidth = visibleWidth;
        }
      });
      this.quantityTakeoffManagerFacade.setCurrentGridState(gridState);
    }
  }

  private updatedCurrentGridStateInfo() {
    if (this.validGridStateUpdate()) {
      //update the visible width of the columns in the current grid state Info
      let girdState = { ...this.currentGridStateInfo } as any;
      let modifiedColumns = girdState.columns?.map((col) => {
        let colCopy = { ...col };
        const visibleWidth = this.mepGrid.dxGrid.instance.columnOption(col.dataField, 'visibleWidth');
        if (visibleWidth !== undefined) {
          colCopy.visibleWidth = visibleWidth;
        }
        return colCopy;
      });
      girdState.columns = modifiedColumns;
      this.currentGridStateInfo = girdState;
    }
  }

  //No changes in the grid state when row selector/expand column is clicked
  validGridStateUpdate(): boolean {
    let isValidGridStateUpdate = true;
    if (this.isRowSelected || this.elementRowSelected) {
      this.isRowSelected = false;
      this.elementRowSelected = false;
      isValidGridStateUpdate = false;
    }
    return isValidGridStateUpdate;
  }

  private setUpToolbarOptions() {
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultCustomHtmlToolbarItem,
        id: 'columnOptions',
        location: 'before',
        htmlTemplateRef: this.columnOptionsButtonTemplate,
      },
      {
        ...defaultCustomButtonToolbarItem,
        id: 'addTakeoffElementButton',
        imageSrc: 'assets/images/add_Takeoff_element_button.svg',
        disableItem$: this.selectedRows.asObservable().pipe(map((rows) => rows.length <= 0)),
        tooltipText: this.translocoService.translate(
          featureScopeName + '.addTakeoff.addTakeoffElement.addTakeoffElementToolTipText'
        ),
        itemClicked: (_) => this.onAddTakeoffItemOrElementClick(true),
      },
      {
        ...defaultDeleteToolbarItem,
        id: 'deleteItemButton',
        disableItem$: this.selectedRows.asObservable().pipe(map((rows) => rows.length <= 0)),
        tooltipText: this.translocoService.translate(featureScopeName + '.deleteTakeoff.deleteItem'),
        itemClicked: () => {
          this.deleteTakeoffItem();
        },
      },
      {
        ...defaultCustomButtonToolbarItem,
        id: 'downloadTakeoffDataButton',
        disableItem$: this.isTakeoffItemsAvailable.asObservable().pipe(map((isAvailable) => !isAvailable)),
        itemClicked: () => {
          this.downloadTakeoffItems();
        },
        iconOnly: true,
        templateCssClass: 'ticons ticons-file_download',
        tooltipText: this.translocoService.translate(featureScopeName + '.downloadTakeoffData.tooltip'),
      },
      {
        ...defaultCreateToolbarItem,
        id: 'addTakeoffButton',
        text: this.translocoService.translate(featureScopeName + '.addTakeoff.addTakeoffButtonText'),
        itemClicked: (_) => this.onAddTakeoffItemOrElementClick(),
      },
    ];
  }

  downloadTakeoffItems() {
    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet();

    this.excelExporter
      .exportDataGrid({
        component: this.mepGrid.dxGrid.instance,
        worksheet,
        customizeCell: (options: any) => {
          this.customizeExcelCell(options);
        },
        selectedRowsOnly: false,
      })
      .then(() => {
        worksheet.spliceRows(1, 0, [this.translocoService.translate(featureScopeName + '.downloadTakeoffData.label')]);
        worksheet.getCell('A1').alignment = { horizontal: 'center' };
        worksheet.getCell('A1').font = { italic: true, bold: true };
        worksheet.mergeCells(1, 1, 1, worksheet.columnCount);
        worksheet.views = [{ state: 'frozen', ySplit: 2 }];

        let fileName = `${this.translocoService.translate(
          featureScopeName + '.downloadTakeoffData.label'
        )} ${formatDate(new Date(), 'yyyy-MM-dd-HH-mm', 'en')}.xlsx`;

        workbook.xlsx.writeBuffer().then((buffer) => {
          this.fileSaver.saveAs(new Blob([buffer], { type: 'application/octet-stream' }), fileName);
        });
      });
  }

  customizeExcelCell(options: any): any {
    if (options.gridCell.rowType === 'data') {
      switch (options.gridCell.column.dataField) {
        case 'itemType':
        case 'jobModelId':
          options.excelCell.value = this.gridConfig.getCustomCellDisplayValue(options.gridCell);
          break;
      }
    }
  }

  onAddTakeoffItemOrElementClick(isTakeoffElementButtonClick?: boolean) {
    //on Add Item Click, deselect the annotation selected
    this.selectedTakeoffId.emit(this.gridConfig.clearSelectedAnnotation);
    if (isTakeoffElementButtonClick) {
      this.addTakeoff.emit({ isTakeoffElementButtonClick: true });
    } else {
      this.addTakeoff.emit();
    }
  }

  selectedElementTakeoffId(takeoffId: string) {
    this.selectedTakeoffId.emit(takeoffId);
  }

  onCellClick = (event: CellClickEvent) => {
    if (event) {
      let data = event.data;
      let column = event.column?.name;
      this.isRowSelected = column === this.gridConfig.rowSelector;

      if (data) {
        let cellData = data[column];
        //emitted 'clearSelectedAnnotation' string in order to deselect the selected annotation on clicking away from the cell
        this.selectedTakeoffId.emit(cellData?.quantityTakeoffId ?? this.gridConfig.clearSelectedAnnotation);
      }
    }
  };

  updateGridState() {
    const gridState = this.selectedView.gridConfig;
    this.currentGridStateInfo = gridState;
    this.quantityTakeoffManagerFacade.setCurrentGridState(gridState);
    this.mepGrid.dxGrid?.instance.state(gridState);
    this.loadVisibleColumnsDetails();
    this.viewHiddenColumnInfo.emit({
      hiddenColumnInfo: this.selectedView.hiddenColumnsInfo,
    });
  }

  saveCurrentGridState() {
    this.stateService.updateMepGridView(this.selectedView.id, 'Value', {
      gridConfig: this.currentGridStateInfo,
      hiddenColumnsInfo: this.hiddenColumnsList?.map((col) => col.id),
    });
    this.quantityTakeoffManagerFacade.setGridEdited(false);
  }

  onApplyChanges(changes: { visibleList: { id: string; text: string }[] }) {
    let currentVisibleColumns = this.getCurrentApplicableVisibleColumns().map((col) => {
      return col.name;
    });
    let visibleColumnsList = changes.visibleList.map((col) => col.id);
    if (
      !(
        currentVisibleColumns.length === visibleColumnsList.length &&
        currentVisibleColumns.every((column, index) => column === visibleColumnsList[index])
      )
    ) {
      this.updatedVisibleColumnsList = changes.visibleList;
      this.isColumnOptionsChangesPending = true;
      this.visibleColumnsListChange$.next(this.updatedVisibleColumnsList);
    }
  }

  private handleColumnOptionChanges() {
    let columnList = this.updatedVisibleColumnsList.map((col) => col.id);
    let currentVisibleColumns = this.getCurrentApplicableVisibleColumns().map((col) => {
      return col.name;
    });
    this.handlePropertiesColumnConfigurations(currentVisibleColumns, columnList);
    this.handleColumnVisibilityAndOrder(columnList);
    this.mepGrid.dxGrid.instance.repaint();
    this.quantityTakeoffManagerFacade.setGridEdited(true);
    this.updatedVisibleColumnsList = [];
    this.isColumnOptionsChangesPending = false;
  }

  setUpColumns() {
    if (!this.mepGrid?.dxGrid) {
      return; // Exit early if the grid is not available
    }

    const allColumns = this.gridOptions.columns?.map((col) => col?.name) as string[];
    const columnVisibilityMap = new Map();

    // Populate columnVisibilityMap with index information
    (this.selectedView?.gridConfig?.columns || []).forEach((col: any, index: any) => {
      columnVisibilityMap.set(col, index);
    });

    const currentVisibleColumns = [
      ...this.gridConfig.quantityTakeoffItemDetailColumns,
      ...this.gridConfig.columnsToShow,
    ];
    // Set visibility to false for other columns
    allColumns.forEach((column) => {
      if (currentVisibleColumns.includes(column)) {
        const visibleIndex = columnVisibilityMap.has(column)
          ? columnVisibilityMap.get(column)
          : currentVisibleColumns.indexOf(column);

        this.mepGrid.dxGrid.instance.columnOption(column, 'visible', true);
        this.mepGrid.dxGrid.instance.columnOption(column, 'visibleIndex', visibleIndex);
      } else {
        this.mepGrid.dxGrid.instance.columnOption(column, 'visible', false);
      }
    });

    this.gridOptions.columns?.forEach((column) => {
      const columnName = column?.name;
      if (
        columnName &&
        !this.gridConfig.quantityTakeoffItemDetailColumns.includes(columnName) &&
        this.gridConfig.columnsToShow
      ) {
        column.visible = this.gridConfig.columnsToShow.includes(columnName);
      }
    });
  }

  getDefaultViewColumns(): MEPColumnOptions[] {
    const currentVisibleColumns = [
      ...this.gridConfig.quantityTakeoffItemDetailColumns,
      ...this.gridConfig.columnsToShow,
    ];

    return this.gridOptions.columns.map((column) => {
      const newColumn = { ...column, visible: currentVisibleColumns.includes(column.name)  };
      if (newColumn.visible) {
        newColumn.visibleIndex = currentVisibleColumns.indexOf(column.name);
      }
      return newColumn
    });
  }

  private handlePropertiesColumnConfigurations(currentVisibleColumns: string[], visibleListColumn: string[]) {
    const propertiesToRemove = currentVisibleColumns.filter(
      (columnName) => !visibleListColumn.includes(columnName)  && is3DProperty(columnName));
    if (propertiesToRemove.length > 0) {
      this.removeColumnConfiguration(propertiesToRemove);
    }

    const propertiesToAdd = visibleListColumn.filter(
      (columnName) => !currentVisibleColumns.includes(columnName)  && is3DProperty(columnName));
    if (propertiesToAdd.length > 0) {
      this.addColumnConfiguration(propertiesToAdd);
    }
  }

  private handleColumnVisibilityAndOrder(visibleListColumn: string[]) {
    //set Visibility
    this.gridConfig.getAllApplicableColumns()?.forEach((columnName) => {
      this.mepGrid.dxGrid.instance.columnOption(
        columnName,
        'visible',
        visibleListColumn.findIndex((col) => col === columnName) > -1
      );
    });
    //set the column order as per the visible list
    let column = this.mepGrid.dxGrid?.instance
      .getVisibleColumns()
      .filter((column) => column.groupIndex === undefined)
      .map((col) => col.name);
    column.forEach((columnName) => {
      this.mepGrid.dxGrid.instance.columnOption(
        columnName,
        'visibleIndex',
        visibleListColumn.findIndex((col) => col === columnName) + 1
      );
    });
  }

  private validateIsGridEditEvent(event) {
    const eventName = event.fullName.includes('columns') ? event.fullName.split('.')[1] : event.fullName;

    if (!this.isGridLoaded || !this.gridConfig.validEditOperations.includes(eventName)) {
      return;
    } else if (!this.isGridEdited && eventName) {
      this.isGridEdited = this.gridConfig.validateGridEditEvent(event);
    }
    console.log('Setting Edited', this.isGridEdited, this.selectedView);
    this.quantityTakeoffManagerFacade.setGridEdited(this.isGridEdited && this.selectedView?.gridConfig?.columns);
  }

  private removeColumnConfiguration(columnNames: string[]) {
    columnNames.forEach((columnName) => {
      this.mepGrid.dxGrid?.instance.deleteColumn(columnName);
    });
  }

  private addColumnConfiguration(columnNames: string[]) {
    columnNames.forEach((columnName) => {
      let column = this.gridConfig.getPropertiesColumnConfiguration(columnName);
      if (this.mepGrid.dxGrid?.instance?.addColumn) {
        this.mepGrid.dxGrid.instance.addColumn(column);
      }
    });
  }

  private addNoDataText(event: any) {
    const noDataSpan = $(event.component.element()).find('.dx-datagrid-nodata');
    if (noDataSpan.length > 0) {
      const replaceNoDataSpan = document.createElement('span');
      replaceNoDataSpan.id = 'noDataSpan';

      if (this.isColumnFilterActive) {
        replaceNoDataSpan.append(
          `${this.translocoService.translate('quantityTakeoffFeature.takeoffManager.noDataClearFiltersText')}`
        );
      }
      setTimeout(() => noDataSpan.html(replaceNoDataSpan), 100);
    }
  }

  private loadVisibleColumnsDetails() {
    if (!this.selectedView.isDefaultView) {
      let visibleColumnsInView = this.selectedView.gridConfig?.columns
        .filter((col) => col.visible)
        .map((column) => {
          return { text: is3DProperty(column.name) ? column.name : column.caption, id: column.name };
        });
      this.visibleColumnsListChange$.next(visibleColumnsInView);
    } else {
      this.setUpColumns();
    }
  }

  updateVisibleAndHiddenList() {
    //update the hidden and visisble columns list on close of column options panel
    this.getVisibleColumnsList();
    this.getHiddenColumnsList();
  }

  private getVisibleColumnsList() {
    let allVisibleColumns = this.getCurrentApplicableVisibleColumns();
    if (allVisibleColumns) {
      this.visibleColumnsList = allVisibleColumns.map((column) => {
        if (Object.values(QuantityNames).includes(column.name as QuantityNames)) {
          return { text: column.caption.split('(')[0].trim(), id: column.name };
        } else {
          return { text: column.caption, id: column.name };
        }
      });
    }
  }

  private getHiddenColumnsList() {
    this.hiddenColumnsList = [];
    let allColumnNames = this.gridConfig.getAllApplicableColumns();

    if (allColumnNames) {
      let hiddenColumnsNameList = allColumnNames.filter(
        (column) => this.visibleColumnsList.findIndex((col) => col.id === column) == -1
      );

      hiddenColumnsNameList.forEach((column) => {
        let columnDetails = this.gridOptions.columns.find((col) => col?.name === column);

        if (columnDetails) {
          if (Object.values(QuantityNames).includes(columnDetails.name as QuantityNames)) {
            this.hiddenColumnsList.push({ text: columnDetails.caption.split('(')[0].trim(), id: columnDetails.name });
          } else {
            this.hiddenColumnsList.push({ text: columnDetails.caption, id: columnDetails.name });
          }
        } else {
          this.hiddenColumnsList.push({ text: column, id: column });
        }
      });
      this.hiddenColumnsList.sort((a, b) => a.text.localeCompare(b.text));
    }
  }

  getCurrentApplicableVisibleColumns() {
    //filter row selector
    return this.mepGrid.dxGrid?.instance
      .getVisibleColumns()
      .filter((column) => column.name !== this.gridConfig.rowSelector && column.type !== this.gridConfig.detailExpand);
  }

  deleteTakeoffItem() {
    let deleteItemId = this.selectedRow.id;
    const dialogOptions = createDialogOptions({
      title: this.translocoService.translate(featureScopeName + '.deleteTakeoff.deleteTakeoffHeader'),
      primaryButtonText: this.translocoService.translate(featureScopeName + '.deleteTakeoff.delete'),
      secondaryButtonText: this.translocoService.translate(featureScopeName + '.cancel'),
      dialogWidth: '316px',
      useInnerHTML: true,
    });

    dialogOptions.message = !!this.selectedRow.parentId
      ? this.translocoService.translate(featureScopeName + '.deleteTakeoff.deleteTakeoffElementMessage')
      : this.translocoService.translate(featureScopeName + '.deleteTakeoff.deleteTakeoffMessage');

    const deleteDialog = this.dialogService.customDialog(dialogOptions);

    deleteDialog.afterClosed$.subscribe((deleteConfirmed) => {
      if (deleteConfirmed) {
        this.quantityTakeoffManagerFacade.deleteQuantityTakeoffItem(deleteItemId);
      }
    });
  }
}

function is3DProperty(property?: string): boolean {
  return property?.includes(',') ?? false;
}
