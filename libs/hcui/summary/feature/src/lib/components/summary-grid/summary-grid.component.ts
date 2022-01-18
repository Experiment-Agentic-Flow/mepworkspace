import { ChangeDetectionStrategy, Component, EventEmitter, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import {
  amberCellNotificationOption,
  addOrRemoveReadOnlyCSS,
  createExtensionMethods,
  createSelectionOptions,
  greenCellNotificationOption,
  MEPGridComponent,
  MEPGridOptions,
  CustomizeExcelCellOptions,
  createScrollOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import {
  EstimateLineItemSummaryService,
  SummaryFacade,
  SummaryRequestOptions,
} from '@hcworkspace/hcui/summary/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { filter, map, switchMap, takeWhile, tap, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { SummaryGridConfigFactory } from './configuration/summary-grid-config-factory';
import * as $ from 'jquery';
import { combineLatest, Observable } from 'rxjs';
import { cloneDeep } from 'lodash';
import { EstimateLineItem, PhysicalDrawing, WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';
import { formatDate } from '@angular/common';
import { NumberTypes, TranslocoLocaleService } from '@ngneat/transloco-locale';
import { SummaryGridColumnDefinition } from './configuration/summary-grid-column-definition';
import { dxDataGridColumn } from 'devextreme/ui/data_grid';
import { GroupingService } from '../../services/grouping.service';
import { FilteringService } from '../../services/filtering.service';
import { Drawing } from '@hcworkspace/shared/drawings/data-access';
import { SummaryGridNaElectricalConfig } from './configuration/summary-grid-na-electrical.config';
import { SummaryGridNaMechanicalConfig } from './configuration/summary-grid-na-mechanical.config';
import { SummaryGridUkConfig } from './configuration/summary-grid-uk.config';
import { SummaryGridSwissConfig } from './configuration/summary-grid-swiss.config';
import { ToastService } from '@hcworkspace/utils-common';

@Component({
  selector: 'mep-summary-grid',
  templateUrl: './summary-grid.component.html',
  styleUrls: ['./summary-grid.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  //imported all configs as providers in order to create a new instance of each of them so the grid options (and columns)
  //will get updated when the component is initialized
  providers: [
    SummaryGridConfigFactory,
    SummaryGridNaElectricalConfig,
    SummaryGridNaMechanicalConfig,
    SummaryGridUkConfig,
    SummaryGridSwissConfig,
    SummaryGridColumnDefinition,
  ],
})
export class SummaryGridComponent implements OnDestroy, OnInit {
  @Output() emptyValueChanged = new EventEmitter<keyof EstimateLineItem>();
  @Output() recordsCountChanged: EventEmitter<any> = new EventEmitter();
  @Output() selectedItems: EventEmitter<any> = new EventEmitter();
  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;
  gridOptions: MEPGridOptions;
  groupByColumns$;
  requestOptions: SummaryRequestOptions = {
    estimateId: undefined,
    authorizationToken: undefined,
  };
  supplierPricingEnabled$: Observable<boolean>
  workBreakdownTrees: WorkBreakdownTree[] = [];
  isGridLoadPanelDisabled = true;

  private isAlive = true;
  private priceUpdateItems: { [key: string]: boolean } = {};
  private updatePropertyName = '';
  private isColumnFilterActive = false;
  private allDrawings: Drawing[] = [];
  private estimatePhysicalDrawings: PhysicalDrawing[] = [];
  

  constructor(
    private stateService: StateService,
    private gridConfigFactory: SummaryGridConfigFactory,
    private translocoService: TranslocoService,
    private router: Router,
    private summaryGridColumnDefinition: SummaryGridColumnDefinition,
    private estimateLineItemSummaryService: EstimateLineItemSummaryService,
    private filteringService: FilteringService,
    private groupingService: GroupingService,
    private translocoLocaleService: TranslocoLocaleService,
    private summaryFacade: SummaryFacade,
    private toastService: ToastService
  ) {
    this.stateService.contentViewType$.pipe(takeWhile(() => this.isAlive)).subscribe((viewType) => {
      this.gridOptions = this.gridConfigFactory.getGridOptions(viewType);
      this.setupGridOptions();

      this.groupingService.addGroups(
        this.gridOptions.columns
          .filter((column) => column.allowGrouping)
          .map((columnWithGrouping) => ({ id: columnWithGrouping.dataField, name: columnWithGrouping.caption }))
      );
    });

    this.supplierPricingEnabled$ = stateService.isSupplierPricingEnabled$

    this.groupByColumns$ = this.groupingService.selectedGroupIds$.pipe(
      tap((selectedGroupIds) => {
        const isGroupingApplied = selectedGroupIds.length > 0;

        if (this.gridOptions.editing.allowUpdating !== !isGroupingApplied) {
          this.gridOptions.editing.allowUpdating = !isGroupingApplied;
          this.gridOptions.columns
            .filter((column) => column.allowEditing)
            .forEach((column) => {
              column.cssClass = addOrRemoveReadOnlyCSS(
                this.gridOptions.editing.allowUpdating as boolean,
                column.cssClass
              );
            });
        }

        this.requestOptions.groupKeys = [...selectedGroupIds];
      })
    );
  }

  ngOnInit() {
    combineLatest([this.stateService.selectedEstimateId$, this.stateService.sessionToken$])
      .pipe(
        takeWhile(() => this.isAlive),
        filter(([selectedEstimateId, accessToken]) => selectedEstimateId != null && accessToken != null)
      )
      .subscribe(([selectedEstimateId, sessionToken]) => {
        this.requestOptions.estimateId = selectedEstimateId;
        this.requestOptions.authorizationToken = sessionToken.accessToken;
        const dataSourceConfig = this.estimateLineItemSummaryService.getDataSourceConfiguration(this.requestOptions);
        this.gridOptions.dataSource = dataSourceConfig.dataSource;
      });

    this.summaryFacade.priceUpdateEstimateLineItems$
      .pipe(
        takeWhile(() => this.isAlive),
        withLatestFrom(this.summaryFacade.priceUpdateEstimateLineItemsLoaded$),
        filter(([_, isLoaded]) => isLoaded)
      )
      .subscribe(([priceUpdateItems, _]) => {
        this.priceUpdateItems = {};
        (priceUpdateItems || []).forEach((priceUpdateItem) => {
          this.priceUpdateItems[priceUpdateItem.itemId] = true;
        });
        this.mepGrid.dxGrid?.instance.repaint();
      });

    this.summaryFacade.summaryGridLoaded$
      .pipe(
        filter((loaded) => !loaded),
        switchMap(() => this.filteringService.filter$),
        takeWhile(() => this.isAlive)
      )
      .subscribe((filter) => {
        this.mepGrid.dxGrid?.instance.filter(filter);
      });
    window.onresize = () => this.addNoDataText({ component: this.mepGrid.dxGrid.instance });

    this.stateService.allDrawings$.pipe(takeWhile(() => this.isAlive)).subscribe((drawings) => {
      this.allDrawings = drawings;
    });

    this.stateService.estimatePhysicalDrawings$.pipe(takeWhile(() => this.isAlive)).subscribe((physicalDrawings) => {
      this.estimatePhysicalDrawings = physicalDrawings;
    });

    this.stateService.estimateWbsTrees$
      .pipe(
        takeWhile(() => this.isAlive),
        switchMap((estimateWbsTreeList) => {
          const wbsTreeList = cloneDeep(estimateWbsTreeList);
          return this.stateService.getWorkBreakdownTreeIdColors(wbsTreeList.map((tree) => tree.id)).pipe(
            map((data) => {
              wbsTreeList.forEach((wbsTree) => {
                wbsTree.color = data.find((item) => item.treeId === wbsTree.id).color;
              });
              return wbsTreeList;
            })
          );
        })
      )
      .subscribe((wbsTreeList) => {
        this.workBreakdownTrees = wbsTreeList;
      });
  }

  loadCellLookupData = (cell) => {
    const wbsColumn = this.summaryGridColumnDefinition.workBreakdownExtendedColumns.find(
      (wbsColumn) => wbsColumn.dataField === cell.column.dataField
    );

    switch (cell.column.dataField) {
      case this.summaryGridColumnDefinition.drawing.dataField:
        const drawing = this.allDrawings.find((drawing) => drawing.id === cell.data.key);

        //when a real drawing is not found, check against the estimate's Physical Drawings (which will work for MBE items also)
        const drawingName = drawing?.name ?? this.estimatePhysicalDrawings.find((dr) => dr.id === cell.data.key)?.name;

        return {
          estimateId: this.requestOptions.estimateId,
          drawingName: drawingName,
        };
      case wbsColumn.dataField:
        const tree = this.getTreeBywbsDataField(wbsColumn.dataField);

        return {
          color: tree?.color,
        };
    }
  };

  ngOnDestroy() {
    this.isAlive = false;
  }

  downloadBom() {
    this.mepGrid.dxGrid.instance.exportToExcel(this.mepGrid.dxGrid.instance.getSelectedRowsData().length > 0);
  }

  reloadGridData() {
    this.mepGrid.dxGrid.instance.refresh();
  }

  private getTreeBywbsDataField(wbsDataField) {
    if (wbsDataField === 'workBreakdown1') {
      return this.workBreakdownTrees.find((wbsTree) => wbsTree.name === 'Work Breakdown');
    } else {
      return this.workBreakdownTrees.find(
        (wbsTree) => wbsTree.name.charAt(0).toLowerCase() + wbsTree.name.slice(1) === wbsDataField
      );
    }
  }

  private onRowUpdating = (event) => {
    const updatePropertyName = Object.keys(event.newData)[0];
    const newValue = event.newData[updatePropertyName];
    const previousValue = event.oldData[updatePropertyName];

    if (!newValue || !previousValue) {
      this.updatePropertyName = updatePropertyName;
    }
  };

  private onRowUpdated = (event) => {
    if (this.updatePropertyName) {
      this.emptyValueChanged.emit(<keyof EstimateLineItem>this.updatePropertyName);
      this.updatePropertyName = '';
    }
  };

  private onContentReady = (event) => {
    this.addNoDataText(event);
    this.recordsCountChanged.emit(event.component.totalCount()); // this should to be driven by the datasource loaded event not content ready as it fires often.
  };

  private onGridExporting = (event) => {
    event.fileName = `${this.translocoService.translate('summary.grid.pricedItems')} ${formatDate(
      new Date(),
      'yyyy-MM-dd-HH-mm',
      'en'
    )}`;
  };

  private onEditorPreparing = (event) => {
    if (event.dataField === 'discountMultiplier' && event.row?.data.unitPrice === 0) {
      event.component.cancelEditData();
    }
  };

  private onOptionChanged = (event) => {
    if (event.fullName.match(/columns\[\d+].sortOrder/)) {
      event.component.instance().columnOption(this.summaryGridColumnDefinition.itemId.dataField, {
        sortOrder: 'asc',
        sortIndex: this.summaryGridColumnDefinition.itemId.sortIndex,
      });
    } else if (event.fullName.match(/columns\[\d+].filterValue/)) {
      this.isColumnFilterActive = event.value !== null;
    }
  };

  private onSelectionChanged = (event) => {
    this.selectedItems.emit(event.selectedRowsData);
  };

  private addNoDataText(event: any) {
    const noDataSpan = $(event.component.element()).find('.dx-datagrid-nodata');
    if (noDataSpan.length > 0) {
      const replaceNoDataSpan = document.createElement('span');
      replaceNoDataSpan.id = 'noDataSpan';

      if (this.isColumnFilterActive) {
        replaceNoDataSpan.append(`${this.translocoService.translate('newSummary.grid.noDataClearFiltersText')}`);
      } else {
        replaceNoDataSpan.append(`${this.translocoService.translate('newSummary.grid.noDataText1_of_2')} `);

        const takeoffLink = document.createElement('a');
        takeoffLink.id = 'noDataSpanTakeoffLink';
        takeoffLink.style.cursor = 'pointer';
        takeoffLink.style.fontWeight = 'bold';
        takeoffLink.href = 'javascript:;';
        takeoffLink.append(`${this.translocoService.translate('newSummary.grid.noDataTextNavigateLink')} `);
        takeoffLink.onclick = () => {
          this.router.navigate(['/takeoff']);
        };
        replaceNoDataSpan.append(takeoffLink);
        replaceNoDataSpan.append(`${this.translocoService.translate('newSummary.grid.noDataText2_of_2')}`);
      }
      setTimeout(() => noDataSpan.html(replaceNoDataSpan), 100);
    }
  }

  private showCellNotification = (cell: { data?: any; column?: dxDataGridColumn }) => {
    switch (cell.column.dataField) {
      case this.summaryGridColumnDefinition.unitPrice.dataField:
        return this.showPricingUpdateCellNotification(cell);
      case this.summaryGridColumnDefinition.labor.dataField:
      case this.summaryGridColumnDefinition.netPrice.dataField:
        return this.showMissingValueCellNotification(cell);
    }
  };

  private showPricingUpdateCellNotification(cell) {
    const notification = greenCellNotificationOption;
    notification.visible = this.priceUpdateItems[cell.data.itemId];
    return notification;
  }

  private showMissingValueCellNotification(cell) {
    const notification = amberCellNotificationOption;
    notification.visible = !(cell.data[cell.column.dataField] > 0);
    return notification;
  }

  private localizeNumber = (
    value: any,
    type: NumberTypes,
    minimumFractionDigits: number,
    maximumFractionDigits: number
  ) => {
    return this.translocoLocaleService.localizeNumber(value, type, undefined, {
      minimumFractionDigits,
      maximumFractionDigits,
    });
  };

  private setupSummaryTotals() {
    return {
      totalsLabelText: this.translocoService.translate('newSummary.grid.totals'),
      groupItems: [
        {
          column: this.summaryGridColumnDefinition.priceTotal.dataField,
          summaryType: 'sum',
          showInGroupFooter: false,
          alignByColumn: true,
          showInColumn: this.summaryGridColumnDefinition.priceTotal.dataField,
          customizeText: (e) => this.localizeNumber(e.value, 'decimal', 2, 2),
        },
        {
          column: this.summaryGridColumnDefinition.laborTotal.dataField,
          summaryType: 'sum',
          showInGroupFooter: false,
          alignByColumn: true,
          showInColumn: this.summaryGridColumnDefinition.laborTotal.dataField,
          customizeText: (e) => this.localizeNumber(e.value, 'decimal', 3, 3),
        },
      ],
      totalItems: [
        {
          column: this.summaryGridColumnDefinition.priceTotal.dataField,
          summaryType: 'sum',
          customizeText: (e) => this.localizeNumber(e.value, 'currency', 2, 2),
        },
        {
          column: this.summaryGridColumnDefinition.laborTotal.dataField,
          summaryType: 'sum',
          customizeText: (e) => this.localizeNumber(e.value, 'decimal', 3, 3),
        },
      ],
    };
  }

  private setupFilterRow() {
    return {
      visible: true,
      resetOperationText: this.translocoService.translate('newSummary.grid.options.reset'),
      operationDescriptions: {
        between: this.translocoService.translate('newSummary.grid.options.between'),
        contains: this.translocoService.translate('newSummary.grid.options.contains'),
        endsWith: this.translocoService.translate('newSummary.grid.options.endsWith'),
        equal: this.translocoService.translate('newSummary.grid.options.equals'),
        greaterThan: this.translocoService.translate('newSummary.grid.options.greaterThan'),
        greaterThanOrEqual: this.translocoService.translate('newSummary.grid.options.greaterThanOrEqual'),
        lessThan: this.translocoService.translate('newSummary.grid.options.lessThan'),
        lessThanOrEqual: this.translocoService.translate('newSummary.grid.options.lessThanOrEqual'),
        notContains: this.translocoService.translate('newSummary.grid.options.notContains'),
        notEqual: this.translocoService.translate('newSummary.grid.options.notEquals'),
        startsWith: this.translocoService.translate('newSummary.grid.options.startsWith'),
      },
    };
  }

  private setupGridOptions() {
    // config
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.filterRow = this.setupFilterRow();
    this.gridOptions.remoteOperations = true;
    this.gridOptions.scrolling = createScrollOptions({
      showScrollbar: 'onHover',
      mode: 'virtual',
      rowRenderingMode: 'virtual',
    });
    this.gridOptions.paging.pageSize = 100;
    this.gridOptions.sorting.mode = 'multiple';
    this.gridOptions.selection = createSelectionOptions({
      mode: 'multiple',
      showCheckBoxesMode: 'always',
      allowSelectAll: true,
    });
    this.gridOptions.extensionMethods = createExtensionMethods({
      showCellNotification: this.showCellNotification,
      loadCellLookupData: this.loadCellLookupData,
    });
    this.gridOptions.summary = this.setupSummaryTotals();
    this.gridOptions.export = { customizeExcelCell: this.customizeExcelCell };

    // event handlers
    this.gridOptions.onContentReady = this.onContentReady;
    this.gridOptions.onEditorPreparing = this.onEditorPreparing;
    this.gridOptions.onExporting = this.onGridExporting;
    this.gridOptions.onOptionChanged = this.onOptionChanged;
    this.gridOptions.onRowUpdating = this.onRowUpdating;
    this.gridOptions.onRowUpdated = this.onRowUpdated;
    this.gridOptions.onSelectionChanged = this.onSelectionChanged;
  }

  customizeExcelCell(options: CustomizeExcelCellOptions): any {
    if (options.gridCell.rowType === 'data') {
      switch (options.gridCell.column.dataField) {
        case 'discountMultiplier':
          if (options.gridCell.data.unitPrice === 0) {
            options.value = null;
          }
          options.numberFormat = '0.000';
          break;
      }
    }
  }

  onPricingStatusHidden(isSuccess: Boolean) {
    if (isSuccess) {
      this.isGridLoadPanelDisabled = false;
      this.toastService.success(`${this.translocoService.translate('summary.grid.priceUpdateSuccessMessage')}`);
      this.mepGrid.dxGrid.instance.refresh();
    }
  }
}
