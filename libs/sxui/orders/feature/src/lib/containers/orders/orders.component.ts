import { Component, OnInit, ViewChild } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Observable, Subject } from 'rxjs';
import { filter, takeUntil, map } from 'rxjs/operators';

import { Breadcrumb } from '@hcworkspace/shared/legacy/ui';
import {
  defaultCustomHtmlToolbarItem,
  defaultSecondaryButtonToolbarItem,
  MEPToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { Router } from '@angular/router';
import { OrdersTranslocoLoadService } from '../../orders-transloco-load.service';

@Component({
  selector: 'mep-orders',
  templateUrl: './orders.component.html',
  styleUrls: ['./orders.component.scss'],
})
export class OrdersComponent implements OnInit {
  private readonly unsubscribe$ = new Subject<void>();
  breadCrumbs$: Observable<Breadcrumb[]>;
  ordersToolbarItems: MEPToolbarItem[];
  isBusy = true;

  @ViewChild('orderSelection', { static: true }) orderSelectionComponent: any;

  constructor(
    private translocoService: TranslocoService,
    private ordersFacade: OrdersFacade,
    private router: Router,
    private ordersTranslocoLoadService: OrdersTranslocoLoadService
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
        location: 'before',
        html: `<a id="returnToBOM" href="/bom" style="color: #1B1A26; font-weight: 400; font-size: 14px;">&lt;&nbsp;${this.translocoService.translateObject(
          'orders.returnToBOM'
        )}</a>`,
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
