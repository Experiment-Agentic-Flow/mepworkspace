import { TestBed } from '@angular/core/testing';
import { ToolStyle } from '@hcworkspace/shared/canvas-framework/model';
import { CanvasStyleMapper } from '@hcworkspace/shared/canvas-framework/util';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { LinePatternType } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { defaultData } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { environment } from '../../environments/environment';
import { SharedCanvasFrameworkFeatureStateService } from './shared-canvas-framework-feature-state.service';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';

describe('SharedCanvasFrameworkFeatureStateService', () => {
  let annotationsFacade: AnnotationsFacade;
  let drawingFacade: Partial<DrawingsFacade>;

  beforeEach(() => {
    annotationsFacade = MockService(AnnotationsFacade);
    spyOnAllFunctions(annotationsFacade);

    const licenseFacadeStub = <any>{
      featureFlagData$: of(),
    };
    const sharedGraphicalTakeoffSettingsStateService = <any>{
      userSettings$: of(''),
    };
    const stylesFacadeStub = {};
    const layersFacadeStub = {
      activeLayerId$: of(),
    };
    drawingFacade = {
      selectedDrawing$: of(),
      previousDrawing() {},
      nextDrawing() {},
      selectPreviouslySelectedDrawing() {},
      selectNextSelectedDrawing() {},
    };

    TestBed.configureTestingModule({
      providers: [
        SharedCanvasFrameworkFeatureStateService,
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        {
          provide: SharedGraphicalTakeoffSettingsStateService,
          useFactory: () => sharedGraphicalTakeoffSettingsStateService,
        },
        { provide: StylesFacade, useFactory: () => stylesFacadeStub },
        { provide: LayersFacade, useFactory: () => layersFacadeStub },
        { provide: DrawingsFacade, useFactory: () => drawingFacade },
      ],
    });
  });

  describe('enableCopyPasteAnnotations$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_CopyPasteAnnotations: value } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.enableCopyPasteAnnotations$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
  describe('enableMergeSplitAnnotations$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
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
        const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_Dimension: value } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.enableDimensionTool$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
  describe('enableHighlighterTool$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_Highlighter: value } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.enableHighlighterTool$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
  describe('enableRectangularWorkspaceTool$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_RectangularWorkspace: value } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.enableRectangularWorkspaceTool$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
  describe('enablePolygonWorkspaceTool$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_PolygonWorkspace: value } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.enablePolygonWorkspaceTool$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
  describe('enableManualLinkedCountTool$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_FakeLinked: value } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.enableManualLinkedCountTool$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
  describe('enableManualCountTool$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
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
        const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_LengthAnnotation: value } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.enableLengthTool$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
  describe('enableManualLinkedLengthTool$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_FakeLinked: value } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.enableManualLinkedLengthTool$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
  describe('enableAutoCountTool$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_AutoCount: value } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.enableAutoCountTool$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
  describe('enablePolarModeTool$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_PolarMode: value } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.enablePolarModeTool$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
  describe('enableAddersElevation$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        environment.features.addersElevation = false;
        const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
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
        const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_MultiPageRuns: value } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.enableMultiPageRuns$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('enableLayers$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_Layers: value } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.enableLayers$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
  describe('enableDrawingCompare$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_DrawingCompare: value } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.enableDrawingCompare$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
  describe('enableDebugTool$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacade.featureFlagData$ = hot('a', { a: { LC_DebugTools: value } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.enableDebugTool$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
  describe('enableLinkedViewTool$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_LinkedViews: value } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.enableLinkedViewTool$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
  describe('enableDetachedWindowSelect$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_DetachedWindowSelect: value } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.enableDetachedWindowSelect$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('enableAreaTool$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
        environment.features.areaTool = false;
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_AreaAnnotation: value } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.enableAreaTool$).toBeObservable(hot('a', { a: value }));
      })
    );

    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on environment feature flag`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
        environment.features.areaTool = value;
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_AreaAnnotation: false } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.enableAreaTool$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('enableLegend$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
        environment.features.drawingLegend = false;
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_DrawingLegend: value } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.enableLegend$).toBeObservable(hot('a', { a: value }));
      })
    );

    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on environment feature flag`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade) as LicenseFacade;
        environment.features.drawingLegend = value;
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_DrawingLegend: false } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.enableLegend$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  it('should call the nextDrawing on the DrawingsFacade when selectNextDrawing is called', () => {
    const facadeSpy = spyOn(drawingFacade, 'nextDrawing');
    const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);

    subject.selectNextDrawing();

    expect(facadeSpy).toHaveBeenCalledTimes(1);
  });

  it('should call the previousDrawing on the DrawingsFacade when selectPreviousDrawing is called', () => {
    const facadeSpy = spyOn(drawingFacade, 'previousDrawing');
    const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);

    subject.selectPreviousDrawing();

    expect(facadeSpy).toHaveBeenCalledTimes(1);
  });

  it('should call the selectPreviouslySelectedDrawing on the DrawingsFacade when selectPreviouslySelectedDrawing is called', () => {
    const facadeSpy = spyOn(drawingFacade, 'selectPreviouslySelectedDrawing');
    const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);

    subject.selectPreviouslySelectedDrawing();

    expect(facadeSpy).toHaveBeenCalledTimes(1);
  });

  it('should call the selectNextSelectedDrawing on the DrawingsFacade when selectNextSelectedDrawing is called', () => {
    const facadeSpy = spyOn(drawingFacade, 'selectNextSelectedDrawing');
    const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);

    subject.selectNextSelectedDrawing();

    expect(facadeSpy).toHaveBeenCalledTimes(1);
  });

  it('linkAnnotationGroup should use annotationsFacade', () => {
    const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
    subject.linkAnnotationGroup('test-group-id', 'test-takeoff-id');
    expect(annotationsFacade.linkAnnotationGroup).toHaveBeenCalledWith('test-group-id', 'test-takeoff-id');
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

      const emits: Partial<ToolStyle>[] = [];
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

      const emits: Partial<ToolStyle>[] = [];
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

      const emits: Partial<ToolStyle>[] = [];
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

  describe('canvasSettings$', () => {
    it(`should provide value default value`, () => {
      const value = <any>{ canvasSettings: {} };
      const sharedGraphicalTakeoffSettingsStateService = TestBed.inject(SharedGraphicalTakeoffSettingsStateService);
      sharedGraphicalTakeoffSettingsStateService.userSettings$ = hot('a', { a: { value } });
      const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
      expect(subject.canvasSettings$).toBeObservable(hot('a', { a: defaultData.canvasSettings }));
    });
  });

  describe('featureMeasurementSummary$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_MeasurementSummary: value } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.featureMeasurementSummary$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('enableRenderPDFOnCanvas$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.featureFlagData$ = hot('a', { a: { TruEst_LC_RenderPdfOnCanvas: value } });
        const subject = TestBed.inject(SharedCanvasFrameworkFeatureStateService);
        expect(subject.enableRenderPDFOnCanvas$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
});
