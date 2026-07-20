import { Injectable } from '@angular/core';
import { WbsTypeClients, WbsLoadSaveService } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { forkJoin } from 'rxjs';
import { EstimateService } from './estimate.service';

@Injectable({ providedIn: 'root' })
export class ProjectEstimateService {
  constructor(
    private readonly estimateService: EstimateService,
    private readonly wbsLoadSave: WbsLoadSaveService
  ) {}

  deleteEstimatesForProject(projectId: string): Promise<string> {
    return new Promise((resolve) => {
      forkJoin({ ess: this.estimateService.get(), whs: this.wbsLoadSave.getWbsHierarchies() }).subscribe(
        ({ ess: ess, whs: whs }) => {
          const list1 = ess.filter((es) => es.projectId === projectId);
          list1.forEach((es) => {
            const list2 = whs.filter((wh) => wh.wbsTypeClient === WbsTypeClients.estimate && wh.clientId === es.id);
            list2.forEach((wh) => {
              this.wbsLoadSave.deleteWbsHierarchy(wh.id);
            });

            this.estimateService.delete(es.id).subscribe(() => {});
          });
          resolve(projectId);
        }
      );
    });
  }
}
