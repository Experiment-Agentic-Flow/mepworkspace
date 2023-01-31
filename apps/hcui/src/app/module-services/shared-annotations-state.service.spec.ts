import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/hcui/hcui-license/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CanvasStyle } from '@hcworkspace/shared/canvas-framework/model';
import { CanvasStyleMapper } from '@hcworkspace/shared/canvas-framework/util';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { LinePatternType } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { Count, MatchSelection } from '@hcworkspace/shared/estimating/autocount/model';
import { ScalesFacade } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { ViewsFacade } from '@hcworkspace/shared/estimating/drawing-views/data-access';
import { View } from '@hcworkspace/shared/estimating/drawing-views/model';
import { DrawingsFacade, DrawingsService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate, MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { KEY_BINDING_ACTION } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { hot } from 'jasmine-marbles/es6';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { SharedAnnotationStateService } from './shared-annotations-state.service';
import { SharedDrawingsStateService } from './shared-drawings-state.service';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';

describe('SharedAnnotationStateService', () => {
  let viewsFacade: ViewsFacade;
  const licenseFacadeStub = <any>{
    featureFlagData$: of(),
  };

  const estimatesFacadeStub = {
    selectedEstimateId$: of('id'),
    selectedEstimateMeasurementSystem$: of(),
    isMetric$: of(),
    selectedSubJob$: of(),
    selectedEstimate$: of(),
  };

  const drawingFacadeStub = {
    loaded$: of(),
    selectedDrawing$: of(),
    isDigitalDrawing$: of(),
    activeDrawingScale$: of(),
    allCalibratedDrawingScales$: of(),
    selectedId$: of(),
    scalesLoaded$: of(),
    allDrawingScales$: of(),
    selectedScaleId$: of(),
    selectedScale$: of(),
    suggestedScale$: of(),
    allDrawings$: of(),
    allScales$: of(),
    allLayers$: of(),
    selectedDrawingIds$: of(),
    pendingConversions$: of(),
    conversionResults$: of(),
    drawingsListFilterText$: of(),
    loadAll() {},
    loadAllScales() {},
    selectDrawing() {},
    clearSelectedDrawing() {},
    editDrawingName() {},
    editDrawingOrder() {},
    editDrawingRotation() {},
    editDrawingScale() {},
    selectDrawingScale() {},
    setCalibratedDrawingScale() {},
    saveCalibratedDrawingScale() {},
    uploadDrawingBatch() {},
    queryDrawings() {},
    setSelectedDrawingIds() {},
    clearSelectedDrawingIds() {},
    swapDrawings() {},
    drawingNameExists() {},
    setDrawingsListFilterText() {},
    saveDrawingOverlay() {},
    getDrawingOverlays() {},
  };

  const scalesFacadeStub = {
    scales$: of(),
  };

  const stylesFacadeStub = {
    activeStyleId$: of(),
    activeStyle$: of(),
    setActiveStyle: (() => {}) as any,
  } as StylesFacade;

  const layersFacadeStub = {
    activeLayer$: of(),
    activeLayerId$: of(),
    setActiveLayer: (() => {}) as any,
  } as LayersFacade;

  const autocountFacadeStub = {
    setSelectedSearchId() {},
    selectedSearchId$: of(),
    updateSelectedMatches() {},
    updateCounts() {},
    activeDrawingSearches$: of(),
    isCountedUpdated$: of(),
  };

  const drawingsService = {
    getDrawingsForEstimate() {},
    drawingNameExists() {},
  };

  const sharedGraphicalTakeoffSettingsStateService = <any>{
    canvasSettings$: of(),
    keyboardShortcuts$: of(),
    userSettings$: of(),
  };

  beforeEach(() => {
    viewsFacade = MockService(ViewsFacade);
    const userSettingsFacadeStub = {
      canvasSettings$: of({ verticalLength: 'Adder' }),
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        SharedAnnotationStateService,
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: MepAuthenticateFacade, useValue: {} },
        { provide: SharedDrawingsStateService, useValue: {} },
        { provide: ScalesFacade, useFactory: () => scalesFacadeStub },
        { provide: StylesFacade, useFactory: () => stylesFacadeStub },
        {
          provide: SharedGraphicalTakeoffSettingsStateService,
          useFactory: () => sharedGraphicalTakeoffSettingsStateService,
        },
        { provide: LayersFacade, useFactory: () => layersFacadeStub },
        { provide: AutocountFacade, useFactory: () => autocountFacadeStub },
        { provide: DrawingsService, useFactory: () => drawingsService },
        { provide: ViewsFacade, useFactory: () => viewsFacade },
        { provide: AnnotationsFacade, useFactory: () => MockService(AnnotationsFacade) },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(SharedAnnotationStateService);
    expect(subject).toBeTruthy();
  });

  describe('Swap Drawings', () => {
    it('Should call drawingsFacade.swapDrawings', () => {
      const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;

      const swapDrawingSpy = spyOn(drawingFacadeStub, 'swapDrawings');
      const subject = TestBed.inject(SharedAnnotationStateService);

      subject.swapDrawings('orig_id_1234', 'rev_id_1234', 'new Original name', {
        a: 1,
        b: 2,
        c: 3,
        d: 4,
        tx: 5,
        ty: 6,
      });

      expect(swapDrawingSpy).toHaveBeenCalledWith('orig_id_1234', 'rev_id_1234', 'new Original name', {
        a: 1,
        b: 2,
        c: 3,
        d: 4,
        tx: 5,
        ty: 6,
      });
    });
  });

  describe('setScaleOnDrawing', () => {
    it('Should call drawingsFacade.editDrawingScale if scale and active drawing are truthy', () => {
      const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
      drawingFacadeStub.editDrawingScale = () => {};

      const editDrawingScaleSpy = spyOn(drawingFacadeStub, 'editDrawingScale');
      const subject = TestBed.inject(SharedAnnotationStateService);

      subject.setScaleOnDrawing({ id: 'ScaleId' }, { id: 'activeDrawId', scaleId: 'activeDrawScaleId' });

      expect(editDrawingScaleSpy).toHaveBeenCalledWith('activeDrawId', { id: 'ScaleId' } as Scale, 'activeDrawScaleId');
    });

    it('Should not call drawingsFacade.editDrawingScale if scale is falsy and activedrawing is Truthy', () => {
      const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
      drawingFacadeStub.editDrawingScale = () => {};

      const editDrawingScaleSpy = spyOn(drawingFacadeStub, 'editDrawingScale');
      const subject = TestBed.inject(SharedAnnotationStateService);

      subject.setScaleOnDrawing('', { id: 'activeDrawId' });

      expect(editDrawingScaleSpy).not.toHaveBeenCalled();
    });
  });

  it('should call loadAllScales on the drawingsFacade', () => {
    const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
    drawingFacadeStub.loadAllScales = () => {};

    const facadeSpy = spyOn(drawingFacadeStub, 'loadAllScales');
    const subject = TestBed.inject(SharedAnnotationStateService);

    subject.loadAllScales();

    expect(facadeSpy).toHaveBeenCalled();
  });

  it('should call selectDrawing on the drawingsFacade when selectDrawing is called', () => {
    const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
    drawingFacadeStub.selectDrawing = () => {};

    const facadeSpy = spyOn(drawingFacadeStub, 'selectDrawing');
    const subject = TestBed.inject(SharedAnnotationStateService);

    subject.selectDrawing('test');

    expect(facadeSpy).toHaveBeenCalled();
  });

  it('should call the setActiveStyle on the stylesFacade when setActiveStyle is called', () => {
    const stylesFacadeStub = TestBed.inject(StylesFacade) as StylesFacade;
    const facadeSpy = spyOn(stylesFacadeStub, 'setActiveStyle');
    const subject = TestBed.inject(SharedAnnotationStateService);

    subject.setActiveStyle('test');

    expect(facadeSpy).toHaveBeenCalledWith('test');
  });

  describe('enableAddersElevation$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_AddersElevation: value } });
        const subject = TestBed.inject(SharedAnnotationStateService);
        expect(subject.enableAddersElevation$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('enableUnlinkedFeature$', () => {
    [
      [true, true],
      [true, false],
      [false, true],
      [false, false],
    ].forEach((value) =>
      it(`should provide value (${value[0] || value[1]}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', {
          a: { TruEst_LC_ManualCountAnnotation: value[0], TruEst_LC_LengthAnnotation: value[1] },
        });
        const subject = TestBed.inject(SharedAnnotationStateService);
        expect(subject.enableUnlinkedFeature$).toBeObservable(hot('a', { a: value[0] || value[1] }));
      })
    );
  });

  it('should call saveCalibratedDrawingScale on the drawingsFacade when saveCalibratedDrawingScale is called', () => {
    const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
    drawingFacadeStub.saveCalibratedDrawingScale = () => {};

    const facadeSpy = spyOn(drawingFacadeStub, 'saveCalibratedDrawingScale');
    const subject = TestBed.inject(SharedAnnotationStateService);

    subject.saveCalibratedDrawingScale(<any>{});

    expect(facadeSpy).toHaveBeenCalled();
  });

  describe('allNewScales$', () => {
    const mockScales = of([
      {
        id: '132557',
        name: '1/39 = 1',
        screenLength: 1,
        screenLengthUoM: 'Inches',
        drawingLength: 5,
        drawingUoM: null,
        category: 'Imperial',
        scaleType: ScaleType.Imperial,
      },
      {
        id: '132558',
        name: '1/39 = 1',
        screenLength: 1,
        screenLengthUoM: 'Inches',
        drawingLength: 5,
        drawingUoM: null,
        category: 'Metric',
        scaleType: ScaleType.Metric,
      },
    ]);

    it('should return only Imperial Scales when US Scale system is selected', () => {
      const scalesFacadeStub = TestBed.inject(ScalesFacade);
      scalesFacadeStub.scales$ = mockScales;
      const estimatesFacadeStub = TestBed.inject(EstimatesFacade);
      estimatesFacadeStub.selectedEstimateMeasurementSystem$ = of(MeasurementSystem.UsScale);

      const subject = TestBed.inject(SharedAnnotationStateService);

      const emits = [];
      subject.allNewScales$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual([
        {
          id: '132557',
          name: '1/39 = 1',
          screenLength: 1,
          screenLengthUoM: 'Inches',
          drawingLength: 5,
          drawingUoM: null,
          category: 'Imperial',
          scaleType: ScaleType.Imperial,
        },
      ]);
    });

    it('should return only Metric Scales when UK Scale system is selected', () => {
      const scalesFacadeStub = TestBed.inject(ScalesFacade);
      scalesFacadeStub.scales$ = mockScales;

      const estimatesFacadeStub = TestBed.inject(EstimatesFacade);
      estimatesFacadeStub.selectedEstimateMeasurementSystem$ = of(MeasurementSystem.MetricScale);

      const subject = TestBed.inject(SharedAnnotationStateService);

      const emits = [];
      subject.allNewScales$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual([
        {
          id: '132558',
          name: '1/39 = 1',
          screenLength: 1,
          screenLengthUoM: 'Inches',
          drawingLength: 5,
          drawingUoM: null,
          category: 'Metric',
          scaleType: ScaleType.Metric,
        },
      ]);
    });
  });

  describe('featureAnnotationProperties$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_AnnotationProperties: value } });
        const subject = TestBed.inject(SharedAnnotationStateService);
        expect(subject.featureAnnotationProperties$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('enableDetachedWindows$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_DetachedWindows: value } });
        const subject = TestBed.inject(SharedAnnotationStateService);
        expect(subject.enableDetachedWindows$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('enableDetachedWindowSelect$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_DetachedWindowSelect: value } });
        const subject = TestBed.inject(SharedAnnotationStateService);
        expect(subject.enableDetachedWindowSelect$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('featureLayers$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_Layers: value } });
        const subject = TestBed.inject(SharedAnnotationStateService);
        expect(subject.featureLayers$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('featureStyles$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_Styles: value } });
        const subject = TestBed.inject(SharedAnnotationStateService);
        expect(subject.featureStyles$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('featureSaveOverlays$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_SaveOverlays: value } });
        const subject = TestBed.inject(SharedAnnotationStateService);
        expect(subject.featureSaveOverlays$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('selectedOrDefaultStyle$', () => {
    it('should return selected style and layer based on activeStyleId and layerId', () => {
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

      const canvasMappedStyle: CanvasStyle = {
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
      };
      const canvasStyleMapper = TestBed.inject(CanvasStyleMapper);
      spyOn(canvasStyleMapper, 'mapToCanvasProperties').and.returnValue(canvasMappedStyle);

      const layersFacadeStub = TestBed.inject(LayersFacade);
      layersFacadeStub.activeLayerId$ = of('layerId-1');

      const stylesFacadeStub = TestBed.inject(StylesFacade);
      stylesFacadeStub.activeStyle$ = of(style);

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureFlagData$ = of({ TruEst_LC_Layers: true } as FeatureToggleData);

      const sharedAnnotationStateService = TestBed.inject(SharedAnnotationStateService);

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

      const canvasMappedStyle: CanvasStyle = {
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
      };
      const canvasStyleMapper = TestBed.inject(CanvasStyleMapper);
      spyOn(canvasStyleMapper, 'mapToCanvasProperties').and.returnValue(canvasMappedStyle);

      const layersFacadeStub = TestBed.inject(LayersFacade);
      layersFacadeStub.activeLayerId$ = of('layerId-1');

      const stylesFacadeStub = TestBed.inject(StylesFacade);
      stylesFacadeStub.activeStyle$ = of(style);

      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureFlagData$ = of({ TruEst_LC_Layers: false } as FeatureToggleData);

      const sharedAnnotationStateService = TestBed.inject(SharedAnnotationStateService);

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
  });

  it('should call the setActiveLayer on the layersFacade when setActiveStyle is called', () => {
    const layersFacadeStub = TestBed.inject(LayersFacade);
    const facadeSpy = spyOn(layersFacadeStub, 'setActiveLayer');
    const subject = TestBed.inject(SharedAnnotationStateService);

    subject.setActiveLayer('test');

    expect(facadeSpy).toHaveBeenCalledWith('test');
  });

  it('should return style id based on active layer with styleReferenceId defined', () => {
    const mockLayer = { id: 'node-id', metadata: { styleReferenceId: '12' } };
    const layersFacadeStub = TestBed.inject(LayersFacade);
    layersFacadeStub.activeLayer$ = of(<any>mockLayer);
    const stylesFacadeStub = TestBed.inject(StylesFacade);
    stylesFacadeStub.activeStyleId$ = of('1');

    const subject = TestBed.inject(SharedAnnotationStateService);

    const emits = [];
    subject.activeStyleId$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual('12');
  });

  it('should return style id not based on active layer if styleReferenceId is undefined', () => {
    const mockLayer = { id: 'node-id', metadata: { styleReferenceId: undefined } };
    const layersFacadeStub = TestBed.inject(LayersFacade);
    layersFacadeStub.activeLayer$ = of(<any>mockLayer);
    const stylesFacadeStub = TestBed.inject(StylesFacade);
    stylesFacadeStub.activeStyleId$ = of('1');

    const subject = TestBed.inject(SharedAnnotationStateService);

    const emits = [];
    subject.activeStyleId$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual('1');
  });

  it('should return style id not based on active layer if metadata is undefined', () => {
    const mockLayer = { id: 'node-id', metadata: undefined };
    const layersFacadeStub = TestBed.inject(LayersFacade);
    layersFacadeStub.activeLayer$ = of(<any>mockLayer);
    const stylesFacadeStub = TestBed.inject(StylesFacade);
    stylesFacadeStub.activeStyleId$ = of('1');

    const subject = TestBed.inject(SharedAnnotationStateService);

    const emits = [];
    subject.activeStyleId$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual('1');
  });

  it('should return style id not based on active layer if layer is undefined', () => {
    const layersFacadeStub = TestBed.inject(LayersFacade);
    layersFacadeStub.activeLayer$ = of(undefined);
    const stylesFacadeStub = TestBed.inject(StylesFacade);
    stylesFacadeStub.activeStyleId$ = of('1');

    const subject = TestBed.inject(SharedAnnotationStateService);

    const emits = [];
    subject.activeStyleId$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual('1');
  });

  it('should return active layer id based on active layer on state', () => {
    const layersFacadeStub = TestBed.inject(LayersFacade);
    layersFacadeStub.activeLayerId$ = of('1');
    const subject = TestBed.inject(SharedAnnotationStateService);

    const emits = [];
    subject.activeLayerId$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual('1');
  });

  it('Should call canDeleteLinkedAnnotations to toBeTruthy', () => {
    const subject = TestBed.inject(SharedAnnotationStateService);
    subject.canDeleteLinkedAnnotations();

    expect(subject.canDeleteLinkedAnnotations()).toBeTruthy();
  });

  describe('AutocountFacade', () => {
    it('should call the setSelectedSearchId on the AutocountFacade when setSelectedSearchId is called', () => {
      const autocountFacadeStub = TestBed.inject(AutocountFacade);
      const facadeSpy = spyOn(autocountFacadeStub, 'setSelectedSearchId');
      const subject = TestBed.inject(SharedAnnotationStateService);

      subject.setSelectedSearchId('searchId');

      expect(facadeSpy).toHaveBeenCalledWith('searchId');
    });

    it('should call the updateSelectedMatches on the AutocountFacade when updateSelectedMatches is called', () => {
      const autocountFacadeStub = TestBed.inject(AutocountFacade);
      const facadeSpy = spyOn(autocountFacadeStub, 'updateSelectedMatches');
      const subject = TestBed.inject(SharedAnnotationStateService);

      const selectedMatches: MatchSelection[] = [
        {
          searchId: 'search-Id1',
          className: 'match1',
          selected: false,
        },
      ];

      subject.updateSelectedMatches(selectedMatches);

      expect(facadeSpy).toHaveBeenCalledWith(selectedMatches);
    });

    it('should call the updateCounts on the AutocountFacade when updateCounts is called', () => {
      const autocountFacadeStub = TestBed.inject(AutocountFacade);
      const facadeSpy = spyOn(autocountFacadeStub, 'updateCounts');
      const subject = TestBed.inject(SharedAnnotationStateService);
      const counts: Count[] = [];

      subject.updateCounts('_test_', counts);

      expect(facadeSpy).toHaveBeenCalledWith('_test_', counts);
    });
  });

  describe('isometricScale$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_IsometricScale: value } });
        const subject = TestBed.inject(SharedAnnotationStateService);
        expect(subject.isometricScale$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('createLinkedView', () => {
    it('Should call viewsFacade.createLinkedView', () => {
      const viewsFacade = TestBed.inject(ViewsFacade) as ViewsFacade;
      spyOn(viewsFacade, 'createLinkedView');
      const subject = TestBed.inject(SharedAnnotationStateService);
      subject.createLinkedView(<any>{ id: 'opening_link' }, <any>{ id: 'closing_link' });

      expect(viewsFacade.createLinkedView).toHaveBeenCalledWith(
        { id: 'opening_link' } as View,
        { id: 'closing_link' } as View
      );
    });
  });

  describe('loadViewsForEstimate', () => {
    it('Should call viewsFacade.loadViewsForEstimate', () => {
      const viewsFacade = TestBed.inject(ViewsFacade) as ViewsFacade;
      spyOn(viewsFacade, 'loadViewsForEstimate');
      const subject = TestBed.inject(SharedAnnotationStateService);

      subject.loadViewsForEstimate('est_123');

      expect(viewsFacade.loadViewsForEstimate).toHaveBeenCalledWith('est_123');
    });
  });

  it('should get keyboardShortcuts from SharedGraphicalTakeoffSettingsStateService', () => {
    const result = [];
    const keyboardShortcuts = {
      [KEY_BINDING_ACTION.pan]: 'ctrl',
      [KEY_BINDING_ACTION.select]: 's',
      [KEY_BINDING_ACTION.count]: '1',
      [KEY_BINDING_ACTION.length]: 'w',
      [KEY_BINDING_ACTION.polygon]: 'e',
      [KEY_BINDING_ACTION.search]: 'r',
      [KEY_BINDING_ACTION.disconnect]: 'g',
      [KEY_BINDING_ACTION.uncount]: 'shift',
      [KEY_BINDING_ACTION.polar]: 'ctrl',
      [KEY_BINDING_ACTION.undo]: 'esc',
      [KEY_BINDING_ACTION.copy]: 'ctrl+c',
      [KEY_BINDING_ACTION.paste]: 'ctrl+v',
      [KEY_BINDING_ACTION.fitToWindow]: 'ctrl+0',
    };
    const sharedGraphicalTakeoffSettingsStateService = TestBed.inject(SharedGraphicalTakeoffSettingsStateService);
    sharedGraphicalTakeoffSettingsStateService.userSettings$ = of({ keyboardShortcuts: keyboardShortcuts });
    const subject = TestBed.inject(SharedAnnotationStateService);

    subject.keyboardShortcuts$.subscribe((res) => result.push(res));
    expect(result[0]).toEqual(keyboardShortcuts);
  });

  it('Should call getDrawingsForEstimate and get drawings from drawings service', () => {
    const drawingsService = TestBed.inject(DrawingsService) as DrawingsService;
    const subject = TestBed.inject(SharedAnnotationStateService);

    const drawingsServiceSpy = spyOn(drawingsService, 'getDrawingsForEstimate');
    subject.getDrawingsForEstimate('drawing1');

    expect(drawingsServiceSpy).toHaveBeenCalled();
  });

  it('Should call editDrawingName and rename drawing through drawings service', () => {
    const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
    const editDrawingNameSpy = spyOn(drawingFacadeStub, 'editDrawingName');

    const subject = TestBed.inject(SharedAnnotationStateService);
    subject.renameDrawing('drawingId', 'drawing1', 'drawing2');

    expect(editDrawingNameSpy).toHaveBeenCalledTimes(1);
  });

  it('Should call update and updateCurrentAdderOrElevationValue drawing through the annotations facade', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade) as AnnotationsFacade;
    spyOn(annotationsFacade, 'updateCurrentAdderOrElevationValue');
    const subject = TestBed.inject(SharedAnnotationStateService);

    subject.updateCurrentAdderOrElevationValue(123);

    expect(annotationsFacade.updateCurrentAdderOrElevationValue).toHaveBeenCalledOnceWith(123);
  });

  it('Should get drawingNameExists observable from drawings service', () => {
    const drawingsService = TestBed.inject(DrawingsService) as DrawingsService;
    const drawingNameExists = spyOn(drawingsService, 'drawingNameExists');

    const subject = TestBed.inject(SharedAnnotationStateService);
    subject.checkDrawingNameExistance('drawingId', 'drawing1');

    expect(drawingNameExists).toHaveBeenCalledTimes(1);
  });

  describe('setDrawingsListFilterText', () => {
    it('should call setDrawingsListFilterText from DrawingsFacade', () => {
      const searchText = 'searchText';
      const drawingsFacadeStub = TestBed.inject(DrawingsFacade);
      const spy = spyOn(drawingsFacadeStub, 'setDrawingsListFilterText');
      const subject = TestBed.inject(SharedAnnotationStateService);

      subject.setDrawingsListFilterText(searchText);

      expect(spy).toHaveBeenCalledOnceWith(searchText);
    });
  });

  it('should set selectedEstimate$ with then selectedEstimate$ from EstimatesFacade', () => {
    const estimate: Estimate = <any>{
      id: 'id',
      name: 'name',
    };
    const estimatesFacadeStub = TestBed.inject(EstimatesFacade);
    estimatesFacadeStub.selectedEstimate$ = of(estimate);

    const subject = TestBed.inject(SharedAnnotationStateService);

    const emit = [];
    subject.selectedEstimate$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(estimate);
  });

  it('should set currentAdderOrElevationValue$ with the currentAdderOrElevationValue$ from the AnnotationsFacade', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    annotationsFacade.currentAdderOrElevationValue$ = of(456);

    const subject = TestBed.inject(SharedAnnotationStateService);

    const emit = [];
    subject.currentAdderOrElevationValue$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(456);
  });

  it('should set drawingsListFilterText$ with the drawingsListFilterText$ from DrawingFacade', (done) => {
    const searchText = 'searchText';
    const drawingsFacade = TestBed.inject(DrawingsFacade);
    drawingsFacade.drawingsListFilterText$ = of(searchText);
    const subject = TestBed.inject(SharedAnnotationStateService);

    subject.drawingsListFilterText$.subscribe((text) => {
      expect(text).toEqual(searchText);
      done();
    });
  });

  describe('saveDrawingOverlay', () => {
    it('should call saveDrawingOverlay from DrawingsFacade', () => {
      const overlayMock = { name: 'Test Overlay' } as DrawingOverlay;

      const drawingsFacadeStub = TestBed.inject(DrawingsFacade);
      const spy = spyOn(drawingsFacadeStub, 'saveDrawingOverlay');
      const subject = TestBed.inject(SharedAnnotationStateService);

      subject.saveDrawingOverlay(overlayMock);

      expect(spy).toHaveBeenCalledOnceWith(overlayMock);
    });
  });

  describe('getDrawingOverlays', () => {
    it('should call getDrawingOverlays from DrawingsFacade', () => {
      const estimateId = 'estimateId';
      const overlayMock = { name: 'Test Overlay', estimateId: 'estimateId' } as DrawingOverlay;

      const drawingsFacadeStub = TestBed.inject(DrawingsFacade);
      drawingsFacadeStub.drawingOverlays$ = of([overlayMock]);
      const getDrawingOverlaysSpy = spyOn(drawingsFacadeStub, 'getDrawingOverlays');
      const subject = TestBed.inject(SharedAnnotationStateService);

      subject.getDrawingOverlays(estimateId);

      expect(getDrawingOverlaysSpy).toHaveBeenCalled();
    });
  });
});
