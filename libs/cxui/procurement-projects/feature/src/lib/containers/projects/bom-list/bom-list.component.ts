import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Breadcrumb } from '@hcworkspace/shared/ui';
import { TranslocoService } from '@ngneat/transloco';
import { CxuiProjectsFacade } from '@hcworkspace/cxui/procurement-projects/data-access';
import { Observable, of, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-bom-list',
  templateUrl: './bom-list.component.html',
  styleUrls: ['./bom-list.component.scss'],
})
export class BomListComponent implements OnInit, OnDestroy {

  private readonly unsubscribe$ = new Subject<void>();
  breadCrumbs$: Observable<Breadcrumb[]>;

  project = null;

  constructor(private translocoService: TranslocoService, private projectsFacade: CxuiProjectsFacade) {}

  ngOnInit(): void {
    this.projectsFacade.selectedProject$.pipe(takeUntil(this.unsubscribe$)).subscribe((project) => {
      this.project = project;
      this.breadCrumbs$ = of(this.setupBreadCrumb());
    });
  }

  private setupBreadCrumb(): Breadcrumb[] {
    return [
      {
        name: this.translocoService.translateObject('procurementProjects.projects'),
        path: '/projects',
      },
      {
        name: this.project?.name,
        path: '/projects/' + this.project?.id,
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
