import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject, combineLatest, Observable, of, Subject } from 'rxjs';
import { filter, takeUntil, map, take } from 'rxjs/operators';
import cloneDeep from 'lodash/cloneDeep';

import { CanComponentDeactivate } from '@hcworkspace/shared/utilities/routing';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import {
  defaultCustomHtmlToolbarItem,
  defaultDeleteToolbarItem,
  defaultCustomButtonToolbarItem,
  MEPToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { Router } from '@angular/router';
import { OrdersTranslocoLoadService } from '../../orders-transloco-load.service';
import { featureScopeName } from '../../transloco.scope';
import { MantaEmailRequestModel, OrderStatusEnum, OrderViewModel } from '@hcworkspace/sxui/orders/model';
import { MepConfirmationDialogService } from '@hcworkspace/shared/user-interface/mep-dialog/ui';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast/util';

@Component({
  selector: 'mep-orders',
  templateUrl: './orders.component.html',
  styleUrls: ['./orders.component.scss'],
})
export class OrdersComponent implements OnInit, CanComponentDeactivate {
  private readonly unsubscribe$ = new Subject<void>();
  private orderIds: string[];
  private order: OrderViewModel;
  private contactEmails: string[];

  breadCrumbs: Breadcrumb[];
  ordersToolbarItems: MEPToolbarItem[];
  isBusy = true;
  hasUnsavedChanges$ = new BehaviorSubject<boolean>(false);
  saveOrderButtonStatus$: Observable<any>;
  sendOrderButtonStatus$: Observable<any>;
  isEmailToSupplierCheckValid$ = new BehaviorSubject<boolean>(true);
  areRequiredOrderDetailsValid$ = new BehaviorSubject<boolean>(true);
  isUserModifiedOrderLineQuantityValid$ = new BehaviorSubject<boolean>(true);
  areExistingOrderLinesValid = false;

  @ViewChild('orderSelection', { static: true }) orderSelectionComponent: any;
  @ViewChild('returnToBom', { static: true }) returnToBom: TemplateRef<any>;

  constructor(
    private translocoService: TranslocoService,
    private ordersFacade: OrdersFacade,
    private router: Router,
    private ordersTranslocoLoadService: OrdersTranslocoLoadService,
    private toastService: MepToastService,
    private confirmationDialog: MepConfirmationDialogService
  ) {
    const breadCrumbs = this.router.getCurrentNavigation()?.extras?.state?.breadCrumbs;

    if (breadCrumbs?.length > 0) {
      this.ordersFacade.setOrdersBreadcrumbs(breadCrumbs);
    }
  }

  ngOnInit() {
    this.ordersFacade.isLoadOrder$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.isBusy = true;
    });

    this.ordersFacade.orderIds$.pipe(takeUntil(this.unsubscribe$)).subscribe((orderIds) => {
      this.orderIds = orderIds;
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
      });

    this.saveOrderButtonStatus$ = combineLatest([
      this.hasUnsavedChanges$,
      this.areRequiredOrderDetailsValid$,
      this.isUserModifiedOrderLineQuantityValid$,
    ]).pipe(
      takeUntil(this.unsubscribe$),
      map(([_, areRequiredOrderDetailsValid, isUserModifiedOrderLineQuantityValid]) =>
        this.calculateSaveOrderButtonStatus(areRequiredOrderDetailsValid, isUserModifiedOrderLineQuantityValid)
      )
    );

    this.sendOrderButtonStatus$ = combineLatest([
      this.isEmailToSupplierCheckValid$,
      this.areRequiredOrderDetailsValid$,
      this.isUserModifiedOrderLineQuantityValid$,
      this.ordersFacade.orderLines$.pipe(map((lines) => lines.some((line) => line.quantity === 0))),
    ]).pipe(
      takeUntil(this.unsubscribe$),
      map(
        ([
          isEmailToSupplierCheckValid,
          areRequiredOrderDetailsValid,
          isUserModifiedOrderLineQuantityValid,
          isExistingOrderLinesWithZeroQty,
        ]) =>
          this.calculateSendOrderButtonStatus(
            isEmailToSupplierCheckValid,
            areRequiredOrderDetailsValid,
            isUserModifiedOrderLineQuantityValid && !isExistingOrderLinesWithZeroQty
          )
      )
    );

    this.ordersTranslocoLoadService.isTranslationLoaded$.subscribe(() => {
      this.setupBreadCrumbs();
      this.setupToolbar();
    });
  }

  performReturnToBom() {
    this.router.navigate([this.breadCrumbs[this.breadCrumbs.length - 2].path]);
  }

  onOrderDetailsChanged(order: OrderViewModel) {
    this.order = order;
    this.hasUnsavedChanges$.next(true);
  }

  onOrderStatusChanged(newStatus: OrderStatusEnum) {
    this.order.status = newStatus;
  }

  onOrderLineChanged() {
    this.hasUnsavedChanges$.next(true);
  }

  onOrderLineDeleted() {
    this.hasUnsavedChanges$.next(true);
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

  onOrderEmailToSupplierCheckChanged(event) {
    this.isEmailToSupplierCheckValid$.next(event);
  }

  onOrderRequiredDetailsValidationChanged(event) {
    this.areRequiredOrderDetailsValid$.next(event);
  }

  onOrderLineQuantityValidationChanged(event) {
    this.isUserModifiedOrderLineQuantityValid$.next(event);
  }

  onOrderContactEmailsChanged(event) {
    this.contactEmails = event;
  }

  calculateSaveOrderButtonStatus(areRequiredOrderDetailsValid: boolean, isExistingOrderLinesWithZeroQty: boolean) {
    this.areExistingOrderLinesValid = isExistingOrderLinesWithZeroQty;
    return { isDisabled: !areRequiredOrderDetailsValid || !this.hasUnsavedChanges$.getValue() };
  }

  calculateSendOrderButtonStatus(
    isEmailToSupplierCheckValid: boolean,
    areRequiredOrderDetailsValid: boolean,
    isOrderLineQuantityValid: boolean
  ) {
    if (!isEmailToSupplierCheckValid) {
      return {
        isDisabled: true,
        tooltipText: this.translocoService.translate(
          'orders.sendOrder.disabledButtonTooltipWithoutEmailOrderToSupplier'
        ),
      };
    } else if (!areRequiredOrderDetailsValid || !isOrderLineQuantityValid) {
      return {
        isDisabled: true,
        tooltipText: this.translocoService.translate('orders.sendOrder.disabledButtonTooltipNeedValidOrderDetails'),
      };
    } else {
      return {
        isDisabled: false,
        tooltipText: this.translocoService.translate('orders.sendOrder.enabledButtonTooltip'),
      };
    }
  }

  canDeactivate() {
    if (this.hasUnsavedChanges$.getValue()) {
      const translationKey = `${featureScopeName}.unsavedChangesWarningDialog.`;
      const dialogRef = this.confirmationDialog.customOkConfirmation(
        translationKey + 'title',
        translationKey + 'message',
        translationKey + 'continue',
        translationKey + 'cancel'
      );
      return dialogRef.afterClosed$;
    }

    return of(true);
  }

  private setupBreadCrumbs() {
    this.ordersFacade.ordersBreadcrumbs$
      .pipe(
        map((breadCrumbs) => [
          ...breadCrumbs,
          { name: this.translocoService.translateObject('orders.ordering'), path: null },
        ])
      )
      .subscribe((breadCrumbs) => (this.breadCrumbs = breadCrumbs));
  }

  private setupToolbar() {
    this.ordersToolbarItems = [
      {
        ...defaultCustomHtmlToolbarItem,
        id: 'return-to-bom',
        location: 'before',
        htmlTemplateRef: this.returnToBom,
      },
      {
        ...defaultCustomHtmlToolbarItem,
        htmlTemplateRef: this.orderSelectionComponent,
        id: 'order-selection',
        location: 'center',
        hideItem$: this.ordersFacade.orderIds$.pipe(map((orderIds) => orderIds.length <= 1)),
      },
      {
        ...defaultDeleteToolbarItem,
        id: 'delete-order',
        tooltipText: this.translocoService.translateObject('orders.deleteOrderTooltip'),
        itemClicked: () => {
          this.confirmDeleteOrder();
        },
      },
      {
        ...defaultCustomButtonToolbarItem,
        id: 'save-order-button',
        templateCssClass: 'theme-button-primary',
        text: this.translocoService.translateObject('orders.save'),
        disableItem$: this.saveOrderButtonStatus$.pipe(map((status) => status.isDisabled)),
        itemClicked: () => {
          this.saveOrder();
        },
      },
      {
        ...defaultCustomButtonToolbarItem,
        id: 'send-order-button',
        templateCssClass: 'theme-button-primary',
        text: this.translocoService.translateObject('orders.sendOrder.buttonLabel'),
        disableItem$: this.sendOrderButtonStatus$.pipe(map((status) => status.isDisabled)),
        tooltipText$: this.sendOrderButtonStatus$.pipe(map((status) => status.tooltipText)),
        itemClicked: () => {
          this.sendOrder();
        },
      },
    ] as MEPToolbarItem[];
  }

  private showZeroQuantityItemsErrorDialog() {
    const confirmationKey = 'orders.zeroQtyItemsDialog';
    const confirmationDialogTitle = `${confirmationKey}.title`;
    const confirmationDialogMessage = `${confirmationKey}.message`;
    const confirmationDialogCancel = `${confirmationKey}.ok`;

    this.confirmationDialog.customOkConfirmation(
      confirmationDialogTitle,
      confirmationDialogMessage,
      confirmationDialogCancel
    );
  }

  private confirmDeleteOrder() {
    const deleteOrderConfirmationKey = 'orders.deleteOrderConfirmation';
    const confirmationDialogTitle = `${deleteOrderConfirmationKey}.title`;
    const confirmationDialogMessage = `${deleteOrderConfirmationKey}.message`;
    const confirmationDialogContinue = `${deleteOrderConfirmationKey}.continue`;
    const confirmationDialogCancel = `${deleteOrderConfirmationKey}.cancel`;

    const result = this.confirmationDialog.customOkConfirmation(
      confirmationDialogTitle,
      confirmationDialogMessage,
      confirmationDialogContinue,
      confirmationDialogCancel
    );

    result.afterClosed$
      .pipe(
        filter((isSuccess) => !!isSuccess),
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

  private deleteOrder(selectedOrderId: string, nextSelectionOrderId: string) {
    this.isBusy = true;
    this.ordersFacade.deleteOrder(selectedOrderId);

    this.ordersFacade.isDeleteOrderSuccess$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
      this.isBusy = false;
      this.toastService.success(this.translocoService.translateObject('orders.deleteOrderSuccess'));
      if (!!nextSelectionOrderId) {
        this.ordersFacade.orderSelected(nextSelectionOrderId);
      } else {
        this.performReturnToBom();
      }
    });

    this.ordersFacade.isDeleteOrderFailure$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
      this.isBusy = false;
      this.toastService.error(this.translocoService.translateObject('orders.deleteOrderFailure'));
    });
  }

  private sendOrder() {
    if (!this.areExistingOrderLinesValid && this.order.status !== OrderStatusEnum.Draft) {
      this.showZeroQuantityItemsErrorDialog();
      return;
    }

    this.isBusy = true;
    const emailRequest: MantaEmailRequestModel = {
      contactEmails: this.contactEmails,
      subject: 'Inserted email subject',
      textContent: 'Inserted text content'
    };

    this.ordersFacade.sendOrder({order: this.order, emailRequest: emailRequest});

    //handles
  }

  private saveOrder() {
    if (!this.areExistingOrderLinesValid && this.order.status !== OrderStatusEnum.Draft) {
      this.showZeroQuantityItemsErrorDialog();
      return;
    }

    this.isBusy = true;
    this.ordersFacade.saveOrder(this.order);

    this.ordersFacade.isSaveOrderSuccess$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
      this.isBusy = false;
      this.hasUnsavedChanges$.next(false);
      this.areRequiredOrderDetailsValid$.next(true); // Disable Save button
      this.toastService.success(this.translocoService.translateObject('orders.saveOrderSuccess'));
    });

    this.ordersFacade.isSaveOrderFailure$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
      this.isBusy = false;
      this.toastService.error(this.translocoService.translateObject('orders.saveOrderFailure'));
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
