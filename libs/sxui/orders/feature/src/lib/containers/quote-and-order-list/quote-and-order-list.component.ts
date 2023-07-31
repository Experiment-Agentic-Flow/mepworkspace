import { Component, OnInit, OnDestroy } from '@angular/core';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { TranslocoService } from '@ngneat/transloco';
import { Observable, of, Subject } from 'rxjs';
import { map, takeUntil, tap } from 'rxjs/operators';
import { OrderService, OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { OrderSummaryResponse, Paginated } from '@hcworkspace/sxui/orders/model';
import { StateService } from '../../application-services/state.service';

@Component({
  templateUrl: './quote-and-order-list.component.html',
  styleUrls: ['./quote-and-order-list.component.scss']
})
export class QuoteAndOrderListComponent implements OnInit, OnDestroy {

  private readonly unsubscribe$ = new Subject<void>();
  orderSummaries$: Observable<OrderSummaryResponse[]>;
  breadCrumbs$: Observable<Breadcrumb[]>;
  readonly translationBaseSelector = 'orders';

  constructor(
    private translocoService: TranslocoService,
    private stateService: StateService,
    private ordersFacade: OrdersFacade,
    private orderSerice: OrderService
  ) {}

  ngOnInit(): void {
    this.breadCrumbs$ = this.stateService.selectedProject$.pipe(
      map((project) => this.setupBreadCrumb(project)),
      takeUntil(this.unsubscribe$)
    );

    let results: OrderSummaryResponse[] = [];

    this.stateService.selectedProject$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedProject) => {
      this.ordersFacade.loadOrderSummariesByProjectId(selectedProject?.id);

      this.ordersFacade.orderSummaries$.pipe(takeUntil(this.unsubscribe$)).subscribe((orderSummaries) => {
        if(orderSummaries !== undefined) {
          results = [...orderSummaries?.items]
        }

        for(let index = 2; index <= orderSummaries?.totalPages; index++)
        {
          this.orderSerice.getOrderSummaries(index, 100, selectedProject?.id).pipe(
            map(
              (pageResult) =>
                <Paginated<OrderSummaryResponse>>{
                  ...pageResult,
                  items: [...pageResult?.items].map(
                    (orderSummaries) => <OrderSummaryResponse>{ ...orderSummaries }
                  ),
                }
            )).subscribe((order) => {
              order.items.forEach((item) => {
                results.push(item);
              });
          });
        }

        this.orderSummaries$ = of(results);
      });
    });
  }

  private setupBreadCrumb(project) {
    return [
      {
        name: this.translocoService.translateObject(`${this.translationBaseSelector}.projects`),
        path: '/projects',
      },
      {
        name: project?.name,
        path: '/projects/' + project?.id,
      },
      {
        name: this.translocoService.translate(`${this.translationBaseSelector}.quotesAndOrders`),
        path: '/quoteandorderlist',
      },
    ];
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
