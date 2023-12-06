import { Injectable } from '@angular/core';
import { combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { Url } from '../assets/constants/create-bom-constants';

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
          path: Url.projects,
        },
        {
          id: 'projectName',
          name: selectedProject.name,
          path: `${Url.projects}/${selectedProject.id}`,
        },
        {
          id: 'bomList',
          name: this.translocoService.translateObject('procurementProjects.bomList'),
          path: Url.bomList,
        },
        {
          id: 'bomName',
          name: bom.name,
          path: `${Url.bom}/${bom.id}`
        },
      ];
    })
  );

  myBomsBreadCrumbs$ = this.projectsFacade.bom$.pipe(map((bom) => {
    return [
      {
        id: 'myBoms',
        name: this.translocoService.translateObject('procurementProjects.myBoms'),
        path: Url.myBoms
      },
      {
        id: 'bomName',
        name: bom.name,
        path: `${Url.bom}/${bom.id}`
      }
    ]
  }));

  searchBreadCrumbs$ = this.projectsFacade.bom$.pipe(map((bom) => {
    return [
      {
        id: 'search',
        name: this.translocoService.translateObject('procurementProjects.search'),
        path: Url.search
      },
      {
        id: 'bomName',
        name: bom.name,
        path: `${Url.bom}/${bom.id}`
      }
    ]
  }));

  myQuotesAndOrdersBreadCrumbs$ = this.projectsFacade.bom$.pipe(map((bom) => {
    return [
      {
        id: 'myQuotesAndOrders',
        name: this.translocoService.translateObject('procurementProjects.myQuotesAndOrders'),
        path: Url.myQuotesAndOrders
      },
      {
        id: 'bomName',
        name: bom.name,
        path: `${Url.bom}/${bom.id}`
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
          path: Url.projects,
        },
        {
          id: 'projectName',
          name: project?.name,
          path: `${Url.projects}/${project?.id}`,
        },
        {
          id: 'orderList',
          name: this.translocoService.translateObject('procurementProjects.quotesAndOrders'),
          path: Url.orderList,
        },
        {
          id: 'bomName',
          name: bom.name,
          path: `${Url.bom}/${bom.id}`,
        },
      ];
    })
  );
}
