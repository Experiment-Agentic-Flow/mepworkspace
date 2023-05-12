import { TestBed } from '@angular/core/testing';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { environment } from '../../environments/environment';
import { SharedCanvasFrameworkFeatureStateService } from './shared-canvas-framework-feature-state.service';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';

describe('SharedCanvasFrameworkFeatureStateService', () => {
  let licenseFacade: Partial<LicenseFacade>;
  let drawingsFacade: DrawingsFacade;

  beforeEach(() => {
    licenseFacade = {
      featureFlagData$: of(),
    };

    const sharedGraphicalTakeoffSettingsStateService = <any>{
      userSettings$: of(''),
    };

    drawingsFacade = Object.assign(MockService(DrawingsFacade), {
      selectedDrawing$: of(),
    });

    TestBed.configureTestingModule({
      providers: [
        SharedCanvasFrameworkFeatureStateService,
        { provide: LicenseFacade, useFactory: () => licenseFacade },
        {
          provide: SharedGraphicalTakeoffSettingsStateService,
          useFactory: () => sharedGraphicalTakeoffSettingsStateService,
        },
        { provide: DrawingsFacade, useFactory: () => drawingsFacade },
      ],
    });
  });

  describe('enableMergeSplitAnnotations$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        environment.features.mergeSplit = false;
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_MergeSplitAnnotations: value } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.enableMergeSplitAnnotations$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('enableManualCountTool$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        environment.features.manualCountTool = false;
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_ManualCountAnnotation: value } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.enableManualCountTool$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
  describe('enableLengthTool$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        environment.features.lengthTool = false;
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_LengthAnnotation: value } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.enableLengthTool$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
  describe('enableAutoCountTool$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_AutoCount: value } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.enableAutoCountTool$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
  describe('enableAreaTool$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        environment.features.areaTool = false;
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_AreaAnnotation: value } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.enableAreaTool$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
  describe('enableLegend$', () => {
    [true].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_DrawingLegend: value } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.enableLegend$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
  describe('enableAddersElevation$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_AddersElevation: value } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.enableAddersElevation$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
  describe('enableMultiPageRuns$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        environment.features.multiPageRuns = false;
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_MultiPageRuns: value } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.enableMultiPageRuns$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  it('should call the nextDrawing on the DrawingsFacade when selectNextDrawing is called', () => {
    const facadeSpy = spyOn(drawingsFacade, 'nextDrawing');
    const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);

    subject.selectNextDrawing();

    expect(facadeSpy).toHaveBeenCalledTimes(1);
  });

  it('should call the previousDrawing on the DrawingsFacade when selectPreviousDrawing is called', () => {
    const facadeSpy = spyOn(drawingsFacade, 'previousDrawing');
    const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);

    subject.selectPreviousDrawing();

    expect(facadeSpy).toHaveBeenCalledTimes(1);
  });

  it('should call the selectPreviouslySelectedDrawing on the DrawingsFacade when selectPreviouslySelectedDrawing is called', () => {
    const facadeSpy = spyOn(drawingsFacade, 'selectPreviouslySelectedDrawing');
    const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);

    subject.selectPreviouslySelectedDrawing();

    expect(facadeSpy).toHaveBeenCalledTimes(1);
  });

  it('should call the selectNextSelectedDrawing on the DrawingsFacade when selectNextSelectedDrawing is called', () => {
    const facadeSpy = spyOn(drawingsFacade, 'selectNextSelectedDrawing');
    const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);

    subject.selectNextSelectedDrawing();

    expect(facadeSpy).toHaveBeenCalledTimes(1);
  });

  it('linkAnnotationGroup should throw', () => {
    const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
    expect(() => {
      subject.linkAnnotationGroup();
    }).toThrow();
  });

  describe('featureMeasurementSummary$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_MeasurementSummary: value } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.featureMeasurementSummary$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
});
