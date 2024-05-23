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
import {
  MEPGridComponent,
  MEPGridOptions,
  createColumnOptions,
  createExtensionMethods,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffItemGridConfig, ValidEditOperations } from './configuration/takeoff-item-grid-config';
import { TakeoffItemGridColumnDefinition } from './configuration/takeoff-item-grid-column-definition';
import { TranslocoService } from '@ngneat/transloco';
import { ItemType, QuantityTakeoffItem, QuantityValue } from '@hcworkspace/livecount/quantity-takeoff/model';
import {
  defaultCreateToolbarItem,
  defaultCustomHtmlToolbarItem,
  defaultDeleteToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import {
  QuantityTakeoffFacade,
  QuantityTakeoffManagerFacade,
  QuantityTakeoffService,
  RequestOptions,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { filter, map, takeUntil } from 'rxjs/operators';
import { BehaviorSubject, Subject } from 'rxjs';
import { QuantityTakeoffGridExtensionMethods } from './configuration/quantity-takeoff-grid-extension-methods';
import DataSource from 'devextreme/data/data_source';
import $ from 'jquery';
import { StateService } from '../../application-services/state.service';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { CellClickEvent } from 'devextreme/ui/data_grid';
import { View } from '@hcworkspace/livecount/mep-grid-views/model';
import { Guid } from 'guid-typescript';
import { ItemTypesQuantitiesMapping } from '../../assets/default-data/item-types-quantities-mapping';
import { QuantityNames } from '../../assets/default-data/quantity-names';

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
  itemTypes: ItemType[];
  selectedRow: QuantityTakeoffItem;
  private selectedRows = new BehaviorSubject<QuantityTakeoffItem[]>([]);
  private unsubscribe$ = new Subject<void>();
  private isColumnFilterActive = false;
  takeoffItems: DataSource;
  hasAnnotation: boolean;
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
  quantityTakeoffItemDetailColumns: string[];
  rowSelector: string = 'rowSelector';
  detailExpand: string = 'detailExpand';
  visibleColumnsList: { id: string; text: string }[] = [];
  hiddenColumnsList: { id: string; text: string }[] = [];
  isColumnOptionsChangesPending: boolean;
  updatedVisibleColumnsList: { id: string; text: string }[] = [];
  private visibleColumnsListChange$ = new BehaviorSubject<{ id: string; text: string }[]>([]);
  selectedEstimateId: string;
  isGetElementsCallTriggered: { id: string; isCallTriggered: boolean }[] = [];
  quantityTakeoffItemExpandedList: { id: string; isExpanded: boolean }[] = [];

  columnsToShow: string[];
  model3DProperties: string[];
  @Output() addTakeoff = new EventEmitter();
  @Output() selectedTakeoffId: EventEmitter<string> = new EventEmitter();
  @Output() viewHiddenColumnInfo: EventEmitter<{ hiddenColumnInfo?: string[] }> = new EventEmitter();

  constructor(
    private gridConfig: TakeoffItemGridConfig,
    private takeoffItemGridColumnDefinition: TakeoffItemGridColumnDefinition,
    private translocoService: TranslocoService,
    private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade,
    private quantityTakeoffService: QuantityTakeoffService,
    private stateService: StateService,
    private quantityTakeoffFacade: QuantityTakeoffFacade,
    private toastService: MepToastService,
    private itemTypesQuantitiesMapping: ItemTypesQuantitiesMapping
  ) {
    this.itemTypes = this.quantityTakeoffService.getItemTypes();
    this.quantityTakeoffItemDetailColumns = [
      this.rowSelector,
      this.takeoffItemGridColumnDefinition.itemDescription.name,
      this.takeoffItemGridColumnDefinition.itemType.name,
      this.takeoffItemGridColumnDefinition.origin.name,
      this.takeoffItemGridColumnDefinition.documentName.name,
    ];
  }

  ngOnInit(): void {
    this.quantityTakeoffManagerFacade.setGridEdited(false);
    this.stateService.model3DProperties$.pipe(takeUntil(this.unsubscribe$)).subscribe((properties) => {
      this.model3DProperties = properties;
    });
    this.stateService.selectedEstimateId$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((selectedEstimateId) => selectedEstimateId != null)
      )
      .subscribe((selectedEstimateId) => {
        this.selectedEstimateId = selectedEstimateId;
        //takeoff manager items fetch call
        this.takeoffItems = this.getDataSourceConfiguration();
        //grid options set up
        this.setUpGridOptions();
      });

    this.quantityTakeoffFacade.quantityTakeoffCommitted$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.takeoffItems.reload();
    });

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
        } else {
          //once the takeoff manager items fetch call completes, populate the columns dynamically based on data and enable filter o the grid
          this.setUpColumnsByRowsItemType();
          // rowselector column needs to be fixed in order to show up as a first column
          this.mepGrid.dxGrid?.instance.columnOption(this.rowSelector, 'fixed', true);
          //on grid setup, all collumns are not available so do this after populating columns
          this.mepGrid.dxGrid?._setOption('filterRow.visible', true);

          this.hasAnnotation = false;
          this.quantityTakeoffManagerFacade.resetIsTakeoffManagerLoaded();
          this.isGridLoaded = true;
          this.updateVisibleAndHiddenList();
        }
      });

    this.quantityTakeoffManagerFacade.selectedRowItem$.pipe(takeUntil(this.unsubscribe$)).subscribe((row) => {
      if (row && row[0]) {
        this.selectedRow = row[0];
        this.selectedRows.next([row[0]]);
      }
    });

    this.quantityTakeoffManagerFacade.isTakeoffItemDeleted$
      .pipe(
        filter((deleted) => deleted),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        this.hasAnnotation =
          Object.values(this.selectedRow).filter(
            (value) =>
              value && typeof value === 'object' && value.hasOwnProperty('annotationId') && value['annotationId']
          ).length >= 1;
        if (this.hasAnnotation) {
          this.deleteTakeoffItemAnnotation();
        }

        this.takeoffItems.reload().then(() => {
          if (!this.hasAnnotation) {
            this.toastService.success(
              this.translocoService.translate('quantityTakeoffFeature.deleteTakeoff.deleteSuccessful')
            );
          }
          this.onSelectionChanged([]);
        });
      });

    this.stateService.isAnnotationGroupDeleted$
      .pipe(
        filter((deleted) => deleted),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        if (this.hasAnnotation) {
          this.toastService.success(
            this.translocoService.translate('quantityTakeoffFeature.deleteTakeoff.deleteSuccessful')
          );
        }
      });

    this.stateService.isAnnotationGroupDeletionFailed$
      .pipe(
        filter((error) => error),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        if (this.hasAnnotation) {
          this.toastService.error(this.translocoService.translate('quantityTakeoffFeature.deleteTakeoff.deleteFailed'));
        }
      });

    this.stateService.isApplicationSettingsGroupExists$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((exists) => exists != undefined)
      )
      .subscribe((exists) => {
        if (exists) {
          this.stateService.getAllMepGridViews();
        } else {
          this.stateService.saveMepGridView(this.defaultView);
        }
      });

    this.stateService.selectedView$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((selectedView) => !!selectedView)
      )
      .subscribe((selectedView) => {
        this.selectedView = selectedView;
        this.updateGridState();
      });

    this.stateService.createdView$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((createdView) => !!createdView && createdView.id !== this.defaultView.id)
      )
      .subscribe((createdView) => {
        const message = this.translocoService.translate('quantityTakeoffFeature.views.viewSavedSuccessfully', {
          viewName: createdView.name,
        });
        this.toastService.success(message);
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
        let visibleColumns = ['id'];
        visibleColumns = visibleColumns.concat(
          visibleColumnsList
            .filter((col) => col.id !== 'documentName' && col.id !== this.rowSelector)
            .map((col) => col.id)
        );
        this.mepGrid.dxGrid.dataSource.loadOptions().select = visibleColumns;
        this.mepGrid.dxGrid.dataSource.reload();
      }
    });
    window.onresize = () => this.addNoDataText({ component: this.mepGrid.dxGrid.instance });
  }

  private deleteTakeoffItemAnnotation() {
    const quantitiesWithAnnotation = Object.values(this.selectedRow).filter(
      (value) => value && typeof value === 'object' && value.hasOwnProperty('annotationId') && value['annotationId']
    );
    if (quantitiesWithAnnotation) {
      const quantityTakeoffId = quantitiesWithAnnotation.map((quantity) => quantity.quantityTakeoffId);
      this.stateService.deleteAnnotationGroupsByQuantityTakeoffIds(quantityTakeoffId);
    }
  }

  ngAfterViewInit(): void {
    this.mepGrid.dxGrid?.instance.on('cellClick', this.onCellClick);
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

  loadCellLookupData = (cell) => {
    switch (cell.column.dataField) {
      case this.takeoffItemGridColumnDefinition.itemType.dataField:
        return this.itemTypes;
    }
  };

  takeoffQuantityCellLookupData = (cell) => {
    let fieldName = cell.column.name;
    let isReadOnlyCell = false;
    let showAnnotation = false;

    if (fieldName !== 'itemDescription' && fieldName !== 'itemType') {
      [isReadOnlyCell, showAnnotation] = this.getTakeoffQuantityInfo(cell);
    }

    return {
      isReadOnly: isReadOnlyCell,
      showAnnotationIcon: showAnnotation,
    };
  };

  highlightText = (cell) => {
    if (
      this.quantityTakeoffItemExpandedList.length > 0 &&
      this.quantityTakeoffItemExpandedList.find((item) => item.id === cell.data.id)?.isExpanded
    ) {
      return true;
    }
    return false;
  };

  getCustomCellDisplayValue = (cell) => {
    switch (cell.column.dataField) {
      case this.takeoffItemGridColumnDefinition.itemType.dataField:
        if (!cell.value || typeof cell.value !== 'string') return '';
        return this.translocoService.translate(`quantityTakeoffFeature.itemTypes.${cell.value}`);
      case this.takeoffItemGridColumnDefinition.documentName.dataField:
        const documentNames: { id: string; name: string }[] = this.stateService.getAllDocumentNames();
        return documentNames.find((details) => details.id === cell.data.instanceId)?.name;
    }
    return cell.value;
  };

  getTakeoffQuantityInfo(cell) {
    let isReadOnlyCell = false;
    let showAnnotation = false;
    let itemType = cell.row.data.itemType;
    const columnName = cell.column.name;

    const takeoffQuantity: QuantityValue = cell.data[columnName];
    showAnnotation = takeoffQuantity && !!takeoffQuantity.annotationId;

    let isExists = this.itemTypesQuantitiesMapping[itemType]?.includes(columnName);
    isReadOnlyCell = !isExists || (isExists && showAnnotation);

    return [isReadOnlyCell, showAnnotation];
  }

  setUpGridOptions() {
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
    this.gridOptions.paging.pageSize = 50;
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.disabled = false;
    this.gridOptions.sorting.mode = 'multiple';
    this.gridOptions.remoteOperations = true;
    this.gridOptions.dataSource = this.takeoffItems;
    this.gridOptions.trimValues = true;
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.stateStoring.customLoad = this.stateService.loadSelectedViewGridConfig;
    this.gridOptions.stateStoring.customSave = (e) => this.currentGridState(e);

    this.gridOptions.extensionMethods = createExtensionMethods(<QuantityTakeoffGridExtensionMethods>{
      loadCellLookupData: this.loadCellLookupData,
      takeoffQuantityCellLookupData: this.takeoffQuantityCellLookupData,
      highlightText: this.highlightText,
      customCellDisplayValue: this.getCustomCellDisplayValue,
    });
    this.gridOptions.onSelectionChanged = (e) => this.onSelectionChanged(e);
    this.gridOptions.onContentReady = this.onContentReady;
    this.gridOptions.onOptionChanged = this.onOptionChanged;
    this.gridOptions.onCellPrepared = (e) => this.onCellPrepared(e);
    this.setUpToolbarOptions();
  }

  private onCellPrepared(e: any) {
    let rowData = e.row?.data;
    if (!!e.row && e.row.isExpanded) {
      if (
        (this.isGetElementsCallTriggered.findIndex((item) => item.id === rowData.id) === -1 ||
          this.isGetElementsCallTriggered.find((item) => item.id === rowData.id).isCallTriggered === false) &&
        (this.quantityTakeoffItemExpandedList.findIndex((item) => item.id === rowData.id) === -1 ||
          !rowData.elementsList)
      ) {
        this.fetchElementsListForItem(rowData);
      } else {
        this.updateTakeoffItemExpandedList(rowData, true);
      }
    } else if (
      !!e.row &&
      !e.row.isExpanded &&
      this.quantityTakeoffItemExpandedList.findIndex((item) => item.id === rowData.id) !== -1
    ) {
      this.updateTakeoffItemExpandedList(rowData, false);
    }
  }

  private fetchElementsListForItem(rowData: any) {
    this.updateTakeoffItemExpandedList(rowData, true);
    if (this.isGetElementsCallTriggered.findIndex((item) => item.id === rowData.id) === -1) {
      this.isGetElementsCallTriggered.push({ id: rowData.id, isCallTriggered: true });
    } else {
      this.isGetElementsCallTriggered.find((item) => item.id === rowData.id).isCallTriggered = true;
    }
    //show loader on expand
    this.mepGrid.dxGrid.instance.instance().beginCustomLoading('');
    //Takeoff Element Grid Data Fetch Call
    this.getDataSourceConfiguration(rowData.id)
      .load()
      .then((data) => {
        this.isGetElementsCallTriggered.find((item) => item.id === rowData.id).isCallTriggered = false;
        this.takeoffItems.items().find((item) => item.id === rowData.id).elementsList = data;
        this.mepGrid.dxGrid.instance.instance().endCustomLoading();
      });
  }

  updateTakeoffItemExpandedList(rowData: any, isExpanded: boolean) {
    if (this.quantityTakeoffItemExpandedList.findIndex((item) => item.id === rowData.id) === -1) {
      this.quantityTakeoffItemExpandedList.push({ id: rowData.id, isExpanded: isExpanded });
    } else {
      this.quantityTakeoffItemExpandedList.find((item) => item.id === rowData.id).isExpanded = isExpanded;
    }
  }

  private getDataSourceConfiguration(parentId?: string): DataSource {
    let filter = {
      estimateId: this.selectedEstimateId,
    };
    if (parentId) {
      filter['parentId'] = parentId;
    }
    let requestOptions: RequestOptions = {
      filterOptions: filter,
    };

    return this.quantityTakeoffService.getDataSourceConfiguration(requestOptions);
  }

  currentGridState(gridState: any) {
    if (this.selectedView?.id === this.defaultView.id && Object.keys(this.selectedView.gridConfig).length === 0) {
      this.stateService.updateMepGridView(this.selectedView.id, 'Value', {
        gridConfig: gridState,
        isDefaultView: true,
      });
    }
    this.currentGridStateInfo = gridState;
    this.currentGridStateInfo.columns.forEach((col) => {
      col.visibleWidth = this.mepGrid.dxGrid.instance.columnOption(col.dataField).visibleWidth;
    });
    this.quantityTakeoffManagerFacade.setCurrentGridState(gridState);
  }

  setUpToolbarOptions() {
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultCustomHtmlToolbarItem,
        id: 'columnOptions',
        location: 'before',
        htmlTemplateRef: this.columnOptionsButtonTemplate,
      },
      {
        ...defaultDeleteToolbarItem,
        id: 'deleteItemButton',
        disableItem$: this.selectedRows.asObservable().pipe(map((rows) => !(rows.length > 0))),
        tooltipText: this.translocoService.translate('quantityTakeoffFeature.deleteTakeoff.deleteItem'),
        itemClicked: () => {
          this.deleteSelectedRow();
        },
      },
      {
        ...defaultCreateToolbarItem,
        id: 'addTakeoffButton',
        text: this.translocoService.translate('quantityTakeoffFeature.addTakeoff.addTakeoffButtonText'),
        itemClicked: (_) => this.onAddTakeoffItemClick(),
      },
    ];
  }

  onAddTakeoffItemClick() {
    //on Add Item Click, deselect the annotation selected
    this.selectedTakeoffId.emit('');
    this.addTakeoff.emit();
  }

  onSelectionChanged(e) {
    this.quantityTakeoffManagerFacade.rowSelected(e.selectedRowsData);
    this.selectedRows.next(e.selectedRowsData || []);
  }

  setUpColumnsByRowsItemType() {
    //set up the grid's visible columns based on the data
    //after grid initialization, update directly on grid on item type change or on new item addition
    let gridItems = this.takeoffItems?.items();
    let uniqueItemTypes = this.getUniqueItemTypes(gridItems);
    this.columnsToShow = this.loadColumnsByRowsItemType(uniqueItemTypes);
    if (this.mepGrid?.dxGrid) {
      const allColumns = this.gridOptions.columns.map((col) => col?.name) as string[];
      allColumns.forEach((columnName) => {
        if (this.quantityTakeoffItemDetailColumns.indexOf(columnName) === -1) {
          this.mepGrid.dxGrid.instance.columnOption(
            columnName,
            'visible',
            this.columnsToShow.indexOf(columnName) > -1 &&
              (this.selectedView?.hiddenColumnsInfo?.length > 0
                ? this.selectedView?.hiddenColumnsInfo?.findIndex((col) => col === columnName) === -1
                : true)
          );
        }
      });
      const columnVisibilityMap = new Map();
      (this.selectedView?.gridConfig?.columns || []).forEach((col: any, index: any) => {
        columnVisibilityMap.set(col, index);
      });
      let currentVisibleColumns = [...this.quantityTakeoffItemDetailColumns, ...this.columnsToShow];
      //set the visible index of the columns only for the visible columns in order
      currentVisibleColumns.forEach((column) => {
        const visibleIndex = columnVisibilityMap.has(column)
          ? columnVisibilityMap.get(column)
          : currentVisibleColumns.indexOf(column);
        this.mepGrid.dxGrid.instance.columnOption(column, 'visibleIndex', visibleIndex);
      });
    }
    //before grid initialization, update the grid option
    this.gridOptions.columns?.map((column) => {
      let columnName = column?.name;
      if (columnName && this.quantityTakeoffItemDetailColumns.indexOf(columnName) === -1 && this.columnsToShow) {
        column.visible = this.columnsToShow.indexOf(columnName) > -1;
      }
    });
  }

  onCellClick = (event: CellClickEvent) => {
    if (event) {
      let data = event.data;
      let column = event.column?.name;

      if (data) {
        let cellData = data[column];
        //emitted empty string in order to deselect the selected annotation on clicking away from the cell
        this.selectedTakeoffId.emit(cellData?.quantityTakeoffId ?? '');
      }
    }
  };

  private getUniqueItemTypes(gridItems: any[]) {
    let uniqueItemTypes = [];
    if (gridItems) {
      uniqueItemTypes = [...new Set(gridItems?.map((row) => row.itemType))];
    }
    return uniqueItemTypes;
  }
  /**
   * load columns based on the rows item type
   * @param rows
   * @returns
   */
  private loadColumnsByRowsItemType(uniqueItemTypes: string[]) {
    if (uniqueItemTypes) {
      let tempCol = [];
      uniqueItemTypes.forEach((itemType) => {
        let columnNames = this.itemTypesQuantitiesMapping[itemType];
        tempCol.push(...columnNames);
      });
      let result = this.removeDuplicateColumns(tempCol);
      return result;
    }
  }

  private removeDuplicateColumns(tempCol: any[]) {
    let result = [];
    Object.values(QuantityNames).forEach((col) => {
      if (tempCol.includes(col) && !result.includes(col)) {
        result.push(col);
      }
    });
    return result;
  }

  private onContentReady = (event) => {
    this.updatedCurrentGridStateInfo();
    if (this.isColumnFilterActive) {
      this.addNoDataText(event);
    }
  };

  private updatedCurrentGridStateInfo() {
    //update the visible width of the columns in the current grid state Info
    let girdState = { ...this.currentGridStateInfo } as any;
    let modifiedColumns = girdState.columns.map((col) => {
      let colCopy = { ...col };
      colCopy.visibleWidth = this.mepGrid.dxGrid.instance.columnOption(col.dataField, 'visibleWidth');
      return colCopy;
    });
    girdState.columns = modifiedColumns;
    this.currentGridStateInfo = girdState;
  }

  private onOptionChanged = (event) => {
    this.validateIsGridEditEvent(event);

    if (event.fullName.match(/columns\[\d+].filterValue/)) {
      this.isColumnFilterActive = event.value !== null;
    } else if (event.fullName.includes(ValidEditOperations.orderChange)) {
      this.getVisibleColumnsList();
    }
  };

  private validateIsGridEditEvent(event) {
    const eventName = event.fullName.includes('columns') ? event.fullName.split('.')[1] : event.fullName;
    const validEditOperations = this.gridConfig.validEditOperations;

    if (!this.isGridLoaded || !validEditOperations.includes(eventName)) {
      return;
    } else if (!this.isGridEdited && eventName) {
      switch (eventName) {
        case ValidEditOperations.resizing:
        case ValidEditOperations.orderChange: {
          this.isGridEdited = event.previousValue !== event.value;
          break;
        }
        case ValidEditOperations.filtering:
        case ValidEditOperations.sorting: {
          this.isGridEdited = event.value !== null || (event.value === null && event.previousValue !== null);
          break;
        }
      }

      this.quantityTakeoffManagerFacade.setGridEdited(this.isGridEdited);
    }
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

  deleteSelectedRow() {
    this.quantityTakeoffManagerFacade.deleteQuantityTakeoffItem(this.selectedRow.id);
  }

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

  loadVisibleColumnsDetails() {
    if (!this.selectedView.isDefaultView) {
      let visibleColumnsInView = this.selectedView.gridConfig?.columns
        .filter((col) => col.visible)
        .map((column) => {
          return { text: column.name.includes(',') ? column.name : column.caption, id: column.name };
        });
      this.visibleColumnsListChange$.next(visibleColumnsInView);
    }
  }

  saveCurrentGridState() {
    this.stateService.updateMepGridView(this.selectedView.id, 'Value', {
      gridConfig: this.currentGridStateInfo,
      hiddenColumnsInfo: this.hiddenColumnsList?.map((col) => col.id),
    });
    this.quantityTakeoffManagerFacade.setGridEdited(false);
  }

  getVisibleColumnsList() {
    let allVisibleColumns = this.getCurrentApplicableVisibleColumns();
    if (allVisibleColumns) {
      this.visibleColumnsList = allVisibleColumns.map((column) => {
        return { text: column.name?.includes(',') ? column.name : column.caption, id: column.name };
      });
    }
  }

  getHiddenColumnsList() {
    this.hiddenColumnsList = [];
    let allColumnNames = this.getAllApplicableColumns();

    if (allColumnNames) {
      let hiddenColumnsNameList = allColumnNames.filter(
        (column) => this.visibleColumnsList.findIndex((col) => col.id === column) == -1
      );

      hiddenColumnsNameList.forEach((column) => {
        let columnDetails = this.gridOptions.columns.find((col) => col?.name === column);

        if (columnDetails) {
          this.hiddenColumnsList.push({ text: columnDetails.caption, id: columnDetails.name });
        } else {
          this.hiddenColumnsList.push({ text: column, id: column });
        }
      });
      this.hiddenColumnsList.sort((a, b) => a.text.localeCompare(b.text));
    }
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

  handleColumnOptionChanges() {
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

  handlePropertiesColumnConfigurations(currentVisibleColumns: string[], visibleListColumn: string[]) {
    let propertiesToRemove = currentVisibleColumns.filter((columnName) => columnName.includes(','));
    if (propertiesToRemove.length > 0) {
      this.removeColumnConfiguration(propertiesToRemove);
    }
    let propertiesToAdd = visibleListColumn.filter((columnName) => columnName.includes(','));
    if (propertiesToAdd.length > 0) {
      this.addColumnConfiguration(propertiesToAdd);
    }
  }

  handleColumnVisibilityAndOrder(visibleListColumn: string[]) {
    //set Visibility
    this.getAllApplicableColumns()?.forEach((columnName) => {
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

  removeColumnConfiguration(columnNames: string[]) {
    columnNames.forEach((columnName) => {
      this.mepGrid.dxGrid?.instance.deleteColumn(columnName);
    });
  }

  addColumnConfiguration(columnNames: string[]) {
    columnNames.forEach((columnName) => {
      let column = createColumnOptions({
        dataField: columnName,
        name: columnName,
        dataType: 'string',
        visible: false,
        caption: columnName.split(',')[0], // to show only propertyName
        allowEditing: false,
        allowSorting: false,
      });
      if (this.mepGrid.dxGrid?.instance?.addColumn) {
        this.mepGrid.dxGrid.instance.addColumn(column);
      }
    });
  }
  updateVisibleAndHiddenList() {
    //update the hidden and visisble columns list on close of column options panel
    this.getVisibleColumnsList();
    this.getHiddenColumnsList();
  }

  getCurrentApplicableVisibleColumns() {
    //filter row selector
    return this.mepGrid.dxGrid?.instance
      .getVisibleColumns()
      .filter((column) => column.name !== this.rowSelector && column.type !== this.detailExpand);
  }

  getAllApplicableColumns() {
    this.model3DProperties = this.model3DProperties ?? [];
    //All Applicable Columns based on Item type other than Row selector
    return [
      ...this.quantityTakeoffItemDetailColumns.filter((column) => column !== this.rowSelector),
      ...this.columnsToShow,
      ...this.model3DProperties,
    ];
  }
}
