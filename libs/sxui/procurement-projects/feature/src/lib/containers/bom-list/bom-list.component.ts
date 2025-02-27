import { Component, OnInit, OnDestroy } from '@angular/core';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { Observable, Subject } from 'rxjs';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';

@Component({
  templateUrl: './bom-list.component.html',
  styleUrls: ['./bom-list.component.scss'],
  standalone: false
})
export class BomListComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();
  breadCrumbs$: Observable<Breadcrumb[]>;

  constructor(
    private ordersFacade: OrdersFacade,
  ) {}

  ngOnInit(): void {
    this.breadCrumbs$ = this.ordersFacade.ordersBreadcrumbs$;
  }

  onItemSelected($event: any) {
    this.ordersFacade.ordersBreadcrumbsChanged($event);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
