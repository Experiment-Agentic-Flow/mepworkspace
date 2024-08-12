import { TestBed } from '@angular/core/testing';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ApplicationSettingsDataAccessStateService } from './application-settings-data-access-state.service';
import { EMPTY, of } from 'rxjs';
import { environment } from '../../environments/environment';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('ApplicationSettingsDataAccessStateService', () => {
  const customerFacade = <any>{
    customer$: of(),
    sku$: of(),
  };

  const featureFlagsApi = <any>{
    featureFlagData$: of(),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ApplicationSettingsDataAccessStateService,
        { provide: CustomerFacade, useFactory: () => customerFacade },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApi },
      ],
    });
  });

  it('should provide the customerName', () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    customerFacade.customer$ = of(<any>{ accountName: 'Account Name' });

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

  describe('hvacIndustryEnabled$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const featureFlagsApiStub = TestBed.inject(FeatureFlagsApi) as FeatureFlagsApi;
        featureFlagsApiStub.featureFlagData$ = of({ TruEst_HVAC: value } as FeatureToggleData);
        const subject = TestBed.inject(ApplicationSettingsDataAccessStateService);

        const emits = [];
        subject.hvacIndustryEnabled$.subscribe((enabled) => emits.push(enabled));

        expect(emits[0]).toEqual(value);
      })
    );
  });
});
