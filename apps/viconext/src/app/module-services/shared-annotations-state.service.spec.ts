import { TestBed } from '@angular/core/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { ScalesFacade } from '@hcworkspace/shared/estimating/drawing-scales/data-access';
import { ViewsFacade } from '@hcworkspace/shared/estimating/drawing-views/data-access';
import { DrawingsService, DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';
import { SharedAnnotationStateService } from './shared-annotations-state.service';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';

describe('SharedAnnotationStateService', () => {
  let annotationsFacade: AnnotationsFacade;
  let autocountFacade: AutocountFacade;
  let drawingService: DrawingsService;
  let drawingsFacade: DrawingsFacade;
  let layersFacade: LayersFacade;
  let mepAuthenticateFacade: MepAuthenticateFacade;
  let scalesFacade: ScalesFacade;
  let sharedGraphicalTakeoffSettingsStateService: SharedGraphicalTakeoffSettingsStateService;
  let viewsFacade: ViewsFacade;

  beforeEach(() => {
    annotationsFacade = MockService(AnnotationsFacade);
    autocountFacade = MockService(AutocountFacade);
    drawingService = MockService(DrawingsService);
    drawingsFacade = MockService(DrawingsFacade);
    drawingsFacade.activeDrawingScale$ = of();
    layersFacade = MockService(LayersFacade);
    mepAuthenticateFacade = MockService(MepAuthenticateFacade);
    scalesFacade = MockService(ScalesFacade);
    sharedGraphicalTakeoffSettingsStateService = MockService(SharedGraphicalTakeoffSettingsStateService);
    sharedGraphicalTakeoffSettingsStateService.userSettings$ = of();
    viewsFacade = MockService(ViewsFacade);

    TestBed.configureTestingModule({
      providers: [
        SharedAnnotationStateService,
        {
          provide: AnnotationsFacade,
          useValue: annotationsFacade,
        },
        {
          provide: AutocountFacade,
          useValue: autocountFacade,
        },
        {
          provide: DrawingsService,
          useValue: drawingService,
        },
        {
          provide: DrawingsFacade,
          useValue: drawingsFacade,
        },
        {
          provide: LayersFacade,
          useValue: layersFacade,
        },
        {
          provide: MepAuthenticateFacade,
          useValue: mepAuthenticateFacade,
        },
        {
          provide: ScalesFacade,
          useValue: scalesFacade,
        },
        {
          provide: SharedGraphicalTakeoffSettingsStateService,
          useValue: sharedGraphicalTakeoffSettingsStateService,
        },
        {
          provide: ViewsFacade,
          useValue: viewsFacade,
        },
      ],
    });
  });

  it('should be created', () => {
    const service = TestBed.inject(SharedAnnotationStateService);
    expect(service).toBeTruthy();
  });

  it('selectDrawing should do nothing', () => {
    const service = TestBed.inject(SharedAnnotationStateService);

    expect(service.selectDrawing('1')).toBeUndefined();
  });

  it('loadAllScales should do nothing', () => {
    const service = TestBed.inject(SharedAnnotationStateService);

    expect(service.loadAllScales()).toBeUndefined();
  });

  it('saveCalibratedDrawingScale should do nothing', () => {
    const service = TestBed.inject(SharedAnnotationStateService);

    expect(service.saveCalibratedDrawingScale({} as any)).toBeUndefined();
  });

  it('setSelectedSearchId should do nothing', () => {
    const service = TestBed.inject(SharedAnnotationStateService);

    expect(service.setSelectedSearchId('1')).toBeUndefined();
  });

  it('updateSelectedMatches should do nothing', () => {
    const service = TestBed.inject(SharedAnnotationStateService);

    expect(service.updateSelectedMatches([])).toBeUndefined();
  });

  it('updateCounts should do nothing', () => {
    const service = TestBed.inject(SharedAnnotationStateService);

    expect(service.updateCounts('1', [])).toBeUndefined();
  });

  describe('setScaleOnDrawing', () => {
    it('Should call drawingsFacade.editDrawingScale if scale and active drawing are truthy', () => {
      const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
      drawingFacadeStub.editDrawingScale = () => {};

      const editDrawingScaleSpy = spyOn(drawingFacadeStub, 'editDrawingScale');
      const subject = TestBed.inject(SharedAnnotationStateService);

      subject.setScaleOnDrawing({ id: 'ScaleId' }, { id: 'activeDrawId', scaleId: 'activeDrawScaleId' });

      expect(editDrawingScaleSpy).toHaveBeenCalledWith('activeDrawId', { id: 'ScaleId' } as Scale, 'activeDrawScaleId');
    });

    it('Should not call drawingsFacade.editDrawingScale if scale is falsy and activeDrawing is Truthy', () => {
      const drawingFacadeStub = TestBed.inject(DrawingsFacade) as DrawingsFacade;
      drawingFacadeStub.editDrawingScale = () => {};

      const editDrawingScaleSpy = spyOn(drawingFacadeStub, 'editDrawingScale');
      const subject = TestBed.inject(SharedAnnotationStateService);

      subject.setScaleOnDrawing('', { id: 'activeDrawId' });

      expect(editDrawingScaleSpy).not.toHaveBeenCalled();
    });
  });

  it('canDeleteLinkedAnnotations should return true', () => {
    const service = TestBed.inject(SharedAnnotationStateService);

    expect(service.canDeleteLinkedAnnotations()).toBeTrue();
  });

  it('handleDebugMessage should console warn', () => {
    const consoleWarnSpy = spyOn(console, 'warn');

    const service = TestBed.inject(SharedAnnotationStateService);
    service.handleDebugMessage({ action: 'action', actionParams: {} });

    expect(consoleWarnSpy).toHaveBeenCalled();
  });

  it('createLinkedView should call viewsFacade.createLinkedView', () => {
    const createLinkedViewSpy = spyOn(viewsFacade, 'createLinkedView');

    const subject = TestBed.inject(SharedAnnotationStateService);
    subject.createLinkedView({} as any, {} as any);

    expect(createLinkedViewSpy).toHaveBeenCalled();
  });

  it('loadViewsForEstimate should call viewsFacade.loadViewsForEstimate', () => {
    const loadViewsForEstimateSpy = spyOn(viewsFacade, 'loadViewsForEstimate');

    const subject = TestBed.inject(SharedAnnotationStateService);
    subject.loadViewsForEstimate('1');

    expect(loadViewsForEstimateSpy).toHaveBeenCalledWith('1');
  });

  it('getDrawingsForEstimate should call drawingService.getDrawingsForEstimate', () => {
    const getDrawingsForEstimateSpy = spyOn(drawingService, 'getDrawingsForEstimate');

    const subject = TestBed.inject(SharedAnnotationStateService);
    subject.getDrawingsForEstimate('1');

    expect(getDrawingsForEstimateSpy).toHaveBeenCalledWith('1');
  });

  it('updateCurrentAdderOrElevationValue should call annotationsFacade.updateCurrentAdderOrElevationValue', () => {
    const updateCurrentAdderOrElevationValueSpy = spyOn(annotationsFacade, 'updateCurrentAdderOrElevationValue');

    const subject = TestBed.inject(SharedAnnotationStateService);
    subject.updateCurrentAdderOrElevationValue(1);

    expect(updateCurrentAdderOrElevationValueSpy).toHaveBeenCalledWith(1);
  });

  it('allNewScales$ should return only Imperial Scales', () => {
    const imperialScales = [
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
    ];

    const scalesFacadeStub = TestBed.inject(ScalesFacade);
    scalesFacadeStub.scales$ = of(imperialScales);

    const subject = TestBed.inject(SharedAnnotationStateService);

    const emits = [];
    subject.allNewScales$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(imperialScales);
  });

  it('isCurrentDrawingScaleIsometric$ should return true if activeDrawingScale is NoScale', () => {
    const drawingsFacadeStub = TestBed.inject(DrawingsFacade);
    drawingsFacadeStub.activeDrawingScale$ = of(<any>{ scaleType: ScaleType.NoScale });

    const subject = TestBed.inject(SharedAnnotationStateService);

    const emits = [];
    subject.isCurrentDrawingScaleIsometric$.subscribe((e) => emits.push(e));

    expect(emits[0]).toBeTrue();
  });

  it('canvasSettings$ should return canvasSettings from userSettings', () => {
    const userSettings = {
      canvasSettings: {},
    };

    const sharedGraphicalTakeoffSettingsStateServiceStub = TestBed.inject(SharedGraphicalTakeoffSettingsStateService);
    sharedGraphicalTakeoffSettingsStateServiceStub.userSettings$ = of(userSettings);

    const subject = TestBed.inject(SharedAnnotationStateService);

    const emits = [];
    subject.canvasSettings$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual(userSettings.canvasSettings);
  });
});
