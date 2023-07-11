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

  projectBreadCrumbs$ = combineLatest([this.projectsFacade.selectedProject$, this.projectsFacade.selectedBom$]).pipe(
    map(([selectedProject, selectedBom]) => {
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
          id: 'orderList',
          name: this.translocoService.translateObject('procurementProjects.orders'),
          path: '/orderlist'
        },
        {
          id: 'bomList',
          name: this.translocoService.translateObject('procurementProjects.bomList'),
          path: '/bomlist',
        },
        {
          id: 'bomName',
          name: selectedBom.name,
          path: `/bom/${selectedBom.id}`
        },
      ];
    })
  );

  myOrdersBreadCrumbs$ = this.projectsFacade.bom$.pipe(map((bom) => {
    return [
      {
        id: 'myOrders',
        name: this.translocoService.translateObject('procurementProjects.myOrders'),
        path: '/orders/myorders'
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
          path: '/projects'
        },
        {
          id: 'projectName',
          name: project?.name,
          path: '/projects/' + project?.id
        },
        {
          id: 'orderList',
          name: this.translocoService.translateObject('procurementProjects.orders'),
          path: '/orders/orderlist'
        },
        {
          id: 'bomName',
          name: bom.name,
          path: `/bom/${bom.id}`
        },
      ]
    })
  );
}
