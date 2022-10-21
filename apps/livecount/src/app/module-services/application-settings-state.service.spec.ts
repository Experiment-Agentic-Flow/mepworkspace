import { TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';

import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ApplicationSettingsApiService } from './application-settings-state.service';
import { hot } from 'jasmine-marbles';

describe('ApplicationSettingsApiService', () => {
  const customerFacadeStub = <any>{
    selectedCustomer$: EMPTY,
  };

  const licenseFacade = <any>{
    featureFlagData$: of(),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ApplicationSettingsApiService,
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
        { provide: LicenseFacade, useFactory: () => licenseFacade },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(ApplicationSettingsApiService);
    expect(subject).toBeTruthy();
  });

  describe('improveIndustrySelectionEnabled$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_ImproveIndustrySelection: value } });
        const subject = TestBed.inject(ApplicationSettingsApiService);

        expect(subject.improveIndustrySelectionEnabled$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('hvacIndustryEnabled$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_HVAC: value } });
        const subject = TestBed.inject(ApplicationSettingsApiService);

        expect(subject.hvacIndustryEnabled$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
});
