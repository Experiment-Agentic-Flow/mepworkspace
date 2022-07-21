import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { isEmpty, TranslocoService } from '@ngneat/transloco';
import { of, Subject } from 'rxjs';
import { filter, takeUntil, map, take } from 'rxjs/operators';

import { Breadcrumb, CanComponentDeactivate } from '@hcworkspace/shared/legacy/ui';
import {
  defaultAddToolbarItem,
  defaultCustomHtmlToolbarItem,
  defaultDeleteToolbarItem,
  defaultSecondaryButtonToolbarItem,
  defaultCustomButtonToolbarItem,
  MEPToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { Router } from '@angular/router';
import { OrdersTranslocoLoadService } from '../../orders-transloco-load.service';
import { featureScopeName } from '../../transloco.scope';
import { OrderViewModel } from '@hcworkspace/sxui/orders/model';
import { MepConfirmationDialogService } from '@hcworkspace/shared/user-interface/mep-dialog/ui';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast/util';
import { event } from 'jquery';
import { disableDebugTools } from '@angular/platform-browser';

@Component({
  selector: 'mep-orders',
  templateUrl: './orders.component.html',
  styleUrls: ['./orders.component.scss'],
})
export class OrdersComponent implements OnInit, CanComponentDeactivate {
  private readonly unsubscribe$ = new Subject<void>();
  private orderIds: string[];
  private order: OrderViewModel;

  breadCrumbs: Breadcrumb[];
  ordersToolbarItems: MEPToolbarItem[];
  isBusy = true;
  hasUnsavedChanges = false;
  orderDetailsValidationStatus: { isEmailToSupplierValid: boolean; areOtherOrderDetailsValid: boolean };
  orderQuantityIsZero: boolean;
  emailSupplier: boolean;
  otherOrderDetail: boolean;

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
    // this.isSendOrderButtonEnabled2.enabled==false;
    // this.isSendOrderButtonEnabled2.toolTipText="";
    this.ordersFacade.order$
      .pipe(
        filter((order) => !!order),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((order) => {
        this.order = order;
        this.isBusy = false;
        this.hasUnsavedChanges = false;
      });

    this.ordersTranslocoLoadService.isTranslationLoaded$.subscribe(() => {
      this.setupBreadCrumbs();
      this.setupToolbar();
    });
  }

  performReturnToBom() {
    this.router.navigate([this.breadCrumbs[this.breadCrumbs.length - 2].path]);
  }

  onOrderDetailsChanged(event) {
    this.hasUnsavedChanges = true;
    if (event) {
      this.orderDetailsValidationStatus = event;
    }

    console.log(this.orderDetailsValidationStatus);
  }

  onOrderLineDeleted() {
    this.onOrderDetailsChanged(null);
  }
  onOrderLinesZeroQuantityCountChange() {}

  onOrderSelected(orderId: string) {
    this.canDeactivate()
      .pipe(take(1))
      .subscribe((canDeactivate) => {
        if (canDeactivate) {
          this.hasUnsavedChanges = false;
          this.ordersFacade.orderSelected(orderId);
        }
      });
  }

  canDeactivate() {
    if (this.hasUnsavedChanges) {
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
        text: this.translocoService.translateObject('orders.save'),
      },
      {
        ...defaultCustomButtonToolbarItem,
        templateCssClass: 'theme-button-primary action-item',
        text: this.translocoService.translateObject('orders.sendOrder.buttonLabel'),
        disabled$: of(true),
        tooltipText: this.translocoService.translateObject(this.isSendOrderButtonEnabled.toolTipText),
        // tooltipText: this.orderDetailsValidationStatus.isEmailToSupplierValid
        //   ? this.translocoService.translateObject('orders.sendOrder.enabledButtonTooltip')
        //   : this.translocoService.translateObject('orders.sendOrder.disabledButtonTooltipWithoutEmailOrderToSupplier'),
        //tooltipText: this.translocoService.translateObject('orders.sendOrder.enabledButtonTooltip'),
      },
    ] as MEPToolbarItem[];
  }

  get isSendOrderButtonEnabled(): { disabledStatus: boolean; toolTipText: string } {
    if (
      this.orderDetailsValidationStatus.isEmailToSupplierValid &&
      this.orderDetailsValidationStatus.areOtherOrderDetailsValid
    ) {
      return { disabledStatus: false, toolTipText: 'orders.sendOrder.enabledButtonTooltip' };
    } else if (!this.orderDetailsValidationStatus.isEmailToSupplierValid) {
      return { disabledStatus: true, toolTipText: 'orders.sendOrder.disabledButtonTooltipWithoutEmailOrderToSupplier' };
    } else if (!this.orderDetailsValidationStatus.areOtherOrderDetailsValid) {
      return { disabledStatus: true, toolTipText: 'orders.sendOrder.disabledButtonTooltipNeedValidOrderDetails' };
    }
  }
  confirmDeleteOrder() {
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

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
