import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { SharedEstimatingGraphicalTakeoffUiStateService } from './shared-estimating-graphical-takeoff-split-canvas-state.service';

describe('SharedEstimatingGraphicalTakeoffUiStateService', () => {
  let licenseFacade: LicenseFacade;

  beforeEach(() => {
    licenseFacade = MockService(LicenseFacade, {
      featureFlagData$: EMPTY,
    });

    TestBed.configureTestingModule({
      providers: [
        { provide: LicenseFacade, useValue: licenseFacade },
      ],
    });
  });

  it('should be created', () => {
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffUiStateService);
    expect(service).toBeTruthy();
  });

  describe('isPrimaryDrawingWindowDetachable$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on environment feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featurePrimaryDrawingWindow$ = of(value);
        const service = TestBed.inject(SharedEstimatingGraphicalTakeoffUiStateService);

        let result: boolean;
        service.isPrimaryDrawingWindowDetachable$.subscribe((res) => (result = res));

        expect(result).toEqual(value);
      })
    );
  });
});
