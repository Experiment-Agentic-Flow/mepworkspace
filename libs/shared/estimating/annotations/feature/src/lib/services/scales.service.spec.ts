import { TestBed } from '@angular/core/testing';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { IsometricScalesService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { ScalesService } from './scales.service';

describe('ScalesService', () => {
  let stateServiceStub: StateService;
  let isometricScaleServiceStub;

  beforeEach(() => {
    stateServiceStub = <any>{
      allScales$: of([]),
      allNewScales$: of([]),
      allCalibratedScales$: of([]),
      selectedDrawing$: of(<any>{}),
      activeDrawingScale$: of(<any>{}),
      isometricScale$: of(false),
      isMetric$: of(),
      userId$: of('user-id'),
    };

    isometricScaleServiceStub = <any>{
      getIsoScale() {},
      getIsoMetricScale() {},
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        ScalesService,
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: IsometricScalesService, useFactory: () => isometricScaleServiceStub },
      ],
    });
  });

  it('should be created', () => {
    const service: ScalesService = TestBed.inject(ScalesService);
    expect(service).toBeTruthy();
  });

  describe('scales$', () => {
    beforeEach(() => {
      const oldScalesMock = <any>[{ id: 'old-scaleId', name: 'old-scale-name', drawingUoM: { isMetric: true } }];
      const oldScalesMock$ = of(oldScalesMock);
      stateServiceStub.isometricScale$ = of(true);
      stateServiceStub.isMetric$ = of(true);
      const newScalesMock = <any[]>[
        {
          id: '132558',
          name: '1/39 = 1',
          screenLength: 1,
          screenLengthUoM: 'Inches',
          drawingLength: 5,
          drawingUoM: { isMetric: true },
          category: 'Metric',
          scaleType: 'Metric',
        },
      ];
      const newScalesMock$ = of(newScalesMock);
      stateServiceStub.allNewScales$ = newScalesMock$;
      stateServiceStub.allScales$ = oldScalesMock$;
      stateServiceStub.allCalibratedScales$ = of([]);
    });

    it('should return the new scales', (done) => {
      stateServiceStub.selectedDrawing$ = of(<any>{ scaleId: '132558', scale: <any>{ id: '132558', name: 'scale-1' } });

      const subject = TestBed.inject(ScalesService);

      subject.scales$.subscribe((e) => {
        expect(e.length).toEqual(2);
        done();
      });
    });

    it('should return the new scales & drawing scale', (done) => {
      stateServiceStub.isMetric$ = of(true);
      stateServiceStub.selectedDrawing$ = of(<any>{ scaleId: '132559', scale: <any>{ id: '132559', name: 'scale-1' } });

      const subject = TestBed.inject(ScalesService);

      subject.scales$.subscribe((e) => {
        expect(e.length).toEqual(3);
        done();
      });
    });

    it('should return the new scales + the orphaned old scale', (done) => {
      stateServiceStub.isMetric$ = of(true);
      stateServiceStub.selectedDrawing$ = of(<any>{
        scaleId: 'old-scaleId',
        scale: <any>{ id: '132559', name: 'scale-1', drawingUoM: { isMetric: true } },
      });

      const subject = TestBed.inject(ScalesService);
      subject.scales$.subscribe((e) => {
        expect(e.length).toEqual(3);
        expect(e.some((scale) => scale.id === 'old-scaleId')).toBe(true);
        expect(e.some((scale) => scale.id === '132558')).toBe(true);
        done();
      });
    });

    it('should return the new scales + calibrated scales when scaleId on the drawing is not set', (done) => {
      stateServiceStub.selectedDrawing$ = of(<any>{ scaleId: null, scale: <any>{ id: '132559', name: 'scale-1' } });

      const subject = TestBed.inject(ScalesService);

      subject.scales$.subscribe((e) => {
        expect(e.length).toEqual(3);
        done();
      });
    });

    describe('sorting', () => {
      const testScalesSortMock = <any[]>[
        {
          name: 'Name C',
          screenLength: 1,
          screenUnitType: 'Inches',
          drawingLength: 3,
          drawingUnitType: 'Inches',
          drawingUoM: { isMetric: false },
        },
        {
          name: 'Name B',
          screenLength: 4,
          screenUnitType: 'Inches',
          drawingLength: 4,
          drawingUnitType: 'Inches',
          drawingUoM: { isMetric: false },
        },
        {
          name: 'Name A',
          screenLength: 3,
          screenUnitType: 'Inches',
          drawingLength: 2,
          drawingUnitType: 'Inches',
          drawingUoM: { isMetric: false },
        },
        {
          name: 'Name D',
          screenLength: 2,
          screenUnitType: 'Inches',
          drawingLength: 1,
          drawingUnitType: 'Inches',
          drawingUoM: { isMetric: false },
        },
      ];

      const testCalibratedScalesMock = <any[]>[
        {
          name: 'calibrated 1',
          screenLength: 1,
          screenUnitType: 'Inches',
          drawingLength: 3,
          drawingUnitType: 'Inches',
          drawingUoM: { isMetric: false },
          scaleType: ScaleType.Calibrated,
        },
        {
          name: 'calibrated 2',
          screenLength: 4,
          screenUnitType: 'Inches',
          drawingLength: 4,
          drawingUnitType: 'Inches',
          drawingUoM: { isMetric: false },
          scaleType: ScaleType.Calibrated,
        },
      ];

      beforeEach(() => {
        stateServiceStub.allNewScales$ = of(testScalesSortMock);
        stateServiceStub.allScales$ = of([]);
        stateServiceStub.allCalibratedScales$ = of(testCalibratedScalesMock);
        stateServiceStub.selectedDrawing$ = of(<any>{});
        stateServiceStub.isMetric$ = of(false);
      });

      it('should sort by ascending name if no user customization is found', () => {
        const _localStorage = Object.getPrototypeOf(localStorage);
        spyOn(_localStorage, 'getItem');

        const subject = TestBed.inject(ScalesService);
        const emits = [];
        subject.scales$.subscribe((e) => emits.push(e));

        expect(emits[0].length).toEqual(7);
        expect(emits[0][0].name).toEqual('Name A');
        expect(emits[0][1].name).toEqual('Name B');
        expect(emits[0][2].name).toEqual('Name C');
        expect(emits[0][3].name).toEqual('Name D');
        expect(emits[0][4].name).toEqual('calibrated 1');
        expect(emits[0][5].name).toEqual('calibrated 2');
        expect(emits[0][6]).toEqual(undefined); // Isometric scale
      });

      it('should sort by ascending name when stored in user customization', () => {
        const storedGridState = {
          columns: [
            {
              name: 'name',
              sortOrder: 'asc',
              sortIndex: 0,
            },
            { name: 'screenLength' },
            { name: 'drawingLength' },
          ],
        };
        const _localStorage = Object.getPrototypeOf(localStorage);
        spyOn(_localStorage, 'getItem').and.returnValue(JSON.stringify(storedGridState));

        const subject = TestBed.inject(ScalesService);
        const emits = [];
        subject.scales$.subscribe((e) => emits.push(e));

        console.log(emits[0]);
        expect(emits[0].length).toEqual(7);
        expect(emits[0][0].name).toEqual('Name A');
        expect(emits[0][1].name).toEqual('Name B');
        expect(emits[0][2].name).toEqual('Name C');
        expect(emits[0][3].name).toEqual('Name D');
        expect(emits[0][4].name).toEqual('calibrated 1');
        expect(emits[0][5].name).toEqual('calibrated 2');
        expect(emits[0][6]).toEqual(undefined); // Isometric scale
      });

      it('should sort by ascending screenLength when stored in user customization', () => {
        const storedGridState = {
          columns: [
            { name: 'name' },
            {
              name: 'screenLength',
              sortOrder: 'asc',
              sortIndex: 0,
            },
            { name: 'drawingLength' },
          ],
        };
        const _localStorage = Object.getPrototypeOf(localStorage);
        spyOn(_localStorage, 'getItem').and.returnValue(JSON.stringify(storedGridState));

        const subject = TestBed.inject(ScalesService);
        const emits = [];
        subject.scales$.subscribe((e) => emits.push(e));

        console.log(emits[0]);
        expect(emits[0].length).toEqual(7);
        expect(emits[0][0].name).toEqual('Name C');
        expect(emits[0][1].name).toEqual('Name D');
        expect(emits[0][2].name).toEqual('Name A');
        expect(emits[0][3].name).toEqual('Name B');
        expect(emits[0][4].name).toEqual('calibrated 1');
        expect(emits[0][5].name).toEqual('calibrated 2');
        expect(emits[0][6]).toEqual(undefined); // Isometric scale
      });

      it('should sort by ascending drawingLength when stored in user customization', () => {
        const storedGridState = {
          columns: [
            { name: 'name' },
            { name: 'screenLength' },
            {
              name: 'drawingLength',
              sortOrder: 'asc',
              sortIndex: 0,
            },
          ],
        };
        const _localStorage = Object.getPrototypeOf(localStorage);
        spyOn(_localStorage, 'getItem').and.returnValue(JSON.stringify(storedGridState));

        const subject = TestBed.inject(ScalesService);
        const emits = [];
        subject.scales$.subscribe((e) => emits.push(e));

        console.log(emits[0]);
        expect(emits[0].length).toEqual(7);
        expect(emits[0][0].name).toEqual('Name D');
        expect(emits[0][1].name).toEqual('Name A');
        expect(emits[0][2].name).toEqual('Name C');
        expect(emits[0][3].name).toEqual('Name B');
        expect(emits[0][4].name).toEqual('calibrated 1');
        expect(emits[0][5].name).toEqual('calibrated 2');
        expect(emits[0][6]).toEqual(undefined); // Isometric scale
      });

      it('should sort by descending name when stored in user customization', () => {
        const storedGridState = {
          columns: [
            {
              name: 'name',
              sortOrder: 'desc',
              sortIndex: 0,
            },
            { name: 'screenLength' },
            { name: 'drawingLength' },
          ],
        };
        const _localStorage = Object.getPrototypeOf(localStorage);
        spyOn(_localStorage, 'getItem').and.returnValue(JSON.stringify(storedGridState));

        const subject = TestBed.inject(ScalesService);
        const emits = [];
        subject.scales$.subscribe((e) => emits.push(e));

        console.log(emits[0]);
        expect(emits[0].length).toEqual(7);
        expect(emits[0][0].name).toEqual('Name D');
        expect(emits[0][1].name).toEqual('Name C');
        expect(emits[0][2].name).toEqual('Name B');
        expect(emits[0][3].name).toEqual('Name A');
        expect(emits[0][4].name).toEqual('calibrated 2');
        expect(emits[0][5].name).toEqual('calibrated 1');
        expect(emits[0][6]).toEqual(undefined); // Isometric scale
      });

      it('should sort by descending screenLength when stored in user customization', () => {
        const storedGridState = {
          columns: [
            { name: 'name' },
            {
              name: 'screenLength',
              sortOrder: 'desc',
              sortIndex: 0,
            },
            { name: 'drawingLength' },
          ],
        };
        const _localStorage = Object.getPrototypeOf(localStorage);
        spyOn(_localStorage, 'getItem').and.returnValue(JSON.stringify(storedGridState));

        const subject = TestBed.inject(ScalesService);
        const emits = [];
        subject.scales$.subscribe((e) => emits.push(e));

        console.log(emits[0]);
        expect(emits[0].length).toEqual(7);
        expect(emits[0][0].name).toEqual('Name B');
        expect(emits[0][1].name).toEqual('Name A');
        expect(emits[0][2].name).toEqual('Name D');
        expect(emits[0][3].name).toEqual('Name C');
        expect(emits[0][4].name).toEqual('calibrated 2');
        expect(emits[0][5].name).toEqual('calibrated 1');
        expect(emits[0][6]).toEqual(undefined); // Isometric scale
      });

      it('should sort by descending drawingLength when stored in user customization', () => {
        const storedGridState = {
          columns: [
            { name: 'name' },
            { name: 'screenLength' },
            {
              name: 'drawingLength',
              sortOrder: 'desc',
              sortIndex: 0,
            },
          ],
        };
        const _localStorage = Object.getPrototypeOf(localStorage);
        spyOn(_localStorage, 'getItem').and.returnValue(JSON.stringify(storedGridState));

        const subject = TestBed.inject(ScalesService);
        const emits = [];
        subject.scales$.subscribe((e) => emits.push(e));

        console.log(emits[0]);
        expect(emits[0].length).toEqual(7);
        expect(emits[0][0].name).toEqual('Name B');
        expect(emits[0][1].name).toEqual('Name C');
        expect(emits[0][2].name).toEqual('Name A');
        expect(emits[0][3].name).toEqual('Name D');
        expect(emits[0][4].name).toEqual('calibrated 2');
        expect(emits[0][5].name).toEqual('calibrated 1');
        expect(emits[0][6]).toEqual(undefined); // Isometric scale
      });
    });
  });

  describe('selectedScale$', () => {
    const testScalesSortMock = <any[]>[
      {
        name: 'Name C',
        id: 'scale-3',
        screenLength: 1,
        screenUnitType: 'Inches',
        drawingLength: 3,
        drawingUnitType: 'Inches',
      },
      {
        name: 'Name B',
        id: 'scale-2',
        screenLength: 4,
        screenUnitType: 'Inches',
        drawingLength: 4,
        drawingUnitType: 'Inches',
      },
      {
        name: 'Name A',
        id: 'scale-1',
        screenLength: 3,
        screenUnitType: 'Inches',
        drawingLength: 2,
        drawingUnitType: 'Inches',
      },
      {
        name: 'Name D',
        id: 'scale-4',
        screenLength: 2,
        screenUnitType: 'Inches',
        drawingLength: 1,
        drawingUnitType: 'Inches',
      },
    ];

    const testCalibratedScalesSortMock = <any[]>[
      {
        name: 'Calibrated Name B',
        id: 'calibrated-scale-2',
        screenLength: 4,
        screenUnitType: 'Inches',
        drawingLength: 4,
        drawingUnitType: 'Inches',
      },
      {
        name: 'Calibrated Name A',
        id: 'calibrated-scale-1',
        screenLength: 3,
        screenUnitType: 'Inches',
        drawingLength: 2,
        drawingUnitType: 'Inches',
      },
    ];

    const testOldScalesSortMock = <any[]>[
      {
        name: 'Old Name A',
        id: 'old-scale-1',
        drawingId: 'old-drawing-1',
        screenLength: 4,
        screenUnitType: 'Inches',
        drawingLength: 4,
        drawingUnitType: 'Inches',
        scaleType: 0,
      },
    ];

    beforeEach(() => {
      stateServiceStub.allNewScales$ = of(testScalesSortMock);
      stateServiceStub.allScales$ = of(testOldScalesSortMock);
      stateServiceStub.allCalibratedScales$ = of(testCalibratedScalesSortMock);
      stateServiceStub.selectedDrawing$ = of(<any>{});
    });

    it('should return scale on the drawing', () => {
      const mockActiveDrawingScale = <any>{ id: 'old-scale' };
      stateServiceStub.activeDrawingScale$ = of(mockActiveDrawingScale);
      stateServiceStub.selectedDrawing$ = of(<any>{ scale: <any>{ id: 'new-scale', name: 'scale-1' } });

      const subject = TestBed.inject(ScalesService);
      const emits = [];
      subject.selectedScale$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual(<any>{ id: 'new-scale', name: 'scale-1' });
    });

    it('should return an old scale if selected scale not found in the new scales or calibrated scales', () => {
      const mockActiveDrawingScale = <any>{ id: 'old-scale' };
      stateServiceStub.activeDrawingScale$ = of(mockActiveDrawingScale);
      stateServiceStub.selectedDrawing$ = of(<any>{
        scale: <any>{ id: 'new-scale', name: 'scale-1', drawingId: 'old-drawing' },
      });

      const subject = TestBed.inject(ScalesService);
      const emits = [];
      subject.selectedScale$.subscribe((e) => emits.push(e));
      expect(emits[0]).toEqual(<any>{ id: 'new-scale', name: 'scale-1', drawingId: 'old-drawing' });
    });
  });

  describe('filter by uom', () => {
    const testScalesSortMock = <any[]>[
      {
        name: 'Name C',
        screenLength: 1,
        screenUnitType: 'Centimeters',
        drawingLength: 3,
        drawingUnitType: 'Meters',
        drawingUoM: { isMetric: true },
      },
      {
        name: 'Name B',
        screenLength: 4,
        screenUnitType: 'Inches',
        drawingLength: 4,
        drawingUnitType: 'Meters',
        drawingUoM: { isMetric: true },
      },
      {
        name: 'Name A',
        screenLength: 3,
        screenUnitType: 'Centimeters',
        drawingLength: 2,
        drawingUnitType: 'Feet',
        drawingUoM: { isMetric: false },
      },
      {
        name: 'Name D',
        screenLength: 2,
        screenUnitType: 'Inches',
        drawingLength: 1,
        drawingUnitType: 'Feet',
        drawingUoM: { isMetric: false },
      },
    ];

    const testCalibratedScalesMock = <any[]>[
      {
        name: 'Calibrated 1',
        screenLength: 1,
        screenUnitType: 'Centimeters',
        drawingLength: 3,
        drawingUnitType: 'Feet',
        drawingUoM: { isMetric: false },
        scaleType: ScaleType.Calibrated,
      },
      {
        name: 'Calibrated 2',
        screenLength: 4,
        screenUnitType: 'Inches',
        drawingLength: 4,
        drawingUnitType: 'Meters',
        drawingUoM: { isMetric: true },
        scaleType: ScaleType.Calibrated,
      },
    ];

    beforeEach(() => {
      stateServiceStub.allNewScales$ = of(testScalesSortMock);
      stateServiceStub.allScales$ = of([]);
      stateServiceStub.allCalibratedScales$ = of(testCalibratedScalesMock);
      stateServiceStub.selectedDrawing$ = of(<any>{});
    });

    it('should return only the metric scales', (done) => {
      stateServiceStub.isMetric$ = of(true);
      stateServiceStub.selectedDrawing$ = of(<any>{ scaleId: '132558', scale: <any>{ id: '132558', name: 'scale-1' } });

      const subject = TestBed.inject(ScalesService);

      subject.scales$.subscribe((e) => {
        expect(e.length).toEqual(4);
        expect(e.some((scale) => scale.name === 'Name A')).toBe(false);
        expect(e.some((scale) => scale.name === 'Name B')).toBe(true);
        expect(e.some((scale) => scale.name === 'Name C')).toBe(true);
        expect(e.some((scale) => scale.name === 'Name D')).toBe(false);
        expect(e.some((scale) => scale.name === 'Calibrated 1')).toBe(false);
        expect(e.some((scale) => scale.name === 'Calibrated 2')).toBe(true);

        done();
      });
    });

    it('should return only the imperial scales', (done) => {
      stateServiceStub.isMetric$ = of(false);
      stateServiceStub.selectedDrawing$ = of(<any>{
        scaleId: '132558',
        scale: <any>{ id: '132558', name: 'scale-1' },
      });

      const subject = TestBed.inject(ScalesService);

      subject.scales$.subscribe((e) => {
        expect(e.length).toEqual(4);
        expect(e.some((scale) => scale.name === 'Name A')).toBe(true);
        expect(e.some((scale) => scale.name === 'Name B')).toBe(false);
        expect(e.some((scale) => scale.name === 'Name C')).toBe(false);
        expect(e.some((scale) => scale.name === 'Name D')).toBe(true);
        expect(e.some((scale) => scale.name === 'Calibrated 1')).toBe(true);
        expect(e.some((scale) => scale.name === 'Calibrated 2')).toBe(false);

        done();
      });
    });
  });
});
