import { TestBed } from '@angular/core/testing';
import { hot } from 'jasmine-marbles/es6';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { EMPTY, of } from 'rxjs';
import { ManageContractorsStateService } from './manage-contractors-state.service';

describe('Service: ManageContractorsStateService', () => {
  beforeEach(() => {
    const LicenseFacadeStub = <any>{
      featureFlagData$: EMPTY,
    };

    TestBed.configureTestingModule({
      providers: [
        ManageContractorsStateService,
        { provide: LicenseFacade, useFactory: () => LicenseFacadeStub },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ManageContractorsStateService);
    expect(subject).toBeTruthy();
  });

  describe('isDistributorPortalEnabled$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { SX_DistributorPortal: value } });
        const subject = TestBed.inject(ManageContractorsStateService);
        expect(subject.isDistributorPortalEnabled$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
});
