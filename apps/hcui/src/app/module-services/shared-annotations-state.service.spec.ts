import { TestBed } from '@angular/core/testing';
import { hot } from 'jasmine-marbles/es6';
import { SharedAnnotationStateService } from './shared-annotations-state.service';
import { of } from 'rxjs';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { DrawingsDataAccessConfig, DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { EstimatesFacade, MeasurementSystem } from '@hcworkspace/hcui/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { DrawingsStateService } from './drawings-state.service';
import { ScalesFacade } from '@hcworkspace/shared/scales/data-access';

describe('SharedAnnotationStateService', () => {
  const mockDrawingConfig = <any>{
    drawingsConvertURI: 'test-url',
  };

  const licenseFacadeStub = <any>{
    featureFlagData$: of()
  }

  const estimatesFacadeStub = {
    selectedEstimateId$: of('id'),
    selectedEstimateMeasurementSystem$: of()
  }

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
    convertingDrawings$: of(),
    selectedDrawingIds$: of(),
    pendingConversions$: of(),
    conversionResults$: of(),
    loadAll() {},
    loadAllScales() {},
    convertDrawing() {},
    selectDrawing() {},
    clearSelectedDrawing() {},
    deleteDrawing() {},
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
  }

  const scalesFacadeStub = {
    scales$: of()
  }
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule
      ],
      providers: [
        SharedAnnotationStateService,
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: DrawingsFacade, useFactory:() => drawingFacadeStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: MepAuthenticateFacade, useValue: {} },
        { provide: DrawingsDataAccessConfig, useFactory: () => mockDrawingConfig },
        { provide: DrawingsStateService, useValue: {} },
        { provide: ScalesFacade, useFactory: () => scalesFacadeStub },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(SharedAnnotationStateService);
    expect(subject).toBeTruthy();
  });

  describe('lcFeatures$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_Features: value } });
        const subject = TestBed.inject(SharedAnnotationStateService);
        expect(subject.lcFeatures$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('setScaleOnDrawing', () => {
    it('Should call drawingsFacade.editDrawingScale if scale and active drawing are truthy', () => {
      const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
      drawingFacadeStub.editDrawingScale = () => { };

      const editDrawingScaleSpy = spyOn(drawingFacadeStub, 'editDrawingScale');
      const subject = TestBed.inject(SharedAnnotationStateService);

      subject.setScaleOnDrawing({ id: 'ScaleId' }, { id: 'activeDrawId', scaleId: 'activeDrawScaleId' });

      expect(editDrawingScaleSpy).toHaveBeenCalledWith('activeDrawId', { id: 'ScaleId' }, 'activeDrawScaleId');
    });

    it('Should not call drawingsFacade.editDrawingScale if scale is falsy and activedrawing is Truthy', () => {
      const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
      drawingFacadeStub.editDrawingScale = () => { };

      const editDrawingScaleSpy = spyOn(drawingFacadeStub, 'editDrawingScale');
      const subject = TestBed.inject(SharedAnnotationStateService);

      subject.setScaleOnDrawing('', { id: 'activeDrawId' });

      expect(editDrawingScaleSpy).not.toHaveBeenCalled();
    });
  });

  it('should call loadAllScales on the drawingsFacade', () => {
    const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
    drawingFacadeStub.loadAllScales = () => { };

    const facadeSpy = spyOn(drawingFacadeStub, 'loadAllScales');
    const subject = TestBed.inject(SharedAnnotationStateService);

    subject.loadAllScales();

    expect(facadeSpy).toHaveBeenCalled();
  });

  it('should call clearSession on the authFacade when clearSession is called', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.clearSession = () => { };

    const facadeSpy = spyOn(mepAuthenticateFacade, 'clearSession');
    const subject = TestBed.inject(SharedAnnotationStateService);

    subject.clearSession();

    expect(facadeSpy).toHaveBeenCalled();
  });

  it('should call convertDrawing on the drawingsFacade when convertDrawing is called', () => {
    const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
    drawingFacadeStub.convertDrawing = () => { };

    const facadeSpy = spyOn(drawingFacadeStub, 'convertDrawing');
    const subject = TestBed.inject(SharedAnnotationStateService);

    subject.convertDrawing('test', 'test', 'test', 'test');

    expect(facadeSpy).toHaveBeenCalled();
  });

  it('should call deleteDrawing on the drawingsFacade when deleteDrawing is called', () => {
    const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
    drawingFacadeStub.deleteDrawing = () => { };

    const facadeSpy = spyOn(drawingFacadeStub, 'deleteDrawing');
    const subject = TestBed.inject(SharedAnnotationStateService);

    subject.deleteDrawing('test');

    expect(facadeSpy).toHaveBeenCalled();
  });

  it('should call canDeleteDrawing on the DrawingsStateService when canDeleteDrawing is called', () => {
    const drawingsStateServiceStub = TestBed.inject(DrawingsStateService) as DrawingsStateService;
    drawingsStateServiceStub.canDeleteDrawing = () => of();

    const serviceSpy = spyOn(drawingsStateServiceStub, 'canDeleteDrawing');
    const subject = TestBed.inject(SharedAnnotationStateService);

    subject.canDeleteDrawing('test');

    expect(serviceSpy).toHaveBeenCalled();
  });

  it('should call selectDrawing on the drawingsFacade when selectDrawing is called', () => {
    const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
    drawingFacadeStub.selectDrawing = () => { };

    const facadeSpy = spyOn(drawingFacadeStub, 'selectDrawing');
    const subject = TestBed.inject(SharedAnnotationStateService);

    subject.selectDrawing('test');

    expect(facadeSpy).toHaveBeenCalled();
  });

  describe('enableNewScales$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_Scales: value } });
        const subject = TestBed.inject(SharedAnnotationStateService);
        expect(subject.enableNewScales$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  it('should call saveCalibratedDrawingScale on the drawingsFacade when saveCalibratedDrawingScale is called', () => {
    const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
    drawingFacadeStub.saveCalibratedDrawingScale = () => { };

    const facadeSpy = spyOn(drawingFacadeStub, 'saveCalibratedDrawingScale');
    const subject = TestBed.inject(SharedAnnotationStateService);

    subject.saveCalibratedDrawingScale(<any>{});

    expect(facadeSpy).toHaveBeenCalled();
  });

  describe('allNewScales$', () => {
    const mockScales = of([
      {
        id: "132557", name: "1/39 = 1", screenLength: 1, screenLengthUoM: "Inches",
        drawingLength: 5, drawingUoM: null, category: "Metric", scaleType: "Imperial"
      },
      {
        id: "132558", name: "1/39 = 1", screenLength: 1, screenLengthUoM: "Inches",
        drawingLength: 5, drawingUoM: null, category: "Metric", scaleType: "Metric"
      }
    ]);

    it('should return only Imperial Scales when US Scale system is selected', () => {
      const scalesFacadeStub = TestBed.inject(ScalesFacade);
      scalesFacadeStub.scales$ = mockScales;
      const estimatesFacadeStub = TestBed.inject(EstimatesFacade);
      estimatesFacadeStub.selectedEstimateMeasurementSystem$ = of(MeasurementSystem.UsScale);

      const subject = TestBed.inject(SharedAnnotationStateService);

      const emits = [];
      subject.allNewScales$.subscribe(e => emits.push(e));

      expect(emits[0]).toEqual([
        {
          id: "132557", name: "1/39 = 1", screenLength: 1, screenLengthUoM: "Inches",
          drawingLength: 5, drawingUoM: null, category: "Metric", scaleType: "Imperial"
        }
      ]);
    });

    it('should return only Metric Scales when UK Scale system is selected', () => {
      const scalesFacadeStub = TestBed.inject(ScalesFacade);
      scalesFacadeStub.scales$ = mockScales;

      const estimatesFacadeStub = TestBed.inject(EstimatesFacade);
      estimatesFacadeStub.selectedEstimateMeasurementSystem$ = of(MeasurementSystem.MetricScale);

      const subject = TestBed.inject(SharedAnnotationStateService);

      const emits = [];
      subject.allNewScales$.subscribe(e => emits.push(e));

      expect(emits[0]).toEqual([
        {
          id: "132558", name: "1/39 = 1", screenLength: 1, screenLengthUoM: "Inches",
          drawingLength: 5, drawingUoM: null, category: "Metric", scaleType: 'Metric'
        }
      ]);
    });
  });

  describe('scales$',() => {
    const oldScalesMock = <any>[{id: 'old-scaleId', name: 'old-scale-name'}];
    const oldScalesMock$ = of(oldScalesMock);
    const newScalesMock = [
      {
        id: "132558", name: "1/39 = 1", screenLength: 1, screenLengthUoM: "Inches",
        drawingLength: 5, drawingUoM: null, category: "Metric", scaleType: "Metric"
      }
    ];

    const newScalesMock$ = of(newScalesMock);
    let licenseFacadeStub;
    let scalesFacadeStub;
    let drawingsFacadeStub;
    let estimateFacadeStub;
    beforeEach(() => {
      licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
      scalesFacadeStub = TestBed.inject(ScalesFacade);
      drawingsFacadeStub = TestBed.inject(DrawingsFacade);
      estimateFacadeStub = TestBed.inject(EstimatesFacade);

      scalesFacadeStub.scales$ = newScalesMock$;
      drawingsFacadeStub.allScales$ = oldScalesMock$;
      drawingsFacadeStub.allCalibratedDrawingScales$ = of(<any>[]);
      estimateFacadeStub.selectedEstimateMeasurementSystem$ = of(MeasurementSystem.MetricScale);

    });

    it('should return old scales when the new scales feature flag is disabled',  () =>{
      licenseFacadeStub.featureFlagData$ = of(<any>{ TruEst_LC_Scales: false } );
      drawingsFacadeStub.selectedDrawing$ = of(<any>{});
      const subject = TestBed.inject(SharedAnnotationStateService);
      const emits = [];
      subject.scales$.subscribe(e => emits.push(e));

      expect(emits[0]).toEqual(oldScalesMock);
    });

    it('should return the new scales when the new scales feature flag is enabled', () =>{
      licenseFacadeStub.featureFlagData$ = of(<any>{ TruEst_LC_Scales: true } );
      drawingsFacadeStub.selectedDrawing$ = of(<any>{ scaleId: '132558', scale: <any> { id: '132558'} });

      const subject = TestBed.inject(SharedAnnotationStateService);
      const emits = [];
      subject.scales$.subscribe(e => emits.push(e));

      expect(emits[0]).toEqual(newScalesMock);
    });

    it('should return the new scales + the orphaned old scale when the new scales feature flag is enabled', () =>{
      licenseFacadeStub.featureFlagData$ = of(<any>{ TruEst_LC_Scales: true } );
      drawingsFacadeStub.selectedDrawing$ = of(<any>{ scaleId: 'old-scaleId', scale: null });

      const subject = TestBed.inject(SharedAnnotationStateService);
      const emits = [];
      subject.scales$.subscribe(e => emits.push(e));

      expect(emits[0].length).toEqual(2);
      expect(emits[0].some(scale => scale.id === 'old-scaleId')).toBe(true);
      expect(emits[0].some(scale => scale.id === '132558')).toBe(true);
    });

    it('should return the new scales + calibrated scales when the new scales feature flag is enabled and scaleId on the drawing is not set.', () =>{
      licenseFacadeStub.featureFlagData$ = of(<any>{ TruEst_LC_Scales: true } );
      drawingsFacadeStub.selectedDrawing$ = of(<any>{ scaleId: null, scale: null });

      const subject = TestBed.inject(SharedAnnotationStateService);
      const emits = [];
      subject.scales$.subscribe(e => emits.push(e));

      expect(emits[0]).toEqual(newScalesMock);
    });
  });

  describe('selectedScale$', () => {
    let licenseFacadeStub;
    let drawingsFacadeStub;

    beforeEach(() => {
      licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
      drawingsFacadeStub = TestBed.inject(DrawingsFacade);
    });

    it('should return activeDrawingScale when the new scales feature flag is disabled', () =>{
      licenseFacadeStub.featureFlagData$ = of(<any>{ TruEst_LC_Scales: false } );
      const mockActiveDrawingScale = <any>{id: 'old-scale'};
      drawingsFacadeStub.activeDrawingScale$ = of(mockActiveDrawingScale);
      drawingsFacadeStub.selectedDrawing$ = of(<any>{});

      const subject = TestBed.inject(SharedAnnotationStateService);
      const emits = [];
      subject.selectedScale$.subscribe(e => emits.push(e));

      expect(emits[0]).toEqual(mockActiveDrawingScale);
    });

    it('should return scale on the drawing when the new scales feature flag is enabled', () =>{
      licenseFacadeStub.featureFlagData$ = of(<any>{ TruEst_LC_Scales: true } );
      const mockActiveDrawingScale = <any>{id: 'old-scale'};
      drawingsFacadeStub.activeDrawingScale$ = of(mockActiveDrawingScale);
      drawingsFacadeStub.selectedDrawing$ = of(<any>{ scale: <any>{id: 'new-scale'}});

      const subject = TestBed.inject(SharedAnnotationStateService);
      const emits = [];
      subject.selectedScale$.subscribe(e => emits.push(e));

      expect(emits[0]).toEqual(<any>{id: 'new-scale'});
    });
  });
});
