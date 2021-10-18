import { TestBed } from '@angular/core/testing';
import { hot } from 'jasmine-marbles/es6';
import { SharedLayerStateService } from './shared-layer-state.service';
import { of } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';

describe('SharedLayerStateService', () => {
  const licenseFacadeStub = <any>{
    featureFlagData$: of(),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SharedLayerStateService, { provide: LicenseFacade, useFactory: () => licenseFacadeStub }],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(SharedLayerStateService);
    expect(subject).toBeTruthy();
  });

  describe('featureLayers$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_Layers: value } });
        const subject = TestBed.inject(SharedLayerStateService);
        expect(subject.featureLayers$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('toggleManageLayerSlider$', () => {
    it('should provide value false by default', () => {
      const subject = TestBed.inject(SharedLayerStateService);
      const results = [];

      subject.toggleManageLayerSlider$.subscribe((value) => {
        results.push(value);
      });

      expect(results.length).toBe(1);
      expect(results[0]).toEqual(false);
    });
  });
});
