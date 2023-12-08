import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { HcuiSplitPrimaryDrawingFeatureStateService } from './hcui-split-primary-drawing-feature-state.service';

describe('HcuiSplitPrimaryDrawingFeatureStateService', () => {
  let licenseFacade: LicenseFacade;

  beforeEach(() => {
    licenseFacade = MockService(LicenseFacade, {
      featureFlagData$: EMPTY,
    });

    TestBed.configureTestingModule({
      providers: [{ provide: LicenseFacade, useValue: licenseFacade }],
    });
  });

  it('should be created', () => {
    const service = TestBed.inject(HcuiSplitPrimaryDrawingFeatureStateService);
    expect(service).toBeTruthy();
  });

  describe('isPrimaryDrawingDetachable$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on environment feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureSplitPrimaryDrawing$ = of(value);
        const service = TestBed.inject(HcuiSplitPrimaryDrawingFeatureStateService);

        let result: boolean;
        service.isPrimaryDrawingDetachable$.subscribe((res) => (result = res));

        expect(result).toEqual(value);
      })
    );
  });
});
