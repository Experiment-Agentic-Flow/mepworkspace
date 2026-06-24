import { provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, flush, tick } from '@angular/core/testing';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroup, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { SharedUserCompanySettingsApi } from '@hcworkspace/shared/estimating/user-company-settings/api';
import {
  CanvasSettings,
  PointTexts,
  PolarSettings,
  SegmentLengths,
  VerticalLengths,
} from '@hcworkspace/shared/estimating/user-company-settings/model';
import { TakeoffInProgress } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  CanvasManager,
  SharedGraphicalTakeoffFacade,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { CanvasTool, MODES, scaleCalibrationToolName } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, Subject, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { CanvasContextMenuComponent } from '../canvas-context-menu/canvas-context-menu.component';
import { CanvasComponent } from './canvas.component';
import { IntervalUtils } from './interval-utils';

describe('CanvasComponent', () => {
  let component: CanvasComponent;
  let fixture: ComponentFixture<CanvasComponent>;

  let canvasManager: CanvasManager;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let stateService: StateService;

  let sharedUserCompanySettingsApi: SharedUserCompanySettingsApi;
  let calcCanvasSizeSpy: any;
  let setCanvasViewPortSpy: any;
  const polarSettings: PolarSettings = {
    angleInterval: 45,
    polarCountEnabled: false,
  };

  let annotationsApi: AnnotationsApi;
  let intervalUtils: IntervalUtils;

  beforeEach(() => {
    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);

    sharedUserCompanySettingsApi = MockService(SharedUserCompanySettingsApi, {
      get canvasSettings$() {
        return of({
          maxZoomLevel: 5,
          crossHairEnabled: false,
          polarModeEnabled: false,
        } as CanvasSettings);
      },
      get canvasSettings() {
        return signal({} as CanvasSettings);
      },
    });
    spyOnAllFunctions(sharedUserCompanySettingsApi);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      calculateCanvasViewPort$: EMPTY,
      takeoffInProgress$: EMPTY,
      takeoffEditingDisabled$: EMPTY,
      get areAnnotationsHidden() {
        return signal(false);
      },
      canvasTool: signal(undefined),
      canvasMode: signal(MODES.select),
      get reloadAnnotationsOnCanvas$() {
        return EMPTY;
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    stateService = MockService(StateService, {
      showPointText$: EMPTY,
      showSegmentLength$: EMPTY,
      showVerticalLength$: EMPTY,
      polarSettings$: of(polarSettings),
    });
    spyOnAllFunctions(stateService);

    intervalUtils = MockService(IntervalUtils);
    spyOnAllFunctions(intervalUtils);

    annotationsApi = MockService(AnnotationsApi, {
      get currentAdderOrElevationValue() {
        return signal(null);
      },
    });

    TestBed.configureTestingModule({
      declarations: [CanvasComponent, MockComponent(CanvasContextMenuComponent)],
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
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: IntervalUtils, useValue: intervalUtils },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: SharedUserCompanySettingsApi, useValue: sharedUserCompanySettingsApi },
        { provide: StateService, useValue: stateService },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(CanvasComponent);
    component = fixture.componentInstance;

    component.userSettings = {
      userId: 'test-user-id',
      userName: 'test-user-name',
    };
    component.detachedMode = false;
    component.canvasLayoutElement = {} as HTMLElement;

    setCanvasViewPortSpy = jest.spyOn(component, 'setCanvasViewport').mockImplementation();
    calcCanvasSizeSpy = jest.spyOn(component, 'calculateCanvasSize').mockImplementation();
    jest.spyOn(window.console, 'log').mockImplementation(() => {});

    fixture.detectChanges();

    return component;
  }

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  it('should initialize the canvas with some default values', fakeAsync(() => {
    createComponent();
    tick();
    expect(canvasManager.init).toHaveBeenCalled();

    const options = (canvasManager.init as jest.Mock).mock.calls[
      (canvasManager.init as jest.Mock).mock.calls.length - 1
    ][0];

    expect(options.polarCountEnabled).toEqual(false);
  }));

  describe('ngOnInit', () => {
    it('should initialize canvas manager from set inputs', fakeAsync(() => {
      createComponent().ngOnInit();
      tick();

      expect(canvasManager.init).toHaveBeenCalled();
      const options = (canvasManager.init as jest.Mock).mock.calls[
        (canvasManager.init as jest.Mock).mock.calls.length - 1
      ][0] as Parameters<CanvasManager['init']>[0];
      expect(options.canvasId).toBe('annotationCanvas');
      expect(options.activeUserId).toBe('test-user-id');
      expect(options.detached).toBe(false);
      expect(options.polarCountEnabled).toBe(false);
      expect(options.snapAngles).toEqual([0, 45, 90, 135, 180, 225, 270, 315, 360]);
      expect(options.perimeterText).toBe('sharedGraphicalTakeoffFeature.canvas.perimeter');
      expect(options.areaText).toBe('sharedGraphicalTakeoffFeature.canvas.area');
      expect(options.stickyNoteText).toBe('sharedGraphicalTakeoffFeature.canvas.stickyNoteText');
      expect(options.maxZoomLevel).toBe(5);
      expect(options.activeUserName).toBe('test-user-name');
    }));

    it('should initialize canvas manager with defaults if inputs are not set', fakeAsync(() => {
      createComponent().userSettings = null;
      component.ngOnInit();
      tick();

      expect(canvasManager.init).toHaveBeenCalled();
      const options = (canvasManager.init as jest.Mock).mock.calls[
        (canvasManager.init as jest.Mock).mock.calls.length - 1
      ][0] as Parameters<CanvasManager['init']>[0];
      expect(options.canvasId).toBe('annotationCanvas');
      expect(options.activeUserId).toBe('');
      expect(options.detached).toBe(false);
      expect(options.polarCountEnabled).toBe(false);
      expect(options.snapAngles).toEqual([0, 45, 90, 135, 180, 225, 270, 315, 360]);
      expect(options.perimeterText).toBe('sharedGraphicalTakeoffFeature.canvas.perimeter');
      expect(options.areaText).toBe('sharedGraphicalTakeoffFeature.canvas.area');
      expect(options.stickyNoteText).toBe('sharedGraphicalTakeoffFeature.canvas.stickyNoteText');
      expect(options.maxZoomLevel).toBe(5);
      expect(options.activeUserName).toBe('');
    }));

    it('should init with showSegmentLengths "whenSelected" from user settings', fakeAsync(() => {
      jest.spyOn(sharedUserCompanySettingsApi, 'canvasSettings').mockImplementation(
        signal({
          showSegmentLength: SegmentLengths.showWhenSelected,
        } as CanvasSettings)
      );

      createComponent();
      tick();

      expect(canvasManager.init).toHaveBeenCalled();
      const options = (canvasManager.init as jest.Mock).mock.calls[
        (canvasManager.init as jest.Mock).mock.calls.length - 1
      ][0] as Parameters<CanvasManager['init']>[0];
      expect(options.showSegmentLengths).toBe('whenSelected');
    }));

    it('should init with showSegmentLengths "never" from user settings', fakeAsync(() => {
      jest.spyOn(sharedUserCompanySettingsApi, 'canvasSettings').mockImplementation(
        signal({
          showSegmentLength: SegmentLengths.showNever,
        } as CanvasSettings)
      );

      createComponent();
      tick();

      expect(canvasManager.init).toHaveBeenCalled();
      const options = (canvasManager.init as jest.Mock).mock.calls[
        (canvasManager.init as jest.Mock).mock.calls.length - 1
      ][0] as Parameters<CanvasManager['init']>[0];
      expect(options.showSegmentLengths).toBe('never');
    }));

    it('should init with showVerticalLengths "always" from user settings', fakeAsync(() => {
      jest.spyOn(sharedUserCompanySettingsApi, 'canvasSettings').mockImplementation(
        signal({
          showVerticalLength: VerticalLengths.showAlways,
        } as CanvasSettings)
      );

      createComponent();
      tick();

      expect(canvasManager.init).toHaveBeenCalled();
      const options = (canvasManager.init as jest.Mock).mock.calls[
        (canvasManager.init as jest.Mock).mock.calls.length - 1
      ][0] as Parameters<CanvasManager['init']>[0];
      expect(options.showVerticalLengths).toBe('always');
    }));

    it('should init with showVerticalLengths "whenSelected" from user settings', fakeAsync(() => {
      jest.spyOn(sharedUserCompanySettingsApi, 'canvasSettings').mockImplementation(
        signal({
          showVerticalLength: VerticalLengths.showWhenSelected,
        } as CanvasSettings)
      );

      createComponent();
      tick();

      expect(canvasManager.init).toHaveBeenCalled();
      const options = (canvasManager.init as jest.Mock).mock.calls[
        (canvasManager.init as jest.Mock).mock.calls.length - 1
      ][0] as Parameters<CanvasManager['init']>[0];
      expect(options.showVerticalLengths).toBe('whenSelected');
    }));

    it('should init with showVerticalLengths "never" from user settings', fakeAsync(() => {
      jest.spyOn(sharedUserCompanySettingsApi, 'canvasSettings').mockImplementation(
        signal({
          showVerticalLength: VerticalLengths.showNever,
        } as CanvasSettings)
      );

      createComponent();
      tick();

      expect(canvasManager.init).toHaveBeenCalled();
      const options = (canvasManager.init as jest.Mock).mock.calls[
        (canvasManager.init as jest.Mock).mock.calls.length - 1
      ][0] as Parameters<CanvasManager['init']>[0];
      expect(options.showVerticalLengths).toBe('never');
    }));

    it('should get showPointText from stateService and set value to options object', fakeAsync(() => {
      const stateService = TestBed.inject(StateService);
      stateService.showPointText$ = of(PointTexts.showAlways);

      createComponent().ngOnInit();
      tick();
      fixture.detectChanges();
      expect(sharedGraphicalTakeoffFacade.setPointText).toHaveBeenCalledWith('always');
    }));

    it('should map PointTexts.showWhenSelected to "whenSelected" when setting point text', fakeAsync(() => {
      const stateService = TestBed.inject(StateService);
      stateService.showPointText$ = of(PointTexts.showWhenSelected);

      createComponent().ngOnInit();
      tick();
      fixture.detectChanges();
      expect(sharedGraphicalTakeoffFacade.setPointText).toHaveBeenCalledWith('whenSelected');
    }));

    it('should map PointTexts.showNever to "never" when setting point text', fakeAsync(() => {
      const stateService = TestBed.inject(StateService);
      stateService.showPointText$ = of(PointTexts.showNever);

      createComponent().ngOnInit();
      tick();
      fixture.detectChanges();
      expect(sharedGraphicalTakeoffFacade.setPointText).toHaveBeenCalledWith('never');
    }));

    it('should map SegmentLengths.showAlways to "always" when setting segment length', fakeAsync(() => {
      const stateService = TestBed.inject(StateService);
      stateService.showSegmentLength$ = of(SegmentLengths.showAlways);

      createComponent().ngOnInit();
      tick();
      fixture.detectChanges();
      expect(sharedGraphicalTakeoffFacade.setSegmentLength).toHaveBeenCalledWith('always');
    }));

    it('should map SegmentLengths.showWhenSelected to "whenSelected" when setting segment length', fakeAsync(() => {
      const stateService = TestBed.inject(StateService);
      stateService.showSegmentLength$ = of(SegmentLengths.showWhenSelected);

      createComponent().ngOnInit();
      tick();
      fixture.detectChanges();
      expect(sharedGraphicalTakeoffFacade.setSegmentLength).toHaveBeenCalledWith('whenSelected');
    }));

    it('should map SegmentLengths.showNever to "never" when setting segment length', fakeAsync(() => {
      const stateService = TestBed.inject(StateService);
      stateService.showSegmentLength$ = of(SegmentLengths.showNever);

      createComponent().ngOnInit();
      tick();
      fixture.detectChanges();
      expect(sharedGraphicalTakeoffFacade.setSegmentLength).toHaveBeenCalledWith('never');
    }));

    it('should map VerticalLengths.showAlways to "always" when setting vertical length', fakeAsync(() => {
      const stateService = TestBed.inject(StateService);
      stateService.showVerticalLength$ = of(VerticalLengths.showAlways);

      createComponent().ngOnInit();
      tick();
      fixture.detectChanges();
      expect(sharedGraphicalTakeoffFacade.setVerticalLength).toHaveBeenCalledWith('always');
    }));

    it('should map VerticalLengths.showWhenSelected to "whenSelected" when setting vertical length', fakeAsync(() => {
      const stateService = TestBed.inject(StateService);
      stateService.showVerticalLength$ = of(VerticalLengths.showWhenSelected);

      createComponent().ngOnInit();
      tick();
      fixture.detectChanges();
      expect(sharedGraphicalTakeoffFacade.setVerticalLength).toHaveBeenCalledWith('whenSelected');
    }));

    it('should map VerticalLengths.showNever to "never" when setting vertical length', fakeAsync(() => {
      const stateService = TestBed.inject(StateService);
      stateService.showVerticalLength$ = of(VerticalLengths.showNever);

      createComponent().ngOnInit();
      tick();
      fixture.detectChanges();
      expect(sharedGraphicalTakeoffFacade.setVerticalLength).toHaveBeenCalledWith('never');
    }));

    describe('takeoff in progress', () => {
      it('should do nothing when detached window is used', fakeAsync(() => {
        const takeoffInProgress = { takeoffId: 'id1', isLinkToEstimatingStep: true } as TakeoffInProgress;
        sharedGraphicalTakeoffFacade.takeoffInProgress$ = of(takeoffInProgress);
        sharedGraphicalTakeoffFacade.takeoffEditingDisabled$ = of(false);
        component.detachedMode = true;

        component.detachedMode = true;
        component.ngOnInit();
        tick();
        fixture.detectChanges();
        expect(canvasManager.setAllObjectsSelectionBehavior).not.toHaveBeenCalled();
      }));

      it('should reset all annotations selection behavior when detached window is NOT used', fakeAsync(() => {
        const takeoffInProgress = { takeoffId: 'id1', isLinkToEstimatingStep: true } as TakeoffInProgress;
        sharedGraphicalTakeoffFacade.takeoffInProgress$ = of(takeoffInProgress);
        sharedGraphicalTakeoffFacade.takeoffEditingDisabled$ = of(false);

        createComponent().ngOnInit();
        tick();
        fixture.detectChanges();
        expect(canvasManager.setAllObjectsSelectionBehavior).toHaveBeenCalled();
      }));
    });
  });

  it('ngAfterViewInit() should establish the reference container for calculating canvas size', fakeAsync(() => {
    const masterContainerStub = { id: 'mep-canvas-layout', offsetWidth: 4242, offsetHeight: 42 };
    jest.spyOn(document, 'getElementById').mockReturnValue(masterContainerStub as HTMLElement);

    fixture = TestBed.createComponent(CanvasComponent);
    component = fixture.componentInstance;
    calcCanvasSizeSpy = jest.spyOn(component, 'calculateCanvasSize');

    component.ngAfterViewInit();
    tick();

    expect(calcCanvasSizeSpy).toHaveBeenCalled();
    expect(document.getElementById).toHaveBeenCalledWith('mep-canvas-layout');
    expect(component.canvasLayoutElement.offsetHeight).toEqual(42);
    expect(component.canvasLayoutElement.offsetWidth).toEqual(4242);
    expect(component.currentViewport.height).toEqual(42);
    expect(component.currentViewport.width).toEqual(4242);
  }));

  it('onCanvasContainerResize() should respond to window resize events by calling setCanvasViewport() and emitting canvasResized', fakeAsync(() => {
    createComponent();
    component.onCanvasContainerResize();

    flush();
    fixture.detectChanges();

    expect(setCanvasViewPortSpy).toHaveBeenCalled();
    expect(calcCanvasSizeSpy).toHaveBeenCalled();
  }));

  it('onCanvasContextLost() should log an error message with the canvas id', () => {
    createComponent();

    const testEvent = { target: { id: 'test-canvas-id' } as HTMLElement as EventTarget } as Event;
    component.onCanvasContextLost(testEvent);

    expect(TestBed.inject(Logger).error).toHaveBeenCalledWith('Canvas context lost for test-canvas-id.');
  });

  it('onCanvasContextRestored() should reset canvas viewport', fakeAsync(() => {
    createComponent();

    const testEvent = { target: { id: 'test-canvas-id' } as HTMLElement as EventTarget } as Event;
    component.onCanvasContextRestored(testEvent);

    flush();
    fixture.detectChanges();

    expect(TestBed.inject(Logger).log).toHaveBeenCalledWith('Canvas context restored for test-canvas-id.');
    expect(setCanvasViewPortSpy).toHaveBeenCalled();
  }));

  it('calculateCanvasSize() should return height and width values', () => {
    fixture = TestBed.createComponent(CanvasComponent);
    component = fixture.componentInstance;

    component.canvasLayoutElement = {
      id: 'mep-canvas-layout',
      offsetWidth: 4242,
      offsetHeight: 42,
    } as HTMLElement;

    const result = component.calculateCanvasSize();

    expect(result.height).toEqual(42);
    expect(result.width).toEqual(4242);
  });

  it('setCanvasViewport() should set a viewport value and call setViewport()', () => {
    fixture = TestBed.createComponent(CanvasComponent);
    component = fixture.componentInstance;
    component.canvasLayoutElement = { id: 'mep-canvas-layout', offsetWidth: 4242, offsetHeight: 42 } as HTMLElement;

    component.setCanvasViewport();

    expect(component.currentViewport.height).toEqual(42);
    expect(component.currentViewport.width).toEqual(4242);
    expect(canvasManager.setViewport).toHaveBeenCalledWith({ width: 4242, height: 42 });
  });

  describe('foreground canvas status', () => {
    it('should enable and disable the foreground canvas as the signals change value', () => {
      const canvasTool = signal(undefined);
      const canvasMode = signal(MODES.select);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(canvasTool);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasMode').mockImplementation(canvasMode);

      createComponent();

      expect(component.foregroundCanvasVisible()).toBe(false);

      canvasTool.set({ name: AnnotationGroupType.lengthTakeoff } as CanvasTool);
      expect(component.foregroundCanvasVisible()).toBe(true);

      canvasTool.set({ name: scaleCalibrationToolName } as CanvasTool);
      expect(component.foregroundCanvasVisible()).toBe(false);

      canvasMode.set(MODES.pan);
      expect(component.foregroundCanvasVisible()).toBe(true);
    });
  });

  describe('crosshairMode', () => {
    [false, true].forEach((status) =>
      it(`should set crossModeEnabled ${status}`, () => {
        jest.spyOn(sharedUserCompanySettingsApi, 'canvasSettings').mockImplementation(
          signal({
            crossHairEnabled: status,
          } as CanvasSettings)
        );

        createComponent();

        expect(component.isCrosshairEnabled()).toBe(status);
      })
    );

    [
      { offsetX: 10, offsetY: 20 },
      { offsetX: 250, offsetY: 500 },
    ].forEach((value) =>
      it(`should set crossModeEnabled crosshairLeft: ${value.offsetX} & crosshairTop: ${value.offsetY}`, () => {
        const eventArgs = { ...value };
        createComponent().onMouseMove(eventArgs);
        expect(component.crosshairLeft).toEqual(value.offsetX + 'px');
        expect(component.crosshairTop).toEqual(value.offsetY + 'px');
      })
    );
  });

  describe('captureLogRocketCanvas', () => {
    beforeEach(() => {
      createComponent();
    });

    function getIntervalUntilDestroyedCallback(): () => void {
      const intervalUntilDestroyedSpy = intervalUtils.intervalUntilDestroyed as jest.Mock;
      const callbackArg = intervalUntilDestroyedSpy.mock.calls[intervalUntilDestroyedSpy.mock.calls.length - 1][0];
      return callbackArg;
    }

    it('should call capture canvas for LogRocket every second', () => {
      expect(intervalUtils.intervalUntilDestroyed).toHaveBeenCalledWith(expect.anything(), 1000);
    });

    it('should create and draw on combined canvas and set imageToCapture src ', () => {
      // Mock the canvas elements and their nativeElement properties
      component.backgroundCanvasElementRef = { nativeElement: document.createElement('canvas') };
      component.annotationCanvasElementRef = { nativeElement: document.createElement('canvas') };
      component.foregroundCanvasElementRef = { nativeElement: document.createElement('canvas') };

      const canvasSpy = jest.spyOn(document, 'createElement').mockClear();
      const drawImageSpy = jest.spyOn(CanvasRenderingContext2D.prototype, 'drawImage').mockClear();

      const captureLogRocketCanvas = getIntervalUntilDestroyedCallback();
      captureLogRocketCanvas();

      expect(canvasSpy).toHaveBeenCalledWith('canvas');
      expect(drawImageSpy).toHaveBeenCalledTimes(3);

      // Check that the src of the image is set
      expect(component.canvasContainerElementRef.nativeElement.style.backgroundImage).toContain(
        'url("data:image/png;base64'
      );
    });

    it("should not create and draw on combined canvas or set imageToCapture src if there's no background image available", () => {
      // Mock the canvas elements and their nativeElement properties
      component.backgroundCanvasElementRef = undefined;

      const canvasSpy = jest.spyOn(document, 'createElement').mockClear();
      const drawImageSpy = jest.spyOn<any, any>(CanvasRenderingContext2D.prototype, 'drawImage').mockClear();

      const captureLogRocketCanvas = getIntervalUntilDestroyedCallback();
      captureLogRocketCanvas();

      expect(canvasSpy).not.toHaveBeenCalled();
      expect(drawImageSpy).not.toHaveBeenCalled();
    });
  });

  it('should set canvas view port when the calculateCanvasViewPort$ emits', () => {
    const calculateCanvasViewPortSubject = new Subject<any>();
    sharedGraphicalTakeoffFacade.calculateCanvasViewPort$ = calculateCanvasViewPortSubject.asObservable();

    createComponent();

    calculateCanvasViewPortSubject.next({});

    expect(setCanvasViewPortSpy).toHaveBeenCalled();
  });

  it('should reload annotations on canvas when the reloadAnnotationsOnCanvas$ emits', () => {
    const reloadAnnotationsOnCanvas$ = new Subject<void>();
    jest
      .spyOn(sharedGraphicalTakeoffFacade, 'reloadAnnotationsOnCanvas$', 'get')
      .mockReturnValue(reloadAnnotationsOnCanvas$);

    const annotationGroups = [{ id: 'test-group-id' }] as AnnotationGroup[];

    createComponent();
    fixture.componentRef.setInput('annotationGroups', annotationGroups);
    fixture.detectChanges();

    jest.spyOn(canvasManager, 'loadAnnotations').mockClear();
    reloadAnnotationsOnCanvas$.next();

    expect(canvasManager.loadAnnotations).toHaveBeenCalledWith(annotationGroups);
  });
});
