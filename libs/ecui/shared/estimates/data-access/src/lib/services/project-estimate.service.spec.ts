import { of, Subject } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { ProjectEstimateService } from './project-estimate.service';
import { WbsTypeService, WbsTypeClients, WbsLoadSaveServiceStub } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { EstimateService } from './estimate.service';

describe('ProjectEstimateService', () => {
    const pid = 'pid';
    const eid = 'eid';
    const ess = [{ projectId: pid, id: eid }];
    const wts = [{ id: 'wid', wbsTypeClient: WbsTypeClients.estimate, clientId: eid }];

    beforeEach(() => {
        const eStub = <any>{
            get() {
                return of(ess);
            },
            delete(id: string) {
                return of(true);
            },
        };

        TestBed.configureTestingModule({
            providers: [WbsLoadSaveServiceStub.provide(), { provide: EstimateService, useFactory: () => eStub }],
        });
    });

    describe('deleteEstimatesForProject', () => {
        it('should delete related estimates and WBS hierarchies when deleting a project', async () => {
            const service: ProjectEstimateService = TestBed.inject(ProjectEstimateService);
            expect(service).toBeTruthy();

            const result = await service.deleteEstimatesForProject(pid);
            expect(result).toBe(pid);
        });
    });
});
