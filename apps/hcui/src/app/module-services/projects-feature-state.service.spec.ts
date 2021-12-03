import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { ProjectsHcuiFeatureStateService} from './projects-feature-state.service';
import { of } from 'rxjs';
import { ProjectStatus } from '@hcworkspace/hcui/projects/model';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';

describe('ProjectsFeatureStateService', () => {
  const LicenseFacadeStub = <any>{
    license$: of({
      accountId: '123456',
      sku: "TEST_SKU"
    }),
  };

  const estimatesFacadeStub =  <any>{
    estimatesForProjectStatus$: of(ProjectStatus.DeleteAllEstimatesForProjectSuccess),
    deleteAllEstimatesForProject(){},
    clearSelectedEstimate() {}
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ProjectsHcuiFeatureStateService,
        { provide: LicenseFacade, useFactory: () => LicenseFacadeStub },
        { provide: HcuiEstimatesFacade,  useFactory: () => estimatesFacadeStub  },
      ],
    });
  });

  describe('licenseId$', () => {
    it('should provide the license', () => {
      const subject = TestBed.inject(ProjectsHcuiFeatureStateService);
      const emits = [];
      subject.license$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual({
        accountId: '123456',
        sku: "TEST_SKU"
      });
    });
  });

  describe('deleteAllEstimatesForProject', () => {
    it('Should call estimatesFacade.deleteAllEstimatesForProject', () => {
      const estimatesFacade = TestBed.inject(HcuiEstimatesFacade) as HcuiEstimatesFacade;

      const deleteAllEstimatesSpy = spyOn(estimatesFacade, 'deleteAllEstimatesForProject');
      const subject = TestBed.inject(ProjectsHcuiFeatureStateService);

      subject.deleteAllEstimatesForProject("PROJECT_123");

      expect(deleteAllEstimatesSpy).toHaveBeenCalledWith("PROJECT_123");
    });
  });

  describe('estimatesForProjectStatus$', () => {
    it('should return the status of deleting all estimates for a project', () => {
      const subject = TestBed.inject(ProjectsHcuiFeatureStateService);
      const emits = [];
      subject.estimatesForProjectStatus$.subscribe(e => emits.push(e));
      expect(emits[0]).toEqual(ProjectStatus.DeleteAllEstimatesForProjectSuccess);
    });
  });

  describe('clearSelectedEstimate()', () => {
    it('Should call estimatesFacade.clearSelectedEstimate', () => {
      const estimatesFacade = TestBed.inject(HcuiEstimatesFacade) as HcuiEstimatesFacade;

      const clearEstimateSpy = spyOn(estimatesFacade, 'clearSelectedEstimate');
      const subject = TestBed.inject(ProjectsHcuiFeatureStateService);

      subject.clearSelectedEstimate();

      expect(clearEstimateSpy).toHaveBeenCalled();
    });
  });

  describe('hasEstimatesWithoutAProject$', () => {
    it('should return the status of if there are any estimates without a projectId assigned', () => {
      const estimatesFacade = TestBed.inject(HcuiEstimatesFacade) as HcuiEstimatesFacade;
      estimatesFacade.hasEstimatesWithoutAProject$ = of(true);
      const subject = TestBed.inject(ProjectsHcuiFeatureStateService);
      const emits = [];

      subject.hasEstimatesWithoutAProject$.subscribe(e => emits.push(e));

      expect(emits[0]).toEqual(true);
    });
  });
});
