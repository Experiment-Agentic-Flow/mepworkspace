import { TestBed } from '@angular/core/testing';;
import { hot } from 'jasmine-marbles/es6';
import { SharedAnnotationStateService } from './shared-annotations-state.service';
import { of } from 'rxjs';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';


describe('SharedAnnotationStateService', () => {
  beforeEach(() => {
    const licenseFacadeStub = <any>{
      featureWBS$: of(false),
      featureBaseManageWBS$: of(false),
      featureFlagData$: of()
    }
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule
      ],
      providers: [
        SharedAnnotationStateService,
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },

      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(SharedAnnotationStateService);
    expect(subject).toBeTruthy();
  });

  describe('lcFeatures$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_Features: value } });
        const subject = TestBed.inject(SharedAnnotationStateService);
        expect(subject.lcFeatures$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
});
