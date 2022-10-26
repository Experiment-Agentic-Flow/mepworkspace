import { TestBed } from '@angular/core/testing';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ApplicationSettingsDataAccessStateService } from './application-settings-data-access-state.service';
import { EMPTY, of } from 'rxjs';
import { environment } from '../../environments/environment';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';

describe('ApplicationSettingsDataAccessStateService', () => {
  const customerFacade = <any>{
    selectedCustomer$: of(),
    sku$: of(),
  };

  const licenseFacade = <any>{
    featureFlagData$: of(),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ApplicationSettingsDataAccessStateService,
        { provide: CustomerFacade, useFactory: () => customerFacade },
        { provide: LicenseFacade, useFactory: () => licenseFacade },
      ],
    });
  });

  it('should provide the customerName', () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    customerFacade.selectedCustomer$ = of(<any>{ accountName: 'Account Name' });

    const emits = [];
    const subject = TestBed.inject(ApplicationSettingsDataAccessStateService);
    subject.customerName$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual('Account Name');
  });

  it('should provide an application identifier', () => {
    const emits = [];
    const subject = TestBed.inject(ApplicationSettingsDataAccessStateService);
    subject.applicationId$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(environment.applicationId);
  });

  it('should stub the luckins requirement', () => {
    const subject = TestBed.inject(ApplicationSettingsDataAccessStateService);
    expect(() => subject.createLuckinsCustomer('', '').subscribe()).not.toThrow();
  });

  describe('improveIndustrySelectionEnabled$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = of({ TruEst_ImproveIndustrySelection: value } as FeatureToggleData);
        const subject = TestBed.inject(ApplicationSettingsDataAccessStateService);

        const emits = [];
        subject.improveIndustrySelectionEnabled$.subscribe((enabled) => emits.push(enabled));

        expect(emits[0]).toEqual(value);
      })
    );
  });

  describe('hvacIndustryEnabled$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = of({ TruEst_HVAC: value } as FeatureToggleData);
        const subject = TestBed.inject(ApplicationSettingsDataAccessStateService);

        const emits = [];
        subject.hvacIndustryEnabled$.subscribe((enabled) => emits.push(enabled));

        expect(emits[0]).toEqual(value);
      })
    );
  });
});
