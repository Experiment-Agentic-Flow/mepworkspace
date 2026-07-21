import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { BehaviorSubject, combineLatest, merge, Observable, of, Subject } from 'rxjs';
import { filter, takeUntil, map, take, withLatestFrom, switchMap, mapTo } from 'rxjs/operators';
import { Location } from '@angular/common';
import { cloneDeep } from 'lodash';

import { CanComponentDeactivate } from '@hcworkspace/shared/utilities/routing';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import {
  defaultCustomHtmlToolbarItem,
  defaultCustomButtonToolbarItem,
  MEPToolbarItem,
  defaultSecondaryButtonToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { OrderService, OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { ActivatedRoute, Router } from '@angular/router';
import { OrdersTranslocoLoadService } from '../../orders-transloco-load.service';
import {
  OrderLineResponse,
  OrderResponse,
  OrderStatusEnum,
  Paginated,
  PhaseTypeEnum,
  ProgressStatusEnum,
  ResolutionEnum,
} from '@hcworkspace/sxui/orders/model';
import { createDialogOptions, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { StateService } from '../../application-services/state.service';
import { OrderDetailsComponent } from '../../components/order-details/order-details.component';
import { OrderItemsComponent } from '../../components/order-items/order-items.component';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { SxuiProjectsActions } from '@hcworkspace/sxui/procurement-projects/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { ProcurementProjectResponse, UpdateBomLineRequest } from '@hcworkspace/sxui/procurement-projects/model';
import { RelationshipResponse, RelationshipStatus } from '@hcworkspace/shared/content/distributor/management/model';
import { OrderDetailsCardComponent } from '../../components/order-details-card/order-details-card.component';
import { OrderItemsCardComponent } from '../../components/order-items-card/order-items-card.component';
import { SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Component({
  selector: 'mep-orders',
  templateUrl: './orders.component.html',
  styleUrls: ['./orders.component.scss'],
  standalone: false,
})
export class OrdersComponent implements OnInit, CanComponentDeactivate {
  @ViewChild('orderSelection', { static: true }) orderSelectionComponent: any;
  @ViewChild('backToPreviousPage', { static: true }) backToPreviousPage: TemplateRef<any>;
  @ViewChild(OrderDetailsComponent) orderDetailsComponent: OrderDetailsComponent;
  @ViewChild(OrderDetailsCardComponent) orderDetailsCardComponent: OrderDetailsCardComponent;
  @ViewChild(OrderItemsComponent) orderItemsComponent: OrderItemsComponent;
  @ViewChild(OrderItemsCardComponent) orderItemsCardComponent: OrderItemsCardComponent;

  private readonly unsubscribe$ = new Subject<void>();
  private orderIds: string[];
  private contractorName: string;

  order: OrderResponse;
  isOrdered: boolean;
  isDraft: boolean;
  breadCrumbs: Breadcrumb[];
  ordersToolbarItems: MEPToolbarItem[];
  isBusy = true;
  isQuote = false;
  saveDisabled = true;

  hasUnsavedChanges$ = new BehaviorSubject<boolean>(false);
  sendButtonDisabledStatus$: Observable<any>;
  applyChangesButtonDisabledStatus$: Observable<any>;
  isEmailToSupplier$ = new BehaviorSubject<boolean>(false);
  isInvalid$ = new BehaviorSubject<boolean>(true);
  isEditingOrderLine$ = new BehaviorSubject<boolean>(false);
  isEditingOrderLineSaved$ = new BehaviorSubject<boolean>(false);
  saveOrder$ = new Subject<void>();
  sendOrder$ = new Subject<void>();

  isChangePending = false;
  isChangesPendingButtonsEnabled$: Observable<boolean>;
  confirmButtonDisabledStatus$: Observable<any>;
  convertButtonDisabledStatus$: Observable<any>;
  isOrderSaved: boolean;
  isSubmitted: boolean;
  orderLines: OrderLineResponse[];
  isSendToERPEnabled: boolean;
  relationships: RelationshipResponse[] = [];
  vendorCode: string;
  erpJobCode: string;
  showSyncChangesToast: boolean = false;
  newQuoteOrderUI = false;

  constructor(
    private translocoService: TranslocoService,
    private ordersFacade: OrdersFacade,
    private stateService: StateService,
    private router: Router,
    private route: ActivatedRoute,
    private location: Location,
    private ordersTranslocoLoadService: OrdersTranslocoLoadService,
    private orderService: OrderService,
    private toastService: MepToastService,
    private dialogService: MepDialogService,
    private navigationFacade: NavigationFacade,
    private featureFlagsApi: FeatureFlagsApi,
    private actions$: Actions
  ) {}

  ngOnInit() {
    let previousRoute = JSON.parse(sessionStorage.getItem('previousRoute'));

    if (previousRoute?.route === '/orders/quoteandorderlist') {
      this.navigationFacade.setActiveMenu(['menuProjects']);
    }

    this.route.queryParams
      .pipe(
        switchMap((params) => {
          let orderIds = params['ids'];
          if (!Array.isArray(orderIds)) {
            orderIds = !!orderIds ? [orderIds] : [];
          }
          return of(orderIds);
        }),
        filter((orderIds) => orderIds.length > 0, takeUntil(this.unsubscribe$))
      )
      .subscribe((orderIds) => this.ordersFacade.loadOrdersByOrderIds(orderIds));

    this.ordersFacade.isLoadOrder$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.isBusy = true;
    });

    this.ordersFacade.orderIds$.pipe(takeUntil(this.unsubscribe$)).subscribe((orderIds) => {
      this.orderIds = orderIds;
    });

    this.stateService.customer$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedCustomer) => {
      this.contractorName = selectedCustomer.accountName;
    });

    combineLatest([this.ordersFacade.order$, this.ordersTranslocoLoadService.isTranslationLoaded$])
      .pipe(
        filter(([order, _]) => !!order),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(([order, _]) => {
        this.order = cloneDeep(order);
        this.isBusy = false;
        this.hasUnsavedChanges$.next(false);
        this.isEmailToSupplier$.next(this.order.isEmailToSupplier);
        this.checkStatus(order);
        this.isQuote = this.order.phaseType === PhaseTypeEnum.Quote;
        this.setupBreadCrumbs();
        this.setupToolbar();
        this.isSubmitted = this.order.status.value === OrderStatusEnum.Submitted;
        this.setVisibilityOfSyncButton();
      });

    const hasZeroQuantityLines$ = this.ordersFacade.activeOrderLines$.pipe(
      map((lines) => lines.some((line) => line.requestPricing.quantity === 0))
    );

    this.setupSaveStream(hasZeroQuantityLines$);
    this.setupSendStream(hasZeroQuantityLines$);
    this.checkChangesPendingButtonsEnabled();
    this.setupSendButtonDisabledStream();
    this.setupConfirmButtonDisabledStream();
    this.setupConvertButtonDisabledStream();
    this.setupApplyChangesButtonDisabledStream();
    this.setupOrderLines();
    this.setupVendorCode();
    this.enableNewQuoteOrderUI();
  }

  navigateToPreviousPage() {
    this.location.back();
  }

  onOrderLineEditingChanged(isEditing: boolean) {
    this.isEditingOrderLine$.next(isEditing);
  }

  onOrderDetailsChanged(order: OrderResponse) {
    this.ordersFacade.orderDetailsChanged(order);
    this.hasUnsavedChanges$.next(true);
    this.saveDisabled = false;
  }

  onOrderLineChanged() {
    this.hasUnsavedChanges$.next(true);
    this.saveDisabled = false;
  }

  onEditingOrderLineSavedInGrid() {
    this.isEditingOrderLineSaved$.next(true);
    this.hasUnsavedChanges$.next(true);
    this.saveDisabled = false;
  }

  onClearOrderChanges() {
    this.hasUnsavedChanges$.next(false);
  }

  onOrderSelected(orderId: string) {
    this.canDeactivate()
      .pipe(take(1))
      .subscribe((canDeactivate) => {
        if (canDeactivate) {
          this.hasUnsavedChanges$.next(false);
          this.ordersFacade.orderSelected(orderId);
        }
      });
  }

  onOrderDetailsValidationChanged(e: { isValid: boolean }) {
    this.isInvalid$.next(!e.isValid);
  }

  calculateSendButtonStatus(isEmailToSupplier: boolean, isDigitalOrder) {
    if (!isEmailToSupplier && !isDigitalOrder) {
      return {
        isDisabled: true,
        tooltipText: this.translocoService.translate(
          `orders.${this.isQuote ? 'sendQuote' : 'sendOrder'}.disabledButtonTooltipWithoutEmailToSupplier`
        ),
      };
    } else {
      return {
        isDisabled: false,
        tooltipText: this.translocoService.translate(
          `orders.${this.isQuote ? 'sendQuote' : 'sendOrder'}.enabledButtonTooltip`
        ),
      };
    }
  }

  calculateConfirmButtonStatus(isDigitalOrder: boolean, isConfirmEnabled: boolean) {
    if (isDigitalOrder && this.isChangePending && isConfirmEnabled) {
      return {
        isDisabled: true,
        tooltipText: this.translocoService.translate(
          `orders.${this.isQuote ? 'sendQuote' : 'sendOrder'}.disabledButtonTooltipConfirmOrder`
        ),
      };
    } else {
      return {
        isDisabled: false,
        tooltipText: this.translocoService.translate(
          `orders.${this.isQuote ? 'sendQuote' : 'sendOrder'}.confirmBtnLabel`
        ),
      };
    }
  }

  calculateConvertButtonStatus(isDigitalOrder: boolean, noActionResolutions: boolean, declinedResolutions: boolean) {
    switch (true) {
      case isDigitalOrder && noActionResolutions:
        return {
          isDisabled: true,
          tooltipText: this.translocoService.translate('orders.convertToOrder.noResolutionTooltip'),
        };

      case declinedResolutions:
        return {
          isDisabled: true,
          tooltipText: this.translocoService.translate('orders.convertToOrder.allDeclinedTooltip'),
        };

      default:
        return {
          isDisabled: false,
          tooltipText: this.translocoService.translate('orders.convertToOrder.buttonLabel'),
        };
    }
  }

  calculateApplyChangesStatus(isDigitalOrder: boolean, isApplyChangesEnable: boolean) {
    if (isDigitalOrder && this.isChangePending && isApplyChangesEnable) {
      return {
        isDisabled: true,
        tooltipText: this.translocoService.translate('orders.applyChanges.disabledButtonTooltipApplyChanges'),
      };
    } else {
      return {
        isDisabled: false,
        tooltipText: this.translocoService.translate('orders.applyChanges.applyChangesBtnLabel'),
      };
    }
  }

  canDeactivate() {
    if (this.hasUnsavedChanges$.getValue()) {
      if (this.isSubmitted || this.isOrdered || this.newQuoteOrderUI) {
        return this.handleUnsavedSubmittedOrderChanges();
      }
      const unsavedChangesKey = this.isQuote
        ? 'orders.unsavedQuoteChangesWarningDialog'
        : 'orders.unsavedOrderChangesWarningDialog';
      const dialogOptions = createDialogOptions({
        title: this.translocoService.translate(`${unsavedChangesKey}.title`),
        message: this.translocoService.translate(`${unsavedChangesKey}.message`),
        primaryButtonText: this.translocoService.translate(`${unsavedChangesKey}.continue`),
        secondaryButtonText: this.translocoService.translate(`${unsavedChangesKey}.cancel`),
      });

      const result = this.dialogService.customDialog(dialogOptions);

      return result.afterClosed$;
    }

    return of(true);
  }

  handleUnsavedSubmittedOrderChanges() {
    const unsavedChangesKey = 'orders.savedChangesPendingDialog';
    const dialogOptions = createDialogOptions({
      title: this.translocoService.translate(`${unsavedChangesKey}.title`),
      message: this.translocoService.translate(`${unsavedChangesKey}.message`),
      primaryButtonText: this.translocoService.translate(`${unsavedChangesKey}.continue`),
      secondaryButtonText: this.translocoService.translate(`${unsavedChangesKey}.cancel`),
    });

    const result = this.dialogService.customDialog(dialogOptions);

    return result.afterClosed$.pipe(
      switchMap((save) => {
        if (save) {
          this.saveSubmittedOrder();
          return of(true);
        }
        return of(false);
      })
    );
  }

  saveSubmittedOrder() {
    this.isBusy = true;
    this.ordersFacade.orderDetailsChanged({
      ...this.order,
    });

    this.ordersFacade.saveOrder();

    this.ordersFacade.isSaveOrderSuccess$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
      this.isBusy = false;
      this.isOrderSaved = true;
      this.hasUnsavedChanges$.next(false);
      this.toastService.success(this.translocoService.translateObject('orders.saveOrderSuccess'), null, 1000);
    });

    this.ordersFacade.isSaveOrderFailure$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
      this.isBusy = false;
      this.toastService.error(this.translocoService.translateObject('orders.saveOrderFailure'), null, 1000);
    });
  }

  onItemSelected($event: any) {
    this.hasUnsavedChanges$
      .pipe(
        take(1),
        filter((hasChanges) => !hasChanges)
      )
      .subscribe((_) => {
        this.ordersFacade.ordersBreadcrumbsChanged($event);
      });
  }

  private setupBreadCrumbs() {
    this.ordersFacade.ordersBreadcrumbs$
      .pipe(
        map((breadCrumbs) => [
          ...breadCrumbs,
          {
            id: this.isQuote ? 'quoting' : 'ordering',
            name: this.translocoService.translateObject(`orders.${this.isQuote ? 'quoting' : 'ordering'}`),
            path: null,
          },
        ])
      )
      .subscribe((breadCrumbs) => (this.breadCrumbs = breadCrumbs));
  }

  private setupToolbar() {
    this.ordersToolbarItems = [
      {
        ...defaultCustomHtmlToolbarItem,
        id: 'backToPreviousPage',
        location: 'before',
        htmlTemplateRef: this.backToPreviousPage,
      },
      {
        ...defaultCustomHtmlToolbarItem,
        htmlTemplateRef: this.orderSelectionComponent,
        id: 'orderSelection',
        location: 'center',
        hideItem$: this.ordersFacade.orderIds$.pipe(map((orderIds) => orderIds.length <= 1)),
      },
      //We decided to hide the refresh button until the new functionality related this button will be implemented
      //{
      //  ...defaultCustomButtonToolbarItem,
      //  id: 'refreshStatusButton',
      //  imageSrc: 'assets/icons/refresh.svg',
      //  hideItem$: this.ordersFacade.order$.pipe(
      //    filter((order) => !!order),
      //    map((order) => !(order.isDigital && order.status.value === OrderStatusEnum.Submitted))
      //  ),
      //  itemClicked: () => {
      //    this.ordersFacade.refreshStatus();
      //  },
      //},
      {
        ...defaultSecondaryButtonToolbarItem,
        id: 'saveButton',
        text: this.translocoService.translateObject('orders.save'),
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
        itemClicked: () => {
          if (this.order.status.value !== OrderStatusEnum.Draft) {
            this.orderDetailsComponent.submit();
          }
          this.orderDetailsComponent.saveOrder();

          if (this.orderDetailsComponent.isBillingValid && this.orderDetailsComponent.isDeliveryValid) {
            this.saveOrder$.next();
          }
        },
      },
      {
        ...defaultCustomButtonToolbarItem,
        id: 'sendButton',
        templateCssClass: 'theme-button-primary',
        text: this.translocoService.translateObject(`orders.${this.isQuote ? 'sendQuote' : 'sendOrder'}.buttonLabel`),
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
        disableItem$: this.sendButtonDisabledStatus$.pipe(map((status) => status.isDisabled)),
        tooltipText$: this.sendButtonDisabledStatus$.pipe(map((status) => status.tooltipText)),
        itemClicked: () => {
          this.orderDetailsComponent.submit();
          this.sendOrder$.next();
        },
      },
      {
        ...defaultCustomButtonToolbarItem,
        id: 'applyChangesButton',
        templateCssClass: 'theme-button-primary',
        text: this.translocoService.translateObject('orders.applyChanges.applyChangesBtnLabel'),
        hideItem$: this.ordersFacade.order$.pipe(
          filter((order) => !!order),
          map(
            (order) =>
              !(
                order.isDigital &&
                order.status.value === OrderStatusEnum.ChangesPending &&
                order?.phaseType === PhaseTypeEnum.Quote
              )
          )
        ),
        disableItem$: this.applyChangesButtonDisabledStatus$.pipe(map((status) => status.isDisabled)),
        tooltipText$: this.applyChangesButtonDisabledStatus$.pipe(map((status) => status.tooltipText)),
        itemClicked: () => {
          const acceptedOrderLines = this.getOrderLinesByResolutionList(ResolutionEnum.Accepted);
          this.applyChangesToBom(acceptedOrderLines);
        },
      },
      {
        ...defaultCustomButtonToolbarItem,
        id: 'convertToOrderButton',
        templateCssClass: 'theme-button-primary',
        text: this.translocoService.translateObject('orders.convertToOrder.buttonLabel'),
        hideItem$: this.ordersFacade.order$.pipe(
          filter((order) => !!order),
          map(
            (order) =>
              !(
                order.isDigital &&
                order.status.value === OrderStatusEnum.ChangesPending &&
                order?.phaseType === PhaseTypeEnum.Quote
              )
          )
        ),
        disableItem$: this.convertButtonDisabledStatus$.pipe(map((status) => status?.isDisabled)),
        tooltipText$: this.convertButtonDisabledStatus$.pipe(map((status) => status?.tooltipText)),
        itemClicked: () => {
          const declinedOrderLines = this.getOrderLinesByResolutionList(ResolutionEnum.Declined);
          this.convertQuoteToOrder(declinedOrderLines);
        },
      },
      {
        ...defaultCustomButtonToolbarItem,
        id: 'confirmButton',
        templateCssClass: 'theme-button-primary',
        text: this.translocoService.translateObject(
          `orders.${this.isQuote ? 'sendQuote' : 'sendOrder'}.confirmBtnLabel`
        ),
        hideItem$: this.ordersFacade.order$.pipe(
          filter((order) => !!order),
          map((order) => !(order.isDigital && order.status.value === OrderStatusEnum.ChangesPending))
        ),
        disableItem$: this.confirmButtonDisabledStatus$.pipe(map((status) => status.isDisabled)),
        tooltipText$: this.confirmButtonDisabledStatus$.pipe(map((status) => status.tooltipText)),
        itemClicked: () => {
          this.ordersFacade.confirmOrderSuccess();
          this.toastService.success(
            this.translocoService.translateObject(`orders.${this.isQuote ? 'sendQuote' : 'sendOrder'}.confirmSuccess`)
          );
        },
      },
    ] as MEPToolbarItem[];
  }

  private applyChangesToBom(acceptedOrderLines) {
    var countUpdateBomLine = 0;
    var acceptedOrderLinesLength = 0;

    acceptedOrderLines.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe((orderLines) => {
      acceptedOrderLinesLength = orderLines.length;

      if (orderLines.length === 0) {
        this.displayApplyChangesSuccessMessage();
        this.router.navigate([`/bom/${this.order.bomId}`]);
      } else {
        orderLines.forEach((orderLine) => {
          let operations = [
            { op: 'add', path: '/supplierPrice', value: orderLine.responsePricing.totalPrice.toString() },
          ] as UpdateBomLineRequest[];
          this.stateService.updateBomLine(orderLine.bomLineId, operations);
        });
      }
    });

    this.ordersFacade.isUpdatedBomLineSuccess$.subscribe(() => {
      countUpdateBomLine++;

      if (countUpdateBomLine === acceptedOrderLinesLength) {
        this.displayApplyChangesSuccessMessage();
        this.router.navigate([`/bom/${this.order.bomId}`]);
      }
    });

    this.ordersFacade.isUpdatedBomLineFailure$.pipe(takeUntil(this.unsubscribe$)).subscribe((_) => {
      this.toastService.error(
        this.translocoService.translateObject('orders.applyChanges.applyChangesFailure'),
        null,
        1000
      );
    });
  }

  private displayApplyChangesSuccessMessage() {
    this.toastService.success(
      this.translocoService.translateObject('orders.applyChanges.applyChangesSuccess'),
      null,
      1000
    );
  }

  private getOrderLinesByResolutionList(resolution: string) {
    return this.ordersFacade.orderLines$.pipe(
      map((orderLines) =>
        orderLines?.items?.filter(
          (orderLine) => this.isOrderLineWithChangesNeeded(orderLine) && orderLine?.resolution === resolution
        )
      ),
      takeUntil(this.unsubscribe$)
    );
  }

  private convertQuoteToOrder(declinedOrderLines) {
    declinedOrderLines.pipe(take(1)).subscribe((orderLines) => {
      if (orderLines.length > 0) {
        const title = this.translocoService.translate('orders.convertToOrderDialog.title');
        const message = this.translocoService.translate('orders.convertToOrderDialog.message');
        const result = this.displayDialog(title, message);

        result.afterClosed$.subscribe((result: boolean) => {
          if (result) {
            this.deleteDeclinedOrderLines(orderLines);
          }
        });
      } else {
        this.updatePhaseTypeToOrder();
      }
    });
  }

  private displayDialog(title: string, message: string) {
    const dialogOptions = createDialogOptions({
      title: title,
      message: message,
      primaryButtonText: this.translocoService.translate('orders.convertToOrderDialog.continue'),
      secondaryButtonText: this.translocoService.translate('orders.convertToOrderDialog.cancel'),
      dialogWidth: '307px',
    });

    return this.dialogService.customDialog(dialogOptions);
  }

  private deleteDeclinedOrderLines(orderLines: OrderLineResponse[]) {
    orderLines.forEach((orderLine) => {
      this.ordersFacade.deleteOrderLine(orderLine.id);
    });

    this.ordersFacade.isDeleteOrderLineSuccess$.pipe(takeUntil(this.unsubscribe$)).subscribe((_) => {
      this.updatePhaseTypeToOrder();
    });

    this.ordersFacade.isDeleteOrderLineFailure$.pipe(takeUntil(this.unsubscribe$)).subscribe((_) => {
      this.toastService.error(this.translocoService.translateObject('orders.orderItems.deleteQuoteFailure'));
    });
  }

  private updatePhaseTypeToOrder() {
    this.order.phaseType = PhaseTypeEnum.Order;
    this.order.status = { value: OrderStatusEnum.Draft };
    this.ordersFacade.orderDetailsChanged(this.order);

    this.saveOrder(true);
  }

  private showZeroQuantityItemsErrorDialog() {
    const confirmationKey = this.isQuote ? 'orders.zeroQtyItemsQuoteDialog' : 'orders.zeroQtyItemsOrderDialog';
    const dialogOptions = createDialogOptions({
      title: this.translocoService.translate(`${confirmationKey}.title`),
      message: this.translocoService.translate(`${confirmationKey}.message`),
      primaryButtonText: this.translocoService.translate(`${confirmationKey}.ok`),
    });
    this.dialogService.customDialog(dialogOptions);
  }

  private confirmDeleteOrder() {
    const deleteConfirmationKey = this.isQuote ? 'orders.deleteQuoteConfirmation' : 'orders.deleteOrderConfirmation';
    const dialogOptions = createDialogOptions({
      title: this.translocoService.translate(`${deleteConfirmationKey}.title`),
      message: this.translocoService.translate(`${deleteConfirmationKey}.message`),
      primaryButtonText: this.translocoService.translate(`${deleteConfirmationKey}.continue`),
      secondaryButtonText: this.translocoService.translate(`${deleteConfirmationKey}.cancel`),
    });

    const result = this.dialogService.customDialog(dialogOptions);

    result.afterClosed$
      .pipe(
        filter((isConfirmed) => !!isConfirmed),
        take(1),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        let nextSelectionOrderId: string;
        const orderIds = [...this.orderIds];
        const selectedOrderIndex = orderIds.indexOf(this.order.id);
        orderIds.splice(selectedOrderIndex, 1);

        if (selectedOrderIndex < orderIds.length) {
          nextSelectionOrderId = orderIds[selectedOrderIndex];
        } else {
          if (selectedOrderIndex - 1 > -1) {
            nextSelectionOrderId = orderIds[selectedOrderIndex - 1];
          }
        }
        this.deleteOrder(this.order.id, nextSelectionOrderId);
      });
  }

  private confirmSendOrder() {
    const sendConfirmationKey = this.isQuote ? 'orders.sendQuoteConfirmation' : 'orders.sendOrderConfirmation';
    const dialogOptions = createDialogOptions({
      title: this.translocoService.translate(`${sendConfirmationKey}.title`),
      message: this.translocoService.translate(`${sendConfirmationKey}.message`),
      primaryButtonText: this.translocoService.translate(`${sendConfirmationKey}.continue`),
      secondaryButtonText: this.translocoService.translate(`${sendConfirmationKey}.cancel`),
    });

    const result = this.dialogService.customDialog(dialogOptions);

    result.afterClosed$
      .pipe(
        filter((isConfirmed) => !!isConfirmed),
        take(1),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        this.saveOrder(false, true);
      });
  }

  public deleteFromOrderDetailsPage() {
    this.confirmDeleteOrder();
  }

  public sendOrderFromDetailsPage() {
    if (this.hasUnsavedChanges$.getValue()) {
      this.confirmSendOrder();
    } else {
      this.sendOrder();
    }
  }

  private deleteOrder(selectedOrderId: string, nextSelectionOrderId: string) {
    this.isBusy = true;

    if (nextSelectionOrderId === undefined) {
      this.stateService.createHubConnection(selectedOrderId);
    }

    this.ordersFacade.deleteOrder(selectedOrderId);

    this.ordersFacade.isDeleteOrderSuccess$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
      if (!!nextSelectionOrderId) {
        this.ordersFacade.orderSelected(nextSelectionOrderId);
      } else {
        this.stateService.deleteOrderCompleted$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe((_) => {
          this.isBusy = false;
          this.toastService.success(
            this.translocoService.translateObject(
              `orders.${this.isQuote ? 'deleteQuoteSuccess' : 'deleteOrderSuccess'}`
            )
          );

          this.navigateToPreviousPage();
          this.stateService.stopExistingHubConnection(selectedOrderId);
        });
      }
    });

    this.ordersFacade.isDeleteOrderFailure$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
      this.isBusy = false;
      this.stateService.stopExistingHubConnection(selectedOrderId);

      this.toastService.error(
        this.translocoService.translateObject(`orders.${this.isQuote ? 'deleteQuoteFailure' : 'deleteOrderFailure'}`)
      );
    });
  }

  private sendOrder() {
    this.isBusy = true;
    this.ordersFacade.sendOrder(this.contractorName);

    this.ordersFacade.isSendOrderSuccess$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
      this.isBusy = false;
      this.hasUnsavedChanges$.next(false);
      this.order.lastModified = new Date();
      this.stateService.sessionToken$.pipe(takeUntil(this.unsubscribe$)).subscribe((sessionToken: SessionToken) => {
        this.order.modifiedBy = sessionToken?.name;
      });
      this.ordersFacade.orderDetailsChanged(this.order);
      this.toastService.success(
        this.translocoService.translateObject(`orders.${this.isQuote ? 'sendQuote' : 'sendOrder'}.sendSuccess`),
        this.isQuote ? 'sendQuoteToastSuccess' : 'sendOrderToastSuccess'
      );
    });

    this.ordersFacade.isSendOrderFailure$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
      this.isBusy = false;
      this.toastService.error(
        this.translocoService.translateObject(`orders.${this.isQuote ? 'sendQuote' : 'sendOrder'}.sendFailure`),
        this.isQuote ? 'sendQuoteToastError' : 'sendOrderToastError'
      );
    });
  }

  async saveOrder(isConvertedToOrder = false, sendAfterSave = false) {
    const number = this.order.number;
    const minOrderDate = new Date('0001-01-01T00:00:00Z').toISOString();
    const isNullDate =
      this.order?.requiredByDate && new Date(this.order?.requiredByDate)?.toISOString() === minOrderDate;
    if (!this.showSyncChangesToast) {
      this.isBusy = true;
    }

    if (isNullDate) {
      this.order.requiredByDate = null;
      this.ordersFacade.orderDetailsChanged(this.order);
    }

    if (this.orderDetailsComponent?.supplierWasChanged || (this.orderDetailsCardComponent && !isConvertedToOrder)) {
      const isDigital = await this.hasErpRegistrations(this.order.supplierId).toPromise();
      this.order.isDigital = isDigital;

      this.ordersFacade.orderDetailsChanged(this.order);
    }

    this.ordersFacade.saveOrder();

    this.ordersFacade.isSaveOrderSuccess$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
      this.isBusy = false;
      this.isOrderSaved = true;
      this.hasUnsavedChanges$.next(false);
      this.order.lastModified = new Date();
      this.stateService.sessionToken$.pipe(takeUntil(this.unsubscribe$)).subscribe((sessionToken: SessionToken) => {
        this.order.modifiedBy = sessionToken?.name;
      });
      this.ordersFacade.orderDetailsChanged(this.order);
      if (this.showSyncChangesToast) {
        return (this.showSyncChangesToast = false);
      }
      if (isConvertedToOrder) {
        this.toastService.success(
          this.translocoService.translateObject('orders.convertToOrderSuccess', { number }),
          null,
          1000
        );
      } else {
        this.toastService.success(
          this.translocoService.translateObject(`orders.${this.isQuote ? 'saveQuoteSuccess' : 'saveOrderSuccess'}`),
          null,
          1000
        );
      }
      if (sendAfterSave) {
        this.sendOrder();
      }
    });

    this.ordersFacade.isSaveOrderFailure$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
      this.isBusy = false;
      if (isConvertedToOrder) {
        this.toastService.error(
          this.translocoService.translateObject('orders.convertToOrderFailure', { number }),
          null,
          1000
        );
      } else {
        this.toastService.error(
          this.translocoService.translateObject(`orders.${this.isQuote ? 'saveQuoteFailure' : 'saveOrderFailure'}`),
          null,
          1000
        );
      }
    });
  }

  private hasErpRegistrations(supplierId: string) {
    this.stateService.loadErpRegistrations(supplierId, 'PurchaseOrder');

    const success$ = this.actions$.pipe(ofType(SxuiProjectsActions.loadErpRegistrationsSuccess), mapTo(true));
    const error$ = this.actions$.pipe(ofType(SxuiProjectsActions.loadErpRegistrationsFailure), mapTo(false));

    return merge(success$, error$).pipe(take(1));
  }

  private setupSaveStream(hasZeroQuantityLines$: Observable<boolean>) {
    this.saveOrder$
      .pipe(
        withLatestFrom(this.isEditingOrderLineSaved$.asObservable(), this.isInvalid$.asObservable()),
        filter(([_, isEditingLineSaved, isInvalid]) =>
          this.order.status.value !== OrderStatusEnum.Draft ? isEditingLineSaved && !isInvalid : isEditingLineSaved
        ),
        switchMap((_) => {
          return hasZeroQuantityLines$.pipe(take(1));
        }),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((hasZeroQuantityLines) => {
        if (hasZeroQuantityLines && this.order.status.value !== OrderStatusEnum.Draft) {
          this.showZeroQuantityItemsErrorDialog();
        } else {
          this.saveOrder();
        }
      });
  }

  onSaveOrderBtnClick() {
    this.showSyncChangesToast = true;
    this.saveOrder$.next();
    this.saveDisabled = true;
  }

  private setupSendStream(hasZeroQuantityLines$: Observable<boolean>) {
    this.sendOrder$
      .pipe(
        withLatestFrom(this.isEditingOrderLine$.asObservable(), this.isInvalid$.asObservable()),
        filter(([_, isEditingLine, isInvalid]) => !isEditingLine && !isInvalid),
        switchMap((_) => {
          return hasZeroQuantityLines$.pipe(take(1));
        }),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((hasZeroQuantityLines) => {
        if (hasZeroQuantityLines) {
          this.showZeroQuantityItemsErrorDialog();
        } else {
          this.sendOrderFromDetailsPage();
        }
      });
  }

  private setupSendButtonDisabledStream() {
    this.sendButtonDisabledStatus$ = combineLatest([
      this.ordersFacade.order$.pipe(map((order) => order?.isDigital)),
      this.isEmailToSupplier$,
    ]).pipe(
      takeUntil(this.unsubscribe$),
      map(([isDigital, isEmailToSupplier]) => this.calculateSendButtonStatus(isEmailToSupplier, isDigital))
    );
  }

  private setupApplyChangesButtonDisabledStream() {
    this.applyChangesButtonDisabledStatus$ = combineLatest([
      this.ordersFacade.order$.pipe(map((order) => order?.isDigital)),
      this.ordersFacade.orderLines$
        .pipe(
          map((orderLines) =>
            orderLines?.items?.some(
              (orderLine) =>
                this.isOrderLineWithChangesNeeded(orderLine) &&
                orderLine?.resolution !== ResolutionEnum.Accepted &&
                orderLine?.resolution !== ResolutionEnum.Declined
            )
          )
        )
        .pipe(map((isResolutionUnset) => isResolutionUnset)),
      this.isChangesPendingButtonsEnabled$,
    ]).pipe(
      takeUntil(this.unsubscribe$),
      map(([isDigitalOrder, isApplyChangesEnable]) =>
        this.calculateApplyChangesStatus(isDigitalOrder, isApplyChangesEnable)
      )
    );
  }

  private setupConfirmButtonDisabledStream() {
    this.confirmButtonDisabledStatus$ = combineLatest([
      this.ordersFacade.order$.pipe(map((order) => order?.isDigital)),
      this.isChangesPendingButtonsEnabled$,
    ]).pipe(
      takeUntil(this.unsubscribe$),
      map(([isDigitalOrder, isConfirmEnabled]) => this.calculateConfirmButtonStatus(isDigitalOrder, isConfirmEnabled))
    );
  }

  private setupConvertButtonDisabledStream() {
    const isDigitalOrder$ = this.ordersFacade.order$.pipe(map((order) => order?.isDigital));

    const noActionResolutions$ = this.ordersFacade.orderLines$.pipe(
      map((orderLines) =>
        orderLines?.items?.some(
          (orderLine) =>
            this.isOrderLineWithChangesNeeded(orderLine) && orderLine?.resolution === ResolutionEnum.NoAction
        )
      )
    );

    const allAreDeclined$ = this.ordersFacade.orderLines$.pipe(
      map((orderLines) => orderLines?.items?.every((orderLine) => orderLine?.resolution === ResolutionEnum.Declined))
    );

    this.convertButtonDisabledStatus$ = combineLatest([isDigitalOrder$, noActionResolutions$, allAreDeclined$]).pipe(
      takeUntil(this.unsubscribe$),
      map(([isDigitalOrder, noActionResolutions, declinedResolutions]) =>
        this.calculateConvertButtonStatus(isDigitalOrder, noActionResolutions, declinedResolutions)
      )
    );
  }

  private checkStatus(order: OrderResponse) {
    this.isOrdered = order.status.value === OrderStatusEnum.Ordered;
    this.isDraft = order.status.value === OrderStatusEnum.Draft;
    this.isChangePending = order.status.value === OrderStatusEnum.ChangesPending;
  }

  onSyncOrderValidationChanged(event) {
    if (event) {
      if (this.isSubmitted || this.isOrdered) {
        this.orderItemsCardComponent.syncOrder();
      } else {
        this.orderItemsComponent.syncOrder();
      }
    }
  }

  onSynOrderButtonClicked() {
    if (this.isSubmitted || this.isOrdered) {
      this.orderDetailsCardComponent.submitSyncRequest();
    } else {
      this.orderDetailsComponent.submitSyncRequest();
    }
  }

  checkChangesPendingButtonsEnabled() {
    this.isChangesPendingButtonsEnabled$ = combineLatest([
      this.ordersFacade.orderLines$.pipe(
        map((orderLines) =>
          orderLines?.items?.some((orderLine) => this.isOrderLineWithChangesNeeded(orderLine) && !orderLine?.resolution)
        )
      ),
      this.ordersFacade.order$.pipe(
        map((order) => order?.isDigital && order.status.value === OrderStatusEnum.ChangesPending)
      ),
    ]).pipe(map(([isResolutionUnset, isDigitalAndChangesPending]) => isResolutionUnset && isDigitalAndChangesPending));
  }

  private isOrderLineWithChangesNeeded(orderLine: OrderLineResponse): boolean {
    return (
      (orderLine.responsePricing?.totalPrice !== orderLine.requestPricing.totalPrice ||
        orderLine.responsePricing?.quantity !== orderLine.requestPricing.quantity) &&
      orderLine.responsePricing?.quantity > 0
    );
  }

  setupOrderLines() {
    let results: OrderLineResponse[] = [];

    this.ordersFacade.orderLines$.pipe(takeUntil(this.unsubscribe$)).subscribe((result) => {
      if (result) {
        this.orderLines = cloneDeep(result.items?.filter((orderLine) => !orderLine.isDeleted));

        for (let index = 2; index <= result?.totalPages; index++) {
          this.orderService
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
      }
    });
  }

  private setVisibilityOfSyncButton() {
    combineLatest([
      this.stateService.isSendToERPEnabled$,
      this.ordersFacade.order$.pipe(
        map((order) => {
          if (order && order.erpSync) {
            return order.erpSync.status?.value === ProgressStatusEnum.Failed || !order.erpSync.status?.value;
          }
        })
      ),
    ])
      .pipe(
        map(([sendEnabled, orderHasSynced]) => sendEnabled && orderHasSynced),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((isSendToERPEnabled) => (this.isSendToERPEnabled = isSendToERPEnabled));
  }

  setupVendorCode() {
    this.ordersFacade.isLoadOrderSuccess$.pipe(take(1)).subscribe((response) => {
      this.getErpJobCode(response.orderResponse);
      this.loadRelationships().then((relationships) => {
        this.relationships = relationships;

        if (response.orderResponse.phaseType === PhaseTypeEnum.Quote) {
          this.relationships = this.relationships.filter(
            (relationship) => relationship.status === RelationshipStatus.Approved
          );
        }

        if (response.orderResponse.phaseType === PhaseTypeEnum.Order && !response.orderResponse.erpSync.vendorCode) {
          this.vendorCode = this.relationships.find(
            (relationship) => relationship.distributor.id === response.orderResponse.supplierId
          )?.erpVendorCode;
        } else {
          this.vendorCode = response.orderResponse.erpSync.vendorCode;
        }

        if (response.orderResponse.supplierName) {
          this.stateService.loadContacts(1, 100, response.orderResponse.supplierId);
        }
      });
    });
  }

  private getErpJobCode(order: OrderResponse) {
    let erpJobCode = order?.erpSync?.erpJobCode;

    if (erpJobCode) {
      this.erpJobCode = erpJobCode;
    } else {
      this.stateService.getProject(order.projectId);

      this.stateService.selectedProject$
        .pipe(
          filter((selectedProject) => selectedProject != null),
          takeUntil(this.unsubscribe$)
        )
        .subscribe((selectedProject) => {
          this.erpJobCode = (selectedProject as ProcurementProjectResponse)?.procurement?.erpJobCode;
        });
    }
  }

  async loadRelationships(): Promise<RelationshipResponse[]> {
    let relationships: RelationshipResponse[] = [];
    const response = await this.loadRelationshipsByPage();
    relationships = [...response.relationships];

    for (let index = 2; index <= response.totalPages; index++) {
      const nextPageResponse = await this.loadRelationshipsByPage(index);
      relationships = [...relationships, ...nextPageResponse.relationships];
    }

    return relationships;
  }

  async loadRelationshipsByPage(
    pageNumber = 1
  ): Promise<{ relationships: RelationshipResponse[]; totalPages: number }> {
    return new Promise((resolve) => {
      this.stateService.loadRelationships(pageNumber, 100, '');

      this.stateService.relationships$.pipe(takeUntil(this.unsubscribe$)).subscribe((response) => {
        if (response && response.items && response.totalPages) {
          resolve({ relationships: response.items, totalPages: response.totalPages });
        }
      });
    });
  }

  private enableNewQuoteOrderUI() {
    this.featureFlagsApi.featureFlagData$.pipe(map((data) => data.SX_NewQuoteOrderUI)).subscribe((visible: boolean) => {
      if (visible) {
        this.newQuoteOrderUI = true;
      }
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
