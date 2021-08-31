import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { ScalesService } from './scales.service';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { ScalesFacade } from '@hcworkspace/shared/scales/data-access';
import { EstimatesFacade, MeasurementSystem } from '@hcworkspace/hcui/estimates/data-access';

describe('ScalesService', () => {
  let drawingsFacadeStub: DrawingsFacade = <any>{
    allCalibratedDrawingScales$: of([]),
    allScales$: of([]),
    selectedDrawing$: of(<any>{}),
  };

  let scalesFacadeStub: ScalesFacade = <any>{
    scales$: of([]),  
  };
  let estimatesFacadeStub: EstimatesFacade = <any>{
    selectedEstimateMeasurementSystem$: of([]),  
  };
  let stateServiceStub: StateService = <any>{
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

      const subject = TestBed.inject(ScalesService);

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

      const subject = TestBed.inject(ScalesService);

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
  describe('scales$', () => {
    const oldScalesMock = <any>[{ id: 'old-scaleId', name: 'old-scale-name' }];
    const oldScalesMock$ = of(oldScalesMock);
    const newScalesMock = [
      {
        id: "132558", name: "1/39 = 1", screenLength: 1, screenLengthUoM: "Inches",
        drawingLength: 5, drawingUoM: null, category: "Metric", scaleType: "Metric"
      }
    ];

    const newScalesMock$ = of(newScalesMock);

    beforeEach(() => {
      const subject = TestBed.inject(ScalesService);
      subject.allNewScales$ = newScalesMock$
     drawingsFacadeStub.allScales$ = oldScalesMock$;
     drawingsFacadeStub.allCalibratedDrawingScales$ = of(<any>[]);
  
    });

    it('should return old scales when the new scales feature flag is disabled', () => {
      stateServiceStub.enableNewScales$ = of(false);
      drawingsFacadeStub.selectedDrawing$ = of(<any>{});
      const subject = TestBed.inject(ScalesService);
      const emits = [];
      subject.scales$.subscribe(e => emits.push(e));

      expect(emits[0]).toEqual(oldScalesMock);
    });


    it('should return the new scales when the new scales feature flag is enabled', () => {
      stateServiceStub.enableNewScales$ = of(true);
      drawingsFacadeStub.selectedDrawing$ = of(<any>{ scaleId: '132558', scale: <any>{ id: '132558' } });

      const subject = TestBed.inject(ScalesService);
      const emits = [];
      subject.scales$.subscribe(e => emits.push(e));
      expect(emits.length).toEqual(1);
    });
    


    it('should return the new scales & drawing scale when the new scales feature flag is enabled', () => {
     
      stateServiceStub.enableNewScales$ = of(true);
      stateServiceStub.selectedDrawing$ = of(<any>{ scaleId: '132559', scale: <any>{ id: '132559' } });
    
      const subject = TestBed.inject(ScalesService);
      const emits = [];
      // subject.allNewScales$.subscribe(e => emits.push(e));
      subject.scales$.subscribe(e => emits.push(e));
     console.log(emits);
     
      const newScalesMock = <any>[
        {
          id: "132558", name: "1/39 = 1", screenLength: 1, screenLengthUoM: "Inches",
          drawingLength: 5, drawingUoM: null, category: "Metric", scaleType: "Metric"
        },
        {
          id: '132559'
        }
      ];

      expect(emits.length).toEqual(newScalesMock.length);
    });

    // it('should return the new scales + the orphaned old scale when the new scales feature flag is enabled', () => {
    //   stateServiceStub.enableNewScales$ = of(true);
    //   stateServiceStub.selectedDrawing$ = of(<any>{ scaleId: 'old-scaleId', scale: null });
    //   const subject = TestBed.inject(ScalesService);
    //   const emits = [];
    //   subject.allNewScales$.subscribe(e => emits.push(e));
  
    //   subject.scales$.subscribe(e => emits.push(e));

    //   expect(emits[0].length).toEqual(2);
    //   expect(emits[0].some(scale => scale.id === 'old-scaleId')).toBe(true);
    //   expect(emits[0].some(scale => scale.id === '132558')).toBe(true);
    // });

    // it('should return the new scales + calibrated scales when the new scales feature flag is enabled and scaleId on the drawing is not set.', () => {
    //   stateServiceStub.enableNewScales$ = of(true);
    //   stateServiceStub.selectedDrawing$ = of(<any>{ scaleId: null, scale: null });
    //   const scalesFacadeStub = TestBed.inject(ScalesFacade);
    //   scalesFacadeStub.scales$ = newScalesMock$;
    //   const estimatesFacadeStub = TestBed.inject(EstimatesFacade);
    //   estimatesFacadeStub.selectedEstimateMeasurementSystem$ = of(MeasurementSystem.UsScale);

    //   const subject = TestBed.inject(ScalesService);
    //   const emits = [];
    //   subject.allNewScales$.subscribe(e => emits.push(e));
    //   subject.scales$.subscribe(e => emits.push(e));

    //   expect(emits[0]).toEqual(newScalesMock);
    // });
  });

 
});
