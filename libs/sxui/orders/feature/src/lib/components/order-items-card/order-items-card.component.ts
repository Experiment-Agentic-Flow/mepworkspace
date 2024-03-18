import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output } from "@angular/core";
import {
  OrderLineResponse,
  OrderResponse,
  Paginated,
  ProgressStatusEnum,
} from "@hcworkspace/sxui/orders/model";
import { combineLatest, Observable, Subject } from "rxjs";
import { StateService } from "@hcworkspace/sxui/orders/feature";
import { map, takeUntil } from "rxjs/operators";
import { OrderService, OrdersFacade } from "@hcworkspace/sxui/orders/data-access";
import {
  createScrollOptions,
  MEPGridOptions
} from "@hcworkspace/shared/user-interface/mep-grid";
import { OrderItemsGridConfig } from "../order-items/configuration/order-items-grid.config";
import { OrderItemsGridColumnDefinitions } from "../order-items/configuration/order-items-grid-column-definition";
import cloneDeep from 'lodash/cloneDeep';
import { OrdersTranslocoLoadService } from "../../orders-transloco-load.service";

@Component({
  selector: 'mep-sxui-order-items-card',
  templateUrl: './order-items-card.component.html',
  styleUrls: ['./order-items-card.component.scss'],
  providers: [OrderItemsGridConfig, OrderItemsGridColumnDefinitions],
})
export class OrderItemsCardComponent implements OnInit, OnChanges, OnDestroy {

  @Input() order: OrderResponse;
  @Input() syncToERPButtonEnabled = false;
  @Output() synOrderButtonClicked = new EventEmitter<boolean>();
  @Output() orderLineChanged = new EventEmitter<string>();
  isSendToERPEnabled$: Observable<boolean>;
  readonly translationBaseSelector = 'orders.orderItems';
  gridOptions: MEPGridOptions;
  private unsubscribe$ = new Subject<void>();
  orderLines: OrderLineResponse[];

  constructor(private stateService: StateService,
              private ordersFacade: OrdersFacade,
              private gridConfig: OrderItemsGridConfig,
              private ordersTranslocoLoadService: OrdersTranslocoLoadService,
              private orderSerice: OrderService) {
    this.isSendToERPEnabled$ = this.stateService.isSendToERPEnabled$;
  }

  ngOnInit(): void {
    this.ordersTranslocoLoadService.isTranslationLoaded$.subscribe(() => {
      this.setupGridOptions();
      this.setupDatasource();
    });
  }

  ngOnChanges(): void {
    if (this.order) {
      this.setVisibilityOfSyncButton();
    }
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

  syncOrderEvent() {
    this.synOrderButtonClicked.emit();
  }

  setupDatasource(): void {
    let results: OrderLineResponse[] = [];

    this.ordersFacade.orderLines$.pipe(takeUntil(this.unsubscribe$)).subscribe((result) => {
      if (result) {
        this.orderLines = cloneDeep(result.items?.filter((orderLine) => !orderLine.isDeleted));

        for (let index = 2; index <= result?.totalPages; index++) {
          this.orderSerice
            .getOrderLinesByOrderId(this.order?.id)
            .pipe(
              map(
                (pageResult) =>
                  <Paginated<OrderLineResponse>>{
                    ...pageResult,
                    items: [...pageResult?.items].map((orderLines) => <OrderLineResponse>{ ...orderLines }),
                  }
              )
            )
            .subscribe((response) => {
              response.items.forEach((item) => {
                results.push(item);
              });
            });

          this.orderLines = results;
        }

        if (this.gridOptions) {
          this.gridOptions.dataSource = this.orderLines;
        }
      }
    });
  }

  private setVisibilityOfSyncButton(): void {
    this.isSendToERPEnabled$ = combineLatest([
      this.stateService.isSendToERPEnabled$,
      this.ordersFacade.order$.pipe(
        map((order) => {
          if(order && order.erpSync){
            return order.erpSync.status?.value === ProgressStatusEnum.Failed || !order.erpSync.status?.value;
          }
        })
      ),
    ]).pipe(map(([sendEnabled, orderHasSynced]) => sendEnabled && orderHasSynced));
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.height = '500px';
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.width = '100%';
    this.gridOptions.scrolling = createScrollOptions({
      showScrollbar: 'onHover',
      mode: 'virtual',
      rowRenderingMode: 'virtual',
    });
  }
}
