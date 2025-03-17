import { TestBed } from '@angular/core/testing';
import { EstimatesFacade, MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { ScalesFacade } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { ViewsFacade } from '@hcworkspace/shared/estimating/drawing-views/data-access';
import { DrawingsFacade, DrawingsService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { hot } from 'jasmine-marbles/es6';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { SharedAnnotationStateService } from './shared-annotations-state.service';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';
import { CanvasSettings, defaultData } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';

describe('SharedAnnotationStateService', () => {
  let viewsFacade: ViewsFacade;
  const featureFlagsApi = <any>{
    featureFlagData$: of(),
  };

  const estimatesFacadeStub = {
    selectedEstimateId$: of('id'),
    isMetric$: of(),
  };

  const drawingFacadeStub = {
    loaded$: of(),
    selectedDrawing$: of(),
    isDigitalDrawing$: of(),
    activeDrawingScale$: of(),
    allCalibratedDrawingScales$: of(),
    selectedId$: of(),
    allDrawingScales$: of(),
    selectedScaleId$: of(),
    selectedScale$: of(),
    suggestedScale$: of(),
    allActiveDrawings$: of(),
    allLayers$: of(),
    selectedDrawingIds$: of(),
    drawingsListFilterText$: of(),
    loadAll() {},
    selectDrawing() {},
    clearSelectedDrawing() {},
    editDrawingOrder() {},
    editDrawingRotation() {},
    editDrawingScale() {},
    saveCalibratedDrawingScale() {},
    uploadDrawingBatch() {},
    queryDrawings() {},
    setSelectedDrawingIds() {},
    clearSelectedDrawingIds() {},
    createDrawingVersion() {},
    saveDrawingOverlay() {},
    getDrawingOverlays() {},
    deleteDrawingOverlay() {},
    downloadDrawingOverlay() {},
    replaceDrawingOverlay() {},
  };

  const scalesFacadeStub = {
    scales$: of(),
  };

  const layersFacadeStub = {
    layers$: of(),
  };

  const drawingsService = {
    getDrawingsForEstimate() {},
  };

  const sharedGraphicalTakeoffSettingsStateService = <any>{
    canvasSettings$: of(),
    keyboardShortcuts$: of(),
    userSettings$: of(),
  };

  beforeEach(() => {
    viewsFacade = MockService(ViewsFacade);

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        SharedAnnotationStateService,
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApi },
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: MepAuthenticateFacade, useValue: {} },
        { provide: ScalesFacade, useFactory: () => scalesFacadeStub },
        {
          provide: SharedGraphicalTakeoffSettingsStateService,
          useFactory: () => sharedGraphicalTakeoffSettingsStateService,
        },
        { provide: LayersFacade, useFactory: () => layersFacadeStub },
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

  it('should call selectDrawing on the drawingsFacade when selectDrawing is called', () => {
    const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
    drawingFacadeStub.selectDrawing = () => {};

    const facadeSpy = spyOn(drawingFacadeStub, 'selectDrawing');
    const subject = TestBed.inject(SharedAnnotationStateService);

    subject.selectDrawing('test');

    expect(facadeSpy).toHaveBeenCalled();
  });
  describe('enableAddersElevation$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const featureFlagsApi = TestBed.inject(FeatureFlagsApi) as FeatureFlagsApi;
        featureFlagsApi.featureFlagData$ = hot('a', { a: { TruEst_LC_AddersElevation: value } });
        const subject = TestBed.inject(SharedAnnotationStateService);
        expect(subject.enableAddersElevation$).toBeObservable(hot('a', { a: value }));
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

  describe('loadViewsForEstimate', () => {
    it('Should call viewsFacade.loadViewsForEstimate', () => {
      const viewsFacade = TestBed.inject(ViewsFacade) as ViewsFacade;
      spyOn(viewsFacade, 'loadViewsForEstimate');
      const subject = TestBed.inject(SharedAnnotationStateService);

      subject.loadViewsForEstimate('est_123');

      expect(viewsFacade.loadViewsForEstimate).toHaveBeenCalledWith('est_123');
    });
  });

  it('Should call getDrawingsForEstimate and get drawings from drawings service', () => {
    const drawingsService = TestBed.inject(DrawingsService) as DrawingsService;
    const subject = TestBed.inject(SharedAnnotationStateService);

    const drawingsServiceSpy = spyOn(drawingsService, 'getDrawingsForEstimate');
    subject.getDrawingsForEstimate('drawing1');

    expect(drawingsServiceSpy).toHaveBeenCalled();
  });

  it('should set selectedEstimate$ with then selectedEstimate$ from EstimatesFacade', () => {
    const estimate: MEPEstimateDto = <any>{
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

  it('Should call update and updateCurrentAdderOrElevationValue drawing through the annotations facade', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade) as AnnotationsFacade;
    spyOn(annotationsFacade, 'updateCurrentAdderOrElevationValue');
    const subject = TestBed.inject(SharedAnnotationStateService);

    subject.updateCurrentAdderOrElevationValue(123);

    expect(annotationsFacade.updateCurrentAdderOrElevationValue).toHaveBeenCalledOnceWith(123);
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

  it('should ensureCanvasSettings', () => {
    const subject = TestBed.inject(SharedAnnotationStateService);
    let canvasSettingsResult: CanvasSettings;
    canvasSettingsResult = subject.ensureCanvasSettings(undefined);
    expect(canvasSettingsResult).toBeDefined();
    expect(canvasSettingsResult.polarSettings).toBeDefined();
    
    let emptySettings = {} as CanvasSettings;
    canvasSettingsResult = subject.ensureCanvasSettings(emptySettings);
    expect(canvasSettingsResult).toBeDefined();
    expect(canvasSettingsResult.polarSettings).toBeDefined();

    let settings = defaultData.canvasSettings;
    canvasSettingsResult = subject.ensureCanvasSettings(settings);
    expect(canvasSettingsResult).toBeDefined();
    expect(canvasSettingsResult.polarSettings).toBeDefined();
    expect(canvasSettingsResult).toEqual(settings);
  });

});
