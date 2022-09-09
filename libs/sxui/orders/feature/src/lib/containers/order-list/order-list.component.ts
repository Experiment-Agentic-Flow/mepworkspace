import { Component, OnInit, OnDestroy } from '@angular/core';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { TranslocoService } from '@ngneat/transloco';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { Observable, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { OrderViewModel } from '@hcworkspace/sxui/orders/model';

@Component({
  templateUrl: './order-list.component.html',
  styleUrls: ['./order-list.component.scss']
})
export class OrderListComponent implements OnInit, OnDestroy {

  private readonly unsubscribe$ = new Subject<void>();
  public orders: OrderViewModel[];
  breadCrumbs$: Observable<Breadcrumb[]>;
  readonly translationBaseSelector = 'orders';

  constructor(
    private translocoService: TranslocoService,
    private projectsFacade: SxuiProjectsFacade,
    private ordersFacade: OrdersFacade
  ) {}

  ngOnInit(): void {
    this.breadCrumbs$ = this.projectsFacade.selectedProject$.pipe(
      map((project) => this.setupBreadCrumb(project)),
      takeUntil(this.unsubscribe$)
    );

    this.projectsFacade.selectedProjectId$.pipe(takeUntil(this.unsubscribe$)).subscribe((projectId) => {
      this.getOrdersByProjectId(projectId);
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

  private getOrdersByProjectId(projectId: string) {
    this.ordersFacade.loadOrdersByProjectId(projectId);

    this.ordersFacade.orders$.pipe(takeUntil(this.unsubscribe$)).subscribe((orders) => {
      this.orders = [...orders];
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
