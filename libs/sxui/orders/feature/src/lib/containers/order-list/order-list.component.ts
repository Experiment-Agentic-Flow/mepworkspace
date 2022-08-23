import { Component, OnInit, OnDestroy } from '@angular/core';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { TranslocoService } from '@ngneat/transloco';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { Observable, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';

@Component({
  templateUrl: './order-list.component.html',
  styleUrls: ['./order-list.component.scss']
})
export class OrderListComponent implements OnInit, OnDestroy {

  private readonly unsubscribe$ = new Subject<void>();
  breadCrumbs$: Observable<Breadcrumb[]>;

  constructor(
    private translocoService: TranslocoService,
    private projectsFacade: SxuiProjectsFacade
  ) {}

  ngOnInit(): void {
    this.breadCrumbs$ = this.projectsFacade.selectedProject$.pipe(
      map((project) => this.setupBreadCrumb(project)),
      takeUntil(this.unsubscribe$)
    );
  }

  private setupBreadCrumb(project) {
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
        name: this.translocoService.translate('procurementProjects.orders'),
        path: '/orderlist',
      },
    ];
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
