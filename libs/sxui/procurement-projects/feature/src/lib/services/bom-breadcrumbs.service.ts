import { Injectable } from '@angular/core';
import { combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';

@Injectable()
export class BomBreadcrumbsService {
  constructor(private projectsFacade: SxuiProjectsFacade, private translocoService: TranslocoService) {}

  breadcrumbs$ = combineLatest([this.projectsFacade.selectedProject$, this.projectsFacade.selectedBom$]).pipe(
    map(([selectedProject, selectedBom]) => {
      return [
        {
          name: this.translocoService.translateObject('procurementProjects.projects'),
          path: '/projects',
        },
        {
          name: selectedProject.name,
          path: '/projects/' + selectedProject.id,
        },
        {
          name: this.translocoService.translateObject('procurementProjects.bomList'),
          path: '/bomlist',
        },
        { name: selectedBom.name, path: `/bom/${selectedBom.id}` },
      ];
    })
  );
}
