import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject, combineLatest, Observable, of, Subject } from 'rxjs';
import { filter, takeUntil, map, take, withLatestFrom, switchMap } from 'rxjs/operators';
import cloneDeep from 'lodash/cloneDeep';

import { CanComponentDeactivate } from '@hcworkspace/shared/utilities/routing';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import {
  defaultCustomHtmlToolbarItem,
  defaultDeleteToolbarItem,
  defaultCustomButtonToolbarItem,
  MEPToolbarItem,
  defaultSecondaryButtonToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { Router } from '@angular/router';
import { OrdersTranslocoLoadService } from '../../orders-transloco-load.service';
import { featureScopeName } from '../../transloco.scope';
import { OrderEmailRequestModel, OrderStatusEnum, OrderViewModel } from '@hcworkspace/sxui/orders/model';
import { MepConfirmationDialogService } from '@hcworkspace/shared/user-interface/mep-dialog/ui';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast/util';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-orders',
  templateUrl: './orders.component.html',
  styleUrls: ['./orders.component.scss'],
})
export class OrdersComponent implements OnInit, CanComponentDeactivate {
  @ViewChild('orderSelection', { static: true }) orderSelectionComponent: any;
  @ViewChild('returnToBom', { static: true }) returnToBom: TemplateRef<any>;

  private readonly unsubscribe$ = new Subject<void>();
  private orderIds: string[];
  private order: OrderViewModel;
  private contractorName: string;
  private contractorContactDetails: string;
  private numberOfItems: string;
  private readonly ADDRESS: string = 'mep@buildings.trimble.com';

  orderStatusIsOrdered: boolean;
  breadCrumbs: Breadcrumb[];
  ordersToolbarItems: MEPToolbarItem[];
  isBusy = true;

  hasUnsavedChanges$ = new BehaviorSubject<boolean>(false);
  sendOrderButtonDisabledStatus$: Observable<any>;
  isEmailToSupplierChecked$ = new BehaviorSubject<boolean>(false);
  isOrderDetailsInvalid$ = new BehaviorSubject<boolean>(false);
  isEditingOrderLine$ = new BehaviorSubject<boolean>(false);
  saveOrder$ = new Subject<void>();

