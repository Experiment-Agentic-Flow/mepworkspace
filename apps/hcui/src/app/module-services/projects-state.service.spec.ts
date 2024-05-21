import { TestBed } from '@angular/core/testing';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { DeleteEstimateForProjectStatus } from '@hcworkspace/hcui/projects/model';
import { EMPTY, of } from 'rxjs';
import { ProjectsFeatureStateService } from './projects-state.service';

describe('ProjectsFeatureStateService', () => {
  const LicenseFacadeStub = <any>{
    license$: of({
      accountId: '123456',
      sku: 'TEST_SKU',
      uuid: '111',
    }),
    featureDuplicateEstimate$: EMPTY
  };

  const estimatesFacadeStub = <any>{
    estimatesForProjectStatus$: of(DeleteEstimateForProjectStatus.DeleteAllEstimatesForProjectSuccess),
    deleteAllEstimatesForProject() {},
    clearSelectedEstimate() {},
    createEstimateHubConnection() {},
    disconnectCreateEstimateHub() {}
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

  describe('userId$', () => {
    it('should provide the userId$', () => {
      const subject = TestBed.inject(ProjectsFeatureStateService);
      const emits = [];
      subject.userId$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual('111');
    });
  });

  it('should call estimatesFacade.createEstimateHubConnection', () => {
    const estimatesFacade = TestBed.inject(HcuiEstimatesFacade) as HcuiEstimatesFacade;
    const createEstimateHubConnectionSpy = spyOn(estimatesFacade, 'createEstimateHubConnection');
    const subject = TestBed.inject(ProjectsFeatureStateService);

    const userId = '112';
    subject.createEstimateHubConnection(userId);

    expect(createEstimateHubConnectionSpy).toHaveBeenCalledOnceWith(userId);
  });

  it('should call estimatesFacade.disconnectCreateEstimateHub', () => {
    const estimatesFacade = TestBed.inject(HcuiEstimatesFacade) as HcuiEstimatesFacade;
    const disconnectCreateEstimateHubSpy = spyOn(estimatesFacade, 'disconnectCreateEstimateHub');
    const subject = TestBed.inject(ProjectsFeatureStateService);

    const userId = '112';
    subject.disconnectCreateEstimateHub(userId);

    expect(disconnectCreateEstimateHubSpy).toHaveBeenCalledOnceWith(userId);
  });
});
