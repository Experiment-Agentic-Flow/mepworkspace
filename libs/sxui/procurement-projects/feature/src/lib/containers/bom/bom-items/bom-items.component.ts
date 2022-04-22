import { Component, OnInit, OnDestroy } from '@angular/core';
import { Breadcrumb } from '@hcworkspace/shared/ui';
import { TranslocoService } from '@ngneat/transloco';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { combineLatest, Observable, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { ActivatedRouteSnapshot } from '@angular/router';

@Component({
  templateUrl: './bom-items.component.html',
  styleUrls: ['./bom-items.component.scss'],
})
export class BomItemsComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();
  breadCrumbs$: Observable<Breadcrumb[]>;

  constructor(private translocoService: TranslocoService, private projectsFacade: SxuiProjectsFacade, private activatedRouteSnapshot: ActivatedRouteSnapshot) {}

  ngOnInit(): void {
    this.breadCrumbs$ = this.projectsFacade.selectedProject$.pipe(
      map(project => this.getDefaultBreadCrumbs(project)),
      takeUntil(this.unsubscribe$));
  }

  private getDefaultBreadCrumbs(project) {
    console.log(this.activatedRouteSnapshot.data);
    return [
      {
        name: this.translocoService.translateObject('procurementProjects.projects'),
        path: '/projects',
      },
      {
        name: project.name,
        path: '/projects/' + project.id,
      },
      {
        name: this.translocoService.translateObject('procurementProjects.bomList'),
        path: '/bomlist',
      },
    ];
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
