import { TestBed } from '@angular/core/testing';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { CanvasStyle } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { CanvasStyleMapper } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { Count, MatchSelection } from '@hcworkspace/shared/estimating/autocount/model';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade, DrawingsService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing, DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import {
  KeyboardShortcuts,
  PolarSettings,
  SegmentLengths,
} from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { take } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { SharedEstimatingGraphicalTakeoffFeatureStateService } from './shared-estimating-graphical-takeoff-feature-state.service';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';

describe('SharedEstimatingGraphicalTakeoffFeatureStateService', () => {
  let annotationsFacade: AnnotationsFacade;
  let autocountFacade: AutocountFacade;
  let canvasStyleMapper: CanvasStyleMapper;
  let drawingsFacade: DrawingsFacade;
  let estimatesFacade: EstimatesFacade;
  let layersFacade: LayersFacade;
  let stylesFacade: StylesFacade;
  let licenseFacade: LicenseFacade;
  let sharedGraphicalTakeoffSettingsStateService: SharedGraphicalTakeoffSettingsStateService;
  let drawingsService: DrawingsService;

  beforeEach(() => {
    annotationsFacade = MockService(AnnotationsFacade);
    spyOnAllFunctions(annotationsFacade);

    autocountFacade = MockService(AutocountFacade);

    canvasStyleMapper = MockService(CanvasStyleMapper);
    spyOnAllFunctions(canvasStyleMapper);

    drawingsFacade = MockService(DrawingsFacade, {
      activeDrawingScale$: EMPTY,
      drawingsListFilterText$: EMPTY,
      selectedDrawing$: EMPTY,
      currentDrawings$: EMPTY,
    });
    spyOnAllFunctions(drawingsFacade);

    estimatesFacade = MockService(EstimatesFacade);

    layersFacade = MockService(LayersFacade, {
      setActiveLayer: () => {},
    });
    spyOnAllFunctions(layersFacade);

    stylesFacade = MockService(StylesFacade);
    spyOnAllFunctions(stylesFacade);

    licenseFacade = MockService(LicenseFacade, {
      featureFlagData$: EMPTY,
    });

    sharedGraphicalTakeoffSettingsStateService = MockService(SharedGraphicalTakeoffSettingsStateService, {
      userSettings$: of(),
    });

    drawingsService = MockService(DrawingsService);

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: AutocountFacade, useValue: autocountFacade },
        { provide: CanvasStyleMapper, useValue: canvasStyleMapper },
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: HcuiEstimatesFacade, useValue: estimatesFacade },
        { provide: LayersFacade, useValue: layersFacade },
        { provide: StylesFacade, useValue: stylesFacade },
        { provide: LicenseFacade, useValue: licenseFacade },
        {
          provide: SharedGraphicalTakeoffSettingsStateService,
          useValue: sharedGraphicalTakeoffSettingsStateService,
        },
        { provide: DrawingsService, useValue: drawingsService },
      ],
    });
  });

  it('should be created', () => {
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
    expect(service).toBeTruthy();
  });

  describe('setScaleOnDrawing', () => {
    it('should call drawingsFacade.editDrawingScale if scale and active drawing are truthy', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      service.setScaleOnDrawing(
        { id: 'ScaleId' } as Scale,
        { id: 'activeDrawId', scaleId: 'activeDrawScaleId' } as Drawing
      );

      expect(drawingsFacade.editDrawingScale).toHaveBeenCalledWith(
        'activeDrawId',
        { id: 'ScaleId' } as Scale,
        'activeDrawScaleId'
      );
    });

    it('should not call drawingsFacade.editDrawingScale if scale is falsy and activeDrawing is Truthy', () => {
      const drawingFacadeStub = TestBed.inject(DrawingsFacade);
      drawingFacadeStub.editDrawingScale = () => {};

      const editDrawingScaleSpy = spyOn(drawingFacadeStub, 'editDrawingScale');
      const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      service.setScaleOnDrawing(undefined, { id: 'activeDrawId' } as Drawing);

      expect(editDrawingScaleSpy).not.toHaveBeenCalled();
    });
  });

  it('selectNextDrawing should select next drawing via drawingsFacade', () => {
    const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

    subject.selectNextDrawing();

    expect(drawingsFacade.nextDrawing).toHaveBeenCalled();
  });

  it('selectPreviousDrawing should select previous drawing via drawingsFacade', () => {
    const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

    subject.selectPreviousDrawing();

    expect(drawingsFacade.previousDrawing).toHaveBeenCalled();
  });

  it('selectPreviouslySelectedDrawing should select previously selected drawing via drawingsFacade', () => {
    const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

    subject.selectPreviouslySelectedDrawing();

    expect(drawingsFacade.selectPreviouslySelectedDrawing).toHaveBeenCalled();
  });

  it('selectNextSelectedDrawing should select next selected drawing via drawingsFacade', () => {
    const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

    subject.selectNextSelectedDrawing();

    expect(drawingsFacade.selectNextSelectedDrawing).toHaveBeenCalled();
  });

  it('should call loadAllScales on the drawingsFacade', () => {
    const drawingFacadeStub = TestBed.inject(DrawingsFacade);
    drawingFacadeStub.loadAllScales = () => {};

    const facadeSpy = spyOn(drawingFacadeStub, 'loadAllScales');
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

    service.loadAllScales();

    expect(facadeSpy).toHaveBeenCalled();
  });

  it('should call selectDrawing on the drawingsFacade when selectDrawing is called', () => {
    const drawingFacadeStub = TestBed.inject(DrawingsFacade);
    drawingFacadeStub.selectDrawing = () => {};

    const facadeSpy = spyOn(drawingFacadeStub, 'selectDrawing');
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

    service.selectDrawing('test');

    expect(facadeSpy).toHaveBeenCalledOnceWith('test');
  });

  it('setActiveLayer should set active layer via layersFacade', () => {
    const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

    subject.setActiveLayer('test');

    expect(layersFacade.setActiveLayer).toHaveBeenCalledWith('test');
  });

  it('setActiveStyle should set active style via stylesFacade', () => {
    const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

    subject.setActiveStyle('test');

    expect(stylesFacade.setActiveStyle).toHaveBeenCalledWith('test');
  });

  it('Should call canDeleteLinkedAnnotations to toBeFalsy', () => {
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
    service.canDeleteLinkedAnnotations();

    expect(service.canDeleteLinkedAnnotations()).toBeFalsy();
  });

  describe('enableAddersElevation$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        environment.features.addersElevation = false;
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_AddersElevation: value } });

        const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

        expect(service.enableAddersElevation$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('enableAreaTool$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
        environment.features.areaTool = false;
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_AreaAnnotation: value } });
        const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
        expect(subject.enableAreaTool$).toBeObservable(hot('a', { a: value }));
      })
    );

    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on environment feature flag`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
        environment.features.areaTool = value;
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_AreaAnnotation: false } });
        const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
        expect(subject.enableAreaTool$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('enableAutoCountTool$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_AutoCount: value } });
        const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
        expect(subject.enableAutoCountTool$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('enableAutomateTakeoffTool$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_2DCanvas_AutomateTakeoff: value } });
        const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
        expect(subject.enableAutomateTakeoffTool$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('enableDebugTool$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacade.featureFlagData$ = hot('a', { a: { LC_DebugTools: value } });
        const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
        expect(subject.enableDebugTool$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('enableLengthTool$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        environment.features.lengthTool = false;
        const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_LengthAnnotation: value } });
        const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
        expect(subject.enableLengthTool$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('enableManualCountTool$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
        environment.features.manualCountTool = false;
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_ManualCountAnnotation: value } });
        const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
        expect(subject.enableManualCountTool$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('enableLegend$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
        environment.features.drawingLegend = false;
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_DrawingLegend: value } });
        const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
        expect(subject.enableLegend$).toBeObservable(hot('a', { a: value }));
      })
    );

    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on environment feature flag`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
        environment.features.drawingLegend = value;
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_DrawingLegend: false } });
        const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
        expect(subject.enableLegend$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('enableMergeSplitAnnotations$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
        environment.features.mergeSplit = false;
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_MergeSplitAnnotations: value } });
        const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
        expect(subject.enableMergeSplitAnnotations$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('enableMultiPageRuns$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        environment.features.multiPageRuns = false;
        const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_MultiPageRuns: value } });
        const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
        expect(subject.enableMultiPageRuns$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('enableOrganizeDrawings$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        environment.features.organizeDrawings = false;
        const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_OrganizeDrawings: value } });
        const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
        expect(subject.enableOrganizeDrawings$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('featureMeasurementSummary$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_MeasurementSummary: value } });
        const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
        expect(subject.featureMeasurementSummary$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('keyboardShortcuts$', () => {
    it('should emit keyboard shortcuts from user settings', (done) => {
      sharedGraphicalTakeoffSettingsStateService.userSettings$ = of({
        keyboardShortcuts: { pan: 'p' } as KeyboardShortcuts,
      });

      TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService)
        .keyboardShortcuts$.pipe(take(1))
        .subscribe((keyboardShortcuts) => {
          expect(keyboardShortcuts).toEqual({ pan: 'p' } as KeyboardShortcuts);
          done();
        });
    });

    it('should emit undefined if user settings are not defined', (done) => {
      sharedGraphicalTakeoffSettingsStateService.userSettings$ = of(undefined);

      TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService)
        .keyboardShortcuts$.pipe(take(1))
        .subscribe((keyboardShortcuts) => {
          expect(keyboardShortcuts).toEqual(undefined);
          done();
        });
    });
  });

  describe('polarSettings$', () => {
    it('should emit polar settings from canvas user settings', (done) => {
      sharedGraphicalTakeoffSettingsStateService.userSettings$ = of({
        canvasSettings: {
          polarSettings: { polarCountEnabled: true } as PolarSettings,
        },
      });

      TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService)
        .polarSettings$.pipe(take(1))
        .subscribe((polarSettings) => {
          expect(polarSettings).toEqual({ polarCountEnabled: true } as PolarSettings);
          done();
        });
    });

    it('should emit undefined if canvas user settings are not defined', (done) => {
      sharedGraphicalTakeoffSettingsStateService.userSettings$ = of({});

      TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService)
        .polarSettings$.pipe(take(1))
        .subscribe((polarSettings) => {
          expect(polarSettings).toEqual(undefined);
          done();
        });
    });
  });

  describe('showSegmentLength$', () => {
    it('should emit true if canvas settings enable this and active drawing is scaled', (done) => {
      sharedGraphicalTakeoffSettingsStateService.userSettings$ = of({
        canvasSettings: {
          showSegmentLength: SegmentLengths.showWhenSelected,
        },
      });
      drawingsFacade.selectedDrawing$ = of({ scale: { scaleType: ScaleType.Imperial } } as Drawing);

      TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService)
        .showSegmentLength$.pipe(take(1))
        .subscribe((showSegmentLength) => {
          expect(showSegmentLength).toBeTrue();
          done();
        });
    });

    it('should emit false if canvas settings enable this but active drawing is not scaled', (done) => {
      sharedGraphicalTakeoffSettingsStateService.userSettings$ = of({
        canvasSettings: {
          showSegmentLength: SegmentLengths.showWhenSelected,
        },
      });
      drawingsFacade.selectedDrawing$ = of({ scale: { scaleType: ScaleType.NoScale } } as Drawing);

      TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService)
        .showSegmentLength$.pipe(take(1))
        .subscribe((showSegmentLength) => {
          expect(showSegmentLength).toBeFalse();
          done();
        });
    });

    it('should emit false if user settings are not defined', (done) => {
      sharedGraphicalTakeoffSettingsStateService.userSettings$ = of(undefined);
      drawingsFacade.selectedDrawing$ = of({ scale: { scaleType: ScaleType.Imperial } } as Drawing);

      TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService)
        .showSegmentLength$.pipe(take(1))
        .subscribe((showSegmentLength) => {
          expect(showSegmentLength).toBeFalse();
          done();
        });
    });
  });

  describe('currentDrawings$', () => {
    it('should emit current drawings', (done) => {
      drawingsFacade.currentDrawings$ = of(<Drawing[]>[{ id: 'drawing-id-1' }]);

      TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService)
        .currentDrawings$.pipe(take(1))
        .subscribe((currentDrawings) => {
          expect(currentDrawings).toEqual(<Drawing[]>[{ id: 'drawing-id-1' }]);
          done();
        });
    });
  });

  describe('selectedOrDefaultStyle$', () => {
    it('should return mapped canvas style with layer id', (done) => {
      const style = { id: 'test-style-id', fillColor: 'pink' } as Style;
      stylesFacade.activeStyle$ = of(style);
      layersFacade.activeLayerId$ = of('test-layer-id');
      const canvasStyle = { baseFill: 'pink' } as CanvasStyle;
      (canvasStyleMapper.mapToCanvasProperties as jasmine.Spy).and.returnValue(canvasStyle);

      TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService)
        .selectedOrDefaultStyle$.pipe(take(1))
        .subscribe((selectedOrDefaultStyle) => {
          expect(canvasStyleMapper.mapToCanvasProperties).toHaveBeenCalledWith(style);
          expect(selectedOrDefaultStyle).toEqual({
            baseFill: 'pink',
            layerId: 'test-layer-id',
          } as CanvasStyle & { layerId: string });
          done();
        });
    });
  });

  it('should call saveCalibratedDrawingScale on the drawingsFacade when saveCalibratedDrawingScale is called', () => {
    const drawingFacadeStub = TestBed.inject(DrawingsFacade);
    drawingFacadeStub.saveCalibratedDrawingScale = () => {};

    const facadeSpy = spyOn(drawingFacadeStub, 'saveCalibratedDrawingScale');
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

    service.saveCalibratedDrawingScale(<any>{});

    expect(facadeSpy).toHaveBeenCalled();
  });

  describe('featureSaveOverlays$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_SaveOverlays: value } });
        const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

        expect(service.featureSaveOverlays$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('featureOverlaySettings$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_OverlaySettings: value } });
        const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

        expect(service.featureOverlaySettings$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('autoRenameDrawingEnabled$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureDevAutoRenameDrawing$ = of(value);
        const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
        let result: boolean;
        service.autoRenameDrawingEnabled$.subscribe((res) => (result = res));
        expect(result).toEqual(value);
      })
    );
  });

  describe('AutocountFacade', () => {
    it('should call the setSelectedSearchId on the AutocountFacade when setSelectedSearchId is called', () => {
      const autocountFacadeStub = TestBed.inject(AutocountFacade);
      const facadeSpy = spyOn(autocountFacadeStub, 'setSelectedSearchId');
      const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      service.setSelectedSearchId('searchId');

      expect(facadeSpy).toHaveBeenCalledWith('searchId');
    });

    it('should call the updateSelectedMatches on the AutocountFacade when updateSelectedMatches is called', () => {
      const autocountFacadeStub = TestBed.inject(AutocountFacade);
      const facadeSpy = spyOn(autocountFacadeStub, 'updateSelectedMatches');
      const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      const selectedMatches: MatchSelection[] = [
        {
          searchId: 'search-Id1',
          className: 'match1',
          selected: false,
        },
      ];

      service.updateSelectedMatches(selectedMatches);

      expect(facadeSpy).toHaveBeenCalledWith(selectedMatches);
    });

    it('should call the updateCounts on the AutocountFacade when updateCounts is called', () => {
      const autocountFacadeStub = TestBed.inject(AutocountFacade);
      const facadeSpy = spyOn(autocountFacadeStub, 'updateCounts');
      const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      const counts: Count[] = [];

      service.updateCounts('_test_', counts);

      expect(facadeSpy).toHaveBeenCalledWith('_test_', counts);
    });
  });

  it('should set selectedEstimate$ with then selectedEstimate$ from EstimatesFacade', () => {
    const estimate: Estimate = <any>{
      id: 'id',
      name: 'name',
    };
    const estimatesFacadeStub = TestBed.inject(HcuiEstimatesFacade);
    estimatesFacadeStub.selectedEstimate$ = of(estimate);

    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

    const emit = [];
    service.selectedEstimate$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(estimate);
  });

  it('Should call update and updateCurrentAdderOrElevationValue drawing through the annotations facade', () => {
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

    service.updateCurrentAdderOrElevationValue(123);

    expect(annotationsFacade.updateCurrentAdderOrElevationValue).toHaveBeenCalledOnceWith(123);
  });

  it('should set currentAdderOrElevationValue$ with the currentAdderOrElevationValue$ from the AnnotationsFacade', () => {
    annotationsFacade.currentAdderOrElevationValue$ = of(456);

    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

    const emit = [];
    service.currentAdderOrElevationValue$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(456);
  });

  it('should set drawingsListFilterText$ with the drawingsListFilterText$ from DrawingFacade', (done) => {
    const searchText = 'searchText';
    const drawingsFacade = TestBed.inject(DrawingsFacade);
    drawingsFacade.drawingsListFilterText$ = of(searchText);
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

    service.drawingsListFilterText$.subscribe((text) => {
      expect(text).toEqual(searchText);
      done();
    });
  });

  describe('setDrawingsListFilterText', () => {
    it('should call setDrawingsListFilterText from DrawingsFacade', () => {
      const searchText = 'searchText';
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      subject.setDrawingsListFilterText(searchText);

      expect(drawingsFacade.setDrawingsListFilterText).toHaveBeenCalledOnceWith(searchText);
    });
  });

  describe('Swap Drawings', () => {
    it('should call drawingsFacade.swapDrawings', () => {
      const drawingFacade = TestBed.inject(DrawingsFacade) as DrawingsFacade;
      const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      subject.swapDrawings('orig_id_1234', 'rev_id_1234', 'new Original name', {
        a: 1,
        b: 2,
        c: 3,
        d: 4,
        tx: 5,
        ty: 6,
      });

      expect(drawingFacade.swapDrawings).toHaveBeenCalledWith('orig_id_1234', 'rev_id_1234', 'new Original name', {
        a: 1,
        b: 2,
        c: 3,
        d: 4,
        tx: 5,
        ty: 6,
      });
    });
  });

  describe('saveDrawingOverlay', () => {
    it('should call saveDrawingOverlay from DrawingsFacade', () => {
      const overlayMock = { name: 'Test Overlay' } as DrawingOverlay;

      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      subject.saveDrawingOverlay(overlayMock, true);

      expect(drawingsFacade.saveDrawingOverlay).toHaveBeenCalledOnceWith(overlayMock, true);
    });
  });

  describe('replaceDrawingOverlay', () => {
    it('should call replaceDrawingOverlay from DrawingsFacade', () => {
      const overlayMock = { name: 'Test Overlay', estimateId: 'estimateId' } as DrawingOverlay;

      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      subject.replaceDrawingOverlay(overlayMock);

      expect(drawingsFacade.replaceDrawingOverlay).toHaveBeenCalled();
    });
  });

  describe('getDrawingOverlays', () => {
    it('should call getDrawingOverlays from DrawingsFacade', () => {
      const estimateId = 'estimateId';
      const overlayMock = { name: 'Test Overlay', estimateId: 'estimateId' } as DrawingOverlay;

      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.drawingOverlays$ = of([overlayMock]);
      const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      subject.getDrawingOverlays(estimateId);

      expect(drawingsFacade.getDrawingOverlays).toHaveBeenCalled();
    });
  });

  describe('deleteDrawingOverlay', () => {
    it('should call deleteDrawingOverlay from DrawingsFacade', () => {
      const estimateId = 'estimateId';
      const overlayMock = { name: 'Test Overlay', estimateId: 'estimateId' } as DrawingOverlay;

      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.drawingOverlays$ = of([overlayMock]);
      const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      subject.deleteDrawingOverlay(estimateId);

      expect(drawingsFacade.deleteDrawingOverlay).toHaveBeenCalled();
    });
  });

  it('linkAnnotationGroup should use annotationsFacade', () => {
    const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
    subject.linkAnnotationGroup('test-group-id', 'test-takeoff-id');
    expect(annotationsFacade.linkAnnotationGroup).toHaveBeenCalledWith('test-group-id', 'test-takeoff-id');
  });

  it('should call editDrawingName and rename drawing through drawings service', () => {
    const drawingsFacade = TestBed.inject(DrawingsFacade) as DrawingsFacade;

    const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
    subject.renameDrawing('drawingId', 'drawing1', 'drawing2');

    expect(drawingsFacade.editDrawingName).toHaveBeenCalledTimes(1);
  });

  it('should get drawingNameExists observable from drawings service', () => {
    const drawingsService = TestBed.inject(DrawingsService) as DrawingsService;
    const drawingNameExists = spyOn(drawingsService, 'drawingNameExists');

    const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
    subject.checkDrawingNameExistance('drawingId', 'drawing1');

    expect(drawingNameExists).toHaveBeenCalledTimes(1);
  });
});
