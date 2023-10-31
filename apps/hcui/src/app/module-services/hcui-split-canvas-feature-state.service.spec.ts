import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { HcuiSplitCanvasFeatureStateService } from './hcui-split-canvas-feature-state.service';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';

describe('HcuiSplitCanvasFeatureStateService', () => {
  let licenseFacade: LicenseFacade;
  let drawingsFacade: DrawingsFacade;

  beforeEach(() => {
    licenseFacade = MockService(LicenseFacade, {
      featureFlagData$: EMPTY,
    });
    drawingsFacade = MockService(DrawingsFacade, {
      selectedDrawing$: EMPTY,
    });

    TestBed.configureTestingModule({
      providers: [
        { provide: LicenseFacade, useValue: licenseFacade },
        { provide: DrawingsFacade, useValue: drawingsFacade },
      ],
    });
  });

  it('should be created', () => {
    const service = TestBed.inject(HcuiSplitCanvasFeatureStateService);
    expect(service).toBeTruthy();
  });

  describe('isPrimaryDrawingWindowDetachable$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on environment feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featurePrimaryDrawingWindow$ = of(value);
        const service = TestBed.inject(HcuiSplitCanvasFeatureStateService);

        let result: boolean;
        service.isPrimaryDrawingWindowDetachable$.subscribe((res) => (result = res));

        expect(result).toEqual(value);
      })
    );
  });

  describe('activeDrawingId$', () => {
    it(`should set activeDrawingId value`, () => {
      const drawingsFacadeStub = TestBed.inject(DrawingsFacade);
      const expectedValue = '2fdcn33947575';
      drawingsFacadeStub.selectedDrawing$ = of({id: expectedValue } as Drawing);
      const service = TestBed.inject(HcuiSplitCanvasFeatureStateService);

      let result: string;
      service.activeDrawingId$.subscribe((res) => (result = res));

      expect(result).toEqual(expectedValue);
    });
  });
});
