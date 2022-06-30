import { Component, OnInit, ViewChild } from '@angular/core';
import { Breadcrumb } from '@hcworkspace/shared/legacy/ui';
import {
  defaultCustomHtmlToolbarItem,
  defaultSecondaryButtonToolbarItem,
  MEPToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { combineLatest, Observable, Subject } from 'rxjs';
import { filter, map, takeUntil } from 'rxjs/operators';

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
  hasUnsavedChanges = true;

  @ViewChild('orderSelection', { static: true }) orderSelectionComponent: any;

  constructor(
    private translocoService: TranslocoService,
    private projectsFacade: SxuiProjectsFacade,
    private ordersFacade: OrdersFacade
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
        location: 'before',
        html: `<a id="returnToBOM" href="/bom" style="color: #1B1A26; font-weight: 400; font-size: 14px;">&lt;&nbsp;${this.translocoService.translateObject(
          'procurementProjects.returnToBOM'
        )}</a>`,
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

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
