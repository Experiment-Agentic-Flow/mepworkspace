import { TestBed } from '@angular/core/testing';
import { hot } from 'jasmine-marbles/es6';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { EMPTY } from 'rxjs';
import { SearchFeatureStateService } from './search-feature-state.service';

describe('Service: SearchStateService', () => {
  beforeEach(() => {
    const LicenseFacadeStub = <any>{
      featureFlagData$: EMPTY,
    };

    TestBed.configureTestingModule({
      providers: [
        SearchFeatureStateService,
        { provide: LicenseFacade, useFactory: () => LicenseFacadeStub },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(SearchFeatureStateService);
    expect(subject).toBeTruthy();
  });

  describe('isSearchItemEnabled$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { SX_SearchItemForBoms: value } });
        const subject = TestBed.inject(SearchFeatureStateService);
        expect(subject.isSearchItemEnabled$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
});
