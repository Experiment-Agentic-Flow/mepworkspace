import { Component, EventEmitter, Inject, Input, LOCALE_ID, OnDestroy, OnInit, Output } from '@angular/core';
import { BehaviorSubject, Observable, of, Subject } from 'rxjs';
import { filter, map, take, takeUntil } from 'rxjs/operators';
import { Column } from 'devextreme/ui/data_grid';
import { TranslocoService } from '@ngneat/transloco';
import cloneDeep from 'lodash/cloneDeep';
import {
  createExtensionMethods,
  createScrollOptions,
  MEPGridOptions,
  redCellNotificationOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { OrderItemsGridConfig } from './configuration/order-items-grid.config';
import { OrderItemsGridColumnDefinitions } from './configuration/order-items-grid-column-definition';
import { defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { OrdersTranslocoLoadService } from '../../orders-transloco-load.service';
import { OrderLineViewModel, OrderViewModel, SyncOrderRequest} from '@hcworkspace/sxui/orders/model';
import { MepConfirmationDialogService } from '@hcworkspace/shared/user-interface/mep-dialog/ui';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast/util';
import { StateService } from '../../application-services/state.service';
import { formatDate } from '@angular/common';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

@Component({
  selector: 'mep-sxui-order-items',
  templateUrl: './order-items.component.html',
  styleUrls: ['./order-items.component.scss'],
  providers: [OrderItemsGridConfig, OrderItemsGridColumnDefinitions],
})
export class OrderItemsComponent implements OnInit, OnDestroy {
  @Input() syncToERPButtonEnabled = false;
  @Input() order: OrderViewModel;

  @Output() editingChanged = new EventEmitter<boolean>();
  @Output() orderLineDeleted = new EventEmitter<string>();
  @Output() orderLineChanged = new EventEmitter<string>();

  private unsubscribe$ = new Subject();
  private selectedOrderLines: OrderLineViewModel[];

  public syncCompleted = false;
  public syncDateTime: string;

  readonly translationBaseSelector = 'orders.orderItems';

  gridOptions: MEPGridOptions;
  selectedRows$ = new BehaviorSubject<OrderLineViewModel[]>([]);
  isSendToERPEnabled$: Observable<boolean>;

  constructor(
    @Inject(LOCALE_ID) private locale: string,
    private gridConfig: OrderItemsGridConfig,
    private ordersColumnsDefinitions: OrderItemsGridColumnDefinitions,
    private translocoService: TranslocoService,
    private ordersFacade: OrdersFacade,
    private ordersTranslocoLoadService: OrdersTranslocoLoadService,
    private confirmationDialogService: MepConfirmationDialogService,
    private toastService: MepToastService,
    private stateService: StateService,
    private mepAuthenticateFacade: MepAuthenticateFacade
  ) {
    this.isSendToERPEnabled$ = this.stateService.isSendToERPEnabled$ = of(true);
  }

  ngOnInit(): void {
    this.ordersTranslocoLoadService.isTranslationLoaded$.subscribe(() => {
      this.setupGridOptions();
      this.setupToolbar();
      this.isOrderSynchronized();

      this.ordersFacade.orderLines$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedOrderLines) => {
        this.selectedOrderLines = cloneDeep(selectedOrderLines.filter((orderLine) => !orderLine.isDeleted));
        this.gridOptions.dataSource = selectedOrderLines;
      });
    });
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.height = '500px';
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.onSelectionChanged = this.onSelectionChanged;
    this.gridOptions.width = '100%';
    this.gridOptions.scrolling = createScrollOptions({
      showScrollbar: 'onHover',
      mode: 'virtual',
      rowRenderingMode: 'virtual',
    });
    this.gridOptions.extensionMethods = createExtensionMethods({
      showCellNotification: this.showCellNotification,
    });
    this.gridOptions.onRowUpdating = this.onRowUpdating;
    this.gridOptions.onEditCanceled = (e) => this.onEditCanceled(e);
    this.gridOptions.onEditingStart = () => this.editingChanged.emit(true);
    this.gridOptions.onRowUpdated = () => this.editingChanged.emit(false);
  }

  isOrderSynchronized(): void {
    if(this.order.hasSynced === true) {
      this.isSendToERPEnabled$ = of(false);
      this.syncCompleted = true;
      this.syncDateTime = formatDate(this.order.syncDateTime, this.translocoService.translate(`${this.translationBaseSelector}.dateTimeFormat`), this.locale)
    }
  }

  onSelectionChanged = (event) => {
    this.selectedRows$.next(event.selectedRowsData);
  };

  private showCellNotification = (cell: { data?: any; column?: Column }) => {
    switch (cell.column.dataField) {
      case this.ordersColumnsDefinitions.quantity.dataField:
        return this.showQuantityCellNotification(cell);
    }
  };

  private showQuantityCellNotification = (cell) => {
    const notification = redCellNotificationOptions;
    notification.tooltip = this.translocoService.translate(`${this.translationBaseSelector}.quantityTooltip`);
    notification.visible = !(cell.data[cell.column.dataField] > 0);
    return notification;
  };

  private onRowUpdating = (event) => {
    this.ordersFacade.orderLineQuantityUpdated(event.oldData.id, event.newData.quantity);
    this.orderLineChanged.emit(event.oldData.id);
    this.ordersFacade.isRecalculateOrderLineFailure$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
      this.toastService.error(this.translocoService.translateObject('ordersGrid.saveOrderQuantityUpdateFailed'));
    });
  };

  private onEditCanceled = (event) => {
    this.editingChanged.emit(false);
  };

  private setupToolbar() {
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultDeleteToolbarItem,
        id: 'order-items-delete-item',
        disableItem$: this.selectedRows$.asObservable().pipe(map((selectedRows) => !(selectedRows.length > 0))),
        tooltipText$: this.selectedRows$
          .asObservable()
          .pipe(
            map((selectedRows) =>
              this.translocoService.translate(
                `${this.translationBaseSelector}.deleteIconTooltip.${selectedRows.length > 0 ? 'enabled' : 'disabled'}`
              )
            )
          ),
        itemClicked: () => {
          this.deleteOrderLine(this.selectedRows$.value[0].id);
        },
      },
    ];
  }

  private deleteOrderLine(orderLineId: string) {
    const confirmationDialogTitle = `${this.translationBaseSelector}.deleteConfirmation.title`;
    const confirmationDialogMessage = `${this.translationBaseSelector}.deleteConfirmation.message`;
    const confirmationDialogContinue = `${this.translationBaseSelector}.deleteConfirmation.continue`;
    const confirmationDialogCancel = `${this.translationBaseSelector}.deleteConfirmation.cancel`;

    const result = this.confirmationDialogService.customOkConfirmation(
      confirmationDialogTitle,
      confirmationDialogMessage,
      confirmationDialogContinue,
      confirmationDialogCancel
    );

    result.afterClosed$
      .pipe(
        filter((isSuccess) => !!isSuccess),
        take(1)
      )
      .subscribe(() => {
        this.ordersFacade.deleteOrderLine(orderLineId);
        this.orderLineDeleted.emit(orderLineId);
        this.toastService.success(
          this.translocoService.translateObject(`${this.translationBaseSelector}.deleteSuccess`)
        );
      });
  }

  public syncOrder() {
    const confirmationDialogTitle = `${this.translationBaseSelector}.syncConfirmation.title`;
    const confirmationDialogMessage = `${this.translationBaseSelector}.syncConfirmation.message`;
    const confirmationDialogContinue = `${this.translationBaseSelector}.syncConfirmation.continue`;
    const confirmationDialogCancel = `${this.translationBaseSelector}.syncConfirmation.cancel`;

    const result = this.confirmationDialogService.customOkConfirmation(
      confirmationDialogTitle,
      confirmationDialogMessage,
      confirmationDialogContinue,
      confirmationDialogCancel,
      false,
      '400px'
    );

    result.afterClosed$
      .pipe(
        filter((isSuccess) => !!isSuccess),
        take(1)
      )
      .subscribe(() => {
        let orderRequest = new SyncOrderRequest().createOrderRequest(this.order, this.selectedOrderLines, this.mepAuthenticateFacade);
        this.ordersFacade.syncOrder(orderRequest);

        this.ordersFacade.isSyncOrderSuccess$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
          this.isSendToERPEnabled$ = of(false);
          this.syncCompleted = true;

          this.order.hasSynced = true;
          this.order.syncDateTime = new Date();
          this.syncDateTime = formatDate(this.order.syncDateTime, this.translocoService.translate(`${this.translationBaseSelector}.dateTimeFormat`), this.locale)

          this.ordersFacade.saveOrder(this.order);
          this.ordersFacade.orderSelected(this.order.id);
        });

        this.ordersFacade.isSaveOrderFailure$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
          this.isSendToERPEnabled$ = of(true);
          this.toastService.error('Order don`t was sync successfully');
        });
      });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
