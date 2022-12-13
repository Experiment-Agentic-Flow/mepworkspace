import { TestBed } from '@angular/core/testing';
import { CanvasStyleMapper } from '@hcworkspace/shared/canvas-framework/util';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { LinePatternType } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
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

    const stylesFacadeStub = {};
    const layersFacadeStub = {
      activeLayerId$: of(),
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
        { provide: StylesFacade, useFactory: () => stylesFacadeStub },
        { provide: LayersFacade, useFactory: () => layersFacadeStub },
        { provide: DrawingsFacade, useFactory: () => drawingsFacade },
      ],
    });
  });

  describe('enableCopyPasteAnnotations$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_CopyPasteAnnotations: value } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.enableCopyPasteAnnotations$).toBeObservable(hot('a', { a: value }));
      })
    );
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

  describe('enableDimensionTool$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_Dimension: value } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.enableDimensionTool$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
  describe('enableHighlighterTool$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_Highlighter: value } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.enableHighlighterTool$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
  describe('enableRectangularWorkspaceTool$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_RectangularWorkspace: value } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.enableRectangularWorkspaceTool$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
  describe('enablePolygonWorkspaceTool$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_PolygonWorkspace: value } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.enablePolygonWorkspaceTool$).toBeObservable(hot('a', { a: value }));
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
  describe('enablePolarModeTool$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_PolarMode: value } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.enablePolarModeTool$).toBeObservable(hot('a', { a: value }));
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
  describe('enableLayers$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_Layers: value } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.enableLayers$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('enableDrawingCompare$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_DrawingCompare: value } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.enableDrawingCompare$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('enableLinkedViewTool$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_LinkedViews: value } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.enableLinkedViewTool$).toBeObservable(hot('a', { a: value }));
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

  describe('selectedOrDefaultStyle$', () => {
    it('should return selected style and layer based on activeStyleId and layerId feature flags', () => {
      const style = {
        id: '1',
        name: 'style1',
        pointStyle: 'arrow',
        strokeWidth: 1,
        highlighterWidth: 2,
        linePattern: LinePatternType.DashDot,
        pointSize: 3,
        lineColor: 'blue',
        highlighterColor: 'yellow',
        pointText: 'text1',
        transparency: 0.5,
        pointColor: 'green',
        fillColor: 'red',
        opacity: 1,
        symbolPointId: 'id1',
      };

      const canvasStyleMapper = TestBed.inject(CanvasStyleMapper);
      spyOn(canvasStyleMapper, 'mapToCanvasProperties').and.returnValue({
        baseFill: 'red',
        baseStroke: 'blue',
        strokeWidth: 1,
        baseVertexStroke: 'green',
        highlighterColor: 'yellow',
        highlighterWidth: 2,
        linePattern: { name: 'Dash Dot', strokeDashArray: [10, 3, 3, 3] },
        styleId: '1',
        circleStyle: 'arrow',
        radius: 3,
        transparency: 0.5,
        pointText: 'text1',
        opacity: 1,
        symbolPointId: 'id1',
      });

      const layersFacadeStub = TestBed.inject(LayersFacade);
      layersFacadeStub.activeLayerId$ = of('layerId-1');

      const stylesFacadeStub = TestBed.inject(StylesFacade);
      stylesFacadeStub.activeStyle$ = of(style);

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureFlagData$ = of({ TruEst_LC_Layers: true, TruEst_LC_Styles: true } as FeatureToggleData);

      const sharedAnnotationStateService = TestBed.inject(SharedCanvasFrameworkFeatureStateService);

      const emits = [];
      sharedAnnotationStateService.selectedOrDefaultStyle$.subscribe((e) => emits.push(e));

      expect(canvasStyleMapper.mapToCanvasProperties).toHaveBeenCalledWith(style);
      expect(emits[0]).toEqual({
        baseFill: 'red',
        baseStroke: 'blue',
        strokeWidth: 1,
        baseVertexStroke: 'green',
        highlighterColor: 'yellow',
        highlighterWidth: 2,
        linePattern: { name: 'Dash Dot', strokeDashArray: [10, 3, 3, 3] },
        styleId: '1',
        circleStyle: 'arrow',
        radius: 3,
        transparency: 0.5,
        pointText: 'text1',
        opacity: 1,
        symbolPointId: 'id1',
        layerId: 'layerId-1',
      });
    });

    it('should return selected style and default layer if layers feature flag is disabled', () => {
      const style = {
        id: '1',
        name: 'style1',
        pointStyle: 'arrow',
        strokeWidth: 1,
        highlighterWidth: 2,
        linePattern: LinePatternType.DashDot,
        pointSize: 3,
        lineColor: 'blue',
        highlighterColor: 'yellow',
        pointText: 'text1',
        transparency: 0.5,
        pointColor: 'green',
        fillColor: 'red',
        opacity: 1,
        symbolPointId: 'id1',
      };

      const canvasStyleMapper = TestBed.inject(CanvasStyleMapper);
      spyOn(canvasStyleMapper, 'mapToCanvasProperties').and.returnValue({
        baseFill: 'red',
        baseStroke: 'blue',
        strokeWidth: 1,
        baseVertexStroke: 'green',
        highlighterColor: 'yellow',
        highlighterWidth: 2,
        linePattern: { name: 'Dash Dot', strokeDashArray: [10, 3, 3, 3] },
        styleId: '1',
        circleStyle: 'arrow',
        radius: 3,
        transparency: 0.5,
        pointText: 'text1',
        opacity: 1,
        symbolPointId: 'id1',
      });

      const layersFacadeStub = TestBed.inject(LayersFacade);
      layersFacadeStub.activeLayerId$ = of('layerId-1');

      const stylesFacadeStub = TestBed.inject(StylesFacade);
      stylesFacadeStub.activeStyle$ = of(style);

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureFlagData$ = of({ TruEst_LC_Layers: false, TruEst_LC_Styles: true } as FeatureToggleData);

      const sharedAnnotationStateService = TestBed.inject(SharedCanvasFrameworkFeatureStateService);

      const emits = [];
      sharedAnnotationStateService.selectedOrDefaultStyle$.subscribe((e) => emits.push(e));

      expect(canvasStyleMapper.mapToCanvasProperties).toHaveBeenCalledWith(style);
      expect(emits[0]).toEqual({
        baseFill: 'red',
        baseStroke: 'blue',
        strokeWidth: 1,
        baseVertexStroke: 'green',
        highlighterColor: 'yellow',
        highlighterWidth: 2,
        linePattern: { name: 'Dash Dot', strokeDashArray: [10, 3, 3, 3] },
        styleId: '1',
        circleStyle: 'arrow',
        radius: 3,
        transparency: 0.5,
        pointText: 'text1',
        opacity: 1,
        symbolPointId: 'id1',
        layerId: 'default',
      });
    });

    it('should return default style if stylesEnabled feature flag is not active', () => {
      const style = {
        id: '1',
        name: 'style1',
        pointStyle: 'arrow',
        strokeWidth: 1,
        highlighterWidth: 2,
        linePattern: LinePatternType.DashDot,
        pointSize: 3,
        lineColor: 'blue',
        highlighterColor: 'yellow',
        pointText: 'text1',
        transparency: 0.5,
        pointColor: 'green',
        fillColor: 'red',
        opacity: 1,
        symbolPointId: 'id1',
      };

      const canvasStyleMapper = TestBed.inject(CanvasStyleMapper);
      spyOn(canvasStyleMapper, 'mapToCanvasProperties');

      const layersFacadeStub = TestBed.inject(LayersFacade);
      layersFacadeStub.activeLayerId$ = of('layerId-1');

      const stylesFacadeStub = TestBed.inject(StylesFacade);
      stylesFacadeStub.activeStyle$ = of(style);

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureFlagData$ = of({ TruEst_LC_Layers: false, TruEst_LC_Styles: false } as FeatureToggleData);

      const sharedAnnotationStateService = TestBed.inject(SharedCanvasFrameworkFeatureStateService);

      const emits = [];
      sharedAnnotationStateService.selectedOrDefaultStyle$.subscribe((e) => emits.push(e));

      expect(canvasStyleMapper.mapToCanvasProperties).not.toHaveBeenCalled();
      expect(emits[0]).toEqual({
        baseStroke: '#084a91',
        strokeWidth: 3,
        baseVertexStroke: '#084a91',
        baseFill: '#084a91',
        linePattern: { name: 'Solid', strokeDashArray: null },
        styleId: 'default',
      });
    });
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

  describe('enableRenderPDFOnCanvas$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_RenderPdfOnCanvas: value } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.enableRenderPDFOnCanvas$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
});
