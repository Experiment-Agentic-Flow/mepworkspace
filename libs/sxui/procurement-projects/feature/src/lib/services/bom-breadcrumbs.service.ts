import { Injectable } from '@angular/core';
import { combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';

@Injectable()
export class BomBreadcrumbsService {
  constructor(
    private projectsFacade: SxuiProjectsFacade,
    private translocoService: TranslocoService) {}

  projectBreadCrumbs$ = combineLatest([this.projectsFacade.selectedProject$, this.projectsFacade.bom$]).pipe(
    map(([selectedProject, bom]) => {
      return [
        {
          id: 'projects',
          name: this.translocoService.translateObject('procurementProjects.projects'),
          path: '/projects',
        },
        {
          id: 'projectName',
          name: selectedProject.name,
          path: '/projects/' + selectedProject.id,
        },
        {
          id: 'bomList',
          name: this.translocoService.translateObject('procurementProjects.bomList'),
          path: '/bomlist',
        },
        {
          id: 'bomName',
          name: bom.name,
          path: `/bom/${bom.id}`
        },
      ];
    })
  );

  myBomsBreadCrumbs$ = this.projectsFacade.bom$.pipe(map((bom) => {
    return [
      {
        id: 'myBoms',
        name: this.translocoService.translateObject('procurementProjects.myBoms'),
        path: '/myboms'
      },
      {
        id: 'bomName',
        name: bom.name
      }
    ]
  }));

  myQuotesAndOrdersBreadCrumbs$ = this.projectsFacade.bom$.pipe(map((bom) => {
    return [
      {
        id: 'myQuotesAndOrders',
        name: this.translocoService.translateObject('procurementProjects.myQuotesAndOrders'),
        path: '/orders/myquotesandorders'
      },
      {
        id: 'bomName',
        name: bom.name,
        path: `/bom/${bom.id}`
      }
    ]
  })
  );

  orderListBreadCrumbs$ = combineLatest([this.projectsFacade.bom$, this.projectsFacade.selectedProject$]).pipe(
    map(([bom, project]) => {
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
          id: 'orderList',
          name: this.translocoService.translateObject('procurementProjects.quotesAndOrders'),
          path: '/orders/quoteandorderlist',
        },
        {
          id: 'bomName',
          name: bom.name,
          path: `/bom/${bom.id}`,
        },
      ];
    })
  );
}
