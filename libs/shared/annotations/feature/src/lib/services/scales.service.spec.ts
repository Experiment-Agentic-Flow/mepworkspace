import { TestBed } from '@angular/core/testing';
import { Scale } from '@hcworkspace/data-models/estimate-models';
import { IsometricScalesService } from '@hcworkspace/shared/drawings/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { ScalesService } from './scales.service';

describe('ScalesService', () => {
  let stateServiceStub: StateService = <any>{
    allScales$: of([]),
    allNewScales$: of([]),
    allCalibratedScales$: of([]),
    selectedDrawing$: of(<any>{}),
    activeDrawingScale$: of(<any>{}),
    isometricScale$: of(false),
    isMetric$: of()
  };
  
  const isometricScaleServiceStub = <any>{
    getIsoScale() { },
    getIsoMetricScale() { },
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        ScalesService,
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: IsometricScalesService, useFactory: () => isometricScaleServiceStub }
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
    stateServiceStub.isometricScale$ = of(true);
    stateServiceStub.isMetric$ = of(true);
    const newScalesMock = <any[]>[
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


    it('should return the new scales ', () => {
      stateServiceStub.selectedDrawing$ = of(<any>{ scaleId: '132558', scale: <any>{ id: '132558' } });

      const subject = TestBed.inject(ScalesService);
      const emits = [];
      subject.scales$.subscribe(e => emits.push(e));

      expect(emits[0].length).toEqual(2);
    });

    it('should return the new scales & drawing scale ', () => {
      stateServiceStub.isMetric$ = of(true);
      stateServiceStub.selectedDrawing$ = of(<any>{ scaleId: '132559', scale: <any>{ id: '132559' } });

      const subject = TestBed.inject(ScalesService);
      const emits = [];
      subject.scales$.subscribe(e => emits.push(e));

      // const newScalesMock = [
      //   {
      //     id: "132558", name: "1/39 = 1", screenLength: 1, screenLengthUoM: "Inches",
      //     drawingLength: 5, drawingUoM: null, category: "Metric", scaleType: "Metric"
      //   },
      //   {
      //     id: '132559'
      //   }
      // ];

      // expect(emits[0]).toEqual(newScalesMock);
      expect(emits[0].length).toEqual(3);
    });

    it('should return the new scales + the orphaned old scale', () => {
      stateServiceStub.isMetric$ = of(false);
      stateServiceStub.selectedDrawing$ = of(<any>{ scaleId: 'old-scaleId', scale: <any>{ id: '132559' }});

      const subject = TestBed.inject(ScalesService);
      const emits = [];
      subject.scales$.subscribe(e => emits.push(e));

      expect(emits[0].length).toEqual(3);
      expect(emits[0].some(scale => scale.id === 'old-scaleId')).toBe(true);
      expect(emits[0].some(scale => scale.id === '132558')).toBe(true);
    });

    it('should return the new scales + calibrated scales when scaleId on the drawing is not set.', () => {
      stateServiceStub.selectedDrawing$ = of(<any>{ scaleId: null, scale: <any>{ id: '132559' }});

      const subject = TestBed.inject(ScalesService);
      const emits = [];
      subject.scales$.subscribe(e => emits.push(e));

      expect(emits[0].length).toEqual(3);
    });
  });

  describe('selectedScale$', () => {

    it('should return scale on the drawing', () => {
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
