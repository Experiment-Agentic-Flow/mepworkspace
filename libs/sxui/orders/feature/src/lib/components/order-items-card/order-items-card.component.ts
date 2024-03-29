import {
    Component,
    EventEmitter,
    Input,
    OnDestroy,
    OnInit,
    Output,
    ViewChild
} from "@angular/core";
import {
    OrderLineResponse,
    OrderResponse, OrderStatusEnum, ProgressStatusEnum, ResolutionEnum,
} from "@hcworkspace/sxui/orders/model";
import { BehaviorSubject, combineLatest, Subject } from "rxjs";
import {
    addOrRemoveReadOnlyCSS,
    createExtensionMethods,
    createScrollOptions, MEPCellNotificationOptions, MEPGridComponent,
    MEPGridOptions, redCellNotificationOptions
} from "@hcworkspace/shared/user-interface/mep-grid";
import { OrdersTranslocoLoadService } from "../../orders-transloco-load.service";
import { OrderItemsCardGridConfig } from "./configuration/order-items-card-grid.config";
import { OrderItemsCardGridColumnDefinitions } from "./configuration/order-items-card-grid-column-definition";
import { createDialogOptions, MepDialogService } from "@hcworkspace/shared/user-interface/mep-dialog";
import { filter, take, takeUntil } from "rxjs/operators";
import { TranslocoService } from "@ngneat/transloco";
import { OrdersFacade } from "@hcworkspace/sxui/orders/data-access";
import { MepToastService } from "@hcworkspace/shared/user-interface/mep-toast";
import { Column, RowPreparedEvent } from "devextreme/ui/data_grid";

@Component({
    selector: 'mep-sxui-order-items-card',
    templateUrl: './order-items-card.component.html',
    styleUrls: ['./order-items-card.component.scss'],
    providers: [OrderItemsCardGridConfig, OrderItemsCardGridColumnDefinitions],
})
export class OrderItemsCardComponent implements OnInit, OnDestroy {
    @ViewChild(MEPGridComponent) set setGridInitialization(mepGrid: MEPGridComponent) {
        if (mepGrid) {
            this.mepGrid = mepGrid;
            this.isGridInitialized$.next(true);
        }
    }

    isGridInitialized$ = new BehaviorSubject(false);
    @Input() order: OrderResponse;
    @Input() orderLines: OrderLineResponse[];
    @Input() syncToERPButtonEnabled = false;
    @Input() isSendToERPEnabled: boolean;
    @Output() synOrderButtonClicked = new EventEmitter<boolean>();
    @Output() editingChanged = new EventEmitter<boolean>();
    @Output() orderLineChanged = new EventEmitter<string>();
    readonly translationBaseSelector = 'orders.orderItems';
    gridOptions: MEPGridOptions;
    private unsubscribe$ = new Subject<void>();
    erpStatusDisplay = '';
    erpStatusColor = '';
    readonly completedColor = '#006638';
    readonly inProgressColor = '#217cbb';
    readonly failedColor = '#da212c';
    erpStatusTooltip = '';
    erpStatusFailed = false;
    syncDateTime: string;
    erpDateDisplay = false;
    private mepGrid: MEPGridComponent;

    constructor(private gridConfig: OrderItemsCardGridConfig,
                private translocoService: TranslocoService,
                private dialogService: MepDialogService,
                private ordersFacade: OrdersFacade,
                private toastService: MepToastService,
                private ordersTranslocoLoadService: OrdersTranslocoLoadService,
                private columnDefinitions: OrderItemsCardGridColumnDefinitions) {
    }

    ngOnInit(): void {
        this.ordersTranslocoLoadService.isTranslationLoaded$.subscribe(() => {
            this.setupGridOptions();
            this.setupDatasource();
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
                this.mepGrid.dxGrid.instance.endUpdate();
                if (order.erpSync.status) {
                    this.initializeERPStatus(order);
                }
            });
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

    ngOnDestroy() {
        this.unsubscribe$.next();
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
        this.gridOptions.onCellPrepared = (e) => this.onCellPrepared(e);
        this.gridOptions.editing.mode = 'cell';
        this.gridOptions.height = '500px';
        this.gridOptions.wordWrapEnabled = true;
        this.gridOptions.remoteOperations = false;
        this.gridOptions.allowColumnResizing = true;
        this.gridOptions.allowColumnReordering = false;
        this.gridOptions.rowAlternationEnabled = false;
        this.gridOptions.showBorders = true;
        this.gridOptions.showColumnLines = true;
        this.gridOptions.columnAutoWidth = true;
        this.gridOptions.toolbarOptions.visible = true;
        this.gridOptions.toolbarOptions.showColumnPicker = true;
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
        const columnName = e.column.name;
        if (columnName === 'costCode') {
            const inputElement = e.cellElement.querySelector('input');
            this.setInputId(inputElement, columnName);
        }
    }

    setInputId(inputElement: any, columnName: any) {
        if (inputElement) {
            inputElement.id = `input${columnName.charAt(0).toUpperCase() + columnName.slice(1)}`;
        }
    }

    private showCellNotification = (cell: { data?: any; column?: Column }) => {
        switch (cell.column.dataField) {
            case this.columnDefinitions.costCode.dataField:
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

    private onRowUpdating = (event) => {
        if (event.newData.requestPricing?.quantity != undefined) {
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

    private onEditCanceled = (event) => {
        this.editingChanged.emit(false);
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
                if (index !== lastCellIndex) {
                    cell.style.textDecoration = 'line-through';
                }
            });
        }
    }

    syncOrder() {
        if (this.validateOrderItems()) {
            const dialogOptions = createDialogOptions({
                title: this.translocoService.translate(`${this.translationBaseSelector}.syncConfirmation.title`),
                message: this.translocoService.translate(`${this.translationBaseSelector}.syncConfirmation.message`),
                primaryButtonText: this.translocoService.translate(`${this.translationBaseSelector}.syncConfirmation.continue`),
                secondaryButtonText: this.translocoService.translate(`${this.translationBaseSelector}.syncConfirmation.cancel`)
            });

            const result = this.dialogService.customDialog(dialogOptions);

            result.afterClosed$
                .pipe(
                    filter((isConfirmed) => !!isConfirmed),
                    take(1)
                )
                .subscribe(() => {
                    this.ordersFacade.syncOrder(this.order, this.orderLines);

                    this.ordersFacade.isSyncOrderSuccess$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe((_) => {
                        this.setupInProgressChip();
                    });

                    this.ordersFacade.isSyncOrderFailure$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe((response) => {
                        const orderNumber = this.order.number;

                        this.toastService.error(
                            this.translocoService.translate(`${this.translationBaseSelector}.syncFailed`, {orderNumber, reason: response.reason}),
                            null,
                            3000
                        );
                    });
                });
        }
    }


    private validateOrderItems(): boolean {
        let wrongPriceMessage: string;

        const orderLinesCountWithWrongPrice = this.orderLines.filter((orderLine) => orderLine.requestPricing.totalPrice === 0).length;
        const orderLinesValidCostCode = this.orderLines.every((orderLine) => {
            return orderLine.costCode;
        });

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

    private setupInProgressChip() {
        this.erpStatusDisplay = this.translocoService.translate(`${this.translationBaseSelector}.erpSyncedSubmitted`);
        this.erpStatusColor = this.inProgressColor;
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
}
