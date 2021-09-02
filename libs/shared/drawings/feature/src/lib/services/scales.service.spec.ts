import { fakeAsync, flush, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { ScalesService } from './scales.service';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { ScalesFacade } from '@hcworkspace/shared/scales/data-access';
import { EstimatesFacade, MeasurementSystem } from '@hcworkspace/hcui/estimates/data-access';
import { ScaleType } from '@hcworkspace/data-models/estimate-models';

describe('ScalesService', () => {
  const drawingsFacadeStub: DrawingsFacade = <any>{
    allCalibratedDrawingScales$: of([]),
    allScales$: of([]),
    selectedDrawing$: of(<any>{}),
  };

  const scalesFacadeStub: ScalesFacade = <any>{
    scales$: of([]),
  };
  const estimatesFacadeStub: EstimatesFacade = <any>{
    selectedEstimateMeasurementSystem$: of([]),
  };
  const stateServiceStub: StateService = <any>{
    enableNewScales$: of(false),
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        ScalesService,
        { provide: DrawingsFacade, useFactory: () => drawingsFacadeStub },
        { provide: ScalesFacade, useFactory: () => scalesFacadeStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub }
      ],
    })
  );

  it('should be created', () => {
    const service: ScalesService = TestBed.inject(ScalesService);
    expect(service).toBeTruthy();
  });

  describe('allNewScales$', () => {
    const mockScales = of([
      {
        id: "132557", name: "1/39 = 1", screenLength: 1, screenLengthUoM: "Inches",
        drawingLength: 5, drawingUoM: null, category: "Imperial", scaleType: ScaleType.Imperial
      },
      {
        id: "132558", name: "1/39 = 1", screenLength: 1, screenLengthUoM: "Inches",
        drawingLength: 5, drawingUoM: null, category: "Metric", scaleType: ScaleType.Metric
      }
    ]);

    it('should return only Imperial Scales when US Scale system is selected', () => {
      const scalesFacadeStub = TestBed.inject(ScalesFacade);
      scalesFacadeStub.scales$ = mockScales;
      const estimatesFacadeStub = TestBed.inject(EstimatesFacade);
      estimatesFacadeStub.selectedEstimateMeasurementSystem$ = of(MeasurementSystem.UsScale);

      const subject = TestBed.inject(ScalesService);

      const emits = [];
      subject.allNewScales$.subscribe(e => emits.push(e));

      expect(emits[0]).toEqual([
        {
          id: "132557", name: "1/39 = 1", screenLength: 1, screenLengthUoM: "Inches",
          drawingLength: 5, drawingUoM: null, category: "Imperial", scaleType: ScaleType.Imperial
        }
      ]);
    });

    it('should return only Metric Scales when UK Scale system is selected', () => {
      const scalesFacadeStub = TestBed.inject(ScalesFacade);
      scalesFacadeStub.scales$ = mockScales;

      const estimatesFacadeStub = TestBed.inject(EstimatesFacade);
      estimatesFacadeStub.selectedEstimateMeasurementSystem$ = of(MeasurementSystem.MetricScale);

      const subject = TestBed.inject(ScalesService);

      const emits = [];
      subject.allNewScales$.subscribe(e => emits.push(e));

      expect(emits[0]).toEqual([
        {
          id: "132558", name: "1/39 = 1", screenLength: 1, screenLengthUoM: "Inches",
          drawingLength: 5, drawingUoM: null, category: "Metric", scaleType: ScaleType.Metric
        }
      ]);
    });
  });
  describe('scales$', () => {
    const oldScalesMock = <any>[{ id: 'old-scaleId', name: 'old-scale-name' }];
    const oldScalesMock$ = of(oldScalesMock);
    const newScalesMock = [
      {
        id: "132558", name: "1/39 = 1", screenLength: 1, screenLengthUoM: "Inches",
        drawingLength: 5, drawingUoM: null, category: "Metric", scaleType: ScaleType.Metric
      }
    ];

    const newScalesMock$ = of(newScalesMock);

    
    beforeEach(() => {
      const drawingFacade = TestBed.inject(DrawingsFacade);
      drawingFacade.allScales$ = oldScalesMock$;
      drawingFacade.allCalibratedDrawingScales$ = of(<any>[]);
    });
    it('should return old scales when the new scales feature flag is disabled', () => {
      const drawingFacade = TestBed.inject(DrawingsFacade);
      const stateService = TestBed.inject(StateService);
      stateService.enableNewScales$ = of(false);
      drawingFacade.selectedDrawing$ = of(<any>{});
      const subject = TestBed.inject(ScalesService);
      const emits = [];
      subject.scales$.subscribe(e => emits.push(e));
      expect(emits[0]).toEqual(oldScalesMock);
    });

    it('should return the new scales when the new scales feature flag is enabled', () => {
      const drawingFacade = TestBed.inject(DrawingsFacade);
      const stateService = TestBed.inject(StateService);
      stateService.enableNewScales$ = of(true);
      drawingFacade.selectedDrawing$ = of(<any>{ scaleId: '132558', scale: <any>{ id: '132558' } });
      const subject = TestBed.inject(ScalesService);
      const emits = [];
      subject.allNewScales$ = newScalesMock$;
      subject.allNewScales$.subscribe(e => emits.push(e));
      subject.scales$.subscribe(e => emits.push(e));

      expect(emits[0]).toEqual(newScalesMock);
    });

    it('should return the new scales & drawing scale when the new scales feature flag is enabled',() => {
      const drawingFacade = TestBed.inject(DrawingsFacade);
      drawingFacade.selectedDrawing$ = of(<any>{ scaleId: '132559', scale: <any>{ id: '132559' } });
      const stateService = TestBed.inject(StateService);
      stateService.enableNewScales$ = of(true);

      const subject = TestBed.inject(ScalesService);
      const emits = [];
      subject.allNewScales$ = newScalesMock$;
      subject.allNewScales$.subscribe(e => emits.push(e));
      subject.scales$.subscribe(e => emits.push(e));
      const newScalesMock = [
        {
          id: "132558", name: "1/39 = 1", screenLength: 1, screenLengthUoM: "Inches",
          drawingLength: 5, drawingUoM: null, category: "Metric", scaleType: ScaleType.Metric
        },
      ];

      expect(emits[0]).toEqual(newScalesMock);
    });

    it('should return the new scales + the orphaned old scale when the new scales feature flag is enabled', async(done) => {
      const stateService = TestBed.inject(StateService);
      stateService.enableNewScales$ = of(true);
      const drawingFacade = TestBed.inject(DrawingsFacade);
      drawingFacade.allScales$ = oldScalesMock$;
      drawingFacade.allCalibratedDrawingScales$ = of(<any>[]);
      drawingFacade.selectedDrawing$ = of(<any>{ scaleId: 'old-scaleId', scale: null });
      
      const subject = TestBed.inject(ScalesService);
      const emits = [];
      subject.allNewScales$ = newScalesMock$;
      subject.allNewScales$.subscribe(e => emits.push(e));
      subject.scales$.subscribe(e => emits.push(e));
      expect(emits[0].length).toEqual(1);
      done()
    });

    it('should return the new scales + calibrated scales when the new scales feature flag is enabled and scaleId on the drawing is not set.', async(done) => {
      const stateService = TestBed.inject(StateService);
      stateService.enableNewScales$ = of(true);
      const drawingFacade = TestBed.inject(DrawingsFacade);
      drawingFacade.allScales$ = oldScalesMock$;
      drawingFacade.allCalibratedDrawingScales$ = of(<any>[]);
      drawingFacade.selectedDrawing$ = of(<any>{ scaleId: null, scale: null });

      const subject = TestBed.inject(ScalesService);
      const emits = [];
      subject.allNewScales$ = newScalesMock$;
      subject.allNewScales$.subscribe(e => emits.push(e));
      subject.scales$.subscribe(e => emits.push(e));
      expect(emits[0].length).toEqual(1);
      done()
    });
  })

});


