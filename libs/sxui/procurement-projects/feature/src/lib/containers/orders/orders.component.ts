import { Component, OnInit } from '@angular/core';
import { Breadcrumb } from '@hcworkspace/shared/ui';
import { MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { Observable, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-orders',
  templateUrl: './orders.component.html',
  styleUrls: ['./orders.component.scss'],
})
export class OrdersComponent implements OnInit {
  private readonly unsubscribe$ = new Subject<void>();
  breadCrumbs$: Observable<Breadcrumb[]>;
  ordersToolbarItems: MEPToolbarItem[];

  constructor(private translocoService: TranslocoService, private projectsFacade: SxuiProjectsFacade) {}

  ngOnInit() {
    this.breadCrumbs$ = this.projectsFacade.selectedProject$.pipe(
      map((project) => this.setupBreadcrumb(project)),
      takeUntil(this.unsubscribe$)
    );

    this.setupToolbar();
  }

  private setupBreadcrumb(project) {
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
        name: this.translocoService.translateObject('procurementProjects.ordering'),
      },
    ];
  }

  private setupToolbar() {
    this.ordersToolbarItems = [
      {
        location: 'before',
        html:
          '<a id="returnToBOM" href="/bomlist" style="color: #1B1A26; font-weight: 400; font-size: 14px;">&lt;&nbsp; ' +
          this.translocoService.translateObject('procurementProjects.returnToBOM') +
          '</a>',
      },
    ] as MEPToolbarItem[];
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
