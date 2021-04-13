import { Component, EventEmitter, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import {
  amberCellNotificationOption,
  addOrRemoveReadOnlyCSS,
  createExtensionMethods,
  createSelectionOptions,
  greenCellNotificationOption,
  MEPGridComponent,
  MEPGridOptions,
} from '@hcworkspace/hcui/shared/ui';
import {
  EstimateLineItemSummaryService,
  SummaryFacade,
  SummaryRequestOptions,
} from '@hcworkspace/hcui/summary/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { distinct, filter, switchMap, takeWhile, tap, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { SummaryGridConfigFactory } from './configuration/summary-grid-config-factory';
import * as $ from 'jquery';
import { combineLatest } from 'rxjs';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { formatDate } from '@angular/common';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { SummaryGridColumnDefinition } from './configuration/summary-grid-column-definition';
import { dxDataGridColumn } from 'devextreme/ui/data_grid';
import { GroupingService } from '../../services/grouping.service';
import { FilteringService } from '../../services/filtering.service';

@Component({
  selector: 'mep-summary-grid',
  templateUrl: './summary-grid.component.html',
  styleUrls: ['./summary-grid.component.scss'],
})
export class SummaryGridComponent implements OnDestroy, OnInit {
  isAlive = true;
  gridOptions: MEPGridOptions;
  groupByColumns$;
  private priceUpdateItems: { [key: string]: boolean } = {};
  requestOptions: SummaryRequestOptions = {
    estimateId: undefined,
    authorizationToken: undefined,
  };
  @Output() emptyValueChange = new EventEmitter<keyof EstimateLineItem>();
  @Output() recordsCountChanged: EventEmitter<any> = new EventEmitter();
  @Output() selectedItems: EventEmitter<any> = new EventEmitter();
  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;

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
    private summaryFacade: SummaryFacade
  ) {
    this.stateService.contentViewType$.pipe(takeWhile(() => this.isAlive)).subscribe((viewType) => {
      this.gridOptions = this.gridConfigFactory.getGridOptions(viewType);
      this.setupGridOptions();

      //allow workBreakdown only when isFeatureWbs$ fflag is enabled
      this.stateService.isFeatureWbs$.pipe(takeWhile(() => this.isAlive)).subscribe((isWbsEnabled) => {
        this.gridOptions.columns.find((col) => col.dataField === 'workBreakdown').allowGrouping = isWbsEnabled;
      });

      this.groupingService.addGroups(
        this.gridOptions.columns
          .filter((column) => column.allowGrouping)
          .map((columnWithGrouping) => ({ id: columnWithGrouping.dataField, name: columnWithGrouping.caption }))
      );
    });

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
  reloadGridData() {
    this.mepGrid.dxGrid.instance.refresh();
  }

  ngOnInit() {
    combineLatest([this.stateService.selectedEstimateId$, this.stateService.sessionToken$])
      .pipe(takeWhile(() => this.isAlive))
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
        takeWhile(() => this.isAlive),
      )
      .subscribe((filter) => {
        this.mepGrid.dxGrid?.instance.filter(filter);
      });
    window.onresize = () => this.addNoDataText({ component: this.mepGrid.dxGrid.instance });
  }

  rowUpdating = (event) => {
    const updatePropertyName = Object.keys(event.newData)[0];
    const newValue = event.newData[updatePropertyName];
    const previousValue = event.oldData[updatePropertyName];

    if (!newValue || !previousValue) {
      this.emptyValueChange.emit(<keyof EstimateLineItem>updatePropertyName);
    }
  };

  downloadBom() {
    this.mepGrid.dxGrid.instance.exportToExcel(this.mepGrid.dxGrid.instance.getSelectedRowsData().length > 0);
  }

  onGridExporting(e) {
    e.fileName = `${this.translocoService.translate('summary.grid.pricedItems')} ${formatDate(
      new Date(),
      'yyyy-MM-dd-HH-mm',
      'en'
    )}`;
  }

  ngOnDestroy() {
    this.isAlive = false;
  }

  private onEditorPreparing(e) {
    if (e.dataField === 'discountMultiplier' && e.row?.data.unitPrice === 0) {
      e.component.cancelEditData();
    }
  }

  private addNoDataText(event: any) {
    const noDataSpan = $(event.component.element()).find('.dx-datagrid-nodata');

    if (noDataSpan.length > 0) {
      const replaceNoDataSpan = document.createElement('span');
      replaceNoDataSpan.id = 'noDataSpan';
      replaceNoDataSpan.append(`${this.translocoService.translate('newSummary.grid.noDataText1')} `);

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

      replaceNoDataSpan.append(`${this.translocoService.translate('newSummary.grid.noDataText2')}`);

      setTimeout(() => noDataSpan.html(replaceNoDataSpan), 100);
    }
  }

  private showPricingUpdateCellNotification = (cell) => {
    const notification = greenCellNotificationOption;
    notification.visible = this.priceUpdateItems[cell.data.itemId];
    return notification;
  };

  private showMissingValueCellNotification = (cell) => {
    const notification = amberCellNotificationOption;
    notification.visible = !(cell.data[cell.column.dataField] > 0);
    return notification;
  };

  private localizeNumber = (value: any, minimumFractionDigits: number, maximumFractionDigits) =>
    this.translocoLocaleService.localizeNumber(value, 'decimal', undefined, {
      minimumFractionDigits,
      maximumFractionDigits,
    });

  private setupGridOptions() {
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.extensionMethods = createExtensionMethods({
      showCellNotification: (cell: { data?: any; column?: dxDataGridColumn }) => {
        switch (cell.column.dataField) {
          case this.summaryGridColumnDefinition.unitPrice.dataField:
            return this.showPricingUpdateCellNotification(cell);
          case this.summaryGridColumnDefinition.labor.dataField:
          case this.summaryGridColumnDefinition.netPrice.dataField:
            return this.showMissingValueCellNotification(cell);
        }
      },
    });
    this.gridOptions.filterRow = {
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
    this.gridOptions.remoteOperations = true;
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.selection = createSelectionOptions({
      mode: 'multiple',
      showCheckBoxesMode: 'always',
      allowSelectAll: true,
    });
    this.gridOptions.summary = {
      totalsLabelText: this.translocoService.translate('newSummary.grid.totals'),
      groupItems: [
        {
          column: this.summaryGridColumnDefinition.priceTotal.dataField,
          summaryType: 'sum',
          showInGroupFooter: false,
          alignByColumn: true,
          showInColumn: this.summaryGridColumnDefinition.priceTotal.dataField,
          customizeText: (e) => this.localizeNumber(e.value, 2, 2),
        },
        {
          column: this.summaryGridColumnDefinition.laborTotal.dataField,
          summaryType: 'sum',
          showInGroupFooter: false,
          alignByColumn: true,
          showInColumn: this.summaryGridColumnDefinition.laborTotal.dataField,
          customizeText: (e) => this.localizeNumber(e.value, 3, 3),
        },
      ],
      totalItems: [
        {
          column: this.summaryGridColumnDefinition.priceTotal.dataField,
          summaryType: 'sum',
          customizeText: (e) => `${this.gridOptions.currencySymbol}${this.localizeNumber(e.value, 2, 2)}`,
        },
        {
          column: this.summaryGridColumnDefinition.laborTotal.dataField,
          summaryType: 'sum',
          customizeText: (e) => `${this.localizeNumber(e.value, 3, 3)}`,
        },
      ],
    };

    this.gridOptions.sorting.mode = 'multiple';

    this.gridOptions.onContentReady = (event) => {
      this.addNoDataText(event);
      this.recordsCountChanged.emit(event.component.totalCount());
    };
    this.gridOptions.onEditorPreparing = this.onEditorPreparing;
    this.gridOptions.onExporting = (event) => this.onGridExporting(event);
    this.gridOptions.onRowUpdating = this.rowUpdating;
    this.gridOptions.onSelectionChanged = (event) => {
      this.selectedItems.emit(event.selectedRowsData);
    };
  }
}
