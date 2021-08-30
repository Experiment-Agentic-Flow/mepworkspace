import { TestBed } from '@angular/core/testing';
import { SharedDrawingsStateService } from './shared-drawings-state.service';
import { of } from 'rxjs';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { ScalesFacade } from '@hcworkspace/shared/scales/data-access';
import { EstimatesFacade, MeasurementSystem } from '@hcworkspace/hcui/estimates/data-access';
import { GraphicalTakeoffFacade } from '@hcworkspace/hcui/graphical-takeoff/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';

describe('SharedDrawingsStateService', () => {
  const mepAuthenticateFacadeStub = <any>{
    userId$: of()
  };

  const drawingFacadeStub = <any>{
    allScales$: of(),
    allCalibratedDrawingScales$: of(),
    selectedDrawing$: of()
  }

  const scalesFacadeStub = {
    scales$: of()
  }
  const estimatesFacadeStub = {
    selectedEstimateMeasurementSystem$: of()
  }
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SharedDrawingsStateService,
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacadeStub },
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub },
        { provide: ScalesFacade, useFactory: () => scalesFacadeStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: GraphicalTakeoffFacade, useValue: {} },
        { provide: AnnotationsFacade, useValue: {} }
      ]
    });
  });

  describe('canDeleteDrawing', () => {
       it('should pass for all drawingid', () => {
      const subject = TestBed.inject(SharedDrawingsStateService);

      subject.canDeleteDrawing('drawing-id').subscribe();

      expect(subject.canDeleteDrawing).toBeTruthy();
    });
  });

  describe('multiSelection and reOrdering', () => {
    it('enableMultiSelection$ should return true', () => {
      const result = [];
      const subject = TestBed.inject(SharedDrawingsStateService);
      subject.enableMultiSelection$ = of(true);
  
      subject.enableMultiSelection$.subscribe((res) => result.push(res));
  
      expect(result[0]).toEqual(true);
    });
  
    it('enableMultiSelection$ should return false', () => {
      const result = [];
      const subject = TestBed.inject(SharedDrawingsStateService);
      subject.enableMultiSelection$ = of(false);
  
      subject.enableMultiSelection$.subscribe((res) => result.push(res));
  
      expect(result[0]).toEqual(false);
    });
  
    it('enableReordering$ should return true', () => {
      const result = [];
      const subject = TestBed.inject(SharedDrawingsStateService);
      subject.enableReordering$ = of(true);
  
      subject.enableReordering$.subscribe((res) => result.push(res));
  
      expect(result[0]).toEqual(true);
    });
  
    it('enableReordering$ should return false', () => {
      const result = [];
      const subject = TestBed.inject(SharedDrawingsStateService);
      subject.enableReordering$ = of(false);
  
      subject.enableReordering$.subscribe((res) => result.push(res));
  
      expect(result[0]).toEqual(false);
    });
  })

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

      const subject = TestBed.inject(SharedDrawingsStateService);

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

      const subject = TestBed.inject(SharedDrawingsStateService);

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
  it('Should call annotationsFacade.updateAnnotationsScale ', () => {
    const annotationsFacadeStub = TestBed.inject(AnnotationsFacade) as AnnotationsFacade;
    annotationsFacadeStub.updateAnnotationsScale = () => { };

    const updateAnnotationsScaleSpy = spyOn(annotationsFacadeStub, 'updateAnnotationsScale');
    const subject = TestBed.inject(SharedDrawingsStateService);
    const scaleMultiplierRatio = 2.3333
    subject.updateAnnotationsScale('ScaleId', scaleMultiplierRatio);

    expect(updateAnnotationsScaleSpy).toHaveBeenCalledWith('ScaleId', scaleMultiplierRatio);
  });

  it('Should call annotationsFacade.updateEstimateItemsScale ', () => {
    const graphicalTakeoffFacadeStub = TestBed.inject(GraphicalTakeoffFacade) as GraphicalTakeoffFacade;
    graphicalTakeoffFacadeStub.updateScale = () => { };

    const updateEstimateItmesSpy = spyOn(graphicalTakeoffFacadeStub, 'updateScale');
    const subject = TestBed.inject(SharedDrawingsStateService);
    const scaleMultiplierRatio = 2.3333
    subject.updateEstimateItemsScale('ScaleId', scaleMultiplierRatio);

    expect(updateEstimateItmesSpy).toHaveBeenCalledWith('ScaleId', scaleMultiplierRatio);
  });
  
});