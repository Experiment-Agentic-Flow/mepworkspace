import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from "@angular/core";
import {
  OrderLineResponse,
  OrderResponse,
} from "@hcworkspace/sxui/orders/model";
import { Subject } from "rxjs";
import { MEPGridOptions } from "@hcworkspace/shared/user-interface/mep-grid";
import { OrdersTranslocoLoadService } from "../../orders-transloco-load.service";
import { OrderItemsCardGridConfig } from "./configuration/order-items-card-grid.config";
import { OrderItemsCardGridColumnDefinitions } from "./configuration/order-items-card-grid-column-definition";

@Component({
  selector: 'mep-sxui-order-items-card',
  templateUrl: './order-items-card.component.html',
  styleUrls: ['./order-items-card.component.scss'],
  providers: [OrderItemsCardGridConfig, OrderItemsCardGridColumnDefinitions],
})
export class OrderItemsCardComponent implements OnInit, OnDestroy {

  @Input() order: OrderResponse;
  @Input() orderLines: OrderLineResponse[];
  @Input() syncToERPButtonEnabled = false;
  @Input() isSendToERPEnabled: boolean;
  @Output() synOrderButtonClicked = new EventEmitter<boolean>();
  @Output() orderLineChanged = new EventEmitter<string>();

  readonly translationBaseSelector = 'orders.orderItems';
  gridOptions: MEPGridOptions;
  private unsubscribe$ = new Subject<void>();

  constructor(private gridConfig: OrderItemsCardGridConfig,
              private ordersTranslocoLoadService: OrdersTranslocoLoadService) {
  }

  ngOnInit(): void {
    this.ordersTranslocoLoadService.isTranslationLoaded$.subscribe(() => {
      this.setupGridOptions();
      this.setupDatasource();
    });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

  syncOrderEvent() {
    this.synOrderButtonClicked.emit();
  }

  setupDatasource(): void {
    if (this.gridOptions) {
      this.gridOptions.dataSource = this.orderLines;
    }
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.wordWrapEnabled = true;
    this.gridOptions.remoteOperations = false;
    this.gridOptions.allowColumnResizing = true;
    this.gridOptions.allowColumnReordering = false;
    this.gridOptions.rowAlternationEnabled = false;
    this.gridOptions.showBorders = true;
    this.gridOptions.showColumnLines = true;
    this.gridOptions.columnAutoWidth = true;
    this.gridOptions.editing.allowUpdating = false;
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.showColumnPicker = true;
  }
}
