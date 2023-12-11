import { TestBed } from '@angular/core/testing';
import { ScalesFacade } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade, IsometricScalesService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { of } from 'rxjs';
import { take } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { ScalesService } from './scales.service';

describe('ScalesService', () => {
  let storage: Partial<Storage>;

  let scalesFacadeStub: ScalesFacade;

  let estimatesFacadeStub: EstimatesFacade;

  let stateServiceStub: StateService;

  let isometricScaleServiceStub: IsometricScalesService;

  let drawingsFacadeStub: DrawingsFacade;

  beforeEach(() => {
    storage = {
      getItem: jasmine.createSpy('windowLocalStorage.getItem'),
      setItem: jasmine.createSpy('windowLocalStorage.setItem'),
    };
    spyOnProperty(window, 'localStorage').and.returnValue(storage as any);

    scalesFacadeStub = {
      scales$: of([]),
    } as ScalesFacade;

    estimatesFacadeStub = {
      selectedEstimateMeasurementSystem$: of(MeasurementSystem.UsScale),
    } as EstimatesFacade;

    stateServiceStub = {
      isMetric$: of({}),
      userId$: of('user-id'),
    } as StateService;

    isometricScaleServiceStub = {
      getIsoScale() {},
      getIsoMetricScale() {},
    } as IsometricScalesService;

    drawingsFacadeStub = {
      allCalibratedDrawingScales$: of([]),
    } as DrawingsFacade;

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      providers: [
        { provide: ScalesFacade, useValue: scalesFacadeStub },
        { provide: EstimatesFacade, useValue: estimatesFacadeStub },
        { provide: StateService, useValue: stateServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: IsometricScalesService, useValue: isometricScaleServiceStub },
        { provide: DrawingsFacade, useValue: drawingsFacadeStub },
      ],
    });
  });

  it('should be created', () => {
    const service: ScalesService = TestBed.inject(ScalesService);
    expect(service).toBeTruthy();
  });

  describe('allNewScales$', () => {
    const mockScales = of([
      {
        id: '132557',
        name: '1/39 = 1',
        screenLength: 1,
        screenLengthUoM: 'Inches',
        drawingLength: 5,
        drawingUoM: { isMetric: false, UnitOfMeasure: 'Meters', id: '1', name: 'Meters', abbreviation: 'M' },
        category: 'Imperial',
        scaleType: ScaleType.Imperial,
      },
      {
        id: '132558',
        name: '1/39 = 1',
        screenLength: 1,
        screenLengthUoM: 'Inches',
        drawingLength: 5,
        drawingUoM: { isMetric: true, UnitOfMeasure: 'Meters', id: '1', name: 'Meters', abbreviation: 'M' },
        category: 'Metric',
        scaleType: ScaleType.Metric,
      },
    ]);

    it('should return only Imperial Scales when US Scale system is selected', () => {
      const scalesFacadeStub = TestBed.inject(ScalesFacade);
      scalesFacadeStub.scales$ = mockScales;
      const estimatesFacadeStub = TestBed.inject(EstimatesFacade);
      estimatesFacadeStub.selectedEstimateMeasurementSystem$ = of(MeasurementSystem.UsScale);

      const stateServiceStub = TestBed.inject(StateService);
      stateServiceStub.isMetric$ = of(true);
      stateServiceStub.userId$ = of('user-id');

      const subject = TestBed.inject(ScalesService);
      const emits = [];

      subject.scales$.subscribe((e) => emits.push(e));

      expect(emits[0].length).toEqual(1);
    });

    it('should return only Metric Scales when UK Scale system is selected', () => {
      const scalesFacadeStub = TestBed.inject(ScalesFacade);
      scalesFacadeStub.scales$ = mockScales;

      const estimatesFacadeStub = TestBed.inject(EstimatesFacade);
      estimatesFacadeStub.selectedEstimateMeasurementSystem$ = of(MeasurementSystem.MetricScale);

      const stateServiceStub = TestBed.inject(StateService);
      stateServiceStub.isMetric$ = of(false);
      stateServiceStub.userId$ = of('user-id');

      const subject = TestBed.inject(ScalesService);
      const emits = [];
      subject.scales$.subscribe((e) => emits.push(e));

      expect(emits[0].length).toEqual(1);
      console.dir(emits);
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
        scaleType: ScaleType.Imperial,
        drawingUoM: { isMetric: false, UnitOfMeasure: 'Feet', id: '1', name: 'Feet', abbreviation: 'Ft' },
      },
      {
        name: 'Name B',
        screenLength: 4,
        screenUnitType: 'Inches',
        drawingLength: 4,
        drawingUnitType: 'Inches',
        scaleType: ScaleType.Imperial,
        drawingUoM: { isMetric: false, UnitOfMeasure: 'Feet', id: '1', name: 'Feet', abbreviation: 'Ft' },
      },
      {
        name: 'Name A',
        screenLength: 3,
        screenUnitType: 'Inches',
        drawingLength: 2,
        drawingUnitType: 'Inches',
        scaleType: ScaleType.Imperial,
        drawingUoM: { isMetric: false, UnitOfMeasure: 'Feet', id: '1', name: 'Feet', abbreviation: 'Ft' },
      },
      {
        name: 'Name D',
        screenLength: 2,
        screenUnitType: 'Inches',
        drawingLength: 1,
        drawingUnitType: 'Inches',
        scaleType: ScaleType.Imperial,
        drawingUoM: { isMetric: false, UnitOfMeasure: 'Feet', id: '1', name: 'Feet', abbreviation: 'Ft' },
      },
    ];

    const testCalibratedScalesMock = <any[]>[
      {
        name: 'calibrated 1',
        screenLength: 1,
        screenUnitType: 'Inches',
        drawingLength: 3,
        drawingUnitType: 'Inches',
        scaleType: ScaleType.Calibrated,
        drawingUoM: { isMetric: false, UnitOfMeasure: 'Feet', id: '1', name: 'Feet', abbreviation: 'Ft' },
      },
      {
        name: 'calibrated 2',
        screenLength: 4,
        screenUnitType: 'Inches',
        drawingLength: 4,
        drawingUnitType: 'Inches',
        scaleType: ScaleType.Calibrated,
        drawingUoM: { isMetric: false, UnitOfMeasure: 'Feet', id: '1', name: 'Feet', abbreviation: 'Ft' },
      },
    ];

    beforeEach(() => {
      scalesFacadeStub.scales$ = of(testScalesSortMock);

      const estimatesFacadeStub = TestBed.inject(EstimatesFacade);
      estimatesFacadeStub.selectedEstimateMeasurementSystem$ = of(MeasurementSystem.UsScale);

      const drawingsFacadeStub = TestBed.inject(DrawingsFacade);
      drawingsFacadeStub.allCalibratedDrawingScales$ = of(testCalibratedScalesMock);

      const stateServiceStub = TestBed.inject(StateService);
      stateServiceStub.isMetric$ = of(false);
      stateServiceStub.userId$ = of('user-id');
    });

    it('should sort by ascending name if no user customization is found', () => {
      (storage.getItem as jasmine.Spy).and.returnValue(undefined);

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
      (storage.getItem as jasmine.Spy).and.returnValue(JSON.stringify(storedGridState));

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
      (storage.getItem as jasmine.Spy).and.returnValue(JSON.stringify(storedGridState));

      const subject = TestBed.inject(ScalesService);
      const emits = [];
      subject.scales$.subscribe((e) => emits.push(e));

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
      (storage.getItem as jasmine.Spy).and.returnValue(JSON.stringify(storedGridState));

      const subject = TestBed.inject(ScalesService);
      const emits = [];
      subject.scales$.subscribe((e) => emits.push(e));

      expect(emits[0].length).toEqual(7);
      expect(emits[0][0].name).toEqual('Name D');
      expect(emits[0][1].name).toEqual('Name A');
      expect(emits[0][2].name).toEqual('Name C');
      expect(emits[0][3].name).toEqual('Name B');
      expect(emits[0][4].name).toEqual('calibrated 1');
      expect(emits[0][5].name).toEqual('calibrated 2');
      expect(emits[0][6]).toEqual(undefined); // Isometric scale
    });

    it('should sort by descending name when stored in user customization', (done) => {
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
      (storage.getItem as jasmine.Spy).and.returnValue(JSON.stringify(storedGridState));

      const subject = TestBed.inject(ScalesService);
      subject.scales$.pipe(take(1)).subscribe((result) => {
        expect(result.length).toEqual(7);
        expect(result[0].name).toEqual('Name D');
        expect(result[1].name).toEqual('Name C');
        expect(result[2].name).toEqual('Name B');
        expect(result[3].name).toEqual('Name A');
        expect(result[4].name).toEqual('calibrated 2');
        expect(result[5].name).toEqual('calibrated 1');
        expect(result[6]).toEqual(undefined); // Isometric scale
        done();
      });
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
      (storage.getItem as jasmine.Spy).and.returnValue(JSON.stringify(storedGridState));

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
      (storage.getItem as jasmine.Spy).and.returnValue(JSON.stringify(storedGridState));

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
      scalesFacadeStub.scales$ = of(testScalesSortMock);

      const estimatesFacadeStub = TestBed.inject(EstimatesFacade);
      estimatesFacadeStub.selectedEstimateMeasurementSystem$ = of(MeasurementSystem.UsScale);

      const drawingsFacadeStub = TestBed.inject(DrawingsFacade);
      drawingsFacadeStub.allCalibratedDrawingScales$ = of(testCalibratedScalesMock);
    });

    it('should return only the metric scales', () => {
      const stateServiceStub = TestBed.inject(StateService);
      stateServiceStub.isMetric$ = of(true);
      stateServiceStub.userId$ = of('user-id');

      (storage.getItem as jasmine.Spy).and.returnValue(undefined);

      const subject = TestBed.inject(ScalesService);
      const emits = [];
      subject.scales$.subscribe((e) => emits.push(e));

      expect(emits[0].length).toEqual(4);
      expect(emits[0][0].name).toEqual('Name B');
      expect(emits[0][1].name).toEqual('Name C');
      expect(emits[0][2].name).toEqual('Calibrated 2');
      expect(emits[0][3]).toEqual(undefined); // Isometric scale
    });

    it('should return only the imperial scales', () => {
      const stateServiceStub = TestBed.inject(StateService);
      stateServiceStub.isMetric$ = of(false);
      stateServiceStub.userId$ = of('user-id');

      (storage.getItem as jasmine.Spy).and.returnValue(undefined);

      const subject = TestBed.inject(ScalesService);
      const emits = [];
      subject.scales$.subscribe((e) => emits.push(e));

      expect(emits[0].length).toEqual(4);
      expect(emits[0][0].name).toEqual('Name A');
      expect(emits[0][1].name).toEqual('Name D');
      expect(emits[0][2].name).toEqual('Calibrated 1');
      expect(emits[0][3]).toEqual(undefined); // Isometric scale
    });
  });
});
