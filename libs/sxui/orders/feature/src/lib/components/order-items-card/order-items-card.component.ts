import {
  Component,
  EventEmitter,
  Inject,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  ViewChild
} from "@angular/core";
import {
  OrderLineResponse,
  OrderResponse,
  PhaseTypeEnum,
  ProgressStatusEnum,
} from "@hcworkspace/sxui/orders/model";
import { BehaviorSubject, combineLatest, Subject } from "rxjs";
import {
  createExtensionMethods,
  createScrollOptions,
  createSelectionOptions,
  MEPCellNotificationOptions,
  MEPGridComponent,
  MEPGridOptions,
  redCellNotificationOptions
} from "@hcworkspace/shared/user-interface/mep-grid";
import { OrdersTranslocoLoadService } from "../../orders-transloco-load.service";
import { OrderItemsCardGridConfig } from "./configuration/order-items-card-grid.config";
import { OrderItemsCardGridColumnDefinitions } from "./configuration/order-items-card-grid-column-definition";
import { createDialogOptions, MepDialogService } from "@hcworkspace/shared/user-interface/mep-dialog";
import { filter, take, takeUntil } from "rxjs/operators";
import { TranslocoService } from "@jsverse/transloco";
import { OrdersFacade } from "@hcworkspace/sxui/orders/data-access";
import { MepToastService } from "@hcworkspace/shared/user-interface/mep-toast";
import { Column } from "devextreme/ui/data_grid";
import { DOCUMENT, Location } from "@angular/common";
import { Step } from "../stepper/step.model";

@Component({
  selector: 'mep-sxui-order-items-card',
    templateUrl: './order-items-card.component.html',
    styleUrls: ['./order-items-card.component.scss'],
    providers: [OrderItemsCardGridConfig, OrderItemsCardGridColumnDefinitions],
  standalone: false
})
export class OrderItemsCardComponent implements OnInit, OnChanges, OnDestroy {
    @ViewChild(MEPGridComponent) set setGridInitialization(mepGrid: MEPGridComponent) {
        if (mepGrid) {
            this.mepGrid = mepGrid;
            this.isGridInitialized$.next(true);
        }
    }

    isGridInitialized$ = new BehaviorSubject(false);
    @Input() order: OrderResponse;
    @Input() erpJobCode: string;
    @Input() vendorCode: string;
    @Input() isSubmitted: boolean;
    @Input() isOrdered: boolean;
    @Input() isDraft: boolean;
    @Input() orderLines: OrderLineResponse[];
    @Input() syncToERPButtonEnabled = false;
    @Input() isSendToERPEnabled: boolean;
    @Input() saveDisabled: boolean;
    @Output() synOrderButtonClicked = new EventEmitter<boolean>();
    @Output() saveOrderBtnClick = new EventEmitter<boolean>();
    @Output() validationChanged = new EventEmitter<{ isValid: boolean }>();
    @Output() editingChanged = new EventEmitter<boolean>();
    @Output() orderLineChanged = new EventEmitter<boolean>();
    @Output() detailsChanged = new EventEmitter();
    @Output() clearOrderChanges = new EventEmitter();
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
    steps: Step[];
    orderItemsActive: boolean = true;
    selectedRows$ = new BehaviorSubject<any[]>([]);
    isQuote = false;

