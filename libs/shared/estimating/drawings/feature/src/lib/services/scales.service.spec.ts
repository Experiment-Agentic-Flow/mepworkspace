import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ScalesService } from './scales.service';
import { ScalesFacade } from '@hcworkspace/shared/scales/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { StateService } from '../application-services/state.service';
import { IsometricScalesService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { ScaleType } from '@hcworkspace/shared/scales/model';

describe('ScalesService', () => {
  const scalesFacadeStub: ScalesFacade = <any>{
    scales$: of([]),
  };
  const estimatesFacadeStub: EstimatesFacade = <any>{
    selectedEstimateMeasurementSystem$: of([]),
  };

  const stateServiceStub: StateService = <any>{
    isometricScale$: of(false),
    isMetric$: of(),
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
        { provide: ScalesFacade, useFactory: () => scalesFacadeStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: StateService, usefactory: () => stateServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: IsometricScalesService, useFactory: () => isometricScaleServiceStub },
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
        id: '132557',
        name: '1/39 = 1',
        screenLength: 1,
        screenLengthUoM: 'Inches',
        drawingLength: 5,
        drawingUoM: null,
        category: 'Imperial',
        scaleType: ScaleType.Imperial,
      },
      {
        id: '132558',
        name: '1/39 = 1',
        screenLength: 1,
        screenLengthUoM: 'Inches',
        drawingLength: 5,
        drawingUoM: null,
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
      stateServiceStub.isometricScale$ = of(true);
      stateServiceStub.isMetric$ = of(true);

      const subject = TestBed.inject(ScalesService);

      const emits = [];
      subject.allNewScales$.subscribe((e) => emits.push(e));

      expect(emits[0].length).toEqual(2);
    });

    it('should return only Metric Scales when UK Scale system is selected', () => {
      const scalesFacadeStub = TestBed.inject(ScalesFacade);
      scalesFacadeStub.scales$ = mockScales;

      const estimatesFacadeStub = TestBed.inject(EstimatesFacade);
      estimatesFacadeStub.selectedEstimateMeasurementSystem$ = of(MeasurementSystem.MetricScale);

      const stateServiceStub = TestBed.inject(StateService);
      stateServiceStub.isometricScale$ = of(true);
      stateServiceStub.isMetric$ = of(false);

      const subject = TestBed.inject(ScalesService);

      const emits = [];
      subject.allNewScales$.subscribe((e) => emits.push(e));

      expect(emits[0].length).toEqual(2);
    });
  });
});
