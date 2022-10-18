import { Injectable } from '@angular/core';
import { WbsTypeClients, WbsTypeService } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { forkJoin } from 'rxjs';
import { EstimateService } from './estimate.service';

@Injectable({providedIn: 'root'})
export class ProjectEstimateService {
    constructor(private readonly estimateService: EstimateService,
        private readonly wbsTypeService: WbsTypeService) {}

    deleteEstimatesForProject(projectId: string): Promise<string> {
        return new Promise(resolve => {
            forkJoin(
                [this.estimateService.get(), this.wbsTypeService.getWbsTypes()]
            )
            .subscribe(([ess, wts]) => {
                const list1 = ess.filter(es => es.projectId === projectId);
                list1.forEach(es => {
                    const list2 = wts.filter(wt => wt.wbsTypeClient === WbsTypeClients.estimate && wt.clientId === es.id);
                    list2.forEach(wt => {
                        this.wbsTypeService
                        .delete(wt.id)
                        .subscribe(
                            () => {}
                            //,err1 => console.log(`Error deleting WbsType: pid=${projectId}, eid=${es.id}, wid=${wt.id}`, err1)
                        )
                    });
    
                    this.estimateService
                    .delete(es.id)
                    .subscribe(
                        () => {}
                        //,err2 => console.log(`Error deleting estimate: pid=${projectId}, eid=${es.id}`, err2)
                    )
                });
                resolve(projectId);
            });
        });
    }
}