    constructor(private gridConfig: OrderItemsCardGridConfig,
                private translocoService: TranslocoService,
                private dialogService: MepDialogService,
                private ordersFacade: OrdersFacade,
                private toastService: MepToastService,
                private ordersTranslocoLoadService: OrdersTranslocoLoadService,
                private columnDefinitions: OrderItemsCardGridColumnDefinitions,
                private location: Location,
                @Inject(DOCUMENT) private document: Document) {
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
                this.isQuote = order.phaseType === PhaseTypeEnum.Quote;
                this.mepGrid.dxGrid.instance.beginUpdate();
                this.mepGrid.dxGrid.instance.endUpdate();
                if (order.erpSync.status) {
                    this.initializeERPStatus(order);
                }
                this.setupColumnPickerHeight();
            });
    }

    ngOnDestroy() {
        this.unsubscribe$.next();
    }

    ngOnChanges() {
      if (this.orderLines && !this.steps) {
        this.steps = this.getSteps();
      }
    }

    getSteps(): Step[] {
      return [
        {
          active: true,
          num: 1,
          text: this.translocoService.translate(`${this.translationBaseSelector}.orderTitle`) + ' (' + this.orderLines?.length + ')',
          splitter: true
        },
        {
          active: false,
          num: 2,
          text: this.translocoService.translate(`${this.translationBaseSelector}.addressDetails`),
        }
      ];
    }

    onStepChange(selectedStepNum: number) {
      const selectedStep = this.getSteps().find(step => step.num === selectedStepNum);
      this.orderItemsActive = selectedStep.num === 1;
    }

    setupColumnPickerHeight() {
        const columnPickerBtn = this.document.querySelector('#columnPickerContainer');
        columnPickerBtn?.addEventListener('click', () => {
            const columnPickerContainer = this.document.querySelector('.items-container') as any;
            columnPickerContainer.style.maxHeight = '250px';
        });
    }

    deleteOrderLine() {
        const orderLineId = this.selectedRows$.value[0].id;
        const numberOfItems = this.orderLines.length;
        const deleteConfirmationKey = `${this.translationBaseSelector}.${this.isQuote ? 'deleteQuoteConfirmation': 'deleteOrderConfirmation'}`;

        const confirmationDialogTitle = this.translocoService.translate(`${deleteConfirmationKey}.title`);
        const confirmationDialogMessage =
            numberOfItems > 1
                ? this.translocoService.translate(`${deleteConfirmationKey}.message`)
                : this.translocoService.translate(`${deleteConfirmationKey}.lastItemWarning`);
        const confirmationDialogContinue = this.translocoService.translate(`${deleteConfirmationKey}.continue`);
        const confirmationDialogCancel = this.translocoService.translate(`${deleteConfirmationKey}.cancel`);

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
            this.translocoService.translateObject(`${this.translationBaseSelector}.${this.isQuote ? 'deleteQuoteSuccess': 'deleteOrderSuccess'}`),
            null,
            750
        );
    }

    private displayErrorMessage() {
        this.toastService.error(this.translocoService.translateObject(`${this.translationBaseSelector}.${this.isQuote ? 'deleteQuoteFailure': 'deleteOrderFailure'}`));
    }

    private deleteOrder(selectedOrderId: string) {
        this.ordersFacade.deleteOrder(selectedOrderId);

        this.ordersFacade.isDeleteOrderSuccess$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
            this.toastService.success(this.translocoService.translateObject(`orders.${this.isQuote ? 'deleteQuoteSuccess': 'deleteOrderSuccess'}`), null, 800);
            this.navigateToPreviousPage();
        });

        this.ordersFacade.isDeleteOrderFailure$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
            this.toastService.error(this.translocoService.translateObject(`orders.${this.isQuote ? 'deleteQuoteFailure': 'deleteOrderFailure'}`), null, 800);
        });
    }

    private navigateToPreviousPage() {
        this.location.back();
    }

    saveBtnClicked() {
      this.saveOrderBtnClick.emit();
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
        this.gridOptions.selection = createSelectionOptions({
          mode: 'multiple',
          showCheckBoxesMode: 'always',
          allowSelectAll: true,
        });
        this.gridOptions.onSelectionChanged = this.onSelectionChanged;
        this.gridOptions.onRowUpdating = this.onRowUpdating;
        this.gridOptions.onEditCanceled = (e) => this.onEditCanceled(e);
        this.gridOptions.onEditingStart = () => this.editingChanged.emit(true);
        this.gridOptions.onRowUpdated = () => this.editingChanged.emit(false);
        this.gridOptions.onCellClick = this.onCellClick.bind(this);
    }

    private onSelectionChanged = (event) => {
      this.selectedRows$.next(event.selectedRowsData || []);
    };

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
        if (event.newData.costCode != undefined) {
            const orderLines = [];
            this.orderLines.forEach((orderLine) => {
                if (orderLine.id === event.oldData.id) {
                    orderLine.costCode = event.newData.costCode;
                    orderLines.push({
                    ...orderLine,
                    costCode: event.newData.costCode
                    })
                } else {
                    orderLines.push(orderLine);
                }
            });
            this.ordersFacade.orderLinesDetailsChanged(orderLines);
            this.validationChanged.emit({ isValid: true });
            this.orderLineChanged.emit();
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
                        this.setGridColumnEditing();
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

    private setGridColumnEditing() {
        const gridOptions = this.gridConfig.getGridOptions();
        gridOptions.columns
            .filter(column => column.allowEditing)
            .forEach(column => {
                this.mepGrid.dxGrid.instance.columnOption(
                    column.dataField,
                    'allowEditing',
                    false
                )
            });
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
