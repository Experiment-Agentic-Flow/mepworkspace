import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { hot } from 'jasmine-marbles';
import { of } from 'rxjs';
import { HcuiDiscoveryNAStateService } from './hcui-discovery-na-state.service';

describe('HcuiDiscoveryNAStateService', () => {
  const licenseFacade = <any>{
    featureFlagData$: of(),
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [HcuiDiscoveryNAStateService, { provide: LicenseFacade, useFactory: () => licenseFacade }],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(HcuiDiscoveryNAStateService);
    expect(subject).toBeTruthy();
  });

  describe('access3DViewer$', () => {
    [true, false].forEach((value) =>
      it('should provide value (${value}) based on CT_Access3DViewer feature flag', () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { CT_Access3DViewer: value } });
        const subject = TestBed.inject(HcuiDiscoveryNAStateService);

        expect(subject.access3DViewer$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
});
