import { TestBed } from '@angular/core/testing';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ApplicationSettingsDataAccessStateService } from './application-settings-data-access-state.service';
import { EMPTY, of } from 'rxjs';
import { hot } from 'jasmine-marbles';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('ApplicationSettingsDataAccessStateService', () => {
  const featureFlagsApi = <any>{
    featureFlagData$: EMPTY,
  };

  const customerFacade = <any>{
    customer$: of(),
    sku$: of(),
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

  describe('customer$', () => {
    it('should set "customerName" to value of "accountName" on customer facade', () => {
      const customerFacade = TestBed.inject(CustomerFacade);
      customerFacade.customer$ = of(<any>{ accountName: 'Account Name' });

      const emits = [];
      const subject = TestBed.inject(ApplicationSettingsDataAccessStateService);
      subject.customerName$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual('Account Name');
    });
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
