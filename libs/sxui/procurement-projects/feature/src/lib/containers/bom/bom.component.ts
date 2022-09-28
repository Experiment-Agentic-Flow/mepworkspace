import { Component, OnInit, OnDestroy } from '@angular/core';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { TranslocoService } from '@ngneat/transloco';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { combineLatest, Observable, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { Router } from '@angular/router';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { ProjectResponse } from '@hcworkspace/shared/projects/model';

@Component({
  templateUrl: './bom.component.html',
  styleUrls: ['./bom.component.scss'],
})
export class BomComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();
  private selectedProject: ProjectResponse;
  private selectedBomName: string;

  breadCrumbs$: Observable<Breadcrumb[]>;

  constructor(
    private translocoService: TranslocoService,
    private projectsFacade: SxuiProjectsFacade,
    private router: Router,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.breadCrumbs$ = combineLatest([
      this.projectsFacade.selectedProject$,
      this.projectsFacade.selectedBom$.pipe(map((bom) => bom.name)),
    ]).pipe(
      map(([project, bomName]) => {
        this.selectedBomName = bomName;
        this.selectedProject = project;
        return this.setupBreadCrumb();
      }),
      takeUntil(this.unsubscribe$)
    );
  }

  onCreateOrdersSuccess(orderId: string) {
    const breadCrumbs = this.setupBreadCrumb();
    breadCrumbs.splice(breadCrumbs.length - 1, 1, { name: this.selectedBomName, path: '/bom' });
    this.router.navigate([`/orders/${orderId}`], {
      state: {
        breadCrumbs: [...breadCrumbs],
      },
    });
  }

  onCreateOrdersFailure() {
    this.toastService.error(
      this.translocoService.translateObject('procurementProjects.projectDetails.bomGrid.createOrdersFailure')
    );
  }

  private setupBreadCrumb() {
    return [
      {
        name: this.translocoService.translateObject('procurementProjects.projects'),
        path: '/projects',
      },
      {
        name: this.selectedProject.name,
        path: '/projects/' + this.selectedProject.id,
      },
      {
        name: this.translocoService.translateObject('procurementProjects.bomList'),
        path: '/bomlist',
      },
      { name: this.selectedBomName, path: null },
    ];
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    /* We don't want to clear selected bom while come back from supplier pricing */
    //this.projectsFacade.bomUnloaded();
  }
}
