import { of, Subject } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { ProjectEstimateService } from './project-estimate.service';
import { WbsTypeService, WbsTypeClients } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { EstimateService } from './estimate.service';

describe('ProjectEstimateService', () => {
    const pid = 'pid';
    const eid = 'eid';
    const ess = [{projectId: pid, id: eid}];
    const wts = [{id: 'wid', wbsTypeClient: WbsTypeClients.estimate, clientId: eid}];

    beforeEach(() => {
        const wStub = <any>{
            getWbsTypes() { return of(wts); },
            delete(id: string) { return of(true); }
        };
        
        const eStub = <any>{
            get() { return of(ess); },
            delete(id: string) { return of(true); }
        };

        TestBed.configureTestingModule({
            providers: [
                { provide: WbsTypeService, useFactory: () => wStub },
                { provide: EstimateService, useFactory: () => eStub }   
            ]
        })
    });

    it('should work', async () => {
        const service: ProjectEstimateService = TestBed.inject(ProjectEstimateService);
        expect(service).toBeTruthy();

        const result = await service.deleteEstimatesForProject(pid);
        expect(result).toBe(pid);
    });
});