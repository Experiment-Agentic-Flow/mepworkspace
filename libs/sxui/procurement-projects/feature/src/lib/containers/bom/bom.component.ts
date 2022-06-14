import { Component, OnInit, OnDestroy } from '@angular/core';
import { Breadcrumb } from '@hcworkspace/shared/legacy/ui';
import { TranslocoService } from '@ngneat/transloco';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { combineLatest, Observable, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';

@Component({
  templateUrl: './bom.component.html',
  styleUrls: ['./bom.component.scss'],
})
export class BomComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();
  breadCrumbs$: Observable<Breadcrumb[]>;
  selectedBomId$: Observable<string>;

  constructor(private translocoService: TranslocoService, private projectsFacade: SxuiProjectsFacade) {
    this.selectedBomId$ = this.projectsFacade.selectedBom$.pipe(map(bom => bom.id));
  }

  ngOnInit(): void {
    this.breadCrumbs$ = combineLatest([
      this.projectsFacade.selectedProject$, 
      this.projectsFacade.selectedBom$.pipe(map(bom => bom.name))
    ]).pipe(
      map(([project, bomName]) => this.setupBreadCrumb(project, bomName)),
      takeUntil(this.unsubscribe$));
  }

  private setupBreadCrumb(project, bomName) {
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
      { name: bomName, path: null }
    ];
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    /* We don't want to clear selected bom while come back from supplier pricing */
    //this.projectsFacade.bomUnloaded();
  }
}
