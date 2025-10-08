import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LiveCountMessageApi } from '@hcworkspace/livecount/message/api';
import { LiveCountMessageHandler, LiveCountMessageName } from '@hcworkspace/livecount/message/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { ScalesFacade } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { ViewsFacade } from '@hcworkspace/shared/estimating/drawing-views/data-access';
import { DrawingsFacade, DrawingsService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate, MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { SharedGraphicalTakeoffSettingsApi } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-api';
import { SharedGraphicalTakeoffSettingsFacade } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { SharedAnnotationStateService } from './shared-annotations-state.service';

describe('SharedAnnotationStateService', () => {
  const drawingsService = {
    getDrawingsForEstimate() {},
    downloadDrawingOverlay() {},
  };

  let livecountMessageApi: LiveCountMessageApi;
  let livecountMessageHandler: LiveCountMessageHandler;
  let sharedGraphicalTakeoffSettingsApi: SharedGraphicalTakeoffSettingsApi;

  beforeEach(() => {
    const annotationsFacade = MockService(AnnotationsFacade);
    const viewsFacade = MockService(ViewsFacade);

    const drawingFacade = MockService(DrawingsFacade);
    drawingFacade.activeDrawingScale$ = of();
    drawingFacade.drawingsListFilterText$ = of();
    drawingFacade.saveDrawingOverlay = (x) => {};

    const estimatesFacade = MockService(EstimatesFacade);

    const layersFacade = MockService(LayersFacade);
    layersFacade.setActiveLayer = () => {};

    const featureFlagsApi = MockService(FeatureFlagsApi);
    featureFlagsApi.featureFlagData$ = of();

    livecountMessageApi = MockService(LiveCountMessageApi, {
      disconnected: signal(false),
    });

    livecountMessageHandler = MockService(LiveCountMessageHandler);
    spyOnAllFunctions(livecountMessageHandler);

    sharedGraphicalTakeoffSettingsApi = MockService(SharedGraphicalTakeoffSettingsApi, {
      get graphicalTakeoffSettings$() {
        return of();
      },
      get graphicalTakeoffSettings() {
        return signal({});
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffSettingsApi);

    const scalesFacade = MockService(ScalesFacade);

    const sharedGraphicalTakeoffSettingsFacade = MockService(SharedGraphicalTakeoffSettingsFacade);
    sharedGraphicalTakeoffSettingsFacade.graphicalTakeoffSettings$ = of();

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
        SharedAnnotationStateService,
        { provide: DrawingsFacade, useValue: drawingFacade },
        { provide: EstimatesFacade, useValue: estimatesFacade },
        { provide: LayersFacade, useValue: layersFacade },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: MepAuthenticateFacade, useValue: {} },
        { provide: LiveCountMessageApi, useValue: livecountMessageApi },
        { provide: LiveCountMessageHandler, useValue: livecountMessageHandler },
        { provide: ScalesFacade, useValue: scalesFacade },
        {
          provide: SharedGraphicalTakeoffSettingsFacade,
          useValue: sharedGraphicalTakeoffSettingsFacade,
        },
        {
          provide: SharedGraphicalTakeoffSettingsApi,
          useValue: sharedGraphicalTakeoffSettingsApi,
        },
        { provide: DrawingsService, useValue: drawingsService },
        { provide: ViewsFacade, useValue: viewsFacade },
        { provide: AnnotationsFacade, useValue: annotationsFacade },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(SharedAnnotationStateService);
    expect(subject).toBeTruthy();
  });

  describe('setScaleOnDrawing', () => {
    it('Should call drawingsFacade.editDrawingScale if scale and active drawing are truthy', () => {
      const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
      drawingFacadeStub.editDrawingScale = () => {};

      const editDrawingScaleSpy = jest.spyOn(drawingFacadeStub, 'editDrawingScale');
      const subject = TestBed.inject(SharedAnnotationStateService);

      subject.setScaleOnDrawing({ id: 'ScaleId' }, { id: 'activeDrawId', scaleId: 'activeDrawScaleId' });

      expect(editDrawingScaleSpy).toHaveBeenCalledWith('activeDrawId', { id: 'ScaleId' } as Scale, 'activeDrawScaleId');
    });

    it('Should not call drawingsFacade.editDrawingScale if scale is falsy and activeDrawing is Truthy', () => {
      const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
      drawingFacadeStub.editDrawingScale = () => {};

      const editDrawingScaleSpy = jest.spyOn(drawingFacadeStub, 'editDrawingScale');
      const subject = TestBed.inject(SharedAnnotationStateService);

      subject.setScaleOnDrawing('', { id: 'activeDrawId' });

      expect(editDrawingScaleSpy).not.toHaveBeenCalled();
    });
  });

  it('should call selectDrawing on the drawingsFacade when selectDrawing is called', () => {
    const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
    drawingFacadeStub.selectDrawing = () => {};

    const facadeSpy = jest.spyOn(drawingFacadeStub, 'selectDrawing');
    const subject = TestBed.inject(SharedAnnotationStateService);

    subject.selectDrawing('test');

    expect(facadeSpy).toHaveBeenCalled();
  });

  it('should call saveCalibratedDrawingScale on the drawingsFacade when saveCalibratedDrawingScale is called', () => {
    const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
    drawingFacadeStub.saveCalibratedDrawingScale = () => {};

    const facadeSpy = jest.spyOn(drawingFacadeStub, 'saveCalibratedDrawingScale');
    const subject = TestBed.inject(SharedAnnotationStateService);

    subject.saveCalibratedDrawingScale(<any>{});

    expect(facadeSpy).toHaveBeenCalled();
  });

  describe('featureShowSourceName$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const featureFlagsApiStub = TestBed.inject(FeatureFlagsApi) as FeatureFlagsApi;
        featureFlagsApiStub.featureFlagData$ = hot('a', { a: { TruEst_DEV_ShowSourceName: value } });
        const subject = TestBed.inject(SharedAnnotationStateService);
        expect(subject.featureShowSourceName$).toBeObservable(hot('a', { a: value }));
      })
    );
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
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      estimatesFacade.selectedEstimateMeasurementSystem$ = of(MeasurementSystem.UsScale);

      const subject = TestBed.inject(SharedAnnotationStateService);

      const emits = [];
      subject.allNewScales$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual([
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
      ]);
    });

    it('should return only Metric Scales when UK Scale system is selected', () => {
      const scalesFacadeStub = TestBed.inject(ScalesFacade);
      scalesFacadeStub.scales$ = mockScales;

      const estimatesFacade = TestBed.inject(EstimatesFacade);
      estimatesFacade.selectedEstimateMeasurementSystem$ = of(MeasurementSystem.MetricScale);

      const subject = TestBed.inject(SharedAnnotationStateService);

      const emits = [];
      subject.allNewScales$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual([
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
    });
  });

  describe('loadViewsForEstimate', () => {
    it('Should call viewsFacade.loadViewsForEstimate', () => {
      const viewsFacade = TestBed.inject(ViewsFacade) as ViewsFacade;
      jest.spyOn(viewsFacade, 'loadViewsForEstimate');
      const subject = TestBed.inject(SharedAnnotationStateService);

      subject.loadViewsForEstimate('est_123');

      expect(viewsFacade.loadViewsForEstimate).toHaveBeenCalledWith('est_123');
    });
  });

  it('Should call getDrawingsForEstimate and get drawings from drawings service', () => {
    const drawingsService = TestBed.inject(DrawingsService) as DrawingsService;
    const subject = TestBed.inject(SharedAnnotationStateService);

    const drawingsServiceSpy = jest.spyOn(drawingsService, 'getDrawingsForEstimate');
    subject.getDrawingsForEstimate('drawing1');

    expect(drawingsServiceSpy).toHaveBeenCalled();
  });

  it('should set selectedEstimate$ with then selectedEstimate$ from EstimatesFacade', () => {
    const estimate: Estimate = <any>{
      id: 'id',
      name: 'name',
    };
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimate$ = of(estimate);

    const subject = TestBed.inject(SharedAnnotationStateService);

    const emit = [];
    subject.selectedEstimate$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(estimate);
  });

  it('Should call update and updateCurrentAdderOrElevationValue drawing through the annotations facade', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade) as AnnotationsFacade;
    jest.spyOn(annotationsFacade, 'updateCurrentAdderOrElevationValue');
    const subject = TestBed.inject(SharedAnnotationStateService);

    subject.updateCurrentAdderOrElevationValue(123);

    expect(annotationsFacade.updateCurrentAdderOrElevationValue).toHaveBeenCalledExactlyOnceWith(123);
  });

  it('should set currentAdderOrElevationValue$ with the currentAdderOrElevationValue$ from the AnnotationsFacade', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    annotationsFacade.currentAdderOrElevationValue$ = of(456);

    const subject = TestBed.inject(SharedAnnotationStateService);

    const emit = [];
    subject.currentAdderOrElevationValue$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(456);
  });

  it('should set drawingsListFilterText$ with the drawingsListFilterText$ from DrawingFacade', (done) => {
    const searchText = 'searchText';
    const drawingsFacade = TestBed.inject(DrawingsFacade);
    drawingsFacade.drawingsListFilterText$ = of(searchText);
    const subject = TestBed.inject(SharedAnnotationStateService);

    subject.drawingsListFilterText$.subscribe((text) => {
      expect(text).toEqual(searchText);
      done();
    });
  });

  describe('handleDebugMessage', () => {
    it('Should throw an error is the message action is not a known NOTIFICATION_COMMAND', () => {
      const subject = TestBed.inject(SharedAnnotationStateService);
      const debugMessage = {
        action: 'test_action',
        actionParams: null,
      };

      expect(function () {
        subject.handleDebugMessage(debugMessage);
      }).toThrow(new Error('test_action is not in LiveCountMessageName'));
    });

    it('Should handle the notification if a known notification type', () => {
      const notificationHandler = TestBed.inject(LiveCountMessageHandler);
      const subject = TestBed.inject(SharedAnnotationStateService);
      const debugMessage = {
        action: LiveCountMessageName.connectionReady,
        actionParams: 'test',
      };

      subject.handleDebugMessage(debugMessage);

      expect(notificationHandler.handle).toHaveBeenCalledWith(<any>{
        action: LiveCountMessageName.connectionReady,
        actionParams: 'test',
      });
    });
  });
});
