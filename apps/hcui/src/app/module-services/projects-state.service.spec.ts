import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { ProjectsFeatureStateService } from './projects-state.service';
import { of } from 'rxjs';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { DeleteEstimateForProjectStatus } from '@hcworkspace/hcui/projects/model';

describe('ProjectsFeatureStateService', () => {
  const LicenseFacadeStub = <any>{
    license$: of({
      accountId: '123456',
      sku: 'TEST_SKU',
      uuid: '111',
    }),
  };

  const estimatesFacadeStub = <any>{
    estimatesForProjectStatus$: of(DeleteEstimateForProjectStatus.DeleteAllEstimatesForProjectSuccess),
    deleteAllEstimatesForProject() {},
    clearSelectedEstimate() {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ProjectsFeatureStateService,
        { provide: LicenseFacade, useFactory: () => LicenseFacadeStub },
        { provide: HcuiEstimatesFacade, useFactory: () => estimatesFacadeStub },
      ],
    });
  });

  describe('licenseId$', () => {
    it('should provide the license', () => {
      const subject = TestBed.inject(ProjectsFeatureStateService);
      const emits = [];
      subject.license$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual({
        accountId: '123456',
        sku: 'TEST_SKU',
        uuid: '111',
      });
    });
  });

  describe('deleteAllEstimatesForProject', () => {
    it('Should call estimatesFacade.deleteAllEstimatesForProject', () => {
      const estimatesFacade = TestBed.inject(HcuiEstimatesFacade) as HcuiEstimatesFacade;

      const deleteAllEstimatesSpy = spyOn(estimatesFacade, 'deleteAllEstimatesForProject');
      const subject = TestBed.inject(ProjectsFeatureStateService);

      subject.deleteAllEstimatesForProject('PROJECT_123');

      expect(deleteAllEstimatesSpy).toHaveBeenCalledWith('PROJECT_123');
    });
  });

  describe('estimatesForProjectStatus$', () => {
    it('should return the status of deleting all estimates for a project', () => {
      const subject = TestBed.inject(ProjectsFeatureStateService);
      const emits = [];
      subject.estimatesForProjectStatus$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual(DeleteEstimateForProjectStatus.DeleteAllEstimatesForProjectSuccess);
    });
  });

  describe('clearSelectedEstimate()', () => {
    it('Should call estimatesFacade.clearSelectedEstimate', () => {
      const estimatesFacade = TestBed.inject(HcuiEstimatesFacade) as HcuiEstimatesFacade;

      const clearEstimateSpy = spyOn(estimatesFacade, 'clearSelectedEstimate');
      const subject = TestBed.inject(ProjectsFeatureStateService);

      subject.clearSelectedEstimate();

      expect(clearEstimateSpy).toHaveBeenCalled();
    });
  });

  describe('hasEstimatesWithoutAProject$', () => {
    it('should return the status of if there are any estimates without a projectId assigned', () => {
      const estimatesFacade = TestBed.inject(HcuiEstimatesFacade) as HcuiEstimatesFacade;
      estimatesFacade.hasEstimatesWithoutAProject$ = of(true);
      const subject = TestBed.inject(ProjectsFeatureStateService);
      const emits = [];

      subject.hasEstimatesWithoutAProject$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual(true);
    });
  });

  describe('userId$', () => {
    it('should provide the userId$', () => {
      const subject = TestBed.inject(ProjectsFeatureStateService);
      const emits = [];
      subject.userId$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual('111');
    });
  });
});
