import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { hot } from 'jasmine-marbles';
import { of } from 'rxjs';

import { ContentProvidersStateService } from './content-providers-state.service';

describe('ContentProvidersStateService', () => {
  const licenseFacade = <any>{
    featureFlagData$: of(),
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ContentProvidersStateService, { provide: LicenseFacade, useFactory: () => licenseFacade }],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ContentProvidersStateService);
    expect(subject).toBeTruthy();
  });

  describe('isSplitPriceLaborEnabled$', () => {
    [true, false].forEach((value) =>
      it('should provide value (${value}) based on TruEst_DEV_PriceLabourUnit feature flag', () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_DEV_PriceLabourUnit: value } });
        const subject = TestBed.inject(ContentProvidersStateService);

        expect(subject.isSplitPriceLaborEnabled$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
});
