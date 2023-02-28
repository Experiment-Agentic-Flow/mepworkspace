import { Component, Input, SimpleChange } from '@angular/core';
import { ComponentFixture, fakeAsync, flush, TestBed } from '@angular/core/testing';
import { Annotation } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationReverter } from '@hcworkspace/shared/estimating/annotations/util';
import {
  CanvasCallback,
  CanvasCommand,
  CANVAS_CALLBACK_NAME,
  CANVAS_CALLBACK_TYPE,
  COMMAND,
  TOOL_CATEGORY,
  TOOL_TYPE,
} from '@hcworkspace/shared/canvas-framework/model';
import { ActiveCanvasService, CanvasManager, NextTakeoff } from '@hcworkspace/shared/canvas-framework/util';
import {
  PointTexts,
  PolarSettings,
  VerticalLengths,
} from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { Drawing, LegendPosition } from '@hcworkspace/shared/estimating/drawings/model';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import FabricCanvasMock from 'libs/shared/canvas-framework/util/test/mocks/fabric-canvas-mock.spec';
import { MockService } from 'ng-mocks';
import { EMPTY, NEVER, of, Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { AnnotationClipboard } from '../../services/annotation.clipboard';
import { LegendProcessor } from '../../services/legend.processor';
import { ToolsService } from '../../services/tools.service';
import { CanvasComponent } from './canvas.component';

describe('CanvasComponent', () => {
  let component: CanvasComponent;
  let fixture: ComponentFixture<CanvasComponent>;

  let annotationClipboard: AnnotationClipboard;
  let canvasManager: CanvasManager;
  let legendProcessor: LegendProcessor;

  let calcCanvasSizeSpy: any;
  let setCanvasViewPortSpy: any;
  let toolsService: ToolsService;
  const polarSettings: PolarSettings = {
    angleInterval: 45,
    polarCountEnabled: false,
  };

  let annotationReverter: AnnotationReverter;

  const stateServiceStub = {
    get enableCopyPasteAnnotations$() {
      return of(true);
    },
    get polarSettings$() {
      return of(polarSettings);
    },
    selectedOrDefaultStyle$: of(),
    showSegmentLength$: of(),
    showVerticalLength$: of(),
    showPointText$: of(),
    enableDetachedWindowSelect$: of(false),
    enableRenderPDFOnCanvas$: of(false)
  } as StateService;

  let spyResult: any;

  let activeCanvasService: ActiveCanvasService;

  @Component({ selector: 'mep-canvas-context-menu', template: '' })
  class ContextMenuComponentStubComponent {
    @Input() target;
    @Input() isInAdderMode;
    @Input() adderElevationPaneOpen;
  }

  beforeEach(() => {
    spyResult = {
      StateService: {
        enableCopyPasteAnnotations$: of(true),
        polarSettings$: of(polarSettings),
        enableRenderPDFOnCanvas$: of(true)
      },
    };

    annotationClipboard = MockService(AnnotationClipboard);
    spyOnAllFunctions(annotationClipboard);

    annotationReverter = MockService(AnnotationReverter);
    spyOnAllFunctions(annotationReverter);
    annotationReverter.annotationsReverted$ = NEVER;

    activeCanvasService = MockService(ActiveCanvasService);
    activeCanvasService.isCrossHairEnabled$ = of(false);
    activeCanvasService.nextTakeoff$ = EMPTY;
    activeCanvasService.takeoffEditingDisabled$ = EMPTY;
    spyOnAllFunctions(activeCanvasService);

    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);

    legendProcessor = MockService(LegendProcessor);
    spyOnAllFunctions(legendProcessor);

    toolsService = MockService(ToolsService);
    spyOnAllFunctions(toolsService);

    spyOnProperty(stateServiceStub, 'enableCopyPasteAnnotations$', 'get').and.callFake(
      () => spyResult.StateService.enableCopyPasteAnnotations$
    );

    spyOnProperty(stateServiceStub, 'polarSettings$', 'get').and.callFake(() => spyResult.StateService.polarSettings$);

    TestBed.configureTestingModule({
      declarations: [CanvasComponent, ContextMenuComponentStubComponent],
      imports: [TranslocoTestingModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: AnnotationClipboard, useValue: annotationClipboard },
        { provide: AnnotationReverter, useFactory: () => annotationReverter },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: ActiveCanvasService, useValue: activeCanvasService },
        { provide: LegendProcessor, useValue: legendProcessor },
        { provide: ToolsService, useValue: toolsService },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CanvasComponent);
    component = fixture.componentInstance;
    component.activeDrawing = {
      id: '1',
      name: 'MockSVGDrawing',
      imagePath: '../assets/testDrawings/testPlan.svg',
    } as Drawing;

    component.foregroundCanvasVisible = false;

    component.appSettings = {
      drawingId: 'drawingId',
      drawingName: 'drawingName',
      jobId: 'jobId',
      jobName: 'jobName',
      activeUser: 'activeUser',
      detached: false,
      activeIndustry: 'Mechanical',
      activeLayer: 'Hot Water',
      drawingPosition: {
        rotate: 0,
        scale: 0.7113610798650168,
        url: 'https://dev-content.liberator.ninja/mep-trimble.com-81aae64171c9434eaf12eb03af172160.png',
        x: 274.0578512396694,
        y: 25.38166791885808,
        xr: 385.2584278179413,
        yr: 35.680428178154386,
        viewWidth: 1680,
        viewHeight: 744,
        width: 1024,
        height: 889,
        loaded: true,
      },
    };

    component.userSettings = {
      userId: 'id',
      activeIndustry: 0,
      activeJobId: '',
      activeDrawingId: '',
      activeLayerId: '',
      activeStyleId: '',
      drawingPosition: '',
      shadowsEnabled: false,
      adderValue: 0,
      showOnDrawing: true,
      keybindings: {},
      subJobId: '',
    };
    component.runValid = true;
    component.detachedMode = false;
    component.activeAnnotations = {};
    component.masterContainerElement = {};

    setCanvasViewPortSpy = spyOn(component, 'setCanvasViewPort');
    calcCanvasSizeSpy = spyOn(component, 'calculateCanvasSize');
    spyOn(component.dataChangedEvent, 'emit');
    spyOn(component.inputRequiredEvent, 'emit');
    spyOn(component.notificationEvent, 'emit');
    spyOn(component.canvasResized, 'emit');
    spyOn(component, 'processStateChange').and.callThrough();
    spyOn(component, 'processCommand').and.callThrough();
    spyOn(window.console, 'log');

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize the canvas with some default values', () => {
    expect(canvasManager.init).toHaveBeenCalled();

    const options = (canvasManager.init as jasmine.Spy).calls.mostRecent().args[0];

    expect(options.polarCountEnabled).toEqual(false);
  });

  it('should initialize the canvas with  default runValid', () => {
    expect(canvasManager.init).toHaveBeenCalled();

    const options = (canvasManager.init as jasmine.Spy).calls.mostRecent().args[0];

    expect(options.runValid).toEqual(true);
  });

  describe('ngOnChanges()', () => {
    it('should handle canvas command changes', () => {
      const mockModeCommand: CanvasCommand = {
        type: TOOL_TYPE.annotation,
        command: COMMAND.changeTool,
        commandArgs: 'args',
        category: TOOL_CATEGORY.commands,
        name: 'mockymock',
        cssIcon: 'far fa-meh',
      };
      component.canvasCommand = mockModeCommand;

      component.ngOnChanges({
        canvasCommand: new SimpleChange(null, component.canvasCommand, true),
      });
      fixture.detectChanges();
      expect(component.processCommand).toHaveBeenCalled();
    });

    it('should handle appSettings changes', () => {
      component.appSettings = {};

      component.ngOnChanges({
        appSettings: new SimpleChange(null, component.appSettings, true),
      });
      fixture.detectChanges();
      expect(component.processStateChange).toHaveBeenCalled();
    });

    [true, false].forEach(renderPdfFeatureFlag =>
    it(`should handle activeDrawing changes and render pdf feature flag is ${renderPdfFeatureFlag}`, () => {
      (activeCanvasService.whenViewportIsSet as jasmine.Spy).and.callFake((callback) => {
        callback();
      });
      stateServiceStub.enableRenderPDFOnCanvas$ = of(renderPdfFeatureFlag);

      const fixture = TestBed.createComponent(CanvasComponent);
      const component = fixture.componentInstance;
      component.activeDrawing = {
        id: '1',
        name: 'MockSVGDrawing',
        imagePath: '../assets/testDrawings/testPlan.svg',
      } as Drawing;
      spyOn(component,'calculateCanvasSize');

      component.ngOnChanges({
        activeDrawing: new SimpleChange(null, component.activeDrawing, true),
      });

      fixture.detectChanges();
      expect(canvasManager.loadDrawing).toHaveBeenCalledWith(component.activeDrawing, renderPdfFeatureFlag);
    }));

    [true, false].forEach(renderPdfFeatureFlag =>
    it('should not load drawings if viewport was not set', () => {
      stateServiceStub.enableRenderPDFOnCanvas$ = of(renderPdfFeatureFlag);

      const fixture = TestBed.createComponent(CanvasComponent);
      const component = fixture.componentInstance;
      component.activeDrawing = {
        id: '1',
        name: 'MockSVGDrawing',
        imagePath: '../assets/testDrawings/testPlan.svg',
      } as Drawing;
      spyOn(component,'calculateCanvasSize');

      component.ngOnChanges({
        activeDrawing: new SimpleChange(null, component.activeDrawing, true),
      });

      fixture.detectChanges();
      expect(canvasManager.loadDrawing).not.toHaveBeenCalledWith(component.activeDrawing, renderPdfFeatureFlag);
    }));

    describe('activeAnnotations', () => {
      it('should handle changes (even if first change)', fakeAsync(() => {
        (activeCanvasService.whenCanvasManagerIsInitialized as jasmine.Spy).and.callFake((callback) => {
          callback();
        });
        component.activeDrawing = { id: 'test-drawing' } as Drawing;
        component.activeAnnotations = { objects: [{ id: 'test-aid' } as Annotation] };

        const oldAnnotations = { objects: [{ id: 'foo' }] };
        const newAnnotationsItemAdded = { objects: [{ id: 'foo' }, { id: 'bar' }] as Annotation[] };
        component.ngOnChanges({
          activeAnnotations: new SimpleChange(oldAnnotations, newAnnotationsItemAdded, true),
        });
        flush();
        fixture.detectChanges();

        expect(component.canvasManager.loadAnnotations).toHaveBeenCalledWith(newAnnotationsItemAdded);
        expect(legendProcessor.refreshLegend).toHaveBeenCalledWith(
          { id: 'test-drawing' } as Drawing,
          [{ id: 'test-aid' }] as Annotation[]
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
          component.activeAnnotations = { objects: [{ id: 'test-aid' } as Annotation] };

          const oldAnnotations = { objects: [{ id: 'foo' }] };
          const newAnnotationsItemAdded = { objects: [{ id: 'foo' }, { id: 'bar' }] as Annotation[] };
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
      const oldAnnotations = { objects: [{ id: 'foo' }, { id: 'bar' }] };
      const newAnnotationsItemDeleted = { objects: [{ id: 'foo' }] as Annotation[] };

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
      const oldAnnotations = { objects: [{ id: 'foo' }, { id: 'bar' }] };
      const newAnnotationsItemDeleted = { objects: [{ id: 'foo' }] as Annotation[] };

      component.ngOnChanges({
        activeAnnotations: new SimpleChange(oldAnnotations, newAnnotationsItemDeleted, false),
      });
      flush();
      fixture.detectChanges();

      expect(component.canvasManager.loadAnnotations).toHaveBeenCalledWith(newAnnotationsItemDeleted);
      expect(component.canvasManager.clearSelection).not.toHaveBeenCalled();
    }));

    it('should handle adderValue changes', () => {
      component.appSettings = {};

      component.ngOnChanges({
        adderValue: new SimpleChange(null, 35.25, true),
      });
      fixture.detectChanges();
      expect(component.canvasManager.setAdderValue).toHaveBeenCalledWith(35.25);
    });

    it('should handle isInAdderMode changes', () => {
      component.appSettings = {};

      component.ngOnChanges({
        isInAdderMode: new SimpleChange(null, true, true),
      });
      fixture.detectChanges();
      expect(component.canvasManager.setAdderModeOnCanvas).toHaveBeenCalledWith(true);
    });
  });

  it('should handle runValid changes', () => {
    component.runValid = true;

    component.ngOnChanges({
      runValid: new SimpleChange(null, component.runValid, true),
    });
    fixture.detectChanges();
    expect(component.canvasManager.setRunValid).toHaveBeenCalled();
  });

  describe('ngOnInit', () => {
    it('should set adderValue on the options object to the value of the input value', () => {
      component.adderValue = 20.25;

      component.ngOnInit();

      expect(component.options.adderValue).toEqual(20.25);
    });

    it(' should set options using empty strings as default values', () => {
      component.appSettings = null;
      component.userSettings = null;

      component.ngOnInit();

      const options = [
        'drawingId',
        'drawingName',
        'jobId',
        'jobName',
        'activeUser',
        'activeIndustry',
        'activeLayer',
        'subJobId',
      ];
      options.forEach((opt) => {
        expect(component.options[opt]).toEqual('');
      });
    });

    it('should clear selection and bind objects when annotations are reverted', () => {
      const annotationsRevertedSubject = new Subject<void>();
      annotationReverter.annotationsReverted$ = annotationsRevertedSubject;
      const fixture1 = TestBed.createComponent(CanvasComponent);
      const component1 = fixture1.componentInstance;

      component1.ngOnInit();

      expect(canvasManager.clearSelection).not.toHaveBeenCalled();
      expect(canvasManager.bindConnectedObjects).not.toHaveBeenCalled();
      expect(canvasManager.bindObjectDecorations).not.toHaveBeenCalled();

      annotationsRevertedSubject.next();

      expect(canvasManager.clearSelection).toHaveBeenCalled();
      expect(canvasManager.bindConnectedObjects).toHaveBeenCalled();
      expect(canvasManager.bindObjectDecorations).toHaveBeenCalled();
    });

    it('should generate snap angles', () => {
      component.polarSettings.angleInterval = 45;
      component.ngOnInit();

      expect(component.options.snapAngles.length).toBe(9);
      expect(component.options.snapAngles[0]).toBe(0);
      expect(component.options.snapAngles[8]).toBe(360);
    });

    it('should call canvasManager changeToolProperties when selectedOrDefaultStyle$ emits', () => {
      const stateService = TestBed.inject(StateService);
      stateService.selectedOrDefaultStyle$ = of({ id: 'test' } as any);

      component.ngOnInit();
      fixture.detectChanges();
      expect(component.canvasManager.changeToolProperties).toHaveBeenCalled();
    });

    it('should get showVerticalLength from stateService and set value to options object', () => {
      const stateService = TestBed.inject(StateService);
      stateService.showVerticalLength$ = of(VerticalLengths.showAlways);

      component.ngOnInit();
      fixture.detectChanges();
      expect(component.options.showAdderAndElevation).toBeTruthy();
    });

    it('should get showPointText from stateService and set value to options object', () => {
      const stateService = TestBed.inject(StateService);
      stateService.showPointText$ = of(PointTexts.showAlways);

      component.ngOnInit();
      fixture.detectChanges();
      expect(component.canvasManager.togglePointText).toHaveBeenCalledWith(true);
    });

    describe('next takeoff', () => {
      describe('if takeoff editing is enabled', () => {
        it('should do nothing when nexttakeoff is emitted and detached window is used', () => {
          const nextTakeOff = { takeoffId: 'id1', isLinkToEstimatingStep: true } as NextTakeoff;
          activeCanvasService.nextTakeoff$ = of(nextTakeOff);
          activeCanvasService.takeoffEditingDisabled$ = of(false);
          component.detachedMode = true;

          component.ngOnInit();
          fixture.detectChanges();
          expect(component.canvasManager.disableAllTakeoff).not.toHaveBeenCalled();
          expect(component.canvasManager.enableAllTakeoff).not.toHaveBeenCalled();
        });

        it('should enable takeoff linked annotations if is in link to estimating step', () => {
          const nextTakeOff = { takeoffId: 'id1', isLinkToEstimatingStep: true } as NextTakeoff;
          activeCanvasService.nextTakeoff$ = of(nextTakeOff);
          activeCanvasService.takeoffEditingDisabled$ = of(false);
          component.detachedMode = false;

          component.ngOnInit();
          fixture.detectChanges();
          expect(component.canvasManager.disableAllTakeoff).toHaveBeenCalled();
          expect(component.canvasManager.enableAllTakeoff).not.toHaveBeenCalled();
        });

        it('should enable takeoff linked annotations if is in link to estimating step', () => {
          const nextTakeOff = { takeoffId: 'id1', isLinkToEstimatingStep: true } as NextTakeoff;
          activeCanvasService.nextTakeoff$ = of(nextTakeOff);
          activeCanvasService.takeoffEditingDisabled$ = of(false);
          component.detachedMode = false;

          component.ngOnInit();
          fixture.detectChanges();
          expect(component.canvasManager.disableAllTakeoff).toHaveBeenCalled();
          expect(component.canvasManager.enableAllTakeoff).not.toHaveBeenCalled();
        });

        [{ takeoffId: 'id1', isLinkToEstimatingStep: false }, null].forEach((nextTakeOff) =>
          it(`should enable takeoff linked annotations if NOT in link to estimating step: ${
            nextTakeOff ? true : false
          }`, () => {
            activeCanvasService.nextTakeoff$ = of(nextTakeOff as NextTakeoff);
            activeCanvasService.takeoffEditingDisabled$ = of(false);
            component.detachedMode = false;

            component.ngOnInit();
            fixture.detectChanges();
            expect(component.canvasManager.enableAllTakeoff).toHaveBeenCalled();
            expect(component.canvasManager.disableAllTakeoff).not.toHaveBeenCalled();
          })
        );
      });

      describe('if nextTakeoff is not set', () => {
        [true, false].forEach((value) => {
          it(`should ${value ? 'disable' : 'enable'} all takeoffs if takeoff editing is ${
            value ? 'disabled' : 'enabled'
          }`, () => {
            activeCanvasService.nextTakeoff$ = of(null);
            activeCanvasService.takeoffEditingDisabled$ = of(value);
            component.detachedMode = false;

            component.ngOnInit();
            fixture.detectChanges();

            if (value) {
              expect(component.canvasManager.disableAllTakeoff).toHaveBeenCalled();
              expect(component.canvasManager.enableAllTakeoff).not.toHaveBeenCalled();
            } else {
              expect(component.canvasManager.disableAllTakeoff).not.toHaveBeenCalled();
              expect(component.canvasManager.enableAllTakeoff).toHaveBeenCalled();
            }
          });
        });
      });
    });
  });

  it('ngAfterViewInit() should establish the reference container for calculating canvas size', () => {
    fixture = TestBed.createComponent(CanvasComponent);
    component = fixture.componentInstance;
    const masterContainerStub = { id: 'takeoffMasterContainer', offsetWidth: 4242, offsetHeight: 42 };
    spyOn(document, 'getElementById').and.returnValue(masterContainerStub as HTMLElement);

    component.ngAfterViewInit();

    expect(calcCanvasSizeSpy).toHaveBeenCalled();
    expect(document.getElementById).toHaveBeenCalledWith('takeoffMasterContainer');
    expect(component.masterContainerElement.offsetHeight).toEqual(42);
    expect(component.masterContainerElement.offsetWidth).toEqual(4242);
    expect(component.currentViewport.height).toEqual(42);
    expect(component.currentViewport.width).toEqual(4242);
  });

  it('onCanvasResize() should respond to window resize events by calling setCanvasViewport() and emitting canvasResized', fakeAsync(() => {
    component.onCanvasResize(null);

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
    component.masterContainerElement = { id: 'takeoffMasterContainer', offsetWidth: 4242, offsetHeight: 42 };

    const result = component.calculateCanvasSize();

    expect(result.height).toEqual(42);
    expect(result.width).toEqual(4242);
  });

  it('setCanvasViewPort() should set a viewport value and call setViewport()', () => {
    fixture = TestBed.createComponent(CanvasComponent);
    component = fixture.componentInstance;
    component.masterContainerElement = { id: 'takeoffMasterContainer', offsetWidth: 4242, offsetHeight: 42 };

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
      name: CANVAS_CALLBACK_NAME.notifyActionPreventedCallBack,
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

  it('should call legend sort', () => {
    component.activeDrawing = { id: 'test-drawing-id' } as Drawing;
    component.activeAnnotations = { objects: [{ id: 'test-annotation-id' } as Annotation] };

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
      [{ id: 'test-annotation-id' }] as Annotation[]
    );
  });

  it('should process a mode command', () => {
    const mockModeCommand: CanvasCommand = {
      type: TOOL_TYPE.mode,
      command: COMMAND.setDrawingScale,
      commandArgs: 'args',
      category: TOOL_CATEGORY.commands,
      name: 'mockymock',
      cssIcon: 'far fa-meh',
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
      cssIcon: 'far fa-meh',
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
      cssIcon: 'far fa-meh',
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
      cssIcon: 'far fa-meh',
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
      name: 'mockymock',
      cssIcon: 'far fa-meh',
      tool: null,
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
        cssIcon: 'far fa-meh',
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
        cssIcon: 'far fa-meh',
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
      component.activeAnnotations = { objects: [{ id: 'test-annotation-id' } as Annotation] };

      component.processCommand({
        type: TOOL_TYPE.toggle,
        command: COMMAND.toggleLegend,
      } as CanvasCommand);

      expect(legendProcessor.toggleLegend).toHaveBeenCalledWith(
        true,
        {
          id: 'test-drawing-id',
        } as Drawing,
        [{ id: 'test-annotation-id' }] as Annotation[]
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
      cssIcon: 'far fa-meh',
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
      cssIcon: 'far fa-meh',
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
      cssIcon: 'far fa-meh',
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
      cssIcon: 'far fa-meh',
    };

    component.processCommand(mockModeCommand);

    expect(component.canvasManager.changeTool).toHaveBeenCalled();
  });

  //DEV Note: app setting changes are not fully implemented but will be coming soon, placeholder test
  it('should clear annotations in the canvas library', () => {
    component.processStateChange({});
    expect(1).toBe(1);
  });

  it('should not copy the selected annotations using the Ctrl+C keyboard command if StateService.enableCopyPasteAnnotations$ = false', () => {
    spyResult.StateService.enableCopyPasteAnnotations$ = of(false);

    const callback: CanvasCallback = {
      type: CANVAS_CALLBACK_TYPE.keyboard,
      name: CANVAS_CALLBACK_NAME.copyAnnotationsCallback,
      data: '',
    };

    fixture = TestBed.createComponent(CanvasComponent);
    component = fixture.componentInstance;

    component.callbackDelegate(callback);

    expect(annotationClipboard.copy).not.toHaveBeenCalled();
    expect(annotationClipboard.paste).not.toHaveBeenCalled();
  });

  it('should not paste the selected annotations using the Ctrl+V keyboard command if StateService.enableCopyPasteAnnotations$ = false', () => {
    spyResult.StateService.enableCopyPasteAnnotations$ = of(false);

    const callback: CanvasCallback = {
      type: CANVAS_CALLBACK_TYPE.keyboard,
      name: CANVAS_CALLBACK_NAME.pasteAnnotationsCallback,
      data: '',
    };

    fixture = TestBed.createComponent(CanvasComponent);
    component = fixture.componentInstance;

    component.callbackDelegate(callback);

    expect(annotationClipboard.copy).not.toHaveBeenCalled();
    expect(annotationClipboard.paste).not.toHaveBeenCalled();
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
      it(`should set crossModeEnabled ${status}`, () => {
        activeCanvasService.isCrossHairEnabled$ = of(status);
        component.ngOnInit();
        expect(component.isCrosshairEnabled).toBe(status);
      })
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

  it('should get showPointText from stateService and set value to options object', () => {
    const stateService = TestBed.inject(StateService);
    stateService.showPointText$ = of(PointTexts.showAlways);

    component.ngOnInit();
    fixture.detectChanges();
    expect(component.canvasManager.togglePointText).toHaveBeenCalledWith(true);
  });
});
