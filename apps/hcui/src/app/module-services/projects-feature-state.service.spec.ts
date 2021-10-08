import { TestBed } from '@angular/core/testing';
import { CustomerFacade, LicenseFacade, MepLicenseConfig, MepLicenseConfigService } from '@hcworkspace/shared/mep-license/data-access';
import { ProjectsFeatureStateService} from './projects-feature-state.service';
import { of, EMPTY } from 'rxjs';
import { ProjectStatus } from '@hcworkspace/hcui/projects/model';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';

describe('ProjectsFeatureStateService', () => {
  const LicenseFacadeStub = <any>{
    license$: of({
      accountId: '123456',
      sku: "TEST_SKU"
    }),
  };

  const licenseConfigStub: MepLicenseConfig = <any>{
    get licenseURIv2() {
      return '';
    },
    get productSKUs() {
      return [{ sku: 'SUB-TRUEST-12M', product: 'TRUEST' }, { sku: 'SUB-TRIMMET-BR-12M', product: 'TRIMMET' }];
    },
    get trialproductSKUs() {
      return [
        { sku: 'SOF-TRUEST-TRIAL', product: 'TRUEST' },
        { sku: 'SOF-TRIMMET-BR-TRIAL', product: 'TRIMMET' },
        { product: 'TRIMMET1' }
      ];
    }
  };

  const estimatesFacadeStub =  <any>{
    estimatesForProjectStatus$: of(ProjectStatus.DeleteAllEstimatesForProjectSuccess),
    deleteAllEstimatesForProject(){},
    clearSelectedEstimate() {}
  };

  const customerFacadeStub = <any>{
    get sku$() {return EMPTY}
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ProjectsFeatureStateService,
        { provide: LicenseFacade, useFactory: () => LicenseFacadeStub },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: EstimatesFacade,  useFactory: () => estimatesFacadeStub  },
        { provide: MepLicenseConfigService, useFactory: () => licenseConfigStub}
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
        sku: "TEST_SKU"
      });
    });
  });

  describe('isTrialUser$', () => {
    it('should provide true if the sku is SOF-TRUEST-TRIAL', () => {
      const customerFacade = TestBed.inject(CustomerFacade);
      spyOnProperty(customerFacade, 'sku$').and.returnValue(of('SOF-TRUEST-TRIAL'));
      const subject = TestBed.inject(ProjectsFeatureStateService);
      const emits = [];
      subject.isTrialUser$.subscribe((e) => emits.push(e));
      expect(emits[0]).toBeTruthy();
    });

    it('should provide false if the sku is TEST', () => {
      const customerFacade = TestBed.inject(CustomerFacade);
      spyOnProperty(customerFacade, 'sku$').and.returnValue(of('TEST'));
      const subject = TestBed.inject(ProjectsFeatureStateService);
      const emits = [];
      subject.isTrialUser$.subscribe((e) => emits.push(e));
      expect(emits[0]).toBeFalsy();
    });
  });

  describe('deleteAllEstimatesForProject', () => {
    it('Should call estimatesFacade.deleteAllEstimatesForProject', () => {
      const estimatesFacade = TestBed.inject(EstimatesFacade) as EstimatesFacade;

      const deleteAllEstimatesSpy = spyOn(estimatesFacade, 'deleteAllEstimatesForProject');
      const subject = TestBed.inject(ProjectsFeatureStateService);

      subject.deleteAllEstimatesForProject("PROJECT_123");

      expect(deleteAllEstimatesSpy).toHaveBeenCalledWith("PROJECT_123");
    });
  });

  describe('estimatesForProjectStatus$', () => {
    it('should return the status of deleting all estimates for a project', () => {
      const subject = TestBed.inject(ProjectsFeatureStateService);
      const emits = [];
      subject.estimatesForProjectStatus$.subscribe(e => emits.push(e));
      expect(emits[0]).toEqual(ProjectStatus.DeleteAllEstimatesForProjectSuccess);
    });
  });

  describe('clearSelectedEstimate()', () => {
    it('Should call estimatesFacade.clearSelectedEstimate', () => {
      const estimatesFacade = TestBed.inject(EstimatesFacade) as EstimatesFacade;

      const clearEstimateSpy = spyOn(estimatesFacade, 'clearSelectedEstimate');
      const subject = TestBed.inject(ProjectsFeatureStateService);

      subject.clearSelectedEstimate();

      expect(clearEstimateSpy).toHaveBeenCalled();
    });
  });

  describe('hasEstimatesWithoutAProject$', () => {
    it('should return the status of if there are any estimates without a projectId assigned', () => {
      const estimatesFacade = TestBed.inject(EstimatesFacade) as EstimatesFacade;
      estimatesFacade.hasEstimatesWithoutAProject$ = of(true);
      const subject = TestBed.inject(ProjectsFeatureStateService);
      const emits = [];

      subject.hasEstimatesWithoutAProject$.subscribe(e => emits.push(e));

      expect(emits[0]).toEqual(true);
    });
  });
});
