import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output } from "@angular/core";
import {
    OrderLineResponse,
    OrderResponse, ProgressStatusEnum,
} from "@hcworkspace/sxui/orders/model";
import { Subject } from "rxjs";
import { MEPGridOptions } from "@hcworkspace/shared/user-interface/mep-grid";
import { OrdersTranslocoLoadService } from "../../orders-transloco-load.service";
import { OrderItemsCardGridConfig } from "./configuration/order-items-card-grid.config";
import { OrderItemsCardGridColumnDefinitions } from "./configuration/order-items-card-grid-column-definition";
import { createDialogOptions, MepDialogService } from "@hcworkspace/shared/user-interface/mep-dialog";
import { filter, take, takeUntil } from "rxjs/operators";
import { TranslocoService } from "@ngneat/transloco";
import { OrdersFacade } from "@hcworkspace/sxui/orders/data-access";
import { MepToastService } from "@hcworkspace/shared/user-interface/mep-toast";

@Component({
    selector: 'mep-sxui-order-items-card',
    templateUrl: './order-items-card.component.html',
    styleUrls: ['./order-items-card.component.scss'],
    providers: [OrderItemsCardGridConfig, OrderItemsCardGridColumnDefinitions],
})
export class OrderItemsCardComponent implements OnInit, OnChanges, OnDestroy {

    @Input() order: OrderResponse;
    @Input() orderLines: OrderLineResponse[];
    @Input() syncToERPButtonEnabled = false;
    @Input() isSendToERPEnabled: boolean;
    @Output() synOrderButtonClicked = new EventEmitter<boolean>();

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

    constructor(private gridConfig: OrderItemsCardGridConfig,
                private translocoService: TranslocoService,
                private dialogService: MepDialogService,
                private ordersFacade: OrdersFacade,
                private toastService: MepToastService,
                private ordersTranslocoLoadService: OrdersTranslocoLoadService) {
    }

    ngOnInit(): void {
        this.ordersTranslocoLoadService.isTranslationLoaded$.subscribe(() => {
            this.setupGridOptions();
            this.setupDatasource();
        });
    }

    ngOnChanges() {
        if (this.order?.id && this.order.erpSync.status !== undefined) {
            this.initializeERPStatus(this.order);
        }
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
                            this.translocoService.translate(`${this.translationBaseSelector}.syncFailed`, { orderNumber, reason: response.reason }),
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
