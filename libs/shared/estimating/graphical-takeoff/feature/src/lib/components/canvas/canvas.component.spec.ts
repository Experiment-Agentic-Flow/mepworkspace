import { Component, Input, SimpleChange, signal } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, flush, tick } from '@angular/core/testing';
import { AnnotationGroupType, UngroupedAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import {
  CanvasSettings,
  PointTexts,
  PolarSettings,
} from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { TakeoffInProgress } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  AnnotationReverter,
  CanvasManager,
  SharedGraphicalTakeoffFacade,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import {
  CANVAS_CALLBACK_NAME,
  CANVAS_CALLBACK_TYPE,
  COMMAND,
  CanvasCallback,
  CanvasCommand,
  CanvasTool,
  MODES,
  TOOL_CATEGORY,
  TOOL_TYPE,
  scaleCalibrationToolName,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, NEVER, Subject, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { AnnotationClipboard } from '../../services/clipboard/annotation.clipboard';
import { CanvasComponent } from './canvas.component';
import { IntervalUtils } from './interval-utils';

describe('CanvasComponent', () => {
  let component: CanvasComponent;
  let fixture: ComponentFixture<CanvasComponent>;

  let annotationClipboard: AnnotationClipboard;
  let canvasManager: CanvasManager;
  let drawingCompareApi: DrawingCompareApi;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let stateService: StateService;

  let calcCanvasSizeSpy: any;
  let setCanvasViewPortSpy: any;
  const polarSettings: PolarSettings = {
    angleInterval: 45,
    polarCountEnabled: false,
  };

  let annotationReverter: AnnotationReverter;

  let intervalUtils: IntervalUtils;

  let toolSignal = signal<CanvasTool>(undefined);

  @Component({ selector: 'mep-canvas-context-menu', template: '' })
  class ContextMenuComponentStubComponent {
    @Input() target;
    @Input() isInAdderMode;
    @Input() adderElevationPaneOpen;
  }

  beforeEach(() => {
    annotationClipboard = MockService(AnnotationClipboard);
    spyOnAllFunctions(annotationClipboard);

    annotationReverter = MockService(AnnotationReverter);
    spyOnAllFunctions(annotationReverter);
    annotationReverter.annotationsReverted$ = NEVER;

    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);

    drawingCompareApi = MockService(DrawingCompareApi, {
      setDrawingCompareMode: jest.fn(),
    });

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      calculateCanvasViewPort$: EMPTY,
      isCrossHairEnabled$: EMPTY,
      takeoffInProgress$: EMPTY,
      takeoffEditingDisabled$: EMPTY,
      get areAnnotationsHidden() {
        return signal(false);
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);
    sharedGraphicalTakeoffFacade.canvasTool = toolSignal;

    stateService = MockService(StateService, {
      showSegmentLength$: EMPTY,
      showVerticalLength$: EMPTY,
      showPointText$: EMPTY,
      polarSettings$: of(polarSettings),
      canvasSettings$: of({
        maxZoomLevel: 5,
      } as CanvasSettings),
    });
    spyOnAllFunctions(stateService);

    intervalUtils = MockService(IntervalUtils);
    spyOnAllFunctions(intervalUtils);

    TestBed.configureTestingModule({
      declarations: [CanvasComponent, ContextMenuComponentStubComponent],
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
        { provide: CanvasManager, useValue: canvasManager },
        { provide: DrawingCompareApi, useValue: drawingCompareApi },
        { provide: AnnotationClipboard, useValue: annotationClipboard },
        { provide: AnnotationReverter, useFactory: () => annotationReverter },
        { provide: StateService, useValue: stateService },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: IntervalUtils, useValue: intervalUtils },
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(CanvasComponent);
    component = fixture.componentInstance;
    component.activeDrawing = {
      id: '1',
      name: 'MockSVGDrawing',
      imagePath: '../assets/testDrawings/testPlan.svg',
    } as Drawing;

    component.userSettings = {
      userId: 'test-user-id',
      subJobId: 'test-sub-job-id',
      userName: 'test-user-name',
    };
    component.detachedMode = false;
    component.activeAnnotations = [];
    component.canvasLayoutElement = {} as HTMLElement;

    setCanvasViewPortSpy = jest.spyOn(component, 'setCanvasViewPort').mockImplementation();
    calcCanvasSizeSpy = jest.spyOn(component, 'calculateCanvasSize').mockImplementation();
    jest.spyOn(component.dataChangedEvent, 'emit').mockImplementation(() => {});
    jest.spyOn(component.inputRequiredEvent, 'emit').mockImplementation(() => {});
    jest.spyOn(component.notificationEvent, 'emit').mockImplementation(() => {});
    jest.spyOn(component, 'processCommand');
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

  describe('ngOnChanges()', () => {
    beforeEach(() => {
      component = createComponent();
    });

    it('should handle canvas command changes', fakeAsync(() => {
      const mockModeCommand: CanvasCommand = {
        type: TOOL_TYPE.annotation,
        command: COMMAND.changeTool,
        commandArgs: 'args',
        category: TOOL_CATEGORY.commands,
        name: 'mockymock',
      };
      component.canvasCommand = mockModeCommand;

      component.ngOnChanges({
        canvasCommand: new SimpleChange(null, component.canvasCommand, true),
      });
      flush();

      fixture.detectChanges();
      expect(component.processCommand).toHaveBeenCalled();
    }));

    it('should handle activeDrawing changes and load drawing', () => {
      (sharedGraphicalTakeoffFacade.whenViewportIsSet as jest.Mock).mockImplementation((callback) => {
        callback();
      });

      const fixture = TestBed.createComponent(CanvasComponent);
      const component = fixture.componentInstance;
      component.activeDrawing = {
        id: '1',
        name: 'MockSVGDrawing',
        imagePath: '../assets/testDrawings/testPlan.svg',
      } as Drawing;
      jest.spyOn(component, 'calculateCanvasSize').mockImplementation();

      component.ngOnChanges({
        activeDrawing: new SimpleChange(null, component.activeDrawing, true),
      });

      fixture.detectChanges();
      expect(canvasManager.loadDrawing).toHaveBeenCalledWith(component.activeDrawing);
    });

    it('should not load drawings if viewport was not set', () => {
      const fixture = TestBed.createComponent(CanvasComponent);
      const component = fixture.componentInstance;
      component.activeDrawing = {
        id: '1',
        name: 'MockSVGDrawing',
        imagePath: '../assets/testDrawings/testPlan.svg',
      } as Drawing;
      jest.spyOn(component, 'calculateCanvasSize').mockImplementation();

      component.ngOnChanges({
        activeDrawing: new SimpleChange(null, component.activeDrawing, true),
      });

      fixture.detectChanges();
      expect(canvasManager.loadDrawing).not.toHaveBeenCalledWith(component.activeDrawing);
    });

    describe('activeAnnotations', () => {
      it('should handle changes (even if first change)', fakeAsync(() => {
        (sharedGraphicalTakeoffFacade.whenCanvasManagerIsInitialized as jest.Mock).mockImplementation((callback) => {
          callback();
        });
        component.activeDrawing = { id: 'test-drawing' } as Drawing;
        component.activeAnnotations = [{ id: 'test-aid', order: 1 } as UngroupedAnnotation];

        const oldAnnotations = [{ id: 'foo' }];
        const newAnnotationsItemAdded = [{ id: 'foo' }, { id: 'bar' }] as UngroupedAnnotation[];
        component.ngOnChanges({
          activeAnnotations: new SimpleChange(oldAnnotations, newAnnotationsItemAdded, true),
        });
        flush();
        fixture.detectChanges();

        expect(component.canvasManager.loadAnnotations).toHaveBeenCalledWith(newAnnotationsItemAdded);
      }));

      [true, false].forEach((hideAnnotations) => {
        it(`should ${
          hideAnnotations ? 'hide' : 'show'
        } annotations if sharedGraphicalTakeoffFacade.areAnnotationsHidden='${hideAnnotations}'`, fakeAsync(() => {
          jest.spyOn(sharedGraphicalTakeoffFacade, 'areAnnotationsHidden').mockImplementation(signal(hideAnnotations));

          (sharedGraphicalTakeoffFacade.whenCanvasManagerIsInitialized as jest.Mock).mockImplementation((callback) => {
            callback();
          });
          component.activeDrawing = { id: 'test-drawing' } as Drawing;
          component.activeAnnotations = [{ id: 'test-aid' } as UngroupedAnnotation];

          const oldAnnotations = [{ id: 'foo' }];
          const newAnnotationsItemAdded = [{ id: 'foo' }, { id: 'bar' }] as UngroupedAnnotation[];
          component.ngOnChanges({
            activeAnnotations: new SimpleChange(oldAnnotations, newAnnotationsItemAdded, true),
          });
          flush();
          fixture.detectChanges();

          expect(canvasManager.loadAnnotations).toHaveBeenCalledWith(newAnnotationsItemAdded);

          if (hideAnnotations) {
            expect(canvasManager.hideAnnotations).toHaveBeenCalled();
          } else {
            expect(canvasManager.hideAnnotations).not.toHaveBeenCalled();
          }
        }));
      });
    });

    it('should detect delete during activeAnnotations changes (new graphical takeoff behavior)', fakeAsync(() => {
      (sharedGraphicalTakeoffFacade.whenCanvasManagerIsInitialized as jest.Mock).mockImplementation((callback) => {
        callback();
      });
      const oldAnnotations = [{ id: 'foo' }, { id: 'bar' }];
      const newAnnotationsItemDeleted = [{ id: 'foo' }] as UngroupedAnnotation[];

      component.ngOnChanges({
        activeAnnotations: new SimpleChange(oldAnnotations, newAnnotationsItemDeleted, false),
      });
      flush();
      fixture.detectChanges();

      expect(component.canvasManager.loadAnnotations).toHaveBeenCalledWith(newAnnotationsItemDeleted);
    }));

    it('should not call clearSelection during activeAnnotations changes if there is a selected Item', fakeAsync(() => {
      (sharedGraphicalTakeoffFacade.whenCanvasManagerIsInitialized as jest.Mock).mockImplementation((callback) => {
        callback();
      });
      const oldAnnotations = [{ id: 'foo' }, { id: 'bar' }];
      const newAnnotationsItemDeleted = [{ id: 'foo' }] as UngroupedAnnotation[];

      component.ngOnChanges({
        activeAnnotations: new SimpleChange(oldAnnotations, newAnnotationsItemDeleted, false),
      });
      flush();
      fixture.detectChanges();

      expect(component.canvasManager.loadAnnotations).toHaveBeenCalledWith(newAnnotationsItemDeleted);
      expect(component.canvasManager.clearSelection).not.toHaveBeenCalled();
    }));

    it('should handle adderValue changes', () => {
      component.ngOnChanges({
        adderValue: new SimpleChange(null, 35.25, true),
      });
      fixture.detectChanges();
      expect(component.canvasManager.setAdderValue).toHaveBeenCalledWith(35.25);
    });

    it('should handle isInAdderMode changes', () => {
      component.ngOnChanges({
        isInAdderMode: new SimpleChange(null, true, true),
      });
      fixture.detectChanges();
      expect(component.canvasManager.setAdderModeOnCanvas).toHaveBeenCalledWith(true);
    });
  });

  describe('ngOnInit', () => {
    beforeEach(() => {
      component = createComponent();
    });

    it('should initialize canvas manager from set inputs', fakeAsync(() => {
      component.adderValue = 20.25;

      component.ngOnInit();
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
      expect(options.adderValue).toBe(20.25);
      expect(options.showAdderAndElevation).toBe(undefined);
      expect(options.callback).toBe(component.callbackDelegate);
      expect(options.perimeterText).toBe('canvas.perimeter');
      expect(options.areaText).toBe('canvas.area');
      expect(options.stickyNoteText).toBe('canvas.stickyNoteText');
      expect(options.subJobId).toBe('test-sub-job-id');
      expect(options.maxZoomLevel).toBe(5);
      expect(options.activeUserName).toBe('test-user-name');
    }));

    it('should initialize canvas manager with defaults if inputs are not set', fakeAsync(() => {
      component.userSettings = null;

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
      expect(options.adderValue).toBe(undefined);
      expect(options.showAdderAndElevation).toBe(undefined);
      expect(options.callback).toBe(component.callbackDelegate);
      expect(options.perimeterText).toBe('canvas.perimeter');
      expect(options.areaText).toBe('canvas.area');
      expect(options.stickyNoteText).toBe('canvas.stickyNoteText');
      expect(options.subJobId).toBe('');
      expect(options.maxZoomLevel).toBe(5);
      expect(options.activeUserName).toBe('');
    }));

    it('should clear selection and bind objects when annotations are reverted', fakeAsync(() => {
      const annotationsRevertedSubject = new Subject<void>();
      annotationReverter.annotationsReverted$ = annotationsRevertedSubject;
      const fixture1 = TestBed.createComponent(CanvasComponent);
      const component1 = fixture1.componentInstance;

      component1.ngOnInit();
      tick();

      expect(canvasManager.clearSelection).not.toHaveBeenCalled();
      expect(canvasManager.bindConnectedObjects).not.toHaveBeenCalled();
      expect(canvasManager.bindObjectDecorations).not.toHaveBeenCalled();

      annotationsRevertedSubject.next();

      expect(canvasManager.clearSelection).toHaveBeenCalled();
      expect(canvasManager.bindConnectedObjects).toHaveBeenCalled();
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
    }));

    [true, false].forEach((testValue) => {
      it('should get showSegmentLength from stateService and set value to options object', fakeAsync(() => {
        const stateService = TestBed.inject(StateService);
        stateService.showSegmentLength$ = of(testValue);

        component.ngOnInit();
        tick();
        fixture.detectChanges();
        expect(component.canvasManager.setShowSegmentLength).toHaveBeenCalledWith(testValue);
      }));
    });

    it('should get showPointText from stateService and set value to options object', fakeAsync(() => {
      const stateService = TestBed.inject(StateService);
      stateService.showPointText$ = of(PointTexts.showAlways);

      component.ngOnInit();
      tick();
      fixture.detectChanges();
      expect(component.canvasManager.togglePointText).toHaveBeenCalledWith(true);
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
        expect(component.canvasManager.setAllObjectsSelectionBehavior).not.toHaveBeenCalled();
      }));

      it('should reset all annotations selection behavior when detached window is NOT used', fakeAsync(() => {
        const takeoffInProgress = { takeoffId: 'id1', isLinkToEstimatingStep: true } as TakeoffInProgress;
        sharedGraphicalTakeoffFacade.takeoffInProgress$ = of(takeoffInProgress);
        sharedGraphicalTakeoffFacade.takeoffEditingDisabled$ = of(false);
        component.detachedMode = false;

        component.ngOnInit();
        tick();
        fixture.detectChanges();
        expect(component.canvasManager.setAllObjectsSelectionBehavior).toHaveBeenCalled();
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

  it('onCanvasResize() should respond to window resize events by calling setCanvasViewport() and emitting canvasResized', fakeAsync(() => {
    createComponent();
    component.onCanvasResize();

    flush();
    fixture.detectChanges();

    expect(setCanvasViewPortSpy).toHaveBeenCalled();
    expect(calcCanvasSizeSpy).toHaveBeenCalled();
  }));

  it('handleResize() should respond to canvas resize events by calling setCanvasViewport() and emitting canvasResized', fakeAsync(() => {
    createComponent().handleResize();

    flush();
    fixture.detectChanges();

    expect(setCanvasViewPortSpy).toHaveBeenCalled();
    expect(calcCanvasSizeSpy).toHaveBeenCalled();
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

  it('setCanvasViewPort() should set a viewport value and call setViewport()', () => {
    fixture = TestBed.createComponent(CanvasComponent);
    component = fixture.componentInstance;
    component.canvasLayoutElement = { id: 'mep-canvas-layout', offsetWidth: 4242, offsetHeight: 42 } as HTMLElement;

    component.setCanvasViewPort();

    expect(component.currentViewport.height).toEqual(42);
    expect(component.currentViewport.width).toEqual(4242);
    expect(component.canvasManager.setViewport).toHaveBeenCalledWith({ width: 4242, height: 42 });
  });

  it('should emit data callbacks from the canvas with a dataChangedEvent', () => {
    const callback: CanvasCallback = {
      type: CANVAS_CALLBACK_TYPE.data,
      name: CANVAS_CALLBACK_NAME.saveAnnotationsCallBack,
      data: '',
    };
    createComponent().callbackDelegate(callback);
    expect(component.dataChangedEvent.emit).toHaveBeenCalled();
  });

  it('should emit input callbacks from the canvas with an inputRequiredEvent', () => {
    const callback: CanvasCallback = {
      type: CANVAS_CALLBACK_TYPE.input,
      name: CANVAS_CALLBACK_NAME.copyAnnotationsCallback,
      data: '',
    };
    createComponent().callbackDelegate(callback);
    expect(component.inputRequiredEvent.emit).toHaveBeenCalled();
  });

  it('should emit notify callbacks from the canvas with a notificationEvent', () => {
    const callback: CanvasCallback = {
      type: CANVAS_CALLBACK_TYPE.notify,
      name: CANVAS_CALLBACK_NAME.deleteAnnotationCallBack,
      data: '',
    };
    createComponent().callbackDelegate(callback);
    expect(component.notificationEvent.emit).toHaveBeenCalled();
  });

  it('should log to console if callback is not handled', () => {
    const callback: CanvasCallback = {
      type: CANVAS_CALLBACK_TYPE.other,
      name: CANVAS_CALLBACK_NAME.cancelDrawingCompareCallBack,
      data: '',
    };
    createComponent().callbackDelegate(callback);

    expect(window.console.log).toHaveBeenCalled();
  });

  it('should process a mode command', () => {
    const mockModeCommand: CanvasCommand = {
      type: TOOL_TYPE.mode,
      command: COMMAND.setDrawingScale,
      commandArgs: 'args',
      category: TOOL_CATEGORY.commands,
      name: 'mockymock',
    };

    createComponent().processCommand(mockModeCommand);

    expect(component.canvasManager.changeMode).toHaveBeenCalled();
  });

  it('should process a toggle annotations show command', () => {
    const mockModeCommand: CanvasCommand = {
      type: TOOL_TYPE.toggle,
      command: COMMAND.toggleAnnotations,
      commandArgs: 'args',
      category: TOOL_CATEGORY.commands,
      state: true,
      name: 'mockymock',
    };

    createComponent().processCommand(mockModeCommand);

    expect(component.canvasManager.showAnnotations).toHaveBeenCalled();
    expect(component.canvasManager.hideAnnotations).not.toHaveBeenCalled();
  });

  it('should process a toggle annotations hide command', () => {
    const mockModeCommand: CanvasCommand = {
      type: TOOL_TYPE.toggle,
      command: COMMAND.toggleAnnotations,
      commandArgs: 'args',
      category: TOOL_CATEGORY.commands,
      state: false,
      name: 'mockymock',
    };

    createComponent().processCommand(mockModeCommand);

    expect(component.canvasManager.showAnnotations).not.toHaveBeenCalled();
    expect(component.canvasManager.hideAnnotations).toHaveBeenCalled();
  });

  it('should process a toggle shadows command', () => {
    const mockModeCommand: CanvasCommand = {
      type: TOOL_TYPE.toggle,
      command: COMMAND.toggleShadows,
      commandArgs: 'args',
      category: TOOL_CATEGORY.commands,
      state: false,
      name: 'mockymock',
      tool: null,
    };

    createComponent().processCommand(mockModeCommand);

    expect(component.canvasManager.toggleShadows).toHaveBeenCalled();
  });

  it('should process a toggle mode command', () => {
    const mockModeCommand: CanvasCommand = {
      type: TOOL_TYPE.toggle,
      command: COMMAND.toggleMode,
      commandArgs: MODES.pan,
      category: TOOL_CATEGORY.commands,
      state: false,
      name: MODES.pan,
    };

    createComponent().processCommand(mockModeCommand);

    expect(component.canvasManager.changeMode).toHaveBeenCalled();
  });

  [true, false].forEach((value) => {
    it('should process a toggle polar command', () => {
      const mockModeCommand: CanvasCommand = {
        type: TOOL_TYPE.toggle,
        command: COMMAND.togglePolar,
        commandArgs: 'args',
        category: TOOL_CATEGORY.commands,
        state: value,
        name: 'mockymock',
        tool: null,
      };

      createComponent().processCommand(mockModeCommand);

      expect(component.canvasManager.setPolarMode).toHaveBeenCalledWith(!value);
    });
  });

  [true, false].forEach((value) => {
    it('should process a toggle pointText command', () => {
      const mockModeCommand: CanvasCommand = {
        type: TOOL_TYPE.toggle,
        command: COMMAND.togglePointText,
        commandArgs: 'args',
        category: TOOL_CATEGORY.commands,
        state: value,
        name: 'mockymock',
        tool: null,
      };

      createComponent().processCommand(mockModeCommand);

      expect(component.canvasManager.togglePointText).toHaveBeenCalledWith(!value);
    });
  });

  describe('process toggleLegend command', () => {
    it('should toggle legend', () => {
      component.activeDrawing = { id: 'test-drawing-id' } as Drawing;
      component.activeAnnotations = [{ id: 'test-annotation-id' } as UngroupedAnnotation];

      createComponent().processCommand({
        type: TOOL_TYPE.toggle,
        command: COMMAND.toggleLegend,
      } as CanvasCommand);

      expect(sharedGraphicalTakeoffFacade.toggleLegend).toHaveBeenCalled();
    });
  });

  describe('Drawing compare command', () => {
    [
      { state: false, toggle: 'on' },
      { state: true, toggle: 'off' },
    ].forEach((value) => {
      it(`should turn ${value.toggle} drawing compare mode if commandArgs is true`, () => {
        const command: CanvasCommand = {
          category: TOOL_CATEGORY.drawing,
          type: TOOL_TYPE.custom,
          command: COMMAND.drawingCompare,
          state: value.state,
        };

        createComponent().processCommand(command);

        expect(drawingCompareApi.setDrawingCompareMode).toHaveBeenCalledWith(!value.state);
      });
    });
  });

  it('should log to console if command is not handled', () => {
    const mockModeCommand: CanvasCommand = {
      type: TOOL_TYPE.toggle,
      command: COMMAND.changeToolProperties,
      commandArgs: 'args',
      category: TOOL_CATEGORY.commands,
      state: false,
      name: 'mockymock',
      tool: null,
    };

    createComponent().processCommand(mockModeCommand);

    expect(window.console.log).toHaveBeenCalled();
  });

  it('should process a simple command', () => {
    const mockModeCommand: CanvasCommand = {
      type: TOOL_TYPE.simple,
      command: COMMAND.setActualSize,
      commandArgs: 'args',
      category: TOOL_CATEGORY.commands,
      name: 'mockymock',
    };

    createComponent().processCommand(mockModeCommand);

    expect(component.canvasManager.setActualSize).toHaveBeenCalled();
  });

  it('should process an annotation command', () => {
    const mockModeCommand: CanvasCommand = {
      type: TOOL_TYPE.annotation,
      command: COMMAND.changeTool,
      commandArgs: 'args',
      category: TOOL_CATEGORY.commands,
      name: 'mockymock',
    };

    createComponent().processCommand(mockModeCommand);

    expect(sharedGraphicalTakeoffFacade.toggleCanvasTool).toHaveBeenCalled();
  });

  it('should copy the selected annotations on the Ctrl+C keyboard command', () => {
    const callback: CanvasCallback = {
      type: CANVAS_CALLBACK_TYPE.keyboard,
      name: CANVAS_CALLBACK_NAME.copyAnnotationsCallback,
      data: '',
    };

    createComponent().callbackDelegate(callback);

    expect(annotationClipboard.copy).toHaveBeenCalledWith();
    expect(annotationClipboard.paste).not.toHaveBeenCalled();
  });

  it('should paste the selected annotations on the Ctrl+V keyboard command', () => {
    const callback: CanvasCallback = {
      type: CANVAS_CALLBACK_TYPE.keyboard,
      name: CANVAS_CALLBACK_NAME.pasteAnnotationsCallback,
      data: '',
    };

    createComponent().callbackDelegate(callback);

    expect(annotationClipboard.paste).toHaveBeenCalledWith();
    expect(annotationClipboard.copy).not.toHaveBeenCalled();
  });

  describe('foreground canvas status', () => {
    it('should enable and disable the foreground canvas as the signal changes value', () => {
      createComponent();
      expect(component.foregroundCanvasVisible()).toBe(false);
      toolSignal.set({ name: AnnotationGroupType.lengthTakeoff } as CanvasTool);

      expect(component.foregroundCanvasVisible()).toBe(true);

      toolSignal.set({ name: scaleCalibrationToolName } as CanvasTool);

      expect(component.foregroundCanvasVisible()).toBe(false);
    });
  });

  describe('crosshairMode', () => {
    beforeEach(() => {
      createComponent();
    });

    [false, true].forEach((status) =>
      it(`should set crossModeEnabled ${status}`, fakeAsync(() => {
        sharedGraphicalTakeoffFacade.isCrossHairEnabled$ = of(status);
        component.ngOnInit();
        tick();
        expect(component.isCrosshairEnabled).toBe(status);
      }))
    );

    [
      { offsetX: 10, offsetY: 20 },
      { offsetX: 250, offsetY: 500 },
    ].forEach((value) =>
      it(`should set crossModeEnabled crosshairLeft: ${value.offsetX} & crosshairTop: ${value.offsetY}`, () => {
        const eventArgs = { ...value };
        component.onMouseMove(eventArgs);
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
      const drawImageSpy = jest.spyOn<any, any>(CanvasRenderingContext2D.prototype, 'drawImage').mockClear();

      const captureLogRocketCanvas = getIntervalUntilDestroyedCallback();
      captureLogRocketCanvas();

      expect(canvasSpy).toHaveBeenCalledWith('canvas');
      expect(drawImageSpy).toHaveBeenCalledTimes(3);

      // Check that the src of the image is set
      expect(component.canvasContainerElementRef.nativeElement.style.backgroundImage).toContain(
        'url(data:image/png;base64'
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
});
