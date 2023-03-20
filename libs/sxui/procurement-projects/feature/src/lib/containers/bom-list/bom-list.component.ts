import { Component, OnInit, OnDestroy } from '@angular/core';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { TranslocoService } from '@ngneat/transloco';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { Observable, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { BomModel } from '@hcworkspace/sxui/procurement-projects/model';
import { Router } from '@angular/router';

@Component({
  templateUrl: './bom-list.component.html',
  styleUrls: ['./bom-list.component.scss'],
})
export class BomListComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();
  breadCrumbs$: Observable<Breadcrumb[]>;

  constructor(
    private translocoService: TranslocoService,
    private projectsFacade: SxuiProjectsFacade,
    private router: Router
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
        id: 'projects',
        name: this.translocoService.translateObject('procurementProjects.projects'),
        path: '/projects',
      },
      {
        id: 'projectName',
        name: project?.name,
        path: '/projects/' + project?.id,
      },
      {
        id: 'bomList',
        name: this.translocoService.translateObject('procurementProjects.bomList'),
        path: '/bomlist',
      },
    ];
  }

  bomDoubleClicked(bom: BomModel) {
    this.projectsFacade.bomSelected(bom);
    this.router.navigate([`/bom/${bom.id}`]);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
