import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { ScalesService } from './scales.service';

describe('ScalesService', () => {
  let stateServiceStub: StateService = <any>{
    allScales$: of([]),
    allNewScales$: of([]),
    allCalibratedScales$: of([]),
    selectedDrawing$: of(<any>{}),
    enableNewScales$: of(false),
    activeDrawingScale$: of(<any>{})
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        ScalesService,
        { provide: StateService, useFactory: () => stateServiceStub }
      ],
    })
  );

  it('should be created', () => {
    const service: ScalesService = TestBed.inject(ScalesService);
    expect(service).toBeTruthy();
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
      stateServiceStub.allNewScales$ = newScalesMock$;
      stateServiceStub.allScales$ = oldScalesMock$;
      stateServiceStub.allCalibratedScales$ = of(<any>[]);
    });

    it('should return old scales when the new scales feature flag is disabled', () => {
      stateServiceStub.enableNewScales$ = of(false);
      stateServiceStub.selectedDrawing$ = of(<any>{});
      const subject = TestBed.inject(ScalesService);
      const emits = [];
      subject.scales$.subscribe(e => emits.push(e));

      expect(emits[0]).toEqual(oldScalesMock);
    });


    it('should return the new scales when the new scales feature flag is enabled', () => {
      stateServiceStub.enableNewScales$ = of(true);
      stateServiceStub.selectedDrawing$ = of(<any>{ scaleId: '132558', scale: <any>{ id: '132558' } });

      const subject = TestBed.inject(ScalesService);
      const emits = [];
      subject.scales$.subscribe(e => emits.push(e));

      expect(emits[0]).toEqual(newScalesMock);
    });

    it('should return the new scales & drawing scale when the new scales feature flag is enabled', () => {
      stateServiceStub.enableNewScales$ = of(true);
      stateServiceStub.selectedDrawing$ = of(<any>{ scaleId: '132559', scale: <any>{ id: '132559' } });

      const subject = TestBed.inject(ScalesService);
      const emits = [];
      subject.scales$.subscribe(e => emits.push(e));

      const newScalesMock = [
        {
          id: "132558", name: "1/39 = 1", screenLength: 1, screenLengthUoM: "Inches",
          drawingLength: 5, drawingUoM: null, category: "Metric", scaleType: "Metric"
        },
        {
          id: '132559'
        }
      ];

      expect(emits[0]).toEqual(newScalesMock);
    });

    it('should return the new scales + the orphaned old scale when the new scales feature flag is enabled', () => {
      stateServiceStub.enableNewScales$ = of(true);
      stateServiceStub.selectedDrawing$ = of(<any>{ scaleId: 'old-scaleId', scale: null });

      const subject = TestBed.inject(ScalesService);
      const emits = [];
      subject.scales$.subscribe(e => emits.push(e));

      expect(emits[0].length).toEqual(2);
      expect(emits[0].some(scale => scale.id === 'old-scaleId')).toBe(true);
      expect(emits[0].some(scale => scale.id === '132558')).toBe(true);
    });

    it('should return the new scales + calibrated scales when the new scales feature flag is enabled and scaleId on the drawing is not set.', () => {
      stateServiceStub.enableNewScales$ = of(true);
      stateServiceStub.selectedDrawing$ = of(<any>{ scaleId: null, scale: null });

      const subject = TestBed.inject(ScalesService);
      const emits = [];
      subject.scales$.subscribe(e => emits.push(e));

      expect(emits[0]).toEqual(newScalesMock);
    });
  });

  describe('selectedScale$', () => {
    it('should return activeDrawingScale when the new scales feature flag is disabled', () => {
      stateServiceStub.enableNewScales$ = of(false);
      const mockActiveDrawingScale = <any>{ id: 'old-scale' };
      stateServiceStub.activeDrawingScale$ = of(mockActiveDrawingScale);
      stateServiceStub.selectedDrawing$ = of(<any>{});

      const subject = TestBed.inject(ScalesService);
      const emits = [];
      subject.selectedScale$.subscribe(e => emits.push(e));

      expect(emits[0]).toEqual(mockActiveDrawingScale);
    });

    it('should return scale on the drawing when the new scales feature flag is enabled', () => {
      stateServiceStub.enableNewScales$ = of(true);
      const mockActiveDrawingScale = <any>{ id: 'old-scale' };
      stateServiceStub.activeDrawingScale$ = of(mockActiveDrawingScale);
      stateServiceStub.selectedDrawing$ = of(<any>{ scale: <any>{ id: 'new-scale' } });

      const subject = TestBed.inject(ScalesService);
      const emits = [];
      subject.selectedScale$.subscribe(e => emits.push(e));

      expect(emits[0]).toEqual(<any>{ id: 'new-scale' });
    });
  });

});
