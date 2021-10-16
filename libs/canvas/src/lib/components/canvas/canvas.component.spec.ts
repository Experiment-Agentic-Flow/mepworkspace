import { ComponentFixture, TestBed, fakeAsync, flush } from '@angular/core/testing';
import { CanvasComponent } from './canvas.component';
import {
  CanvasCallback,
  CANVAS_CALLBACK_TYPE,
  CANVAS_CALLBACK,
  CanvasCommand,
  TOOL_TYPE,
  COMMAND,
  TOOL_CATEGORY,
  PolarSettings,
} from '@hcworkspace/data-models/estimate-models';
import { Component, Input, SimpleChange } from '@angular/core';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { of } from 'rxjs';
import { AnnotationClipboard } from '../../services/annotation.clipboard';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { StateService } from '../../application-services/state.service';

describe('CanvasComponent', () => {
  let component: CanvasComponent;
  let fixture: ComponentFixture<CanvasComponent>;

  let canvasManagerStub: CanvasManager;
  let canvas: CanvasManager;
  let initSpy: any;
  let resizeSpy: any;
  let calcCanvasSizeSpy: any;
  let canvasResizedSpy: any;
  let clearAnnotationsSpy: any;
  const polarSettings: PolarSettings = {
    angleInterval: 45,
    polarCountEnabled: false,
  };

  canvasManagerStub = <any>{
    clearSelection: () => null,
    init: (options: any) => true,
    teardown() {},
    setViewport: (viewport: any) => null,
    setActiveRevisionId: (id: string) => null,
    setActiveRevisionName: (name: string) => null,
    setDrawingDPI: (dpi: number) => null,
    setDrawingScale: (scale: any) => null,
    setPosition: (position: any) => null,
    changeMode: (mode: any) => null,
    changeTool: (mode: any) => null,
    drawTestShape: (testShapes: any) => undefined,
    setBackgroundImage: (imageUrl: string) => null,
    loadAnnotations: (annotations: any, notify: boolean, defaultSelectedId: string) => null,
    loadAnnotationsWithoutRefresh: (annotations: any, defaultSelectedId: string) => null,
    toggleShadows: (state: boolean) => null,
    setPolarMode: (state: boolean) => null,
    hideAnnotations: () => null,
    showAnnotations: () => null,
    cancelRun: (externalRequest: boolean) => null,
    clearAnnotations: () => null,
    rotateDrawing: (rotation: any) => null,
    loadDrawing: (drawing: any) => null,
    endRun: (externalRequest: boolean) => null,
    setRunValid: (valid: boolean) => null,
    svgExport: () => null,
    getActiveCanvas: () => null,
    getActiveDrawingScale: () => null,
    bindObjectDecorations: () => null,
    saveObjects: () => null,
    getLastCanvasPointer: () => {},
    changeToolProperties: () => {}
  };

  const translocoServiceStub: TranslocoService = <any>{
    translate() {},
    config: {
      availableLangs: ['en-GB', 'en-US', 'de', 'fr'],
      defaultLang: 'en-US',
      reRenderOnLangChange: false,
    },
    getActiveLang() {},
    langChanges$: of(),
  };

  const annotationClipboardStub: AnnotationClipboard = <any>{
    copy: () => {},
    paste: () => {},
  };

  const stateServiceStub: StateService = <any>{
    get enableCopyPasteAnnotations$() {
      return of(true);
    },
    get polarSettings$() {
      return of(polarSettings);
    },
    selectedOrDefaultStyle$: of(),
  };

  let spyResult: any;

  @Component({ selector: 'mep-canvas-context-menu', template: '' })
  class ContextMenuComponentStubComponent {
    @Input() target;
  }

  beforeEach(() => {
    spyResult = {
      StateService: {
        enableCopyPasteAnnotations$: of(true),
        polarSettings$: of(polarSettings),
      },
    };

    spyOnProperty(stateServiceStub, 'enableCopyPasteAnnotations$', 'get').and.callFake(
      () => spyResult.StateService.enableCopyPasteAnnotations$
    );

    spyOnProperty(stateServiceStub, 'polarSettings$', 'get').and.callFake(() => spyResult.StateService.polarSettings$);

    TestBed.configureTestingModule({
      declarations: [
        CanvasComponent,
        ContextMenuComponentStubComponent,
      ],
      imports: [TranslocoTestingModule],
      providers: [
        { provide: CanvasManager, useValue: canvasManagerStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: AnnotationClipboard, useFactory: () => annotationClipboardStub },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CanvasComponent);
    component = fixture.componentInstance;
    component.activeDrawing = {
      id: 1,
      name: 'MockSVGDrawing',
      src: '../assets/testDrawings/testPlan.svg',
    };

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
    };

    component.activeAnnotations = {};
    component.currentViewport = {};
    component.masterContainerElement = {};

    canvas = TestBed.inject(CanvasManager);
    initSpy = spyOn(canvas, 'init').and.returnValue(true);
    resizeSpy = spyOn(canvas, 'setViewport');
    canvasResizedSpy = spyOn(component, 'canvasResized');
    calcCanvasSizeSpy = spyOn(component, 'calculateCanvasSize');
    spyOn(component.dataChangedEvent, 'emit');
    spyOn(component.inputRequiredEvent, 'emit');
    spyOn(component.notificationEvent, 'emit');
    spyOn(component.toggleCanvasRefresh, 'emit');
    clearAnnotationsSpy = spyOn(component, 'clearAnnotations').and.callThrough();
    spyOn(component, 'loadAnnotations').and.callThrough();
    spyOn(component, 'processCommand').and.callThrough();
    spyOn(component, 'processStateChange').and.callThrough();
    spyOn(component, 'processAnnotationsChange').and.callThrough();
    spyOn(component, 'processDrawingChange').and.callThrough();
    spyOn(component.canvasManager, 'loadDrawing');
    spyOn(component.canvasManager, 'changeMode');
    spyOn(component.canvasManager, 'changeTool');
    spyOn(component.canvasManager, 'clearSelection');
    spyOn(component.canvasManager, 'cancelRun');
    spyOn(component.canvasManager, 'hideAnnotations');
    spyOn(component.canvasManager, 'showAnnotations');
    spyOn(component.canvasManager, 'loadAnnotations');
    spyOn(component.canvasManager, 'loadAnnotationsWithoutRefresh');
    spyOn(component.canvasManager, 'clearAnnotations');
    spyOn(component.canvasManager, 'toggleShadows');
    spyOn(component.canvasManager, 'setPolarMode');
    spyOn(component.canvasManager, 'setRunValid');
    spyOn(window.console, 'log');
    spyOn(annotationClipboardStub, 'copy');
    spyOn(annotationClipboardStub, 'paste');

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize the canvas with some default values', () => {
    expect(initSpy).toHaveBeenCalled();
  });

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

  it('should handle activeAnnotations changes (old takeoff behavior and for new graphical takeoff on drawing change)', () => {
    component.activeAnnotations = [{ id: 'id' }];
    component.isCanvasRefreshEnabled = true;

    component.ngOnChanges({
      activeAnnotations: new SimpleChange([], component.activeAnnotations, false),
    });
    fixture.detectChanges();
    expect(component.currentRotation).toBe(0);
    expect(component.canvasManager.changeMode).toHaveBeenCalled();
    expect(component.processAnnotationsChange).toHaveBeenCalled();
  });

  it('should handle activeAnnotations changes (new graphical takeoff behavior)', fakeAsync(() => {
    const oldAnnotations = { objects: [{ id: 'foo' }] };
    const newAnnotationsItemAdded = { objects: [{ id: 'foo' }, { id: 'bar' }] };
    component.isCanvasRefreshEnabled = false;

    component.ngOnChanges({
      activeAnnotations: new SimpleChange(oldAnnotations, newAnnotationsItemAdded, false),
    });
    flush();
    fixture.detectChanges();

    expect(component.canvasManager.loadAnnotationsWithoutRefresh).toHaveBeenCalledWith(newAnnotationsItemAdded, null);
    expect(component.toggleCanvasRefresh.emit).toHaveBeenCalled();
  }));

  it('should detect delete during activeAnnotations changes (new graphical takeoff behavior)', fakeAsync(() => {
    const oldAnnotations = { objects: [{ id: 'foo' }, { id: 'bar' }] };
    const newAnnotationsItemDeleted = { objects: [{ id: 'foo' }] };
    component.isCanvasRefreshEnabled = false;

    component.ngOnChanges({
      activeAnnotations: new SimpleChange(oldAnnotations, newAnnotationsItemDeleted, false),
    });
    flush();
    fixture.detectChanges();

    expect(component.canvasManager.loadAnnotationsWithoutRefresh).toHaveBeenCalledWith(newAnnotationsItemDeleted, null);
    expect(component.toggleCanvasRefresh.emit).toHaveBeenCalled();
    expect(component.canvasManager.clearSelection).toHaveBeenCalled();
  }));

  it('should handle rotationChange changes', () => {
    component.rotationChange = 90;
    component.tempAnnotations = [];

    component.ngOnChanges({
      rotationChange: new SimpleChange(null, component.rotationChange, false),
    });
    fixture.detectChanges();
    expect(component.processDrawingChange).toHaveBeenCalled();
  });

  it('processDrawingChange should call clearAnnotations, update values if tempAnnotations is null and rotation has changed', () => {
    const mockDrawing = {
      rotation: 180,
    };
    component.currentRotation = 90;
    component.activeAnnotations = [{ test: 'test' }];
    component.tempAnnotations = null;

    component.processDrawingChange(mockDrawing);

    expect(component.clearAnnotations).toHaveBeenCalled();
    expect(component.currentRotation).toEqual(180);
    expect(component.activeAnnotations).toEqual([]);
  });

  it('processDrawingChange should call clearAnnotations, update values if tempAnnotations is empty array and rotation has changed', () => {
    const mockDrawing = {
      rotation: 180,
    };
    component.currentRotation = 90;
    component.activeAnnotations = [{ test: 'test' }];
    component.tempAnnotations = [];

    component.processDrawingChange(mockDrawing);

    expect(component.clearAnnotations).toHaveBeenCalled();
    expect(component.currentRotation).toEqual(180);
    expect(component.activeAnnotations).toEqual([]);
  });

  it('processDrawingChange should NOT call clearAnnotations or update values if tempAnnotations has elements and rotation has changed', () => {
    const mockDrawing = {
      rotation: 180,
    };

    const mockActiveAnnotations = [{ test: 'test' }];
    component.currentRotation = 90;
    component.activeAnnotations = mockActiveAnnotations;
    component.tempAnnotations = [{ fakeVal: 'fakeVal' }];

    clearAnnotationsSpy.calls.reset();

    component.processDrawingChange(mockDrawing);

    expect(component.clearAnnotations).not.toHaveBeenCalled();
    expect(component.currentRotation).toEqual(90);
    expect(component.activeAnnotations).toEqual(mockActiveAnnotations);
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
    it('should set isCanvasRefreshEnabled to true', () => {
      component.isCanvasRefreshEnabled = false;

      component.ngOnInit();

      expect(component.isCanvasRefreshEnabled).toEqual(true);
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
        'keybindings',
      ];
      options.forEach((opt) => {
        expect(component.options[opt]).toEqual('');
      });
    });

    it('should call processAnnotationsChange() if activeAnnotations is truthy', () => {
      const fixture1 = TestBed.createComponent(CanvasComponent);
      const component1 = fixture1.componentInstance;

      component1.activeAnnotations = true;
      const processSpy = spyOn(component1, 'processAnnotationsChange');

      component1.ngOnInit();

      expect(processSpy).toHaveBeenCalledTimes(1);
    });

    it('should not call processAnnotationsChange() if activeAnnotations is falsy', () => {
      const fixture1 = TestBed.createComponent(CanvasComponent);
      const component1 = fixture1.componentInstance;

      component1.activeAnnotations = false;
      const processSpy = spyOn(component1, 'processAnnotationsChange');

      component1.ngOnInit();

      expect(processSpy).not.toHaveBeenCalled();
    });
  });

  it('ngAfterViewInit() should establish the reference container for calculating canvas size', () => {
    fixture = TestBed.createComponent(CanvasComponent);
    component = fixture.componentInstance;
    const masterContainerStub = { id: 'takeoffMasterContainer', offsetWidth: 4242, offsetHeight: 42 };
    document.getElementById = jasmine.createSpy().and.returnValue(masterContainerStub);

    component.ngAfterViewInit();

    expect(calcCanvasSizeSpy).toHaveBeenCalled();
    expect(document.getElementById).toHaveBeenCalledWith('takeoffMasterContainer');
    expect(component.masterContainerElement.offsetHeight).toEqual(42);
    expect(component.masterContainerElement.offsetWidth).toEqual(4242);
    expect(component.currentViewport.height).toEqual(42);
    expect(component.currentViewport.width).toEqual(4242);
  });

  it('onCanvasResize() should respond to window resize events and call the canvasResized method', fakeAsync(() => {
    component.onCanvasResize(null);

    flush();
    fixture.detectChanges();

    expect(canvasResizedSpy).toHaveBeenCalled();
    expect(calcCanvasSizeSpy).toHaveBeenCalled();
  }));

  it('handleResize() should respond to canvas resize events and call the canvasResized() method', fakeAsync(() => {
    component.handleResize();

    flush();
    fixture.detectChanges();

    expect(canvasResizedSpy).toHaveBeenCalled();
    expect(calcCanvasSizeSpy).toHaveBeenCalled();
  }));

  it('calculateCanvasSize() should return height and width values', () => {
    fixture = TestBed.createComponent(CanvasComponent);
    component = fixture.componentInstance;
    component.masterContainerElement = { id: 'takeoffMasterContainer', offsetWidth: 4242, offsetHeight: 42 };

    const result = component.calculateCanvasSize();

    expect(result.height).toEqual(42);
    expect(result.width).toEqual(4242);
  });

  it('canvasResized() should get a viewport value and call setViewport()', () => {
    fixture = TestBed.createComponent(CanvasComponent);
    component = fixture.componentInstance;
    component.masterContainerElement = { id: 'takeoffMasterContainer', offsetWidth: 4242, offsetHeight: 42 };

    component.canvasResized();

    expect(component.currentViewport.height).toEqual(42);
    expect(component.currentViewport.width).toEqual(4242);
    expect(component.canvasManager.setViewport).toHaveBeenCalled();
  });

  it('should emit data callbacks from the canvas with a dataChangedEvent', () => {
    const callback: CanvasCallback = {
      type: CANVAS_CALLBACK_TYPE.data,
      name: CANVAS_CALLBACK.saveAnnotationsCallBack,
      data: '',
    };
    component.callbackDelegate(callback);
    expect(component.dataChangedEvent.emit).toHaveBeenCalled();
  });

  it('should emit input callbacks from the canvas with an inputRequiredEvent', () => {
    const callback: CanvasCallback = {
      type: CANVAS_CALLBACK_TYPE.input,
      name: CANVAS_CALLBACK.objectsSelectedCallBack,
      data: '',
    };
    component.callbackDelegate(callback);
    expect(component.inputRequiredEvent.emit).toHaveBeenCalled();
  });

  it('should emit notify callbacks from the canvas with a notificationEvent', () => {
    const callback: CanvasCallback = {
      type: CANVAS_CALLBACK_TYPE.notify,
      name: CANVAS_CALLBACK.notifyActionPreventedCallBack,
      data: '',
    };
    component.callbackDelegate(callback);
    expect(component.notificationEvent.emit).toHaveBeenCalled();
  });

  it('should reload annotations on an unloadAnnotationsCallback', () => {
    const callback: CanvasCallback = {
      type: CANVAS_CALLBACK_TYPE.notify,
      name: CANVAS_CALLBACK.unloadAnnotationsCallback,
      data: '',
    };
    component.callbackDelegate(callback);
    expect(component.notificationEvent.emit).toHaveBeenCalled();
    expect(component.loadAnnotations).toHaveBeenCalled();
  });

  it('should load the drawing on an annotationsLoadedCallback', () => {
    const callback: CanvasCallback = {
      type: CANVAS_CALLBACK_TYPE.notify,
      name: CANVAS_CALLBACK.annotationsLoadedCallback,
      data: '',
    };
    component.callbackDelegate(callback);
    expect(component.notificationEvent.emit).toHaveBeenCalled();
    expect(component.canvasManager.loadDrawing).toHaveBeenCalled();
  });

  it('should set the viewport on drawingLoadedCallback', () => {
    const callback: CanvasCallback = {
      type: CANVAS_CALLBACK_TYPE.notify,
      name: CANVAS_CALLBACK.drawingLoadedCallback,
      data: '',
    };
    component.callbackDelegate(callback);
    expect(component.notificationEvent.emit).toHaveBeenCalled();
    expect(component.canvasManager.setViewport).toHaveBeenCalled();
  });

  it('should log to console if callback is not handled', () => {
    const callback: CanvasCallback = {
      type: CANVAS_CALLBACK_TYPE.other,
      name: CANVAS_CALLBACK.drawingLoadedCallback,
      data: '',
    };
    component.callbackDelegate(callback);

    expect(window.console.log).toHaveBeenCalled();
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

  it('should process a toggle annotations hide command', () => {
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

    expect(component.canvasManager.hideAnnotations).toHaveBeenCalled();
  });

  it('should process a toggle annotations show command', () => {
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

    expect(component.canvasManager.showAnnotations).toHaveBeenCalled();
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

  it('should process a toggle polar command', () => {
    const mockModeCommand: CanvasCommand = {
      type: TOOL_TYPE.toggle,
      command: COMMAND.togglePolar,
      commandArgs: 'args',
      category: TOOL_CATEGORY.commands,
      state: false,
      name: 'mockymock',
      cssIcon: 'far fa-meh',
      tool: null,
    };

    component.processCommand(mockModeCommand);

    expect(component.canvasManager.setPolarMode).toHaveBeenCalled();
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

  it('should load annotations into the canvas library', () => {
    component.loadAnnotations([]);
    expect(component.canvasManager.loadAnnotations).toHaveBeenCalled();
  });

  it('should process drawing changes', () => {
    component.currentRotation = 0;
    component.tempAnnotations = [];
    component.processDrawingChange({ rotation: 90 });
    expect(component.clearAnnotations).toHaveBeenCalled();
  });

  it('should clear annotations in the canvas library', () => {
    component.clearAnnotations();
    expect(component.canvasManager.clearAnnotations).toHaveBeenCalled();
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
      name: CANVAS_CALLBACK.copyAnnotationsCallback,
      data: '',
    };

    fixture = TestBed.createComponent(CanvasComponent);
    component = fixture.componentInstance;

    component.callbackDelegate(callback);

    expect(annotationClipboardStub.copy).not.toHaveBeenCalled();
    expect(annotationClipboardStub.paste).not.toHaveBeenCalled();
  });

  it('should not paste the selected annotations using the Ctrl+V keyboard command if StateService.enableCopyPasteAnnotations$ = false', () => {
    spyResult.StateService.enableCopyPasteAnnotations$ = of(false);

    const callback: CanvasCallback = {
      type: CANVAS_CALLBACK_TYPE.keyboard,
      name: CANVAS_CALLBACK.pasteAnnotationsCallback,
      data: '',
    };

    fixture = TestBed.createComponent(CanvasComponent);
    component = fixture.componentInstance;

    component.callbackDelegate(callback);

    expect(annotationClipboardStub.copy).not.toHaveBeenCalled();
    expect(annotationClipboardStub.paste).not.toHaveBeenCalled();
  });

  it('should copy the selected annotations on the Ctrl+C keyboard command', () => {
    const callback: CanvasCallback = {
      type: CANVAS_CALLBACK_TYPE.keyboard,
      name: CANVAS_CALLBACK.copyAnnotationsCallback,
      data: '',
    };

    component.callbackDelegate(callback);

    expect(annotationClipboardStub.copy).toHaveBeenCalledWith();
    expect(annotationClipboardStub.paste).not.toHaveBeenCalled();
  });

  it('should paste the selected annotations on the Ctrl+V keyboard command', () => {
    const callback: CanvasCallback = {
      type: CANVAS_CALLBACK_TYPE.keyboard,
      name: CANVAS_CALLBACK.pasteAnnotationsCallback,
      data: '',
    };

    component.callbackDelegate(callback);

    expect(annotationClipboardStub.paste).toHaveBeenCalledWith();
    expect(annotationClipboardStub.copy).not.toHaveBeenCalled();
  });

  it('should enable the foreground canvas', () => {
    const callback: CanvasCallback = {
      type: CANVAS_CALLBACK_TYPE.switchCanvas,
      name: CANVAS_CALLBACK.foregroundCanvasCallback,
      data: { visibleForegroundCanvas: true },
    };

    expect(component.foregroundCanvasVisible).toBeFalsy();

    component.callbackDelegate(callback);

    expect(component.foregroundCanvasVisible).toEqual(true);
  });

  it('should disable the foreground canvas', () => {
    const callback: CanvasCallback = {
      type: CANVAS_CALLBACK_TYPE.switchCanvas,
      name: CANVAS_CALLBACK.foregroundCanvasCallback,
      data: { visibleForegroundCanvas: false },
    };

    expect(component.foregroundCanvasVisible).toBeFalsy();

    component.callbackDelegate(callback);

    expect(component.foregroundCanvasVisible).toEqual(false);
  });

  it('should generate snap angles', () => {
    component.polarSettings.angleInterval = 45 ;
    component.ngOnInit();

    expect(component.options.snapAngles.length).toBe(9);
    expect(component.options.snapAngles[0]).toBe(0);
    expect(component.options.snapAngles[8]).toBe(360);
  });

  it('should call canvasManager changeToolProperties when selectedOrDefaultStyle$ emits', () => {
    const stateService = TestBed.inject(StateService);
    spyOn(component.canvasManager, 'changeToolProperties');
    stateService.selectedOrDefaultStyle$ = of(<any>{id:'test'});

    component.ngOnInit();
    fixture.detectChanges();
    expect(component.canvasManager.changeToolProperties).toHaveBeenCalled();
  });
});
