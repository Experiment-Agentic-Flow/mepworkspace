import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject, combineLatest, forkJoin, merge, Observable, of, Subject } from 'rxjs';
import { filter, takeUntil, map, take, withLatestFrom, switchMap, mapTo, catchError } from 'rxjs/operators';
import { Location } from '@angular/common';
import cloneDeep from 'lodash/cloneDeep';

import { CanComponentDeactivate } from '@hcworkspace/shared/utilities/routing';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import {
  defaultCustomHtmlToolbarItem,
  defaultCustomButtonToolbarItem,
  MEPToolbarItem,
  defaultSecondaryButtonToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { ActivatedRoute, Router } from '@angular/router';
import { OrdersTranslocoLoadService } from '../../orders-transloco-load.service';
import { featureScopeName } from '../../transloco.scope';
import {
  OrderEmailRequestModel,
  OrderLineResponse,
  OrderResponse,
  OrderStatusEnum,
  ResolutionEnum,
} from '@hcworkspace/sxui/orders/model';
import { createDialogOptions, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { StateService } from '../../application-services/state.service';
import { OrderTemplateService } from '../../services/order-template.service';
import { OrderDetailsComponent } from '../../components/order-details/order-details.component';
import { OrderItemsComponent } from '../../components/order-items/order-items.component';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { SxuiProjectsActions } from '@hcworkspace/sxui/procurement-projects/data-access';
import { Actions, ofType } from '@ngrx/effects';

@Component({
  selector: 'mep-orders',
  templateUrl: './orders.component.html',
  styleUrls: ['./orders.component.scss'],
})
export class OrdersComponent implements OnInit, CanComponentDeactivate {
  @ViewChild('orderSelection', { static: true }) orderSelectionComponent: any;
  @ViewChild('backToPreviousPage', { static: true }) backToPreviousPage: TemplateRef<any>;
  @ViewChild(OrderDetailsComponent) orderDetailsComponent: OrderDetailsComponent;
  @ViewChild(OrderItemsComponent) orderItemsComponent: OrderItemsComponent;

  private readonly unsubscribe$ = new Subject<void>();
  private orderIds: string[];
  private contractorName: string;
  private requestorName: string;
  private contractorContactDetails: string;
  private numberOfItems: string;
  private readonly ADDRESS: string = 'mep@buildings.trimble.com';

  order: OrderResponse;
  isOrdered: boolean;
  breadCrumbs: Breadcrumb[];
  ordersToolbarItems: MEPToolbarItem[];
  isBusy = true;

  hasUnsavedChanges$ = new BehaviorSubject<boolean>(false);
  sendOrderButtonDisabledStatus$: Observable<any>;
  applyChangesButtonDisabledStatus$: Observable<any>;
  isOrderEmailToSupplier$ = new BehaviorSubject<boolean>(false);
  isInvalid$ = new BehaviorSubject<boolean>(true);
  isEditingOrderLine$ = new BehaviorSubject<boolean>(false);
  saveOrder$ = new Subject<void>();
  sendOrder$ = new Subject<void>();

  isChangePendingOrder = false;
  isConfirmOrderEnabled$: Observable<boolean>;
  isApplyChangesEnabled$: Observable<boolean>;
  confirmOrderButtonDisabledStatus$: Observable<any>;
  isOrderSaved: boolean;
  acceptedOrderLines: Observable<OrderLineResponse[]>;

  constructor(
    private translocoService: TranslocoService,
    private ordersFacade: OrdersFacade,
    private stateService: StateService,
    private router: Router,
    private route: ActivatedRoute,
    private location: Location,
    private ordersTranslocoLoadService: OrdersTranslocoLoadService,
    private toastService: MepToastService,
    private dialogService: MepDialogService,
    private orderTemplateService: OrderTemplateService,
    private navigationFacade: NavigationFacade,
    private actions$: Actions
  ) {
    const breadCrumbs = this.router.getCurrentNavigation()?.extras?.state?.breadCrumbs;

    if (breadCrumbs?.length > 0) {
      this.ordersFacade.setOrdersBreadcrumbs(breadCrumbs);
    }
  }

  ngOnInit() {
    let previousRoute = JSON.parse(sessionStorage.getItem('previousRoute'));

    if (previousRoute?.route === '/orders/quoteandorderlist') {
      this.navigationFacade.setActiveMenu(['menuProjects']);
    }

    this.route.queryParams
      .pipe(
        switchMap((params) => {
          let orderIds = params['orderIds'];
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

    this.stateService.selectedCustomer$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedCustomer) => {
      this.contractorName = selectedCustomer.accountName;
    });

    this.stateService.sessionToken$.pipe(takeUntil(this.unsubscribe$)).subscribe((sessionToken) => {
      this.contractorContactDetails = sessionToken.email;
      this.requestorName = sessionToken.name;
    });

    this.ordersFacade.activeOrderLines$.pipe(takeUntil(this.unsubscribe$)).subscribe((activeOrderLines) => {
      if (activeOrderLines) {
        this.numberOfItems = activeOrderLines.length.toString();
      }
    });

    this.ordersFacade.order$
      .pipe(
        filter((order) => !!order),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((order) => {
        this.order = cloneDeep(order);
        this.isBusy = false;
        this.hasUnsavedChanges$.next(false);
        this.isOrderEmailToSupplier$.next(this.order.isEmailToSupplier);
        this.checkOrderStatus(order);
      });

    const hasZeroQuantityLines$ = this.ordersFacade.activeOrderLines$.pipe(
      map((lines) => lines.some((line) => line.requestPricing.quantity === 0))
    );

    this.setupSaveOrderStream(hasZeroQuantityLines$);
    this.setupSendOrderStream(hasZeroQuantityLines$);
    this.checkConfirmOrderEnabled();
    this.checkApplyChangesEnabled();
    this.setupSendButtonDisabledStream();
    this.setupConfirmOrderButtonDisabledStream();
    this.setupApplyChangesButtonDisabledStream();

    this.ordersTranslocoLoadService.isTranslationLoaded$.subscribe(() => {
      this.setupBreadCrumbs();
      this.setupToolbar();
    });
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
  }

  onOrderLineChanged() {
    this.hasUnsavedChanges$.next(true);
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

  calculateSendOrderButtonStatus(isEmailToSupplier: boolean, isDigitalOrder) {
    if (!isEmailToSupplier && !isDigitalOrder) {
      return {
        isDisabled: true,
        tooltipText: this.translocoService.translate(
          'orders.sendOrder.disabledButtonTooltipWithoutEmailOrderToSupplier'
        ),
      };
    } else {
      return {
        isDisabled: false,
        tooltipText: this.translocoService.translate('orders.sendOrder.enabledButtonTooltip'),
      };
    }
  }

  calculateConfirmOrderButtonStatus(isDigitalOrder: boolean, isConfirmOrderEnabled: boolean) {
    if (isDigitalOrder && this.isChangePendingOrder && isConfirmOrderEnabled) {
      return {
        isDisabled: true,
        tooltipText: this.translocoService.translate('orders.sendOrder.disabledButtonTooltipConfirmOrder'),
      };
    } else {
      return {
        isDisabled: false,
        tooltipText: this.translocoService.translate('orders.sendOrder.confirmOrderBtnLabel'),
      };
    }
  }

  calculateApplyChangesStatus(isDigitalOrder: boolean, isApplyChangesEnable: boolean) {
    if (isDigitalOrder && this.isChangePendingOrder && isApplyChangesEnable) {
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
      const dialogOptions = createDialogOptions({
        title: this.translocoService.translate(`${featureScopeName}.unsavedChangesWarningDialog.title`),
        message: this.translocoService.translate(`${featureScopeName}.unsavedChangesWarningDialog.message`),
        primaryButtonText: this.translocoService.translate(`${featureScopeName}.unsavedChangesWarningDialog.continue`),
        secondaryButtonText: this.translocoService.translate(`${featureScopeName}.unsavedChangesWarningDialog.cancel`),
      });

      const result = this.dialogService.customDialog(dialogOptions);

      return result.afterClosed$;
    }

    return of(true);
  }

  private setupBreadCrumbs() {
    this.ordersFacade.ordersBreadcrumbs$
      .pipe(
        map((breadCrumbs) => [
          ...breadCrumbs,
          {
            id: 'ordering',
            name: this.translocoService.translateObject('orders.ordering'),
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
        id: 'saveOrderButton',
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
        id: 'sendOrderButton',
        templateCssClass: 'theme-button-primary',
        text: this.translocoService.translateObject('orders.sendOrder.buttonLabel'),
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
        disableItem$: this.sendOrderButtonDisabledStatus$.pipe(map((status) => status.isDisabled)),
        tooltipText$: this.sendOrderButtonDisabledStatus$.pipe(map((status) => status.tooltipText)),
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
          map((order) => !(order.isDigital && order.status.value === OrderStatusEnum.ChangesPending && order?.phaseType === "Quote"))
        ),
        disableItem$: this.applyChangesButtonDisabledStatus$.pipe(map((status) => status.isDisabled)),
        tooltipText$: this.applyChangesButtonDisabledStatus$.pipe(map((status) => status.tooltipText)),
        itemClicked: () => {
          this.setupAcceptedOrderLinesList();

          var countUpdateBomLine = 0;
          var acceptedOrderLinesLength = 0;

          this.acceptedOrderLines.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe((orderLines) => {
            acceptedOrderLinesLength = orderLines.length;

            if (orderLines.length === 0) {
              this.toastService.success(this.translocoService.translateObject('orders.applyChanges.applyChangesSuccess'), null, 1000);
              this.router.navigate([`/bom/${this.order.bomId}`]);
            }
            else {
            orderLines.forEach((orderLine) =>{
              this.ordersFacade.updateBomLine(
                orderLine.bomLineId,
                'add',
                '/supplierPrice',
                orderLine.responsePricing.totalPrice.toString()
              );
            });
           }
          });

          this.ordersFacade.isUpdatedBomLineSuccess$.subscribe(() => {
            countUpdateBomLine++;

            if(countUpdateBomLine === acceptedOrderLinesLength) {
              this.toastService.success(this.translocoService.translateObject('orders.applyChanges.applyChangesSuccess'), null, 1000);
              this.router.navigate([`/bom/${this.order.bomId}`]);
            }
          });

          this.ordersFacade.isUpdatedBomLineFailure$.pipe(
            takeUntil(this.unsubscribe$)).subscribe((_) => {
              this.toastService.error(this.translocoService.translateObject('orders.applyChanges.applyChangesFailure'), null, 1000);
          });
        },
      },
      {
        ...defaultCustomButtonToolbarItem,
        id: 'confirmOrderButton',
        templateCssClass: 'theme-button-primary',
        text: this.translocoService.translateObject('orders.sendOrder.confirmOrderBtnLabel'),
        hideItem$: this.ordersFacade.order$.pipe(
          filter((order) => !!order),
          map((order) => !(order.isDigital && order.status.value === OrderStatusEnum.ChangesPending))
        ),
        disableItem$: this.confirmOrderButtonDisabledStatus$.pipe(map((status) => status.isDisabled)),
        tooltipText$: this.confirmOrderButtonDisabledStatus$.pipe(map((status) => status.tooltipText)),
        itemClicked: () => {
          this.ordersFacade.confirmOrderSuccess();
          this.toastService.success(this.translocoService.translateObject('orders.sendOrder.confirmOrderSuccess'));
        },
      },
    ] as MEPToolbarItem[];
  }

  private setupAcceptedOrderLinesList() {
    this.acceptedOrderLines = this.ordersFacade.orderLines$.pipe(
      map((orderLines) =>
        orderLines?.items?.filter((orderLine) =>
          this.isOrderLineWithChangesNeeded(orderLine)
          && orderLine?.resolution === ResolutionEnum.Accepted
        )
      ),
      takeUntil(this.unsubscribe$)
    );
  }

  private showZeroQuantityItemsErrorDialog() {
    const confirmationKey = 'orders.zeroQtyItemsDialog';
    const dialogOptions = createDialogOptions({
      title: this.translocoService.translate(`${confirmationKey}.title`),
      message: this.translocoService.translate(`${confirmationKey}.message`),
      primaryButtonText: this.translocoService.translate(`${confirmationKey}.ok`),
    });
    this.dialogService.customDialog(dialogOptions);
  }

  private confirmDeleteOrder() {
    const deleteOrderConfirmationKey = 'orders.deleteOrderConfirmation';
    const dialogOptions = createDialogOptions({
      title: this.translocoService.translate(`${deleteOrderConfirmationKey}.title`),
      message: this.translocoService.translate(`${deleteOrderConfirmationKey}.message`),
      primaryButtonText: this.translocoService.translate(`${deleteOrderConfirmationKey}.continue`),
      secondaryButtonText: this.translocoService.translate(`${deleteOrderConfirmationKey}.cancel`),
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
    const sendOrderConfirmationKey = 'orders.sendConfirmation';
    const dialogOptions = createDialogOptions({
      title: this.translocoService.translate(`${sendOrderConfirmationKey}.title`),
      message: this.translocoService.translate(`${sendOrderConfirmationKey}.message`),
      primaryButtonText: this.translocoService.translate(`${sendOrderConfirmationKey}.continue`),
      secondaryButtonText: this.translocoService.translate(`${sendOrderConfirmationKey}.cancel`),
    });

    const result = this.dialogService.customDialog(dialogOptions);

    result.afterClosed$
      .pipe(
        filter((isConfirmed) => !!isConfirmed),
        take(1),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        this.sendOrder();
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
    this.ordersFacade.deleteOrder(selectedOrderId);

    this.ordersFacade.isDeleteOrderSuccess$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
      this.isBusy = false;
      this.toastService.success(this.translocoService.translateObject('orders.deleteOrderSuccess'));
      if (!!nextSelectionOrderId) {
        this.ordersFacade.orderSelected(nextSelectionOrderId);
      } else {
        this.navigateToPreviousPage();
      }
    });

    this.ordersFacade.isDeleteOrderFailure$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
      this.isBusy = false;
      this.toastService.error(this.translocoService.translateObject('orders.deleteOrderFailure'));
    });
  }

  private sendOrder() {
    this.isBusy = true;
    const language = this.translocoService.getActiveLang();
    const emailRequest: OrderEmailRequestModel = {
      htmlContent: this.orderTemplateService.generateTemplate(
        this.translocoService.translate('orders.sendOrder.emailTemplate', {
          contractorName: this.contractorName,
          contractorContactDetails: this.contractorContactDetails,
          projectName: this.order.projectName,
          needByDate: new Date(this.order.requiredByDate).toLocaleDateString(language),
          numberOfItems: this.numberOfItems,
          purchaseOrderId: this.order.number,
        })
      ),
      subject: this.translocoService.translateObject('orders.sendOrder.emailSubject'),
      fromDetails: {
        fromAddress: this.ADDRESS,
        fromName: this.translocoService.translate('orders.sendOrder.emailFromName', {
          name: this.ADDRESS,
        }),
        contractorName: this.contractorName,
        requestorName: this.requestorName,
      },
    };

    this.ordersFacade.sendOrder(emailRequest);

    this.ordersFacade.isSendOrderSuccess$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
      this.isBusy = false;
      this.hasUnsavedChanges$.next(false);
      this.toastService.success(this.translocoService.translateObject('orders.sendOrder.sendOrderSuccess'));
    });

    this.ordersFacade.isSendOrderFailure$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
      this.isBusy = false;
      this.toastService.error(this.translocoService.translateObject('orders.sendOrder.sendOrderFailure'));
    });
  }

  async saveOrder() {
    this.isBusy = true;

    if(this.orderDetailsComponent.supplierWasChanged) {
      const isDigital = await this.hasErpRegistrations(this.order.supplierId).toPromise();
      this.order.isDigital = isDigital;

      this.ordersFacade.orderDetailsChanged(this.order);
    }

    this.ordersFacade.saveOrder();

    this.ordersFacade.isSaveOrderSuccess$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
      this.isBusy = false;
      this.isOrderSaved = true;
      this.hasUnsavedChanges$.next(false);
      this.toastService.success(this.translocoService.translateObject('orders.saveOrderSuccess'));
    });

    this.ordersFacade.isSaveOrderFailure$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
      this.isBusy = false;
      this.toastService.error(this.translocoService.translateObject('orders.saveOrderFailure'));
    });
  }

  private hasErpRegistrations(supplierId: string) {
    this.stateService.loadErpRegistrations(supplierId, 'PurchaseOrder');

    const success$ = this.actions$.pipe(ofType(SxuiProjectsActions.loadErpRegistrationsSuccess), mapTo(true));
    const error$ = this.actions$.pipe(ofType(SxuiProjectsActions.loadErpRegistrationsFailure), mapTo(false));

    return merge(success$, error$).pipe(take(1));
  }

  private setupSaveOrderStream(hasZeroQuantityLines$: Observable<boolean>) {
    this.saveOrder$
      .pipe(
        withLatestFrom(this.isEditingOrderLine$.asObservable(), this.isInvalid$.asObservable()),
        filter(([_, isEditingLine, isInvalid]) =>
          this.order.status.value !== OrderStatusEnum.Draft ? !isEditingLine && !isInvalid : !isEditingLine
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

  private setupSendOrderStream(hasZeroQuantityLines$: Observable<boolean>) {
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
    this.sendOrderButtonDisabledStatus$ = combineLatest([
      this.ordersFacade.order$.pipe(map((order) => order?.isDigital)),
      this.isOrderEmailToSupplier$,
    ]).pipe(
      takeUntil(this.unsubscribe$),
      map(([isDigitalOrder, isEmailToSupplier]) =>
        this.calculateSendOrderButtonStatus(isEmailToSupplier, isDigitalOrder)
      )
    );
  }

  private setupApplyChangesButtonDisabledStream() {
    this.applyChangesButtonDisabledStatus$ = combineLatest([
      this.ordersFacade.order$.pipe(map((order) => order?.isDigital)),
      this.ordersFacade.orderLines$.pipe(
        map((orderLines) =>
          orderLines?.items?.some((orderLine) =>
          this.isOrderLineWithChangesNeeded(orderLine)
          && orderLine?.resolution !== ResolutionEnum.Accepted
          && orderLine?.resolution !== ResolutionEnum.Declined)
        )
      )
      .pipe(map((isResolutionUnset) => isResolutionUnset)),
      this.isApplyChangesEnabled$,
    ]).pipe(
      takeUntil(this.unsubscribe$),
      map(([isDigitalOrder, isApplyChangesEnable]) =>
        this.calculateApplyChangesStatus(isDigitalOrder, isApplyChangesEnable)
      )
    );
  }

  private setupConfirmOrderButtonDisabledStream() {
    this.confirmOrderButtonDisabledStatus$ = combineLatest([
      this.ordersFacade.order$.pipe(map((order) => order?.isDigital)),
      this.isConfirmOrderEnabled$,
    ]).pipe(
      takeUntil(this.unsubscribe$),
      map(([isDigitalOrder, isConfirmOrderEnabled]) =>
        this.calculateConfirmOrderButtonStatus(isDigitalOrder, isConfirmOrderEnabled)
      )
    );
  }

  private checkOrderStatus(order: OrderResponse) {
    this.isOrdered = order.status.value === OrderStatusEnum.Ordered;
    this.isChangePendingOrder = order.status.value === OrderStatusEnum.ChangesPending;
  }

  onSyncOrderValidationChanged(event) {
    if (event) {
      this.orderItemsComponent.syncOrder();
    }
  }

  onSynOrderButtonClicked() {
    this.orderDetailsComponent.submitSyncRequest();
  }

  checkConfirmOrderEnabled() {
    this.isConfirmOrderEnabled$ = combineLatest([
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

  checkApplyChangesEnabled() {
    this.isApplyChangesEnabled$ = combineLatest([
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

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
