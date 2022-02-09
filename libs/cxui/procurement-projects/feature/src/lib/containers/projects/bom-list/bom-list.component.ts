import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Breadcrumb } from '@hcworkspace/shared/ui';
import { TranslocoService } from '@ngneat/transloco';
import { CxuiProjectsFacade } from '@hcworkspace/cxui/procurement-projects/data-access';
import { Observable, of } from 'rxjs';

@Component({
  selector: 'mep-bom-list',
  templateUrl: './bom-list.component.html',
  styleUrls: ['./bom-list.component.scss'],
})
export class BomListComponent implements OnInit {
  project = null;
  breadCrumbs$: Observable<Breadcrumb[]>;

  constructor(private translocoService: TranslocoService, private projectsFacade: CxuiProjectsFacade) {}

  ngOnInit(): void {
    this.projectsFacade.selectedProject$.subscribe((project) => {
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
}
