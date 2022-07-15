import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Observable, of, Subject } from 'rxjs';
import { filter, takeUntil, map, take } from 'rxjs/operators';

import { Breadcrumb, CanComponentDeactivate } from '@hcworkspace/shared/legacy/ui';
import {
  defaultCustomHtmlToolbarItem,
  defaultSecondaryButtonToolbarItem,
  MEPToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { Router } from '@angular/router';
import { OrdersTranslocoLoadService } from '../../orders-transloco-load.service';
import { featureScopeName } from '../../transloco.scope';
import { MepConfirmationDialogService } from '@hcworkspace/shared/user-interface/mep-dialog/ui';

@Component({
  selector: 'mep-orders',
  templateUrl: './orders.component.html',
  styleUrls: ['./orders.component.scss'],
})
export class OrdersComponent implements OnInit, CanComponentDeactivate {
  private readonly unsubscribe$ = new Subject<void>();
  breadCrumbs$: Observable<Breadcrumb[]>;
  ordersToolbarItems: MEPToolbarItem[];
  isBusy = true;
  hasUnsavedChanges = false;

  @ViewChild('orderSelection', { static: true }) orderSelectionComponent: any;
  @ViewChild('returnToBom', { static: true }) returnToBom: TemplateRef<any>;

  constructor(
    private translocoService: TranslocoService,
    private ordersFacade: OrdersFacade,
    private router: Router,
    private ordersTranslocoLoadService: OrdersTranslocoLoadService,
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

    this.ordersFacade.order$
      .pipe(
        filter((order) => !!order),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        this.isBusy = false;
      });

    this.ordersTranslocoLoadService.isTranslationLoaded$.subscribe(() => {
      this.setupBreadCrumbs();
      this.setupToolbar();
    });
  }

  performReturnToBom() {
    this.router.navigate(['/bom']);
  }

  onOrderDetailsChanged() {
    this.hasUnsavedChanges = true;
  }

  onOrderLineChanged() {
    this.hasUnsavedChanges = true;
  }

  onOrderLineDeleted() {
    this.hasUnsavedChanges = true;
  }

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
    this.breadCrumbs$ = this.ordersFacade.ordersBreadcrumbs$.pipe(
      map((breadCrumbs) => [
        ...breadCrumbs,
        { name: this.translocoService.translateObject('orders.ordering'), path: null },
      ])
    );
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
        ...defaultSecondaryButtonToolbarItem,
        text: this.translocoService.translateObject('orders.save'),
      },
      {
        ...defaultCustomHtmlToolbarItem,
        htmlTemplateRef: this.orderSelectionComponent,
        id: 'order-selection',
        location: 'center',
        hideItem$: this.ordersFacade.orderIds$.pipe(map((orderIds) => orderIds.length <= 1)),
      },
    ] as MEPToolbarItem[];
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
