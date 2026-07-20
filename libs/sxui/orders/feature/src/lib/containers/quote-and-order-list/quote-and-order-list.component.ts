import { Component, OnInit, OnDestroy } from '@angular/core';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { TranslocoService } from '@jsverse/transloco';
import { Observable, Subject, combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';

@Component({
  templateUrl: './quote-and-order-list.component.html',
  styleUrls: ['./quote-and-order-list.component.scss'],
  standalone: false,
})
export class QuoteAndOrderListComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();
  breadCrumbs$: Observable<Breadcrumb[]>;
  readonly translationBaseSelector = 'orders';

  constructor(
    private translocoService: TranslocoService,
    private ordersFacade: OrdersFacade
  ) {}

  ngOnInit(): void {
    this.ordersFacade.addNewBreadcrumb({
      id: 'orderList',
      name: this.translocoService.translate(`${this.translationBaseSelector}.quotesAndOrders`),
      path: '/orders/quoteandorderlist',
    });

    this.breadCrumbs$ = this.ordersFacade.ordersBreadcrumbs$;
  }

  onItemSelected($event: any) {
    this.ordersFacade.ordersBreadcrumbsChanged($event);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
