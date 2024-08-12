import { TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';

import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ApplicationSettingsApiService } from './application-settings-state.service';
import { hot } from 'jasmine-marbles';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('ApplicationSettingsApiService', () => {
  const customerFacadeStub = <any>{
    customer$: EMPTY,
  };

  const featureFlagsApi = <any>{
    featureFlagData$: of(),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ApplicationSettingsApiService,
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApi },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(ApplicationSettingsApiService);
    expect(subject).toBeTruthy();
  });

  describe('hvacIndustryEnabled$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const featureFlagsApiStub = TestBed.inject(FeatureFlagsApi) as FeatureFlagsApi;
        featureFlagsApiStub.featureFlagData$ = hot('a', { a: { TruEst_HVAC: value } });
        const subject = TestBed.inject(ApplicationSettingsApiService);

        expect(subject.hvacIndustryEnabled$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
});