  constructor(
    private translocoService: TranslocoService,
    private ordersFacade: OrdersFacade,
    private stateService: StateService,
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

    this.stateService.selectedCustomer$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedCustomer) => {
      this.contractorName = selectedCustomer.accountName;
    });

    this.stateService.sessionToken$.pipe(takeUntil(this.unsubscribe$)).subscribe((sessionToken) => {
      this.contractorContactDetails = sessionToken.email;
    });

    this.ordersFacade.activeOrderLines$.pipe(takeUntil(this.unsubscribe$)).subscribe((activeOrderLines) => {
      this.numberOfItems = activeOrderLines.length.toString();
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
        this.checkOrderStatus(order);
      });

    const hasZeroQuantityLines$ = this.ordersFacade.activeOrderLines$.pipe(
      map((lines) => lines.some((line) => line.quantity === 0))
    );

    this.saveOrder$
      .pipe(
        withLatestFrom(this.isEditingOrderLine$.asObservable(), this.isOrderDetailsInvalid$.asObservable()),
        filter(([_, isEditingLine, isOrderDetailsInvalid]) => !isEditingLine && !isOrderDetailsInvalid),
        switchMap((_) => {
          return hasZeroQuantityLines$.pipe(take(1));
        }),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((hasZeroQuantityLines) => {
        if (hasZeroQuantityLines && this.order.status !== OrderStatusEnum.Draft) {
          this.showZeroQuantityItemsErrorDialog();
        } else {
          this.saveOrder();
        }
      });

    this.sendOrderButtonDisabledStatus$ = combineLatest([
      this.isEmailToSupplierChecked$,
      this.isOrderDetailsInvalid$,
      hasZeroQuantityLines$,
    ]).pipe(
      takeUntil(this.unsubscribe$),
      map(([isEmailToSupplierChecked, hasOrderDetailsErrors, hasZeroQuantityLines]) =>
        this.calculateSendOrderButtonStatus(isEmailToSupplierChecked, hasOrderDetailsErrors, hasZeroQuantityLines)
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

  onOrderLineEditingChanged(isEditing: boolean) {
    this.isEditingOrderLine$.next(isEditing);
  }

  onOrderDetailsChanged(order: OrderViewModel) {
    this.order = order;
    this.hasUnsavedChanges$.next(true);
  }

  onOrderStatusChanged(newStatus: OrderStatusEnum) {
    this.order.status = newStatus;
    this.checkOrderStatus(this.order);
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
    this.isEmailToSupplierChecked$.next(event);
  }

  onOrderDetailsValidationChanged(e: { isFormValid: boolean }) {
    this.isOrderDetailsInvalid$.next(!e.isFormValid);
  }

  calculateSendOrderButtonStatus(
    isEmailToSupplierChecked: boolean,
    hasOrderDetailsErrors: boolean,
    hasZeroQuantityLines: boolean
  ) {
    if (!isEmailToSupplierChecked) {
      return {
        isDisabled: true,
        tooltipText: this.translocoService.translate(
          'orders.sendOrder.disabledButtonTooltipWithoutEmailOrderToSupplier'
        ),
      };
    } else if (hasOrderDetailsErrors || hasZeroQuantityLines) {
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
        ...defaultSecondaryButtonToolbarItem,
        id: 'save-order-button',
        text: this.translocoService.translateObject('orders.save'),
        itemClicked: () => this.saveOrder$.next(),
      },
      {
        ...defaultCustomButtonToolbarItem,
        id: 'send-order-button',
        templateCssClass: 'theme-button-primary',
        text: this.translocoService.translateObject('orders.sendOrder.buttonLabel'),
        disableItem$: this.sendOrderButtonDisabledStatus$.pipe(map((status) => status.isDisabled)),
        tooltipText$: this.sendOrderButtonDisabledStatus$.pipe(map((status) => status.tooltipText)),
        itemClicked: () => {
          this.sendOrder();
        },
      },
    ] as MEPToolbarItem[];
  }

  private showZeroQuantityItemsErrorDialog() {
    const confirmationKey = 'orders.zeroQtyItemsDialog';
    this.confirmationDialog.customOkConfirmation(
      `${confirmationKey}.title`,
      `${confirmationKey}.message`,
      `${confirmationKey}.ok`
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
    this.isBusy = true;
    const language = this.translocoService.getActiveLang();
    const emailRequest: OrderEmailRequestModel = {
      htmlContent: `<!DOCTYPE html>
      <html>
          <head>
              <style>
                  body {
                      margin: 0;
                      padding: 0;
                  }
      
                  table {
                      width: 100%;
                      margin: 0px auto;
                  }
      
                  td {
                      font-family: Arial, Helvetica, Calibri, sans-serif;
                      font-size: 13px;
                      line-height: 1.2;
                      word-break: break-word;
                  }
      
                  .email-wrapper {
                      background-color: #f0f0f0;
                      height: 100%;
                  }
      
                  .email-container {
                      margin-top: 40px;
                      width: 590px;
                      max-width: 100%;
                      background-color: #fff;
                  }
      
                  .email-content {
                      text-align: left;
                      padding: 20px 30px 20px 30px;
                  }
      
                  .copyright-content {
                      text-align: center;
                      font-size: 12px;
                      color: #555555;
                      padding: 20px 30px 20px 30px;
                  }
      
                  .copyright-content a {
                      text-decoration: none;
                      color: #236fa1;
                  }
              </style>
          </head>
      
          <body>
              <table class="email-wrapper">
                  <tbody>
                      <tr>
                          <td>
                              <table class="email-container" <tbody>
                                  <tr>
                                      <td>
                                          <table>
                                              <tbody>
                                                  <tr>
                                                      <td class="email-content">
                                                          ${this.translocoService.translate(
                                                            'orders.sendOrder.emailTemplate',
                                                            {
                                                              contractorName: this.contractorName,
                                                              contractorContactDetails: this.contractorContactDetails,
                                                              projectName: this.order.projectName,
                                                              needByDate: new Date(
                                                                this.order.requiredByDate
                                                              ).toLocaleDateString(language),
                                                              numberOfItems: this.numberOfItems,
                                                              purchaseOrderId: this.order.purchaseOrderNo,
                                                            }
                                                          )}
                                                      </td>
                                                  </tr>
                                              </tbody>
                                          </table>
                                      </td>
                                  </tr>
                              </table>
                              <table>
                                  <tbody>
                                      <tr>
                                          <td>
                                              <table>
                                                  <tbody>
                                                      <tr>
                                                          <td class="copyright-content">
                                                              © 2022 Trimble Inc. All rights reserved |
                                                              <a href="http://www.trimble.com/privacy" target="_blank">
                                                                  <u><b>Privacy Policy</b></u>
                                                              </a>
                                                              |
                                                              <a href="https://mep.trimble.com/en/legal" target="_blank">
                                                                  <u><b>Terms and Conditions</b></u>
                                                              </a>
                                                              <br />
                                                              Trimble MEP 10368 | Westmoor Dr, Westminster, CO 80021
                                                          </td>
                                                      </tr>
                                                  </tbody>
                                              </table>
                                          </td>
                                      </tr>
                                  </tbody>
                              </table>
                          </td>
                      </tr>
                  </tbody>
              </table>
          </body>
      </html>`,
      subject: this.translocoService.translateObject('orders.sendOrder.emailSubject'),
      fromDetails: {
        fromAddress: this.ADDRESS,
        fromName: this.translocoService.translate('orders.sendOrder.emailFromName', {
          name: this.ADDRESS,
        }),
      },
    };

    this.ordersFacade.sendOrder(this.order, emailRequest);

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

  private saveOrder() {
    this.isBusy = true;
    this.ordersFacade.saveOrder(this.order);

    this.ordersFacade.isSaveOrderSuccess$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
      this.isBusy = false;
      this.hasUnsavedChanges$.next(false);
      this.toastService.success(this.translocoService.translateObject('orders.saveOrderSuccess'));
    });

    this.ordersFacade.isSaveOrderFailure$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
      this.isBusy = false;
      this.toastService.error(this.translocoService.translateObject('orders.saveOrderFailure'));
    });
  }

  private checkOrderStatus(order: OrderViewModel) {
    this.orderStatusIsOrdered = order.status === OrderStatusEnum.Ordered;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
