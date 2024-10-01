import { Component, Input, SimpleChange, signal } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, flush, tick } from '@angular/core/testing';
import { UngroupedAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { Drawing, LegendPosition } from '@hcworkspace/shared/estimating/drawings/model';
import {
  CanvasSettings,
  PointTexts,
  PolarSettings,
} from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { NextTakeoff } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  ActiveCanvasService,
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
  MODES,
  TOOL_CATEGORY,
  TOOL_TYPE,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { TranslocoTestingModule } from '@ngneat/transloco';
import FabricCanvasMock from 'libs/shared/estimating/graphical-takeoff/data-access/test/mocks/fabric-canvas-mock.spec';
import { MockService } from 'ng-mocks';
import { EMPTY, NEVER, Subject, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { AnnotationClipboard } from '../../services/clipboard/annotation.clipboard';
import { LegendProcessor } from '../../services/legend.processor';
import { ToolsService } from '../../services/tools.service';
import { CanvasComponent } from './canvas.component';
import { IntervalUtils } from './interval-utils';

describe('CanvasComponent', () => {
  let component: CanvasComponent;
  let fixture: ComponentFixture<CanvasComponent>;

  let annotationClipboard: AnnotationClipboard;
  let canvasManager: CanvasManager;
  let legendProcessor: LegendProcessor;
  let stateService: StateService;

  let calcCanvasSizeSpy: any;
  let setCanvasViewPortSpy: any;
  let toolsService: ToolsService;
  const polarSettings: PolarSettings = {
    angleInterval: 45,
    polarCountEnabled: false,
  };
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;

  let annotationReverter: AnnotationReverter;

  let activeCanvasService: ActiveCanvasService;

  let intervalUtils: IntervalUtils;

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

    activeCanvasService = MockService(ActiveCanvasService, {
      isCrossHairEnabled$: of(false),
      nextTakeoff$: EMPTY,
    });
    spyOnAllFunctions(activeCanvasService);

    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);

    legendProcessor = MockService(LegendProcessor);
    spyOnAllFunctions(legendProcessor);

    toolsService = MockService(ToolsService);
    spyOnAllFunctions(toolsService);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get takeoffEditingDisabled() {
        return signal(false);
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    stateService = MockService(StateService, {
      selectedOrDefaultStyle$: EMPTY,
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
        { provide: AnnotationClipboard, useValue: annotationClipboard },
        { provide: AnnotationReverter, useFactory: () => annotationReverter },
        { provide: StateService, useValue: stateService },
        { provide: ActiveCanvasService, useValue: activeCanvasService },
        { provide: LegendProcessor, useValue: legendProcessor },
        { provide: ToolsService, useValue: toolsService },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: IntervalUtils, useValue: intervalUtils },
      ],
    }).compileComponents();
  });

  beforeEach(fakeAsync(() => {
    fixture = TestBed.createComponent(CanvasComponent);
    component = fixture.componentInstance;
    component.activeDrawing = {
      id: '1',
      name: 'MockSVGDrawing',
      imagePath: '../assets/testDrawings/testPlan.svg',
    } as Drawing;

    component.foregroundCanvasVisible = false;

    component.userSettings = {
      userId: 'test-user-id',
      subJobId: 'test-sub-job-id',
      userName: 'test-user-name',
    };
    component.detachedMode = false;
    component.activeAnnotations = [];
    component.canvasLayoutElement = {} as HTMLElement;

    setCanvasViewPortSpy = spyOn(component, 'setCanvasViewPort');
    calcCanvasSizeSpy = spyOn(component, 'calculateCanvasSize');
    spyOn(component.dataChangedEvent, 'emit');
    spyOn(component.inputRequiredEvent, 'emit');
    spyOn(component.notificationEvent, 'emit');
    spyOn(component.canvasResized, 'emit');
    spyOn(component, 'processCommand').and.callThrough();
    spyOn(window.console, 'log');

    fixture.detectChanges();
    tick();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize the canvas with some default values', fakeAsync(() => {
    tick();
    expect(canvasManager.init).toHaveBeenCalled();

    const options = (canvasManager.init as jasmine.Spy).calls.mostRecent().args[0];

    expect(options.polarCountEnabled).toEqual(false);
  }));

  describe('ngOnChanges()', () => {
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
      (activeCanvasService.whenViewportIsSet as jasmine.Spy).and.callFake((callback) => {
        callback();
      });

      const fixture = TestBed.createComponent(CanvasComponent);
      const component = fixture.componentInstance;
      component.activeDrawing = {
        id: '1',
        name: 'MockSVGDrawing',
        imagePath: '../assets/testDrawings/testPlan.svg',
      } as Drawing;
      spyOn(component, 'calculateCanvasSize');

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
      spyOn(component, 'calculateCanvasSize');

      component.ngOnChanges({
        activeDrawing: new SimpleChange(null, component.activeDrawing, true),
      });

      fixture.detectChanges();
      expect(canvasManager.loadDrawing).not.toHaveBeenCalledWith(component.activeDrawing);
    });

    describe('activeAnnotations', () => {
      it('should handle changes (even if first change)', fakeAsync(() => {
        (activeCanvasService.whenCanvasManagerIsInitialized as jasmine.Spy).and.callFake((callback) => {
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
        expect(legendProcessor.refreshLegend).toHaveBeenCalledWith(
          { id: 'test-drawing' } as Drawing,
          [{ id: 'test-aid', order: 1 }] as UngroupedAnnotation[]
        );
      }));

      [true, false].forEach((hideAnnotations) => {
        it(`should ${
          hideAnnotations ? 'hide' : 'show'
        } annotations if activeCanvasService.hideAnnotations='${hideAnnotations}'`, fakeAsync(() => {
          spyOnProperty(activeCanvasService, 'hideAnnotations').and.returnValue(hideAnnotations);

          (activeCanvasService.whenCanvasManagerIsInitialized as jasmine.Spy).and.callFake((callback) => {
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
      (activeCanvasService.whenCanvasManagerIsInitialized as jasmine.Spy).and.callFake((callback) => {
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
      (activeCanvasService.whenCanvasManagerIsInitialized as jasmine.Spy).and.callFake((callback) => {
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

  describe('next takeoff', () => {
    it('should do nothing when detached window is used', () => {
      const nextTakeOff = { takeoffId: 'id1', isLinkToEstimatingStep: true } as NextTakeoff;
      activeCanvasService.nextTakeoff$ = of(nextTakeOff);
      (activeCanvasService.whenCanvasManagerIsInitialized as jasmine.Spy).and.callFake((callback) => callback());
      spyOnProperty(sharedGraphicalTakeoffFacade, 'takeoffEditingDisabled', 'get').and.returnValue(signal(false));
      
      fixture = TestBed.createComponent(CanvasComponent);
      component = fixture.componentInstance;
      component.detachedMode = true;
      fixture.detectChanges();

      expect(canvasManager.resetAllAnnotationsSelectionBehavior).not.toHaveBeenCalled();
    });

    it('should reset all annotations selection behavior when detached window is NOT used', () => {
      const nextTakeOff = { takeoffId: 'id1', isLinkToEstimatingStep: true } as NextTakeoff;
      activeCanvasService.nextTakeoff$ = of(nextTakeOff);
      (activeCanvasService.whenCanvasManagerIsInitialized as jasmine.Spy).and.callFake((callback) => callback());
      spyOnProperty(sharedGraphicalTakeoffFacade, 'takeoffEditingDisabled', 'get').and.returnValue(signal(false));

      fixture = TestBed.createComponent(CanvasComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(canvasManager.resetAllAnnotationsSelectionBehavior).toHaveBeenCalled();
    });
  });
  
  describe('ngOnInit', () => {
    it('should initialize canvas manager from set inputs', fakeAsync(() => {
      component.adderValue = 20.25;

      component.ngOnInit();
      tick();

      expect(canvasManager.init).toHaveBeenCalled();

      const options = (canvasManager.init as jasmine.Spy).calls.mostRecent().args[0] as Parameters<
        CanvasManager['init']
      >[0];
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

      const options = (canvasManager.init as jasmine.Spy).calls.mostRecent().args[0] as Parameters<
        CanvasManager['init']
      >[0];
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

    it('should call canvasManager changeToolProperties when selectedOrDefaultStyle$ emits', fakeAsync(() => {
      const stateService = TestBed.inject(StateService);
      stateService.selectedOrDefaultStyle$ = of({ id: 'test' } as any);

      component.ngOnInit();
      tick();
      fixture.detectChanges();
      expect(component.canvasManager.changeToolProperties).toHaveBeenCalled();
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
  });

  it('ngAfterViewInit() should establish the reference container for calculating canvas size', fakeAsync(() => {
    fixture = TestBed.createComponent(CanvasComponent);
    component = fixture.componentInstance;
    const masterContainerStub = { id: 'mep-canvas-layout', offsetWidth: 4242, offsetHeight: 42 };
    spyOn(document, 'getElementById').and.returnValue(masterContainerStub as HTMLElement);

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
    component.onCanvasResize();

    flush();
    fixture.detectChanges();

    expect(setCanvasViewPortSpy).toHaveBeenCalled();
    expect(calcCanvasSizeSpy).toHaveBeenCalled();
    expect(component.canvasResized.emit).toHaveBeenCalled();
  }));

  it('handleResize() should respond to canvas resize events by calling setCanvasViewport() and emitting canvasResized', fakeAsync(() => {
    component.handleResize();

    flush();
    fixture.detectChanges();

    expect(setCanvasViewPortSpy).toHaveBeenCalled();
    expect(calcCanvasSizeSpy).toHaveBeenCalled();
    expect(component.canvasResized.emit).toHaveBeenCalled();
  }));

  it('calculateCanvasSize() should return height and width values', () => {
    fixture = TestBed.createComponent(CanvasComponent);
    component = fixture.componentInstance;
    component.canvasLayoutElement = { id: 'mep-canvas-layout', offsetWidth: 4242, offsetHeight: 42 } as HTMLElement;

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
    component.callbackDelegate(callback);
    expect(component.dataChangedEvent.emit).toHaveBeenCalled();
  });

  it('should emit input callbacks from the canvas with an inputRequiredEvent', () => {
    const callback: CanvasCallback = {
      type: CANVAS_CALLBACK_TYPE.input,
      name: CANVAS_CALLBACK_NAME.objectsSelectedCallBack,
      data: '',
    };
    component.callbackDelegate(callback);
    expect(component.inputRequiredEvent.emit).toHaveBeenCalled();
  });

  it('should emit notify callbacks from the canvas with a notificationEvent', () => {
    const callback: CanvasCallback = {
      type: CANVAS_CALLBACK_TYPE.notify,
      name: CANVAS_CALLBACK_NAME.objectsSelectedCallBack,
      data: '',
    };
    component.callbackDelegate(callback);
    expect(component.notificationEvent.emit).toHaveBeenCalled();
  });

  it('should set the viewport on drawingLoadedCallback', () => {
    const callback: CanvasCallback = {
      type: CANVAS_CALLBACK_TYPE.notify,
      name: CANVAS_CALLBACK_NAME.drawingLoadedCallback,
      data: '',
    };
    component.callbackDelegate(callback);
    expect(component.notificationEvent.emit).toHaveBeenCalled();
    expect(setCanvasViewPortSpy).toHaveBeenCalled();
  });

  it('should save legend position on drawingLoadedCallback', () => {
    const callback: CanvasCallback = {
      type: CANVAS_CALLBACK_TYPE.notify,
      name: CANVAS_CALLBACK_NAME.saveLegendPositionCallBack,
      data: {
        top: -120,
        left: -100,
        angle: 0,
        scaleX: 2,
        scaleY: 1.5,
      },
    };
    component.callbackDelegate(callback);
    expect(component.notificationEvent.emit).toHaveBeenCalled();
    expect(legendProcessor.saveLegendPosition).toHaveBeenCalledWith(
      {
        top: -120,
        left: -100,
        angle: 0,
        scaleX: 2,
        scaleY: 1.5,
      } as LegendPosition,
      { id: '1', name: 'MockSVGDrawing', imagePath: '../assets/testDrawings/testPlan.svg' } as Drawing
    );
  });

  it('should log to console if callback is not handled', () => {
    const callback: CanvasCallback = {
      type: CANVAS_CALLBACK_TYPE.other,
      name: CANVAS_CALLBACK_NAME.drawingLoadedCallback,
      data: '',
    };
    component.callbackDelegate(callback);

    expect(window.console.log).toHaveBeenCalled();
  });

  it('should set the viewport on resetViewportCallback', () => {
    const callback: CanvasCallback = {
      type: CANVAS_CALLBACK_TYPE.notify,
      name: CANVAS_CALLBACK_NAME.resetViewportCallback,
      data: '',
    };
    component.callbackDelegate(callback);
    expect(component.notificationEvent.emit).toHaveBeenCalled();
    expect(setCanvasViewPortSpy).toHaveBeenCalled();
  });

  it('should log to console if callback is not handled', () => {
    const callback: CanvasCallback = {
      type: CANVAS_CALLBACK_TYPE.other,
      name: CANVAS_CALLBACK_NAME.resetViewportCallback,
      data: '',
    };
    component.callbackDelegate(callback);

    expect(window.console.log).toHaveBeenCalled();
  });

  it('should call legend sort', () => {
    component.activeDrawing = { id: 'test-drawing-id' } as Drawing;
    component.activeAnnotations = [{ id: 'test-annotation-id' } as UngroupedAnnotation];

    const callback: CanvasCallback = {
      type: CANVAS_CALLBACK_TYPE.legend,
      name: CANVAS_CALLBACK_NAME.sortLegendCallBack,
      data: { columnHeaderId: 'columnHeaderId' },
    };
    component.callbackDelegate(callback);
    expect(legendProcessor.sortLegend).toHaveBeenCalledWith(
      'columnHeaderId' as string,
      {
        id: 'test-drawing-id',
      } as Drawing,
      [{ id: 'test-annotation-id' }] as UngroupedAnnotation[]
    );
  });

  it('should call toggle legend', () => {
    const callback: CanvasCallback = {
      type: CANVAS_CALLBACK_TYPE.legend,
      name: CANVAS_CALLBACK_NAME.toggleLegend,
      data: '',
    };
    component.callbackDelegate(callback);
    expect(legendProcessor.toggleLegend).toHaveBeenCalled();
  });

  it('should process a mode command', () => {
    const mockModeCommand: CanvasCommand = {
      type: TOOL_TYPE.mode,
      command: COMMAND.setDrawingScale,
      commandArgs: 'args',
      category: TOOL_CATEGORY.commands,
      name: 'mockymock',
    };

    component.processCommand(mockModeCommand);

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

    component.processCommand(mockModeCommand);

    expect(component.canvasManager.showAnnotations).toHaveBeenCalled();
    expect(component.canvasManager.hideAnnotations).not.toHaveBeenCalled();
    expect(activeCanvasService.toggleAnnotations).toHaveBeenCalledOnceWith(!mockModeCommand.state);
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

    component.processCommand(mockModeCommand);

    expect(component.canvasManager.showAnnotations).not.toHaveBeenCalled();
    expect(component.canvasManager.hideAnnotations).toHaveBeenCalled();
    expect(activeCanvasService.toggleAnnotations).toHaveBeenCalledOnceWith(!mockModeCommand.state);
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

    component.processCommand(mockModeCommand);

    expect(component.canvasManager.toggleShadows).toHaveBeenCalled();
  });

  it('should process a toggle mode command', () => {
    const mockModeCommand: CanvasCommand = {
      type: TOOL_TYPE.toggle,
      command: COMMAND.toggleMode,
      commandArgs: 'args',
      category: TOOL_CATEGORY.commands,
      state: false,
      name: MODES.pan,
      tool: { name: MODES.pan },
    };

    component.processCommand(mockModeCommand);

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

      component.processCommand(mockModeCommand);

      expect(component.canvasManager.setPolarMode).toHaveBeenCalledWith(!value);
    });

    it('should process polar override command', () => {
      component.processCommand({
        type: TOOL_TYPE.toggle,
        command: COMMAND.togglePolarOverride,
      } as CanvasCommand);

      expect(canvasManager.togglePolarModeOverride).toHaveBeenCalled();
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

      component.processCommand(mockModeCommand);

      expect(component.canvasManager.togglePointText).toHaveBeenCalledWith(!value);
    });
  });

  it('should process toggle disconnect command', () => {
    const mockModeCommand: CanvasCommand = {
      type: TOOL_TYPE.toggle,
      command: COMMAND.toggleDisconnect,
      commandArgs: 'args',
      category: TOOL_CATEGORY.commands,
      state: true,
      name: 'mockymock',
      tool: null,
    };
    component.processCommand(mockModeCommand);

    expect(component.canvasManager.toggleDisconnect).toHaveBeenCalled();
  });

  it('should process toggle uncounted command', () => {
    const mockModeCommand: CanvasCommand = {
      type: TOOL_TYPE.toggle,
      command: COMMAND.toggleUncounted,
      commandArgs: 'args',
      category: TOOL_CATEGORY.commands,
      state: true,
      name: 'mockymock',
      tool: null,
    };
    component.processCommand(mockModeCommand);

    expect(component.canvasManager.toggleUncounted).toHaveBeenCalled();
  });

  describe('process toggleLegend command', () => {
    it('should toggle legend with active drawing and annotation objects', () => {
      (legendProcessor.isLegendActive as jasmine.Spy).and.returnValue(false);
      component.activeDrawing = { id: 'test-drawing-id' } as Drawing;
      component.activeAnnotations = [{ id: 'test-annotation-id' } as UngroupedAnnotation];

      component.processCommand({
        type: TOOL_TYPE.toggle,
        command: COMMAND.toggleLegend,
      } as CanvasCommand);

      expect(legendProcessor.toggleLegend).toHaveBeenCalledWith(
        true,
        {
          id: 'test-drawing-id',
        } as Drawing,
        [{ id: 'test-annotation-id' }] as UngroupedAnnotation[]
      );
    });

    it('should toggle legend off if legend is already active', () => {
      (legendProcessor.isLegendActive as jasmine.Spy).and.returnValue(true);

      component.processCommand({
        type: TOOL_TYPE.toggle,
        command: COMMAND.toggleLegend,
      } as CanvasCommand);

      expect(legendProcessor.toggleLegend).toHaveBeenCalled();
      const enable = (legendProcessor.toggleLegend as jasmine.Spy).calls.mostRecent().args[0];
      expect(enable).toBe(false);
    });

    it('should toggle legend with missing annotations', () => {
      component.activeAnnotations = undefined; // missing annotations

      component.processCommand({
        type: TOOL_TYPE.toggle,
        command: COMMAND.toggleLegend,
      } as CanvasCommand);

      expect(legendProcessor.toggleLegend).toHaveBeenCalled();
      const annotationsArg = (legendProcessor.toggleLegend as jasmine.Spy).calls.mostRecent().args[2];
      expect(annotationsArg).toBeFalsy();
    });
  });

  it('should process a toggle polar and uncount commands combo', () => {
    const command: CanvasCommand = {
      category: TOOL_CATEGORY.modes,
      type: TOOL_TYPE.toggle,
      commandsCombo: [COMMAND.togglePolarOverride, COMMAND.toggleUncounted],
    };

    component.processCommand(command);

    expect(component.canvasManager.togglePolarModeOverride).toHaveBeenCalled();
    expect(component.canvasManager.toggleDisconnect).not.toHaveBeenCalled();
    expect(component.canvasManager.toggleUncounted).toHaveBeenCalled();
  });

  it('should process a toggle disconnect and uncount commands combo', () => {
    const command: CanvasCommand = {
      category: TOOL_CATEGORY.modes,
      type: TOOL_TYPE.toggle,
      commandsCombo: [COMMAND.toggleDisconnect, COMMAND.toggleUncounted],
    };

    component.processCommand(command);

    expect(component.canvasManager.togglePolarModeOverride).not.toHaveBeenCalled();
    expect(component.canvasManager.toggleDisconnect).toHaveBeenCalled();
    expect(component.canvasManager.toggleUncounted).toHaveBeenCalled();
  });

  describe('Drawing compare command', () => {
    it('should turn on drawing compare mode if commandArgs is true', () => {
      const command: CanvasCommand = {
        category: TOOL_CATEGORY.drawing,
        type: TOOL_TYPE.custom,
        command: COMMAND.drawingCompare,
        commandArgs: true,
      };

      component.processCommand(command);

      expect(component.canvasManager.setDrawingCompareMode).toHaveBeenCalledWith(true);
    });

    it('should turn off drawing compare mode if commandArgs is false', () => {
      const command: CanvasCommand = {
        category: TOOL_CATEGORY.drawing,
        type: TOOL_TYPE.custom,
        command: COMMAND.drawingCompare,
        commandArgs: false,
      };

      component.processCommand(command);

      expect(component.canvasManager.setDrawingCompareMode).toHaveBeenCalledWith(false);
    });

    it('should turn on drawing compare mode if commandArgs is undefined and drawing compare mode is off', () => {
      const command: CanvasCommand = {
        category: TOOL_CATEGORY.drawing,
        type: TOOL_TYPE.custom,
        command: COMMAND.drawingCompare,
      };

      component.processCommand(command);

      expect(component.canvasManager.setDrawingCompareMode).toHaveBeenCalledWith(true);
    });

    it('should turn off drawing compare mode if commandArgs is undefined and drawing compare mode is on', () => {
      const command: CanvasCommand = {
        category: TOOL_CATEGORY.drawing,
        type: TOOL_TYPE.custom,
        command: COMMAND.drawingCompare,
        state: true,
      };

      component.processCommand(command);

      expect(component.canvasManager.setDrawingCompareMode).toHaveBeenCalledWith(false);
    });

    it('should emit cancelDrawingCompareCallBack notification when cancelling drawing compare', () => {
      const command: CanvasCommand = {
        category: TOOL_CATEGORY.drawing,
        type: TOOL_TYPE.custom,
        command: COMMAND.drawingCompare,
        commandArgs: false,
      };

      component.processCommand(command);

      expect(component.notificationEvent.emit).toHaveBeenCalledWith(
        jasmine.objectContaining({ name: CANVAS_CALLBACK_NAME.cancelDrawingCompareCallBack })
      );
    });
  });

  it('should log to console if command type is not handled', () => {
    const mockModeCommand: CanvasCommand = {
      type: TOOL_TYPE.state,
      command: COMMAND.togglePolar,
      commandArgs: 'args',
      category: TOOL_CATEGORY.commands,
      state: false,
      name: 'mockymock',
      tool: null,
    };

    component.processCommand(mockModeCommand);

    expect(window.console.log).toHaveBeenCalled();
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

    component.processCommand(mockModeCommand);

    expect(window.console.log).toHaveBeenCalled();
  });

  it('should process a simple command', () => {
    const mockModeCommand: CanvasCommand = {
      type: TOOL_TYPE.simple,
      command: COMMAND.cancelRun,
      commandArgs: 'args',
      category: TOOL_CATEGORY.commands,
      name: 'mockymock',
    };

    component.processCommand(mockModeCommand);

    expect(component.canvasManager.cancelRun).toHaveBeenCalled();
  });

  it('should process an annotation command', () => {
    const mockModeCommand: CanvasCommand = {
      type: TOOL_TYPE.annotation,
      command: COMMAND.changeTool,
      commandArgs: 'args',
      category: TOOL_CATEGORY.commands,
      name: 'mockymock',
    };

    component.processCommand(mockModeCommand);

    expect(component.canvasManager.changeTool).toHaveBeenCalled();
  });

  it('should copy the selected annotations on the Ctrl+C keyboard command', () => {
    const callback: CanvasCallback = {
      type: CANVAS_CALLBACK_TYPE.keyboard,
      name: CANVAS_CALLBACK_NAME.copyAnnotationsCallback,
      data: '',
    };

    component.callbackDelegate(callback);

    expect(annotationClipboard.copy).toHaveBeenCalledWith();
    expect(annotationClipboard.paste).not.toHaveBeenCalled();
  });

  it('should paste the selected annotations on the Ctrl+V keyboard command', () => {
    const callback: CanvasCallback = {
      type: CANVAS_CALLBACK_TYPE.keyboard,
      name: CANVAS_CALLBACK_NAME.pasteAnnotationsCallback,
      data: '',
    };

    component.callbackDelegate(callback);

    expect(annotationClipboard.paste).toHaveBeenCalledWith();
    expect(annotationClipboard.copy).not.toHaveBeenCalled();
  });

  describe('Add to run', () => {
    it('should change tool the if the selected annotation has an additional tool', () => {
      const activeCanvas = FabricCanvasMock.getCanvas();
      (canvasManager.getActiveCanvas as jasmine.Spy).and.returnValue(activeCanvas);
      const activeObject = { groupType: 'pointGroup' };
      (activeCanvas.getActiveObjects as jasmine.Spy).and.returnValue([activeObject]);
      const commandTool = { tool: { name: 'groupType' } };
      (toolsService.getAdditionTool as jasmine.Spy).and.returnValue(commandTool);
      const mockModeCommand: CanvasCommand = {
        type: TOOL_TYPE.custom,
        command: COMMAND.addToRun,
      } as CanvasCommand;
      component.processCommand(mockModeCommand);

      expect(toolsService.getAdditionTool).toHaveBeenCalledWith(activeObject);
      expect(canvasManager.changeTool).toHaveBeenCalledWith(commandTool as CanvasCommand);
    });

    it('should not change tool on add to run if there is no active canvas', () => {
      (canvasManager.getActiveCanvas as jasmine.Spy).and.returnValue(undefined);
      const mockModeCommand: CanvasCommand = {
        type: TOOL_TYPE.custom,
        command: COMMAND.addToRun,
      } as CanvasCommand;
      component.processCommand(mockModeCommand);

      expect(toolsService.getAdditionTool).not.toHaveBeenCalled();
      expect(canvasManager.changeTool).not.toHaveBeenCalled();
    });

    it('should not change tool on add to run if there is no selected annotation', () => {
      const activeCanvas = FabricCanvasMock.getCanvas();
      (canvasManager.getActiveCanvas as jasmine.Spy).and.returnValue(activeCanvas);
      (activeCanvas.getActiveObjects as jasmine.Spy).and.returnValue([]);
      const mockModeCommand: CanvasCommand = {
        type: TOOL_TYPE.custom,
        command: COMMAND.addToRun,
      } as CanvasCommand;
      component.processCommand(mockModeCommand);

      expect(toolsService.getAdditionTool).not.toHaveBeenCalled();
      expect(canvasManager.changeTool).not.toHaveBeenCalled();
    });

    it('should not change tool if the selected annotation does not have an addition tool', () => {
      const activeCanvas = FabricCanvasMock.getCanvas();
      (canvasManager.getActiveCanvas as jasmine.Spy).and.returnValue(activeCanvas);
      const activeObject = { groupType: 'pointGroup' };
      (activeCanvas.getActiveObjects as jasmine.Spy).and.returnValue([activeObject]);
      (toolsService.getAdditionTool as jasmine.Spy).and.returnValue(undefined);
      const mockModeCommand: CanvasCommand = {
        type: TOOL_TYPE.custom,
        command: COMMAND.addToRun,
      } as CanvasCommand;
      component.processCommand(mockModeCommand);

      expect(canvasManager.changeTool).not.toHaveBeenCalled();
    });
  });

  describe('foreground canvas status', () => {
    it('should enable the foreground canvas', () => {
      const callback: CanvasCallback = {
        type: CANVAS_CALLBACK_TYPE.switchCanvas,
        name: CANVAS_CALLBACK_NAME.foregroundCanvasCallback,
        data: { visibleForegroundCanvas: true },
      };

      expect(component.foregroundCanvasVisible).toBeFalsy();

      component.callbackDelegate(callback);

      expect(component.foregroundCanvasVisible).toEqual(true);
    });

    it('should disable the foreground canvas', () => {
      const callback: CanvasCallback = {
        type: CANVAS_CALLBACK_TYPE.switchCanvas,
        name: CANVAS_CALLBACK_NAME.foregroundCanvasCallback,
        data: { visibleForegroundCanvas: false },
      };

      expect(component.foregroundCanvasVisible).toBeFalsy();

      component.callbackDelegate(callback);

      expect(component.foregroundCanvasVisible).toEqual(false);
    });
  });

  describe('crosshairMode', () => {
    [false, true].forEach((status) =>
      it(`should set crossModeEnabled ${status}`, fakeAsync(() => {
        activeCanvasService.isCrossHairEnabled$ = of(status);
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
    function getIntervalUntilDestroyedCallback(): () => void {
      const intervalUntilDestroyedSpy = intervalUtils.intervalUntilDestroyed as jasmine.Spy;
      const callbackArg = intervalUntilDestroyedSpy.calls.mostRecent().args[0];
      return callbackArg;
    }

    it('should call capture canvas for LogRocket every second', () => {
      expect(intervalUtils.intervalUntilDestroyed).toHaveBeenCalledWith(jasmine.anything(), 1000);
    });

    it('should create and draw on combined canvas and set imageToCapture src ', () => {
      // Mock the canvas elements and their nativeElement properties
      component.backgroundCanvasElementRef = { nativeElement: document.createElement('canvas') };
      component.annotationCanvasElementRef = { nativeElement: document.createElement('canvas') };
      component.foregroundCanvasElementRef = { nativeElement: document.createElement('canvas') };

      const canvasSpy = spyOn(document, 'createElement').and.callThrough();
      const drawImageSpy = spyOn<any>(CanvasRenderingContext2D.prototype, 'drawImage').and.callThrough();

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

      const canvasSpy = spyOn(document, 'createElement').and.callThrough();
      const drawImageSpy = spyOn<any>(CanvasRenderingContext2D.prototype, 'drawImage').and.callThrough();

      const captureLogRocketCanvas = getIntervalUntilDestroyedCallback();
      captureLogRocketCanvas();

      expect(canvasSpy).not.toHaveBeenCalled();
      expect(drawImageSpy).not.toHaveBeenCalled();
    });
  });
});
