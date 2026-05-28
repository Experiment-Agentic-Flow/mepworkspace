import { of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { ProjectEstimateService } from './project-estimate.service';
import { WbsTypeClients, WbsLoadSaveService, WbsLoadSaveServiceStub } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { EstimateService } from './estimate.service';

describe('ProjectEstimateService', () => {
  const pid = 'pid';
  const eid = 'eid';
  const wbsId = 'wid';
  const ess = [{ projectId: pid, id: eid }];
  const wts = [{ id: wbsId, wbsTypeClient: WbsTypeClients.estimate, clientId: eid }];

  let estimateServiceSpy: jasmine.SpyObj<EstimateService>;
  let wbsLoadSaveStub: WbsLoadSaveServiceStub;

  beforeEach(() => {
    estimateServiceSpy = jasmine.createSpyObj<EstimateService>('EstimateService', ['get', 'delete']);
    estimateServiceSpy.get.and.returnValue(of(ess as any));
    estimateServiceSpy.delete.and.returnValue(of(true));

    wbsLoadSaveStub = new WbsLoadSaveServiceStub();
    spyOn(wbsLoadSaveStub, 'getWbsHierarchies').and.returnValue(of(wts));
    spyOn(wbsLoadSaveStub, 'deleteWbsHierarchy');

    TestBed.configureTestingModule({
      providers: [
        { provide: WbsLoadSaveService, useValue: wbsLoadSaveStub },
        { provide: EstimateService, useValue: estimateServiceSpy },
      ],
    });
  });

  describe('deleteEstimatesForProject', () => {
    it('should return the project id when deletion completes', async () => {
      const service = TestBed.inject(ProjectEstimateService);

      const result = await service.deleteEstimatesForProject(pid);

      expect(result).toBe(pid);
    });

    it('should delete matching estimates and their WBS hierarchies when project has estimates', async () => {
      const service = TestBed.inject(ProjectEstimateService);

      await service.deleteEstimatesForProject(pid);

      expect(estimateServiceSpy.delete).toHaveBeenCalledWith(eid);
      expect(estimateServiceSpy.delete).toHaveBeenCalledTimes(1);
      expect(wbsLoadSaveStub.deleteWbsHierarchy).toHaveBeenCalledTimes(1);
    });

    it('should not delete any estimates or WBS hierarchies when no estimates match the project id', async () => {
      estimateServiceSpy.get.and.returnValue(of([{ projectId: 'other-pid', id: 'other-eid' }] as any));
      const service = TestBed.inject(ProjectEstimateService);

      const result = await service.deleteEstimatesForProject(pid);

      expect(result).toBe(pid);
      expect(estimateServiceSpy.delete).not.toHaveBeenCalled();
      expect(wbsLoadSaveStub.deleteWbsHierarchy).not.toHaveBeenCalled();
    });

    it('should delete all estimates matching the project id when multiple estimates exist', async () => {
      const eid2 = 'eid2';
      const wbsId2 = 'wid2';
      estimateServiceSpy.get.and.returnValue(of([
        { projectId: pid, id: eid },
        { projectId: pid, id: eid2 },
        { projectId: 'other-pid', id: 'other-eid' },
      ] as any));
      (wbsLoadSaveStub.getWbsHierarchies as jasmine.Spy).and.returnValue(of([
        { id: wbsId, wbsTypeClient: WbsTypeClients.estimate, clientId: eid },
        { id: wbsId2, wbsTypeClient: WbsTypeClients.estimate, clientId: eid2 },
      ]));
      const service = TestBed.inject(ProjectEstimateService);

      const result = await service.deleteEstimatesForProject(pid);

      expect(result).toBe(pid);
      expect(estimateServiceSpy.delete).toHaveBeenCalledWith(eid);
      expect(estimateServiceSpy.delete).toHaveBeenCalledWith(eid2);
      expect(estimateServiceSpy.delete).toHaveBeenCalledTimes(2);
      expect(wbsLoadSaveStub.deleteWbsHierarchy).toHaveBeenCalledTimes(2);
    });
  });
});
