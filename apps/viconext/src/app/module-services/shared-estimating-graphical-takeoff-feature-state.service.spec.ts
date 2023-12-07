import { TestBed } from '@angular/core/testing';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { MockService } from 'ng-mocks';
import { SharedEstimatingGraphicalTakeoffFeatureStateService } from './shared-estimating-graphical-takeoff-feature-state.service';
import { DrawingsFacade, DrawingsService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';
import { CanvasStyleMapper } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { EMPTY, of } from 'rxjs';
import { KeyboardShortcuts, SegmentLengths } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { take } from 'rxjs/operators';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { Drawing, DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

describe('SharedEstimatingGraphicalTakeoffFeatureStateService', () => {
  let annotationsFacadeStub: AnnotationsFacade;
  let drawingsFacadeStub: DrawingsFacade;
  let layersFacadeStub: LayersFacade;
  let drawingsServiceStub: DrawingsService;
  let sharedGraphicalTakeoffSettingsStateService: SharedGraphicalTakeoffSettingsStateService;
  let canvasStyleMapper: CanvasStyleMapper;
  let mepAuthenticateFacade: MepAuthenticateFacade;

  beforeEach(() => {
    annotationsFacadeStub = MockService(AnnotationsFacade);

    drawingsFacadeStub = MockService(DrawingsFacade, {
      activeDrawingScale$: EMPTY,
      drawingsListFilterText$: EMPTY,
      selectedDrawing$: EMPTY,
      currentDrawings$: EMPTY,
    });
    spyOnAllFunctions(drawingsFacadeStub);

    layersFacadeStub = MockService(LayersFacade, {
      setActiveLayer: () => {},
    });
    spyOnAllFunctions(layersFacadeStub);

    sharedGraphicalTakeoffSettingsStateService = MockService(SharedGraphicalTakeoffSettingsStateService, {
      userSettings$: of(),
    });

    canvasStyleMapper = MockService(CanvasStyleMapper);
    spyOnAllFunctions(canvasStyleMapper);

    drawingsServiceStub = MockService(DrawingsService);
    mepAuthenticateFacade = MockService(MepAuthenticateFacade);
    spyOnAllFunctions(mepAuthenticateFacade);

    TestBed.configureTestingModule({
      providers: [
        SharedEstimatingGraphicalTakeoffFeatureStateService,
        {
          provide: AnnotationsFacade,
          useValue: annotationsFacadeStub,
        },
        {
          provide: DrawingsFacade,
          useValue: drawingsFacadeStub,
        },
        {
          provide: LayersFacade,
          useValue: layersFacadeStub,
        },
        {
          provide: DrawingsService,
          useValue: drawingsServiceStub,
        },
        {
          provide: SharedGraphicalTakeoffSettingsStateService,
          useValue: sharedGraphicalTakeoffSettingsStateService,
        },
        {
          provide: CanvasStyleMapper,
          useValue: canvasStyleMapper,
        },
        { provide: MepAuthenticateFacade, useValue: mepAuthenticateFacade },
      ],
    });
  });

  it('should be created', () => {
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
    expect(service).toBeTruthy();
  });

  it('should assign canvasSettings$ from canvasSettings in userSettings$', () => {
    const userSettings = {
      canvasSettings: {
        showOutline: true,
      },
    };
    const sharedGraphicalTakeoffSettingsStateService = TestBed.inject(SharedGraphicalTakeoffSettingsStateService);
    sharedGraphicalTakeoffSettingsStateService.userSettings$ = of(userSettings);

    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

    service.canvasSettings$.subscribe((canvasSettings) => {
      expect(canvasSettings).toEqual(<any>userSettings.canvasSettings);
    });
  });

  describe('showSegmentLength$', () => {
    it('should emit true if canvas settings enable this and active drawing is scaled', (done) => {
      sharedGraphicalTakeoffSettingsStateService.userSettings$ = of({
        canvasSettings: {
          showSegmentLength: SegmentLengths.showWhenSelected,
        },
      });
      drawingsFacadeStub.selectedDrawing$ = of({ scale: { scaleType: ScaleType.Imperial } } as Drawing);

      TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService)
        .showSegmentLength$.pipe(take(1))
        .subscribe((showSegmentLength) => {
          expect(showSegmentLength).toBeTrue();
          done();
        });
    });

    it('should emit false if canvas settings enable this but active drawing is not scaled', (done) => {
      sharedGraphicalTakeoffSettingsStateService.userSettings$ = of({
        canvasSettings: {
          showSegmentLength: SegmentLengths.showWhenSelected,
        },
      });
      drawingsFacadeStub.selectedDrawing$ = of({ scale: { scaleType: ScaleType.NoScale } } as Drawing);

      TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService)
        .showSegmentLength$.pipe(take(1))
        .subscribe((showSegmentLength) => {
          expect(showSegmentLength).toBeFalse();
          done();
        });
    });

    it('should emit false if user settings are not defined', (done) => {
      sharedGraphicalTakeoffSettingsStateService.userSettings$ = of(undefined);
      drawingsFacadeStub.selectedDrawing$ = of({ scale: { scaleType: ScaleType.Imperial } } as Drawing);

      TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService)
        .showSegmentLength$.pipe(take(1))
        .subscribe((showSegmentLength) => {
          expect(showSegmentLength).toBeFalse();
          done();
        });
    });
  });

  describe('keyboardShortcuts$', () => {
    it('should emit keyboard shortcuts from user settings', (done) => {
      sharedGraphicalTakeoffSettingsStateService.userSettings$ = of({
        keyboardShortcuts: { pan: 'p' } as KeyboardShortcuts,
      });

      TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService)
        .keyboardShortcuts$.pipe(take(1))
        .subscribe((keyboardShortcuts) => {
          expect(keyboardShortcuts).toEqual({ pan: 'p' } as KeyboardShortcuts);
          done();
        });
    });

    it('should emit undefined if user settings are not defined', (done) => {
      sharedGraphicalTakeoffSettingsStateService.userSettings$ = of(undefined);

      TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService)
        .keyboardShortcuts$.pipe(take(1))
        .subscribe((keyboardShortcuts) => {
          expect(keyboardShortcuts).toEqual(undefined);
          done();
        });
    });
  });

  it('should return false for canDeleteLinkedAnnotations', () => {
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
    expect(service.canDeleteLinkedAnnotations()).toBeFalse();
  });

  it('deleteDrawingOverlay should do nothing', () => {
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
    expect(service.deleteDrawingOverlay()).toBeUndefined();
  });

  it('downloadDrawingOverlay should do nothing', () => {
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
    expect(service.downloadDrawingOverlay(<any>{})).toBeUndefined();
  });

  it('downloadMultipleDrawingOverlays should do nothing', () => {
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
    expect(service.downloadMultipleDrawingOverlays(<any>[])).toBeUndefined();
  });

  it('getDrawingOverlays should do nothing', () => {
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
    expect(service.getDrawingOverlays(<any>{})).toBeUndefined();
  });

  describe('saveDrawingOverlay', () => {
    it('should call saveDrawingOverlay from DrawingsFacade', () => {
      const overlayMock = { name: 'Test Overlay' } as DrawingOverlay;

      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      subject.saveDrawingOverlay(overlayMock, true);

      expect(drawingsFacade.saveDrawingOverlay).toHaveBeenCalledOnceWith(overlayMock, true);
    });
  });

  describe('replaceDrawingOverlay', () => {
    it('should call replaceDrawingOverlay from DrawingsFacade', () => {
      const overlayMock = { name: 'Test Overlay', estimateId: 'estimateId' } as DrawingOverlay;

      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      subject.replaceDrawingOverlay(overlayMock);

      expect(drawingsFacade.replaceDrawingOverlay).toHaveBeenCalled();
    });
  });

  describe('updateDrawingOverlay', () => {
    it('should call updateDrawingOverlay from DrawingsFacade', () => {
      const overlayMock = { name: 'Test Overlay' } as DrawingOverlay;

      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      subject.updateDrawingOverlay(overlayMock);

      expect(drawingsFacade.updateDrawingOverlay).toHaveBeenCalledOnceWith(overlayMock);
    });
  });

  it('saveCalibratedDrawingScale should do nothing', () => {
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
    expect(service.saveCalibratedDrawingScale(<any>{})).toBeUndefined();
  });

  describe('saveDrawingOverlay', () => {
    it('should call saveDrawingOverlay from DrawingsFacade', () => {
      const overlayMock = { name: 'Test Overlay' } as DrawingOverlay;

      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      subject.saveDrawingOverlay(overlayMock, true);

      expect(drawingsFacade.saveDrawingOverlay).toHaveBeenCalledOnceWith(overlayMock, true);
    });
  });

  it('should call selectDrawing on the drawingsFacade with mock drawing id', () => {
    const drawingFacadeStub = TestBed.inject(DrawingsFacade);
    drawingFacadeStub.selectDrawing = () => {};

    const facadeSpy = spyOn(drawingFacadeStub, 'selectDrawing');
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

    service.selectDrawing('test');

    expect(facadeSpy).toHaveBeenCalledOnceWith('5802c243-ecc3-4706-a0a0-74c26289364d');
  });

  it('setSelectedSearchId should do nothing', () => {
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
    expect(service.setSelectedSearchId(<any>{})).toBeUndefined();
  });

  it('swapDrawings should do nothing', () => {
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
    expect(service.swapDrawings()).toBeUndefined();
  });

  it('updateCounts should do nothing', () => {
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
    expect(service.updateCounts()).toBeUndefined();
  });

  it('updateCurrentAdderOrElevationValue should do nothing', () => {
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
    expect(service.updateCurrentAdderOrElevationValue()).toBeUndefined();
  });

  it('updateSelectedMatches should do nothing', () => {
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
    expect(service.updateSelectedMatches()).toBeUndefined();
  });

  describe('setDrawingsListFilterText', () => {
    it('should call setDrawingsListFilterText from DrawingsFacade', () => {
      const searchText = 'searchText';
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      subject.setDrawingsListFilterText(searchText);

      expect(drawingsFacade.setDrawingsListFilterText).toHaveBeenCalledOnceWith(searchText);
    });
  });

  it('linkAnnotationGroup should do nothing', () => {
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
    expect(service.linkAnnotationGroup('g-1', 't-1')).toBeUndefined();
  });

  it('setActiveLayer should do nothing', () => {
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
    expect(service.setActiveLayer('layerId')).toBeUndefined();
  });

  it('setActiveStyle should do nothing', () => {
    const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
    expect(service.setActiveStyle('styleId')).toBeUndefined();
  });

  it('selectNextDrawing should select next drawing via drawingsFacade', () => {
    const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

    subject.selectNextDrawing();

    expect(drawingsFacadeStub.nextDrawing).toHaveBeenCalled();
  });

  it('selectPreviousDrawing should select previous drawing via drawingsFacade', () => {
    const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

    subject.selectPreviousDrawing();

    expect(drawingsFacadeStub.previousDrawing).toHaveBeenCalled();
  });

  it('selectPreviouslySelectedDrawing should select previously selected drawing via drawingsFacade', () => {
    const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

    subject.selectPreviouslySelectedDrawing();

    expect(drawingsFacadeStub.selectPreviouslySelectedDrawing).toHaveBeenCalled();
  });

  it('selectNextSelectedDrawing should select next selected drawing via drawingsFacade', () => {
    const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

    subject.selectNextSelectedDrawing();

    expect(drawingsFacadeStub.selectNextSelectedDrawing).toHaveBeenCalled();
  });

  describe('setScaleOnDrawing', () => {
    it('should call drawingsFacade.editDrawingScale if scale and active drawing are truthy', () => {
      const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      service.setScaleOnDrawing(
        { id: 'ScaleId' } as Scale,
        { id: 'activeDrawId', scaleId: 'activeDrawScaleId' } as Drawing
      );

      expect(drawingsFacadeStub.editDrawingScale).toHaveBeenCalledWith(
        'activeDrawId',
        { id: 'ScaleId' } as Scale,
        'activeDrawScaleId'
      );
    });

    it('should not call drawingsFacade.editDrawingScale if scale is falsy and activeDrawing is Truthy', () => {
      const service = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);

      service.setScaleOnDrawing(undefined, { id: 'activeDrawId' } as Drawing);

      expect(drawingsFacadeStub.editDrawingScale).not.toHaveBeenCalled();
    });
  });

  it('should get drawingNameExists observable from drawings service', () => {
    const drawingNameExists = spyOn(drawingsServiceStub, 'drawingNameExists');

    const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
    subject.checkDrawingNameExistance('drawingId', 'drawing1');

    expect(drawingNameExists).toHaveBeenCalledTimes(1);
  });

  it('should call editDrawingName and rename drawing through drawings service', () => {
    const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
    subject.renameDrawing('drawingId', 'drawing1', 'drawing2');

    expect(drawingsFacadeStub.editDrawingName).toHaveBeenCalledTimes(1);
  });

  it('should set userName$ and userId$ from MepAuthenticateFacade', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.userName$ = of('user-name');
    mepAuthenticateFacade.userId$ = of('user-id');
    const userNameEmits = [];
    const userIdsEmits = [];
    const subject = TestBed.inject(SharedEstimatingGraphicalTakeoffFeatureStateService);
    subject.userName$.subscribe((e) => userNameEmits.push(e));
    subject.userId$.subscribe((e) => userIdsEmits.push(e));
    expect(userNameEmits[0]).toEqual('user-name');
    expect(userIdsEmits[0]).toEqual('user-id');
  });
});
