import { OnChanges, ViewChild } from '@angular/core';
import { OrderSummaryResponse } from '@hcworkspace/sxui/orders/model';
import { TranslocoService } from '@ngneat/transloco';
import { Input, OnDestroy } from '@angular/core';
import { OrderListGridColumnDefinition } from './configuration/order-list-grid-column-definition';
import { OrderListGridConfig } from './configuration/order-list-grid-config';
import { Component, OnInit } from '@angular/core';
import { defaultMEPGridOptions, MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { DxDataGridComponent } from 'devextreme-angular/ui/data-grid';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { OrdersTranslocoLoadService } from '../../orders-transloco-load.service';
import { AppliedResultFilter } from '@hcworkspace/shared/content/unified-search/ui';
import { FilterValuesService } from '@hcworkspace/shared/user-interface/mep-applied-result-filter';

@Component({
  selector: 'mep-sxui-order-list-grid',
  templateUrl: './order-list-grid.component.html',
  styleUrls: ['./order-list-grid.component.scss'],
  providers: [OrderListGridConfig, OrderListGridColumnDefinition],
})
export class OrderListGridComponent implements OnInit, OnDestroy, OnChanges {
  @Input() orderSummaries: OrderSummaryResponse[];
  @Input() isProjectNameVisible = true;
  public appliedResultFilters: Array<AppliedResultFilter> = [];
  private unsubscribe$ = new Subject();
  gridOptions: MEPGridOptions = defaultMEPGridOptions;
  @ViewChild('mepGrid') mepGrid: MEPGridComponent;

  isDataLoaded = false;
  initialLoadDone = false;
  hasOrder: boolean;
  dxGrid: DxDataGridComponent;

  constructor(
    private gridConfig: OrderListGridConfig,
    private translocoService: TranslocoService,
    private ordersTranslocoLoadService: OrdersTranslocoLoadService,
    private filterValuesService: FilterValuesService
  ) {}

  ngOnInit(): void {
    this.ordersTranslocoLoadService.isTranslationLoaded$.subscribe(() => {
      this.setupGridOptions();
      this.removeProjectNameColumn();
    });
    this.filterValuesService.filterChanged$.pipe(takeUntil(this.unsubscribe$)).subscribe((dxGrid) => {
      this.filterChangedEvent(dxGrid);
    });
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.wordWrapEnabled = true;
    this.gridOptions.height = '100%';
    this.gridOptions.width = '100%';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.hoverStateEnabled = true;
    this.gridOptions.onContentReady = this.setLoadingDone;
    this.gridOptions.sorting.mode = 'multiple';
    this.gridOptions.headerFilter = {
      visible: true,
    };
    this.gridOptions.noDataText = `${this.translocoService.translate('orders.orderListGrid.noData')}`;
  }

  setLoadingDone = () => {
    if (!this.initialLoadDone) {
      this.isDataLoaded = true;
    } else {
      this.isDataLoaded = false;
    }

    this.initialLoadDone = true;
  };

  removeProjectNameColumn(): void {
    if (!this.isProjectNameVisible) {
      this.gridOptions.columns = this.gridOptions.columns.filter(
        (column) => column.dataField !== this.gridConfig.columnDefinitions.projectName.dataField
      );
    }
  }

  ngOnChanges(): void {
    this.hasOrder = this.orderSummaries?.length > 0;
    if (!this.hasOrder) {
      this.setLoadingDone();
    }

    this.gridOptions.dataSource = this.orderSummaries;
  }

  clearFilter(filterId: string): void {
    const filter = this.appliedResultFilters.find((x) => x.id === filterId);
    if (filter) {
      this.filterValuesService.clearFilter(this.dxGrid,filter.filterKey, filter.filterText);
    } else {
      this.filterValuesService.clearFilter(this.dxGrid);
    }
  }

  filterChangedEvent(dxGrid: DxDataGridComponent): void {
    this.dxGrid = dxGrid;
    this.appliedResultFilters = this.mapAppliedFilters(this.filterValuesService.getFilterValues(dxGrid));
  }

  private mapAppliedFilters(filterMap: Map<string, string[]>): AppliedResultFilter[] {
    let result = [];

    let i = 0;
    filterMap.forEach((values, key) => {
      values.forEach((value) => {
        result.push({
          filterKey: key,
          id: i.toString(),
          filterText: value,
        });
        i++;
      });
    });

    return result;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
