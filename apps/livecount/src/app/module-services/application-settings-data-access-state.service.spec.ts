import { TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';
import { cold } from 'jasmine-marbles';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettingsDataAccessStateService } from './application-settings-data-access-state.service';
import { hot } from 'jasmine-marbles';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('ApplicationSettingsDataAccessStateService', () => {
  const featureFlagsApi = <any>{
    flagsLoaded$: of(),
    license$: of(),
    featureFlagData$: of(),
    isCHLicenseFlag$: of(),
  };
  const applicationSettingsFacade = <any>{
    companyIndustry$: of(),
  };
  const customerFacadeStub = <any>{
    sku$: EMPTY,
    customer$: EMPTY,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ApplicationSettingsDataAccessStateService,
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApi },
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacade },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
      ],
    });
  });

  it('should set companyName to the name of the customer', () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    customerFacade.customer$ = cold('a', { a: { accountName: 'test' } });

    const subject = TestBed.inject(ApplicationSettingsDataAccessStateService);

    expect(subject.customerName$).toBeObservable(cold('a', { a: 'test' }));
  });

  describe('hvacIndustryEnabled$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const featureFlagsApiStub = TestBed.inject(FeatureFlagsApi) as FeatureFlagsApi;
        featureFlagsApiStub.featureFlagData$ = hot('a', { a: { TruEst_HVAC: value } });
        const subject = TestBed.inject(ApplicationSettingsDataAccessStateService);

        expect(subject.hvacIndustryEnabled$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
});
