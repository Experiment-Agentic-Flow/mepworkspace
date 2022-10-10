import { of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { IsometricScalesService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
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
    isMetric$: of(),
    userId$: of('user-id'),
  };

  const isometricScaleServiceStub = <any>{
    getIsoScale() {},
    getIsoMetricScale() {},
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        ScalesService,
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: IsometricScalesService, useFactory: () => isometricScaleServiceStub },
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
        id: '132558',
        name: '1/39 = 1',
        screenLength: 1,
        screenLengthUoM: 'Inches',
        drawingLength: 5,
        drawingUoM: null,
        category: 'Metric',
        scaleType: 'Metric',
      },
    ];

    const newScalesMock$ = of(newScalesMock);

    beforeEach(() => {
      stateServiceStub.allNewScales$ = newScalesMock$;
      stateServiceStub.allScales$ = oldScalesMock$;
      stateServiceStub.allCalibratedScales$ = of([]);
    });

    it('should return the new scales', () => {
      stateServiceStub.selectedDrawing$ = of(<any>{ scaleId: '132558', scale: <any>{ id: '132558', name: 'scale-1' } });

      const subject = TestBed.inject(ScalesService);
      const emits = [];
      subject.scales$.subscribe((e) => emits.push(e));

      expect(emits[0].length).toEqual(2);
    });

    it('should return the new scales & drawing scale', () => {
      stateServiceStub.isMetric$ = of(true);
      stateServiceStub.selectedDrawing$ = of(<any>{ scaleId: '132559', scale: <any>{ id: '132559', name: 'scale-1' } });

      const subject = TestBed.inject(ScalesService);
      const emits = [];
      subject.scales$.subscribe((e) => emits.push(e));

      expect(emits[0].length).toEqual(3);
    });

    it('should return the new scales + the orphaned old scale', () => {
      stateServiceStub.isMetric$ = of(false);
      stateServiceStub.selectedDrawing$ = of(<any>{
        scaleId: 'old-scaleId',
        scale: <any>{ id: '132559', name: 'scale-1' },
      });

      const subject = TestBed.inject(ScalesService);
      const emits = [];
      subject.scales$.subscribe((e) => emits.push(e));

      expect(emits[0].length).toEqual(3);
      expect(emits[0].some((scale) => scale.id === 'old-scaleId')).toBe(true);
      expect(emits[0].some((scale) => scale.id === '132558')).toBe(true);
    });

    it('should return the new scales + calibrated scales when scaleId on the drawing is not set', () => {
      stateServiceStub.selectedDrawing$ = of(<any>{ scaleId: null, scale: <any>{ id: '132559', name: 'scale-1' } });

      const subject = TestBed.inject(ScalesService);
      const emits = [];
      subject.scales$.subscribe((e) => emits.push(e));

      expect(emits[0].length).toEqual(3);
    });

    describe('sorting', () => {
      const testScalesSortMock = <any[]>[
        {
          name: 'Name C',
          screenLength: 1,
          screenUnitType: 'Inches',
          drawingLength: 3,
          drawingUnitType: 'Inches',
        },
        {
          name: 'Name B',
          screenLength: 4,
          screenUnitType: 'Inches',
          drawingLength: 4,
          drawingUnitType: 'Inches',
        },
        {
          name: 'Name A',
          screenLength: 3,
          screenUnitType: 'Inches',
          drawingLength: 2,
          drawingUnitType: 'Inches',
        },
        {
          name: 'Name D',
          screenLength: 2,
          screenUnitType: 'Inches',
          drawingLength: 1,
          drawingUnitType: 'Inches',
        },
      ];

      beforeEach(() => {
        stateServiceStub.allNewScales$ = of(testScalesSortMock);
        stateServiceStub.allScales$ = of([]);
        stateServiceStub.allCalibratedScales$ = of([]);
        stateServiceStub.selectedDrawing$ = of(<any>{});
      });

      it('should sort by ascending name if no user customization is found', () => {
        window.localStorage.getItem = jasmine.createSpy('getItem').and.returnValue(undefined);

        const subject = TestBed.inject(ScalesService);
        const emits = [];
        subject.scales$.subscribe((e) => emits.push(e));

        expect(emits[0].length).toEqual(5);
        expect(emits[0][0].name).toEqual('Name A');
        expect(emits[0][1].name).toEqual('Name B');
        expect(emits[0][2].name).toEqual('Name C');
        expect(emits[0][3].name).toEqual('Name D');
        expect(emits[0][4]).toEqual(undefined); // Isometric scale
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
        window.localStorage.getItem = jasmine.createSpy('getItem').and.returnValue(JSON.stringify(storedGridState));

        const subject = TestBed.inject(ScalesService);
        const emits = [];
        subject.scales$.subscribe((e) => emits.push(e));

        console.log(emits[0]);
        expect(emits[0].length).toEqual(5);
        expect(emits[0][0].name).toEqual('Name A');
        expect(emits[0][1].name).toEqual('Name B');
        expect(emits[0][2].name).toEqual('Name C');
        expect(emits[0][3].name).toEqual('Name D');
        expect(emits[0][4]).toEqual(undefined); // Isometric scale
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
        window.localStorage.getItem = jasmine.createSpy('getItem').and.returnValue(JSON.stringify(storedGridState));

        const subject = TestBed.inject(ScalesService);
        const emits = [];
        subject.scales$.subscribe((e) => emits.push(e));

        console.log(emits[0]);
        expect(emits[0].length).toEqual(5);
        expect(emits[0][0].name).toEqual('Name C');
        expect(emits[0][1].name).toEqual('Name D');
        expect(emits[0][2].name).toEqual('Name A');
        expect(emits[0][3].name).toEqual('Name B');
        expect(emits[0][4]).toEqual(undefined); // Isometric scale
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
        window.localStorage.getItem = jasmine.createSpy('getItem').and.returnValue(JSON.stringify(storedGridState));

        const subject = TestBed.inject(ScalesService);
        const emits = [];
        subject.scales$.subscribe((e) => emits.push(e));

        console.log(emits[0]);
        expect(emits[0].length).toEqual(5);
        expect(emits[0][0].name).toEqual('Name D');
        expect(emits[0][1].name).toEqual('Name A');
        expect(emits[0][2].name).toEqual('Name C');
        expect(emits[0][3].name).toEqual('Name B');
        expect(emits[0][4]).toEqual(undefined); // Isometric scale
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
        window.localStorage.getItem = jasmine.createSpy('getItem').and.returnValue(JSON.stringify(storedGridState));

        const subject = TestBed.inject(ScalesService);
        const emits = [];
        subject.scales$.subscribe((e) => emits.push(e));

        console.log(emits[0]);
        expect(emits[0].length).toEqual(5);
        expect(emits[0][0].name).toEqual('Name D');
        expect(emits[0][1].name).toEqual('Name C');
        expect(emits[0][2].name).toEqual('Name B');
        expect(emits[0][3].name).toEqual('Name A');
        expect(emits[0][4]).toEqual(undefined); // Isometric scale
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
        window.localStorage.getItem = jasmine.createSpy('getItem').and.returnValue(JSON.stringify(storedGridState));

        const subject = TestBed.inject(ScalesService);
        const emits = [];
        subject.scales$.subscribe((e) => emits.push(e));

        console.log(emits[0]);
        expect(emits[0].length).toEqual(5);
        expect(emits[0][0].name).toEqual('Name B');
        expect(emits[0][1].name).toEqual('Name A');
        expect(emits[0][2].name).toEqual('Name D');
        expect(emits[0][3].name).toEqual('Name C');
        expect(emits[0][4]).toEqual(undefined); // Isometric scale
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
        window.localStorage.getItem = jasmine.createSpy('getItem').and.returnValue(JSON.stringify(storedGridState));

        const subject = TestBed.inject(ScalesService);
        const emits = [];
        subject.scales$.subscribe((e) => emits.push(e));

        console.log(emits[0]);
        expect(emits[0].length).toEqual(5);
        expect(emits[0][0].name).toEqual('Name B');
        expect(emits[0][1].name).toEqual('Name C');
        expect(emits[0][2].name).toEqual('Name A');
        expect(emits[0][3].name).toEqual('Name D');
        expect(emits[0][4]).toEqual(undefined); // Isometric scale
      });
    });
  });

  describe('selectedScale$', () => {
    it('should return scale on the drawing', () => {
      const mockActiveDrawingScale = <any>{ id: 'old-scale' };
      stateServiceStub.activeDrawingScale$ = of(mockActiveDrawingScale);
      stateServiceStub.selectedDrawing$ = of(<any>{ scale: <any>{ id: 'new-scale', name: 'scale-1' } });

      const subject = TestBed.inject(ScalesService);
      const emits = [];
      subject.selectedScale$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual(<any>{ id: 'new-scale', name: 'scale-1' });
    });
  });
});
