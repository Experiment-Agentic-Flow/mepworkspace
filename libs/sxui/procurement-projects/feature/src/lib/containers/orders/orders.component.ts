import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { combineLatest, Observable, Subject } from 'rxjs';
import { filter, map, takeUntil } from 'rxjs/operators';
import {
  defaultCustomHtmlToolbarItem,
  defaultSecondaryButtonToolbarItem,
  MEPToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { Breadcrumb } from '@hcworkspace/shared/legacy/ui';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';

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
  hasUnsavedChanges = false;

  @ViewChild('orderSelection', { static: true }) orderSelectionComponent: any;
  @ViewChild('returnToBom', { static: true }) returnToBom: TemplateRef<any>;

  constructor(
    private translocoService: TranslocoService,
    private projectsFacade: SxuiProjectsFacade,
    private ordersFacade: OrdersFacade,
    private router: Router
  ) {}

  ngOnInit() {
    this.breadCrumbs$ = combineLatest([this.projectsFacade.selectedProject$, this.projectsFacade.selectedBom$]).pipe(
      map(([project, bom]) => this.setupBreadcrumb(project, bom)),
      takeUntil(this.unsubscribe$)
    );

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

    this.setupToolbar();
  }

  private setupBreadcrumb(project, bom) {
    return [
      {
        name: this.translocoService.translateObject('procurementProjects.projects'),
        path: '/projects',
      },
      {
        name: project?.name,
        path: '/projects/' + project?.id,
      },
      {
        name: this.translocoService.translateObject('procurementProjects.bomList'),
        path: '/bomlist',
      },
      {
        name: bom?.name,
        path: '/bom',
      },
      {
        name: this.translocoService.translateObject('procurementProjects.ordering'),
      },
    ];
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
        text: this.translocoService.translateObject('procurementProjects.projectDetails.orders.save'),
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

  performReturnToBom() {
    this.router.navigate(['/bom']);
  }

  onOrderChanged() {
    this.hasUnsavedChanges = true;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
