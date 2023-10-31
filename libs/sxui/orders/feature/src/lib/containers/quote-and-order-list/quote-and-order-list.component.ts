import { Component, OnInit, OnDestroy } from '@angular/core';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { TranslocoService } from '@ngneat/transloco';
import { Observable, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { OrderSummaryResponse } from '@hcworkspace/sxui/orders/model';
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
    private ordersFacade: OrdersFacade
  ) {}

  ngOnInit(): void {
    this.breadCrumbs$ = this.stateService.selectedProject$.pipe(
      map((project) => this.setupBreadCrumb(project)),
      takeUntil(this.unsubscribe$)
    );

    this.stateService.selectedProject$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedProject) => {
      this.loadOrders(selectedProject?.id);
    });
  }

  async loadOrders(projectId: string) {
    this.ordersFacade.refreshOrderSummaries();

    const response = await this.loadOrdersPerPage(projectId);

    for (let index = 2; index <= response.totalPages; index++) {
      await this.loadOrdersPerPage(projectId, index);
    }
  }

  async loadOrdersPerPage(
    projectId: string,
    pageNumber = 1,
    pageSize = 100
  ): Promise<{ totalPages: number }> {
    return new Promise((resolve) => {
      this.ordersFacade.loadOrderSummariesByProjectId(projectId, pageNumber, pageSize);
      this.ordersFacade.orderSummaries$.pipe(takeUntil(this.unsubscribe$)).subscribe((response) => {
        if (response) {
          resolve({ totalPages: response.totalPages });
        }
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
