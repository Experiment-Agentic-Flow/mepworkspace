import { OnChanges, TemplateRef, ViewChild } from '@angular/core';
import { OrderSummaryResponse } from '@hcworkspace/sxui/orders/model';
import { TranslocoService } from '@jsverse/transloco';
import { Input, OnDestroy } from '@angular/core';
import { OrderListGridColumnDefinition } from './configuration/order-list-grid-column-definition';
import { OrderListGridConfig } from './configuration/order-list-grid-config';
import { Component, OnInit } from '@angular/core';
import {
  defaultMEPGridOptions,
  MEPGridComponent,
  MEPGridOptions,
  MEPToolbarOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { Subject } from 'rxjs';
import { OrdersTranslocoLoadService } from '../../orders-transloco-load.service';
import {
  defaultCustomHtmlToolbarItem,
  defaultLabelToolbarItem,
  defaultLinkWithImageToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { Router } from '@angular/router';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { filter, skip, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-sxui-order-list-grid',
  templateUrl: './order-list-grid.component.html',
  styleUrls: ['./order-list-grid.component.scss'],
  providers: [OrderListGridConfig, OrderListGridColumnDefinition],
  standalone: false,
})
export class OrderListGridComponent implements OnInit, OnDestroy, OnChanges {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  @ViewChild('dividerLine', { static: true }) dividerLine: TemplateRef<any>;
  @ViewChild('counts', { static: true }) counts: TemplateRef<any>;

  @Input() defaultConfiguration = true;
  @Input() hiddenProjectColumn = true;

  private unsubscribe$ = new Subject<void>();
  totalOrders: number = 0;
  totalQuotes: number = 0;
  isLoading = false;
  gridOptions: MEPGridOptions = defaultMEPGridOptions;

  constructor(
    private gridConfig: OrderListGridConfig,
    private translocoService: TranslocoService,
    private ordersTranslocoLoadService: OrdersTranslocoLoadService,
    private ordersFacade: OrdersFacade,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.ordersTranslocoLoadService.isTranslationLoaded$.subscribe(() => {
      this.setupGridOptions();
      this.removeProjectNameColumn();
      this.setupDataSource();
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
    this.gridOptions.sorting.mode = 'multiple';
    this.gridOptions.headerFilter = {
      visible: this.defaultConfiguration,
    };
    this.gridOptions.pager.visible = this.defaultConfiguration;
    this.gridOptions.searchPanel.visible = this.defaultConfiguration;
    this.gridOptions.toolbarOptions = {
      visible: true,
      items: [
        {
          ...defaultLabelToolbarItem,
          id: 'quotesAndOrdersGridTitle',
          text: this.translocoService.translate('orders.orderListGrid.title'),
          location: 'before',
          visible: !this.defaultConfiguration,
        },
        {
          ...defaultCustomHtmlToolbarItem,
          id: 'counts',
          location: 'after',
          htmlTemplateRef: this.counts,
          visible: !this.defaultConfiguration,
        },
        {
          ...defaultCustomHtmlToolbarItem,
          id: 'dividerLine',
          location: 'after',
          htmlTemplateRef: this.dividerLine,
          visible: !this.defaultConfiguration,
        },
        {
          ...defaultLinkWithImageToolbarItem,
          id: 'showAllQuotesAndOrders',
          location: 'after',
          imageSrc: 'assets/icons/show-all.svg',
          text: this.translocoService.translate('orders.orderListGrid.showAll'),
          visible: !this.defaultConfiguration,
          url: '/orders/quoteandorderlist',
          itemClicked: () => {
            let route = this.router.getCurrentNavigation()?.previousNavigation?.finalUrl?.toString();
            let previousRoute = { route: route };

            sessionStorage.setItem('previousRoute', JSON.stringify(previousRoute));
          },
        },
      ],
    } as MEPToolbarOptions;
  }

  removeProjectNameColumn(): void {
    if (this.hiddenProjectColumn) {
      this.gridOptions.columns = this.gridOptions.columns.filter(
        (column) => column.dataField !== this.gridConfig.columnDefinitions.projectName.dataField
      );
    }
  }

  setupDataSource(): void {
    this.isLoading = true;
    this.ordersFacade.orderSummaries$.pipe(takeUntil(this.unsubscribe$)).subscribe((response) => {
      if (response === undefined || response.items?.length === 0) {
        this.gridOptions.noDataText = `${this.translocoService.translate('orders.orderListGrid.noData')}`;
        this.isLoading = false;
      } else {
        this.gridOptions.dataSource = [...(this.gridOptions.dataSource as []), ...response?.items];
        this.totalOrders = response.totalOrders;
        this.totalQuotes = response.totalQuotes;

        if (response.pageNumber === response.totalPages) {
          this.isLoading = false;
        }
      }
    });
  }

  ngOnChanges(): void {
    this.mepGrid?.dxGrid.instance.clearFilter();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
