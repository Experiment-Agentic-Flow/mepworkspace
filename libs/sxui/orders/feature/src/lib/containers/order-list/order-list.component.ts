import { Component, OnInit, OnDestroy } from '@angular/core';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { TranslocoService } from '@ngneat/transloco';
import { Observable, of, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { OrderSummary, Paginated } from '@hcworkspace/sxui/orders/model';
import { StateService } from '../../application-services/state.service';

@Component({
  templateUrl: './order-list.component.html',
  styleUrls: ['./order-list.component.scss']
})
export class OrderListComponent implements OnInit, OnDestroy {

  private readonly unsubscribe$ = new Subject<void>();
  orderSummaries$: Observable<OrderSummary[]>;
  breadCrumbs$: Observable<Breadcrumb[]>;
  readonly translationBaseSelector = 'orders';

  constructor(
    private translocoService: TranslocoService,
    private stateService: StateService,
    private ordersFacade: OrdersFacade
  ) {}

  ngOnInit(): void {
    this.breadCrumbs$ = this.stateService.selectedProject$.pipe(
      map((project) => this.setupBreadCrumb(project)),
      takeUntil(this.unsubscribe$)
    );

    const defaultPageNumber = 1;
    const defaulgPageSize = 25;

    this.ordersFacade.orderSummaries$.pipe(takeUntil(this.unsubscribe$)).subscribe((orderSummaries) => {
      this.orderSummaries$ = of(orderSummaries?.items);
    });

    this.stateService.selectedProject$.pipe(takeUntil(this.unsubscribe$)).subscribe((project) => {
      this.ordersFacade.loadOrderSummariesByProjectId(project?.id, defaultPageNumber, defaulgPageSize);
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
        name: this.translocoService.translate(`${this.translationBaseSelector}.orders`),
        path: '/orderlist',
      },
    ];
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
