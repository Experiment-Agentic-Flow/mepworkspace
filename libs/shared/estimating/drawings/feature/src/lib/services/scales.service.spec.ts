import { TestBed } from '@angular/core/testing';
import { ScalesFacade } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade, IsometricScalesService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { take } from 'rxjs/operators';
import { ScalesService } from './scales.service';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

describe('ScalesService', () => {
  let storage: Partial<Storage>;
  let scalesFacade: ScalesFacade;
  let estimatesApi: EstimatesApi;
  let authenticateApi: AuthenticateApi;
  let isometricScaleService: IsometricScalesService;
  let drawingsFacade: DrawingsFacade;

  beforeEach(() => {
    storage = {
      getItem: jest.fn().mockName('windowLocalStorage.getItem'),
      setItem: jest.fn().mockName('windowLocalStorage.setItem'),
    };
    jest.spyOn(window, 'localStorage', 'get').mockReturnValue(storage as any);

    scalesFacade = MockService(ScalesFacade, {
      scales$: of([]),
    });

    estimatesApi = MockService(EstimatesApi, {
      selectedEstimateMeasurementSystem$: of(MeasurementSystem.UsScale),
      isMetric$: of(false),
    });

    authenticateApi = MockService(AuthenticateApi, {
      userId$: of('user-id'),
    });

    isometricScaleService = MockService(IsometricScalesService, {
      getIsoScale: jest
        .fn()
        .mockName('getIsoScale')
        .mockReturnValue({
          id: 'iso_scale_id',
          name: '1/39 = 1',
          screenLength: 1,
          screenLengthUoM: 'Inches',
          drawingLength: 5,
          drawingUoM: { isMetric: false, UnitOfMeasure: 'Meters', id: '1', name: 'Meters', abbreviation: 'M' },
          scaleType: ScaleType.NoScale,
        } as Scale),
      getIsoMetricScale: jest
        .fn()
        .mockName('getIsoMetricScale')
        .mockReturnValue({
          id: 'iso_metric_scale_id',
          name: '1/39 = 1',
          screenLength: 1,
          screenLengthUoM: 'Inches',
          drawingLength: 5,
          drawingUoM: { isMetric: true, UnitOfMeasure: 'Meters', id: '1', name: 'Meters', abbreviation: 'M' },
          scaleType: ScaleType.NoScale,
        } as Scale),
    });

    drawingsFacade = MockService(DrawingsFacade, {
      allCalibratedDrawingScales$: of([]),
      allActiveDrawings$: of([]),
    });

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
        { provide: ScalesFacade, useValue: scalesFacade },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: AuthenticateApi, useValue: authenticateApi },
        { provide: IsometricScalesService, useValue: isometricScaleService },
        { provide: DrawingsFacade, useValue: drawingsFacade },
      ],
    });
  });

  it('should be created', () => {
    const service: ScalesService = TestBed.inject(ScalesService);
    expect(service).toBeTruthy();
  });

  describe('allNewScales$', () => {
    const mockScales = [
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
    ];

    it('should return only Imperial Scales when US Scale system is selected', () => {
      scalesFacade.scales$ = of(mockScales);
      estimatesApi.selectedEstimateMeasurementSystem$ = of(MeasurementSystem.UsScale);
      estimatesApi.isMetric$ = of(true);
      authenticateApi.userId$ = of('user-id');

      const subject = TestBed.inject(ScalesService);
      const emits = [];

      subject.scales$.subscribe((e) => emits.push(e));

      expect(emits[0].length).toEqual(1);
    });

    it('should return only Metric Scales when UK Scale system is selected', () => {
      scalesFacade.scales$ = of(mockScales);
      estimatesApi.selectedEstimateMeasurementSystem$ = of(MeasurementSystem.MetricScale);
      estimatesApi.isMetric$ = of(false);
      authenticateApi.userId$ = of('user-id');

      const subject = TestBed.inject(ScalesService);
      const emits = [];
      subject.scales$.subscribe((e) => emits.push(e));

      expect(emits[0].length).toEqual(1);
    });

    it('should return scales with deleted scale from active drawings', () => {
      scalesFacade.scales$ = of(mockScales);
      estimatesApi.selectedEstimateMeasurementSystem$ = of(MeasurementSystem.UsScale);
      estimatesApi.isMetric$ = of(false);
      authenticateApi.userId$ = of('user-id');

      const deletedScaleOfDrawing = {
        id: 'scale_id',
        name: '1/39 = 1',
        screenLength: 1,
        screenLengthUoM: 'Inches',
        drawingLength: 5,
        drawingUoM: { isMetric: true, UnitOfMeasure: 'Meters', id: '1', name: 'Meters', abbreviation: 'M' },
        category: 'Metric',
        scaleType: ScaleType.Metric,
      } as Scale;

      drawingsFacade.allCalibratedDrawingScales$ = of([]);
      drawingsFacade.allActiveDrawings$ = of([
        {
          id: 'drawing_id',
          name: 'Drawing Name',
          scaleId: 'scale_id',
          scale: deletedScaleOfDrawing,
        } as Drawing,
      ]);

      const subject = TestBed.inject(ScalesService);
      let resultScales = [];
      subject.scales$.subscribe((e) => (resultScales = e));

      expect(resultScales.length).toEqual(3);
      expect(resultScales).toEqual([mockScales[0], deletedScaleOfDrawing, isometricScaleService.getIsoScale()]);
    });

    it('should not return duplicated iso scales when the drawing has set an iso scale', () => {
      scalesFacade.scales$ = of(mockScales);
      estimatesApi.selectedEstimateMeasurementSystem$ = of(MeasurementSystem.UsScale);
      estimatesApi.isMetric$ = of(false);
      authenticateApi.userId$ = of('user-id');

      const isoScale = isometricScaleService.getIsoScale();
      const drawingWithIsoScale = {
        id: 'drawing_id',
        name: 'Drawing Name',
        scaleId: isoScale.id,
        scale: isoScale,
      } as Drawing;

      drawingsFacade.allCalibratedDrawingScales$ = of([]);
      drawingsFacade.allActiveDrawings$ = of([drawingWithIsoScale]);

      const subject = TestBed.inject(ScalesService);
      let resultScales = [];
      subject.scales$.subscribe((e) => (resultScales = e));

      expect(resultScales.length).toEqual(2);
      expect(resultScales).toEqual([mockScales[0], isoScale]);
    });

    it('should return only the calibrated scales when the drawing has a calibrated scale', () => {
      scalesFacade.scales$ = of(mockScales);
      estimatesApi.selectedEstimateMeasurementSystem$ = of(MeasurementSystem.UsScale);
      estimatesApi.isMetric$ = of(false);
      authenticateApi
      .userId$ = of('user-id');

      const calibratedScale = {
        id: 'calibrated_scale_id',
        name: '1/39 = 1',
        screenLength: 1,
        screenLengthUoM: 'Inches',
        drawingLength: 5,
        drawingUoM: { isMetric: false, UnitOfMeasure: 'Meters', id: '1', name: 'Meters', abbreviation: 'M' },
        category: 'Metric',
        scaleType: ScaleType.Calibrated,
      } as Scale;

      drawingsFacade.allCalibratedDrawingScales$ = of([calibratedScale]);
      drawingsFacade.allActiveDrawings$ = of([
        {
          id: 'drawing_id',
          name: 'Drawing Name',
          scaleId: calibratedScale.id,
          scale: calibratedScale,
        } as Drawing,
      ]);

      const subject = TestBed.inject(ScalesService);
      let resultScales = [];
      subject.scales$.subscribe((e) => (resultScales = e));

      expect(resultScales.length).toEqual(3);
      expect(resultScales).toEqual([mockScales[0], calibratedScale, isometricScaleService.getIsoScale()]);
    });

    it('should not return "undefined" scale into scales list if the drawing has not set a scale', () => {
      scalesFacade.scales$ = of(mockScales);
      estimatesApi.selectedEstimateMeasurementSystem$ = of(MeasurementSystem.UsScale);
      estimatesApi.isMetric$ = of(false);
      authenticateApi.userId$ = of('user-id');

      drawingsFacade.allCalibratedDrawingScales$ = of([]);
      drawingsFacade.allActiveDrawings$ = of([
        {
          id: 'drawing_id',
          name: 'Drawing Name',
        } as Drawing,
      ]);

      const subject = TestBed.inject(ScalesService);
      let resultScales = [];
      subject.scales$.subscribe((e) => (resultScales = e));

      expect(resultScales.length).toEqual(2);
      expect(resultScales).toEqual([mockScales[0], isometricScaleService.getIsoScale()]);
    });
  });

  describe('sorting', () => {
    const testScalesSortMock: Scale[] = [
      {
        name: 'Name C',
        screenLength: 1,
        screenUnitType: 'Inches',
        drawingLength: 3,
        drawingUnitType: 'Inches',
        scaleType: ScaleType.Imperial,
        drawingUoM: { isMetric: false, id: '1', name: 'Feet', abbreviation: 'Ft' },
      } as Scale,
      {
        name: 'Name B',
        screenLength: 4,
        screenUnitType: 'Inches',
        drawingLength: 4,
        drawingUnitType: 'Inches',
        scaleType: ScaleType.Imperial,
        drawingUoM: { isMetric: false, id: '1', name: 'Feet', abbreviation: 'Ft' },
      } as Scale,
      {
        name: 'Name A',
        screenLength: 3,
        screenUnitType: 'Inches',
        drawingLength: 2,
        drawingUnitType: 'Inches',
        scaleType: ScaleType.Imperial,
        drawingUoM: { isMetric: false, id: '1', name: 'Feet', abbreviation: 'Ft' },
      } as Scale,
      {
        name: 'Name D',
        screenLength: 2,
        screenUnitType: 'Inches',
        drawingLength: 1,
        drawingUnitType: 'Inches',
        scaleType: ScaleType.Imperial,
        drawingUoM: { isMetric: false, id: '1', name: 'Feet', abbreviation: 'Ft' },
      } as Scale,
    ];

    const testCalibratedScalesMock: Scale[] = [
      {
        name: 'calibrated 1',
        screenLength: 1,
        screenUnitType: 'Inches',
        drawingLength: 3,
        drawingUnitType: 'Inches',
        scaleType: ScaleType.Calibrated,
        drawingUoM: { isMetric: false, id: '1', name: 'Feet', abbreviation: 'Ft' },
      } as Scale,
      {
        name: 'calibrated 2',
        screenLength: 4,
        screenUnitType: 'Inches',
        drawingLength: 4,
        drawingUnitType: 'Inches',
        scaleType: ScaleType.Calibrated,
        drawingUoM: { isMetric: false, id: '1', name: 'Feet', abbreviation: 'Ft' },
      } as Scale,
    ];

    beforeEach(() => {
      scalesFacade.scales$ = of(testScalesSortMock);
      estimatesApi.selectedEstimateMeasurementSystem$ = of(MeasurementSystem.UsScale);
      drawingsFacade.allCalibratedDrawingScales$ = of(testCalibratedScalesMock);
      estimatesApi.isMetric$ = of(false);
      authenticateApi.userId$ = of('user-id');
    });

    it('should sort by ascending name if no user customization is found', () => {
      (storage.getItem as jest.Mock).mockReturnValue(undefined);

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
      expect(emits[0][6]).toEqual(isometricScaleService.getIsoScale()); // Isometric scale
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
      (storage.getItem as jest.Mock).mockReturnValue(JSON.stringify(storedGridState));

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
      expect(emits[0][6]).toEqual(isometricScaleService.getIsoScale()); // Isometric scale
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
      (storage.getItem as jest.Mock).mockReturnValue(JSON.stringify(storedGridState));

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
      expect(emits[0][6]).toEqual(isometricScaleService.getIsoScale()); // Isometric scale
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
      (storage.getItem as jest.Mock).mockReturnValue(JSON.stringify(storedGridState));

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
      expect(emits[0][6]).toEqual(isometricScaleService.getIsoScale()); // Isometric scale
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
      (storage.getItem as jest.Mock).mockReturnValue(JSON.stringify(storedGridState));

      const subject = TestBed.inject(ScalesService);
      subject.scales$.pipe(take(1)).subscribe((result) => {
        expect(result.length).toEqual(7);
        expect(result[0].name).toEqual('Name D');
        expect(result[1].name).toEqual('Name C');
        expect(result[2].name).toEqual('Name B');
        expect(result[3].name).toEqual('Name A');
        expect(result[4].name).toEqual('calibrated 2');
        expect(result[5].name).toEqual('calibrated 1');
        expect(result[6]).toEqual(isometricScaleService.getIsoScale()); // Isometric scale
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
      (storage.getItem as jest.Mock).mockReturnValue(JSON.stringify(storedGridState));

      const subject = TestBed.inject(ScalesService);
      const emits = [];
      subject.scales$.subscribe((e) => emits.push(e));

      expect(emits[0].length).toEqual(7);
      expect(emits[0][0].name).toEqual('Name B');
      expect(emits[0][1].name).toEqual('Name A');
      expect(emits[0][2].name).toEqual('Name D');
      expect(emits[0][3].name).toEqual('Name C');
      expect(emits[0][4].name).toEqual('calibrated 2');
      expect(emits[0][5].name).toEqual('calibrated 1');
      expect(emits[0][6]).toEqual(isometricScaleService.getIsoScale()); // Isometric scale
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
      (storage.getItem as jest.Mock).mockReturnValue(JSON.stringify(storedGridState));

      const subject = TestBed.inject(ScalesService);
      const emits = [];
      subject.scales$.subscribe((e) => emits.push(e));

      expect(emits[0].length).toEqual(7);
      expect(emits[0][0].name).toEqual('Name B');
      expect(emits[0][1].name).toEqual('Name C');
      expect(emits[0][2].name).toEqual('Name A');
      expect(emits[0][3].name).toEqual('Name D');
      expect(emits[0][4].name).toEqual('calibrated 2');
      expect(emits[0][5].name).toEqual('calibrated 1');
      expect(emits[0][6]).toEqual(isometricScaleService.getIsoScale()); // Isometric scale
    });
  });

  describe('filter by uom', () => {
    const testScalesSortMock: Scale[] = [
      {
        name: 'Name C',
        screenLength: 1,
        screenUnitType: 'Centimeters',
        drawingLength: 3,
        drawingUnitType: 'Meters',
        drawingUoM: { isMetric: true },
      } as Scale,
      {
        name: 'Name B',
        screenLength: 4,
        screenUnitType: 'Inches',
        drawingLength: 4,
        drawingUnitType: 'Meters',
        drawingUoM: { isMetric: true },
      } as Scale,
      {
        name: 'Name A',
        screenLength: 3,
        screenUnitType: 'Centimeters',
        drawingLength: 2,
        drawingUnitType: 'Feet',
        drawingUoM: { isMetric: false },
      } as Scale,
      {
        name: 'Name D',
        screenLength: 2,
        screenUnitType: 'Inches',
        drawingLength: 1,
        drawingUnitType: 'Feet',
        drawingUoM: { isMetric: false },
      } as Scale,
    ];

    const testCalibratedScalesMock: Scale[] = [
      {
        name: 'Calibrated 1',
        screenLength: 1,
        screenUnitType: 'Centimeters',
        drawingLength: 3,
        drawingUnitType: 'Feet',
        drawingUoM: { isMetric: false },
        scaleType: ScaleType.Calibrated,
      } as Scale,
      {
        name: 'Calibrated 2',
        screenLength: 4,
        screenUnitType: 'Inches',
        drawingLength: 4,
        drawingUnitType: 'Meters',
        drawingUoM: { isMetric: true },
        scaleType: ScaleType.Calibrated,
      } as Scale,
    ];

    beforeEach(() => {
      scalesFacade.scales$ = of(testScalesSortMock);
      estimatesApi.selectedEstimateMeasurementSystem$ = of(MeasurementSystem.UsScale);
      drawingsFacade.allCalibratedDrawingScales$ = of(testCalibratedScalesMock);
    });

    it('should return only the metric scales', () => {
      estimatesApi.isMetric$ = of(true);
      authenticateApi.userId$ = of('user-id');

      (storage.getItem as jest.Mock).mockReturnValue(undefined);

      const subject = TestBed.inject(ScalesService);
      const emits = [];
      subject.scales$.subscribe((e) => emits.push(e));

      expect(emits[0].length).toEqual(4);
      expect(emits[0][0].name).toEqual('Name B');
      expect(emits[0][1].name).toEqual('Name C');
      expect(emits[0][2].name).toEqual('Calibrated 2');
      expect(emits[0][3]).toEqual(isometricScaleService.getIsoMetricScale()); // Isometric scale
    });

    it('should return only the imperial scales', () => {
      estimatesApi.isMetric$ = of(false);
      authenticateApi.userId$ = of('user-id');
      
      (storage.getItem as jest.Mock).mockReturnValue(undefined);

      const subject = TestBed.inject(ScalesService);
      const emits = [];
      subject.scales$.subscribe((e) => emits.push(e));

      expect(emits[0].length).toEqual(4);
      expect(emits[0][0].name).toEqual('Name A');
      expect(emits[0][1].name).toEqual('Name D');
      expect(emits[0][2].name).toEqual('Calibrated 1');
      expect(emits[0][3]).toEqual(isometricScaleService.getIsoScale()); // Isometric scale
    });
  });
});
