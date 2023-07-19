import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { BehaviorSubject, combineLatest, Observable, of, Subject } from 'rxjs';
import { filter, map, switchMap, take, takeUntil } from 'rxjs/operators';
import { Column, RowPreparedEvent } from 'devextreme/ui/data_grid';
import { TranslocoService } from '@ngneat/transloco';
import cloneDeep from 'lodash/cloneDeep';
import {
  addOrRemoveReadOnlyCSS,
  createExtensionMethods,
  createScrollOptions,
  MEPGridComponent,
  MEPCellNotificationOptions,
  MEPGridOptions,
  redCellNotificationOptions,
  amberCellNotificationOption,
  defaultMEPCellNotificationOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { OrderService, OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import {
  OrderLineResponse,
  OrderResponse,
  OrderStatusEnum,
  Paginated,
  ProgressStatusEnum,
  ResolutionEnum,
} from '@hcworkspace/sxui/orders/model';
import { createDialogOptions, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { StateService } from '../../application-services/state.service';
import { OrdersTranslocoLoadService } from '../../orders-transloco-load.service';
import { OrderItemsGridColumnDefinitions } from './configuration/order-items-grid-column-definition';
import { OrderItemsGridConfig } from './configuration/order-items-grid.config';
import { Location } from '@angular/common';

@Component({
  selector: 'mep-sxui-order-items',
  templateUrl: './order-items.component.html',
  styleUrls: ['./order-items.component.scss'],
  providers: [OrderItemsGridConfig, OrderItemsGridColumnDefinitions],
})
export class OrderItemsComponent implements OnInit, OnChanges, OnDestroy {
  @ViewChild(MEPGridComponent) set setGridInitialization(mepGrid: MEPGridComponent) {
    if (mepGrid) {
      this.mepGrid = mepGrid;
      this.isGridInitialized$.next(true);
    }
  }

  @Input() syncToERPButtonEnabled = false;
  @Input() order: OrderResponse;
  @Input() isOrderSaved: boolean;

  @Output() synOrderButtonClicked = new EventEmitter<boolean>();
  @Output() editingChanged = new EventEmitter<boolean>();
  @Output() orderLineChanged = new EventEmitter<string>();
  @Output() clearOrderChanges = new EventEmitter();

  private mepGrid: MEPGridComponent;
  private unsubscribe$ = new Subject();

  orderLines: OrderLineResponse[];
  syncDateTime: string;
  isDigitalAndChangesPending: boolean;
  erpStatusDisplay = '';
  erpStatusColor = '';
  erpStatusTooltip = '';
  erpDateDisplay = false;
  erpStatusFailed = false;

  readonly translationBaseSelector = 'orders.orderItems';
  readonly completedColor = '#006638';
  readonly inProgressColor = '#217cbb';
  readonly failedColor = '#da212c';

  gridOptions: MEPGridOptions;
  selectedRows$ = new BehaviorSubject<OrderLineResponse[]>([]);
  isSendToERPEnabled$: Observable<boolean>;
  orderTotalCost$ = this.calculateOrderTotal(this.ordersColumnsDefinitions.totalCost.name);
  orderTotalQuantity$ = this.calculateOrderTotal(this.ordersColumnsDefinitions.quantity.name);
  isGridInitialized$ = new BehaviorSubject(false);
  isAcceptAllChangesEnabled$: Observable<boolean>;

  constructor(
    private gridConfig: OrderItemsGridConfig,
    private ordersColumnsDefinitions: OrderItemsGridColumnDefinitions,
    private translocoService: TranslocoService,
    private ordersFacade: OrdersFacade,
    private ordersTranslocoLoadService: OrdersTranslocoLoadService,
    private dialogService: MepDialogService,
    private toastService: MepToastService,
    private stateService: StateService,
    private location: Location,
    private orderSerice: OrderService
  ) {
    this.isSendToERPEnabled$ = this.stateService.isSendToERPEnabled$;
  }

  ngOnInit(): void {
    this.ordersTranslocoLoadService.isTranslationLoaded$.subscribe(() => {
      this.setupGridOptions();
      this.setupToolbar();
      this.setVisibilityOfAcceptAllChangesButton();
      this.setupDatasource();
    });

    this.ordersFacade.order$.pipe(takeUntil(this.unsubscribe$)).subscribe((order) => {
      this.isDigitalAndChangesPending =
        order?.isDigital &&
        (order.status.value === OrderStatusEnum.ChangesPending || order.status.value === OrderStatusEnum.Resubmitted);
    });

    combineLatest([this.ordersFacade.order$, this.isGridInitialized$])
      .pipe(
        filter(([order, isGridInitialized]) => !!order && isGridInitialized),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(([order, _]) => {
        this.mepGrid.dxGrid.instance.beginUpdate();
        this.setGridColumnEditing(order);
        this.setGridColumnVisibility(order);
        this.setGridColumnCaption(order);
        this.setGridHeight(order);
        this.mepGrid.dxGrid.instance.endUpdate();

        if (order.erpSync.status !== undefined) {
          this.initializeERPStatus(order);
        }
      });
  }

  ngOnChanges(): void {
    if (this.order) {
      this.setupDatasource();
      this.setVisibilityOfSyncButton();
    }
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.onCellPrepared = (e) => this.onCellPrepared(e);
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
    this.gridOptions.onRowPrepared = this.onRowPrepared.bind(this);
    this.gridOptions.onCellClick = this.onCellClick.bind(this);
  }

  onCellPrepared(e) {
    let inputElement: any;
    let columnName = e.column.name;

    switch (columnName) {
      case 'costCode':
        inputElement = e.cellElement.querySelector('input');
        this.setInputId(inputElement, columnName);
        break;

      case 'quantity':
        inputElement = e.cellElement.querySelectorAll('input');
        this.setInputId(inputElement[1], columnName);
        break;
    }
  }

  setInputId(inputElement: any, columnName: any) {
    if (inputElement) {
      inputElement.id = `input${columnName.charAt(0).toUpperCase() + columnName.slice(1)}`;
    }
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

  onSelectionChanged = (event) => {
    this.selectedRows$.next(event.selectedRowsData);
  };

  private showCellNotification = (cell: { data?: any; column?: Column }) => {
    switch (cell.column.dataField) {
      case this.ordersColumnsDefinitions.quantity.dataField:
        return this.showQuantityCellNotification(cell);
      case this.ordersColumnsDefinitions.supplierQuantity.dataField:
        return this.showSupplierQuantityCellNotification(cell);
      case this.ordersColumnsDefinitions.supplierPrice.dataField:
        return this.showSupplierPriceCellNotification(cell);
      case this.ordersColumnsDefinitions.costCode.dataField:
        return this.showCostCodeCellNotification(cell);
    }
  };

  private showCostCodeCellNotification = (cell) => {
    let notification: MEPCellNotificationOptions;

    if (this.syncToERPButtonEnabled) {
      notification = redCellNotificationOptions;
      notification.tooltip = this.translocoService.translate(`${this.translationBaseSelector}.requiredWarning`);
      notification.visible = !cell.data[cell.column.dataField];
    }

    return notification;
  };

  private showQuantityCellNotification = (cell) => {
    const notification = redCellNotificationOptions;
    notification.tooltip = this.translocoService.translate(`${this.translationBaseSelector}.quantityTooltip`);
    notification.visible = !(cell.data.requestPricing[cell.column.name] > 0);
    return notification;
  };

  private showSupplierQuantityCellNotification = (cell) => {
    let notification: MEPCellNotificationOptions = defaultMEPCellNotificationOptions;

    const isSupplierQuantityExisting = cell.data.responsePricing['quantity'] > 0;
    const isSupplierQuantityBigger = cell.data.responsePricing['quantity'] > cell.data.requestPricing['quantity'];
    const isSupplierQuantitySmaller = cell.data.responsePricing['quantity'] < cell.data.requestPricing['quantity'];

    switch (true) {
      case !isSupplierQuantityExisting:
        notification = redCellNotificationOptions;
        notification.tooltip = this.translocoService.translate(
          `${this.translationBaseSelector}.noSupplierQuantityTooltip`
        );
        notification.visible = true;
        break;

      case isSupplierQuantityBigger:
        notification = amberCellNotificationOption;
        notification.notificationCssClass = 'notification';
        notification.tooltip = this.translocoService.translate(
          `${this.translationBaseSelector}.biggerSupplierQuantityTooltip`
        );
        notification.visible = true;
        break;

      case isSupplierQuantitySmaller:
        notification = amberCellNotificationOption;
        notification.notificationCssClass = 'notification';
        notification.tooltip = this.translocoService.translate(
          `${this.translationBaseSelector}.smallerSupplierQuantityTooltip`
        );
        notification.visible = true;
        break;
    }

    return notification;
  };

  private showSupplierPriceCellNotification = (cell) => {
    const notification = amberCellNotificationOption;
    notification.notificationCssClass = 'notification';
    notification.tooltip = this.translocoService.translate(
      `${this.translationBaseSelector}.supplierPriceDifferentTooltip`
    );
    let supplierPrice = this.getSupplierPrice(cell.data.responsePricing.unitPrice, cell.data.responsePricing.quantity, cell.data.responsePricing.uomQuantity);

    notification.visible = supplierPrice !== cell.data['totalCost'] && cell.data.responsePricing['quantity'] > 0;
    return notification;
  };

  private onRowUpdating = (event) => {
    if (event.newData.requestPricing.quantity != undefined) {
      this.ordersFacade.orderLineQuantityUpdated(event.oldData.id, event.newData.requestPricing.quantity);
      this.orderLineChanged.emit(event.oldData.id);
      this.ordersFacade.isRecalculateOrderLineFailure$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
        this.toastService.error(this.translocoService.translateObject('ordersGrid.saveOrderQuantityUpdateFailed'));
      });
    }

    if (event.newData.costCode != undefined) {
      this.orderLines.forEach((orderLines) => {
        if (orderLines.id === event.oldData.id) {
          orderLines.costCode = event.newData.costCode;
        }
      });

      this.ordersFacade.orderLinesDetailsChanged(this.orderLines);
    }
  };

  private onCellClick(event: any) {
    if (!!event && event.rowIndex !== -1 && event.column.allowEditing) {
      const cell = this.mepGrid.dxGrid?.instance.getCellElement(event.rowIndex, event.columnIndex);
      if (!!cell) {
        this.mepGrid.dxGrid?.instance.focus(cell);
      }
    }
  }

  private onRowPrepared(event: RowPreparedEvent) {
    if (
      !!event.data &&
      this.order?.isDigital &&
      (this.order?.status.value === OrderStatusEnum.ChangesPending ||
        this.order.status.value === OrderStatusEnum.Resubmitted) &&
      (!(event.data.responsePricing?.quantity > 0) || event.data.resolution === ResolutionEnum.Declined)
    ) {
      const cells = Array.from(event.rowElement.children);
      const lastCellIndex = cells.length - 1;

      cells.forEach((cell: any, index: number) => {
        if(index !== lastCellIndex) {
          cell.style.textDecoration = 'line-through';
        }
      });
    }
  }

  private onEditCanceled = (event) => {
    this.editingChanged.emit(false);
  };

  private setupToolbar() {
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultDeleteToolbarItem,
        id: 'deleteItem',
        hideItem$: this.ordersFacade.order$.pipe(
          filter((order) => !!order),
          map(
            (order) =>
              order.isDigital &&
              (order.status.value === OrderStatusEnum.Resubmitted ||
                order.status.value === OrderStatusEnum.ChangesPending ||
                order.status.value === OrderStatusEnum.Submitted)
          )
        ),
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

  initializeERPStatus(order: OrderResponse) {
    switch (order.erpSync?.status?.value) {
      case ProgressStatusEnum.Completed:
        this.setupCompletedChip(order.erpSync.syncDateTime);
        break;
      case ProgressStatusEnum.InProgress:
        this.setupInProgressChip();
        break;
      case ProgressStatusEnum.Failed:
        this.setupFailedChip(order.erpSync.status.reason);
        break;
      default:
        break;
    }
  }

  private deleteOrderLine(orderLineId: string) {
    let numberOfItems = this.orderLines.length;

    const confirmationDialogTitle = this.translocoService.translate(
      `${this.translationBaseSelector}.deleteConfirmation.title`
    );
    const confirmationDialogMessage =
      numberOfItems > 1
        ? this.translocoService.translate(`${this.translationBaseSelector}.deleteConfirmation.message`)
        : this.translocoService.translate(`${this.translationBaseSelector}.deleteConfirmation.lastItemWarning`);
    const confirmationDialogContinue = this.translocoService.translate(
      `${this.translationBaseSelector}.deleteConfirmation.continue`
    );
    const confirmationDialogCancel = this.translocoService.translate(
      `${this.translationBaseSelector}.deleteConfirmation.cancel`
    );

    const dialogOptions = createDialogOptions({
      title: confirmationDialogTitle,
      message: confirmationDialogMessage,
      primaryButtonText: confirmationDialogContinue,
      secondaryButtonText: confirmationDialogCancel,
    });

    const result = this.dialogService.customDialog(dialogOptions);

    result.afterClosed$
      .pipe(
        filter((isSuccess) => !!isSuccess),
        take(1)
      )
      .subscribe(() => {
        this.deleteOrderItem(orderLineId, numberOfItems);
      });
  }

  syncOrderEvent = (event: boolean) => {
    this.synOrderButtonClicked.emit(event);
  };

  acceptAllChanges() {
    const orderLinesIds = this.orderLines
      .filter((orderLine) => this.isOrderLineWithChangesNeeded(orderLine))
      .map((orderLine) => orderLine.id);

    if (orderLinesIds.length > 0) {
      this.ordersFacade.setOrderLinesResolution(orderLinesIds, ResolutionEnum.Accepted);
    }
  }

  public syncOrder() {
    if (this.validateOrderItems()) {
      const dialogOptions = createDialogOptions({
        title: this.translocoService.translate(`${this.translationBaseSelector}.syncConfirmation.title`),
        message: this.translocoService.translate(`${this.translationBaseSelector}.syncConfirmation.message`),
        primaryButtonText: this.translocoService.translate(`${this.translationBaseSelector}.syncConfirmation.continue`),
        secondaryButtonText: this.translocoService.translate(`${this.translationBaseSelector}.syncConfirmation.cancel`),
      });

      const result = this.dialogService.customDialog(dialogOptions);

      result.afterClosed$
        .pipe(
          filter((isConfirmed) => !!isConfirmed),
          take(1)
        )
        .subscribe(() => {
          this.ordersFacade.syncOrder(this.order, this.orderLines);

          this.ordersFacade.isSyncOrderSuccess$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
            this.setupInProgressChip();
          });

          this.ordersFacade.isSyncOrderFailure$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
            const orderNumber = this.order.number;

            this.toastService.error(
              this.translocoService.translate(`${this.translationBaseSelector}.syncFailed`, { orderNumber })
            );
          });
        });
    }
  }

  private deleteOrderItem(orderLineId: string, numberOfItems: number) {
    if (numberOfItems === 1) {
      this.clearOrderChanges.emit();
    }

    this.ordersFacade.deleteOrderLine(orderLineId);

    this.ordersFacade.isDeleteOrderLineSuccess$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
      this.displaySuccessMessage();

      if (numberOfItems === 1) {
        setTimeout(() => {
          this.deleteOrder(this.order.id);
        }, 600);
      }
    });

    this.ordersFacade.isDeleteOrderLineFailure$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
      this.displayErrorMessage();
    });
  }

  private displaySuccessMessage() {
    this.toastService.success(
      this.translocoService.translateObject(`${this.translationBaseSelector}.deleteSuccess`),
      null,
      750
    );
  }

  private displayErrorMessage() {
    this.toastService.error(this.translocoService.translateObject(`${this.translationBaseSelector}.deleteFailure`));
  }

  private deleteOrder(selectedOrderId: string) {
    this.ordersFacade.deleteOrder(selectedOrderId);

    this.ordersFacade.isDeleteOrderSuccess$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
      this.toastService.success(this.translocoService.translateObject('orders.deleteOrderSuccess'), null, 800);
      this.navigateToPreviousPage();
    });

    this.ordersFacade.isDeleteOrderFailure$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
      this.toastService.error(this.translocoService.translateObject('orders.deleteOrderFailure'), null, 800);
    });
  }

  private navigateToPreviousPage() {
    this.location.back();
  }

  private validateOrderItems(): boolean {
    let wrongPriceMessage: string;

    const orderLinesCountWithWrongPrice = this.orderLines.filter((orderLine) => orderLine.totalCost === 0).length;
    const orderLinesValidCostCode = this.orderLines.every((orderLine) => orderLine.costCode);

    if (orderLinesCountWithWrongPrice !== 0) {
      wrongPriceMessage =
        orderLinesCountWithWrongPrice > 1
          ? this.translocoService.translate(`${this.translationBaseSelector}.priceOfItemsWarning`)
          : this.translocoService.translate(`${this.translationBaseSelector}.priceOfItemWarning`);

      this.toastService.error(wrongPriceMessage, null, 3000);

      return false;
    }

    if (!orderLinesValidCostCode) {
      this.toastService.error(
        this.translocoService.translate(`${this.translationBaseSelector}.costCodeItemsWarning`),
        null,
        3000
      );
      return false;
    }

    return true;
  }

  private setVisibilityOfSyncButton() {
    this.isSendToERPEnabled$ = combineLatest([
      this.stateService.isSendToERPEnabled$,
      this.ordersFacade.order$.pipe(
        map((order) => {
          return order.erpSync.status?.value === ProgressStatusEnum.Failed || !order.erpSync.status?.value;
        })
      ),
    ]).pipe(map(([sendEnabled, orderHasSynced]) => sendEnabled && orderHasSynced));
  }

  private setVisibilityOfAcceptAllChangesButton() {
    this.isAcceptAllChangesEnabled$ = combineLatest([
      this.ordersFacade.orderLines$.pipe(
        map((orderLines) =>
          orderLines.items.some((orderLine) => this.isOrderLineWithChangesNeeded(orderLine) && !orderLine?.resolution)
        )
      ),
      this.ordersFacade.order$.pipe(
        map(
          (order) =>
            order?.isDigital &&
            (order.status.value === OrderStatusEnum.ChangesPending ||
              this.order.status.value === OrderStatusEnum.Resubmitted)
        )
      ),
    ]).pipe(
      map(
        ([isResolutionUnset, isDigitalAndChangesPendingOrResubmitted]) =>
          isResolutionUnset && isDigitalAndChangesPendingOrResubmitted
      )
    );
  }

  private isOrderLineWithChangesNeeded(orderLine: OrderLineResponse): boolean {
    let supplierPrice = this.getSupplierPrice(orderLine.responsePricing.unitPrice, orderLine.responsePricing.quantity, orderLine.responsePricing.uomQuantity);

    return (
      (supplierPrice !== orderLine.totalCost || orderLine.responsePricing.quantity !== orderLine.requestPricing.quantity) &&
      orderLine.responsePricing.quantity > 0
    );
  }

  private calculateOrderTotal(field: string): Observable<number> {
    return this.ordersFacade.activeOrderLines$.pipe(
      switchMap((orderLines) => {
        if (orderLines?.length === 0) return of(0);
        return of(
          orderLines?.map((orderLine) => orderLine[field] ?? orderLine.requestPricing[field] as number).reduce((value1, value2) => value1 + value2)
        );
      })
    );
  }

  private setGridColumnEditing(order: OrderResponse) {
    const isEditable = !(
      order.isDigital &&
      (order.status.value === OrderStatusEnum.Submitted ||
        order.status.value === OrderStatusEnum.ChangesPending ||
        order.status.value === OrderStatusEnum.Resubmitted)
    );
    const gridOptions = this.gridConfig.getGridOptions();
    gridOptions.columns
      .filter((column) => column.allowEditing)
      .forEach((column) => {
        this.mepGrid.dxGrid.instance.columnOption(column.dataField, 'allowEditing', isEditable);
        this.mepGrid.dxGrid.instance.columnOption(
          column.dataField,
          'cssClass',
          addOrRemoveReadOnlyCSS(isEditable, column.cssClass)
        );
      });
  }

  private setupInProgressChip() {
    this.erpStatusDisplay = this.translocoService.translate(`${this.translationBaseSelector}.erpSyncedSubmitted`);
    this.erpStatusColor = this.inProgressColor;
  }

  private setupFailedChip(reason: string) {
    this.erpStatusDisplay = this.translocoService.translate(`${this.translationBaseSelector}.erpSyncedFailed`);
    this.erpStatusColor = this.failedColor;
    this.erpStatusFailed = true;
    this.erpStatusTooltip = reason;
  }

  private setupCompletedChip(dateTime: Date) {
    this.erpStatusDisplay = this.translocoService.translate(`${this.translationBaseSelector}.erpSyncedCompleted`);
    this.erpStatusColor = this.completedColor;
    this.erpDateDisplay = true;
    this.syncDateTime = dateTime.toLocaleString();
  }

  private setGridHeight(order: OrderResponse) {
    let height = '500px';

    if(order.isDigital){
      switch(order.status.value) {
        case OrderStatusEnum.ChangesPending:
          height = '385px';
          break;

        default:
          height = '450px';
          break;
      }
    }

    this.mepGrid.dxGrid.height = height;
  }

  setGridColumnVisibility(order: OrderResponse) {
    const isVisible =
      order.isDigital &&
      (order.status.value === OrderStatusEnum.ChangesPending || order.status.value === OrderStatusEnum.Resubmitted);
    const columnsToBeVisible = ['supplierPrice', 'supplierQuantity', 'resolution'];

    columnsToBeVisible.forEach((columnName) => {
      this.mepGrid.dxGrid.instance.columnOption(columnName, 'visible', isVisible);
    });
  }

  setGridColumnCaption(order: OrderResponse) {
    const isRenamed =
      order.isDigital &&
      (order.status.value === OrderStatusEnum.ChangesPending || order.status.value === OrderStatusEnum.Resubmitted);
    const columnsToRename = ['totalCost', 'quantity'];
    const currentColumnsCaption = ['price', 'quantity'];
    const newColumnsCaption = ['submittedPrice', 'submittedQuantity'];

    columnsToRename.forEach((columnName, index) => {
      const caption = isRenamed ? newColumnsCaption[index] : currentColumnsCaption[index];
      this.mepGrid.dxGrid.instance.columnOption(
        columnName,
        'caption',
        this.translocoService.translate(`${this.translationBaseSelector}.${caption}`)
      );
    });
  }

  getSupplierPrice(unitPrice: number, quantity: number, uomQuantity: number): number {
    return uomQuantity > 0 ? (unitPrice * quantity) / uomQuantity : 0;
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
