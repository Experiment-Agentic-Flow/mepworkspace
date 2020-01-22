import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CanvasComponent } from './canvas.component';
import {
  MEPCanvasProvider,
  IMEPCanvas,
  MEPCanvas
} from '../../interfaces/IMEPCanvas';
import { CanvasCallback, CANVAS_CALLBACK_TYPE, CANVAS_CALLBACK, CanvasCommand, TOOL_TYPE, COMMAND, TOOL_CATEGORY } from '../../models/canvasCommand';


describe('CanvasComponent', () => {
  let component: CanvasComponent;
  let fixture: ComponentFixture<CanvasComponent>;

  let MEPCanvasStub: IMEPCanvas;
  let canvas: any;
  let initSpy: any;
  let resizeSpy: any;
  let calculateCanvasSizeSpy: any;

  MEPCanvasStub = {
    init: (options: any) => true,
    setViewport: (viewport: any) => null,
    setActiveRevisionId: (id: string) => null,
    setActiveRevisionName: (name: string) => null,
    setDrawingDPI: (dpi: number) => null,
    setDrawingScale: (scale: any) => null,
    setPosition: (position: any) => null,
    changeMode: (mode: any) => null,
    changeTool: (mode: any) => null,
    drawTestShape: (testShapes: any, backgroundUrl: string) => null,
    setBackgroundImage: (imageUrl: string) => null,
    loadAnnotations: (
      annotations: any,
      notify: boolean,
      defaultSelectedId: string
    ) => null,
    toggleShadows: (state: boolean) => null,
    setPolarMode: (state: boolean) => null,
    hideAnnotations: () => null,
    showAnnotations: () => null,
    cancelRun: (externalRequest: boolean) => null,
    clearAnnotations: () => null,
    rotateDrawing: (rotation: any) => null,
    loadDrawing: (drawing: any) => null,
    endRun: (externalRequest: boolean) => null,
    setRunValid: (valid: boolean) => null
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [CanvasComponent],
      providers: [{ provide: MEPCanvas, useValue: MEPCanvasStub }]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CanvasComponent);
    component = fixture.componentInstance;
    component.activeDrawing = {
      id: 1,
      name: 'MockSVGDrawing',
      src: '../assets/testDrawings/Topkapi_Palace_plan.svg'
    };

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
        url:
          'https://dev-content.liberator.ninja/mep-trimble.com-81aae64171c9434eaf12eb03af172160.png',
        x: 274.0578512396694,
        y: 25.38166791885808,
        xr: 385.2584278179413,
        yr: 35.680428178154386,
        viewWidth: 1680,
        viewHeight: 744,
        width: 1024,
        height: 889,
        loaded: true
      }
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
      snapAngles: []
    };

    component.activeAnnotations = {};

    canvas = TestBed.get(MEPCanvas);
    initSpy = spyOn(canvas, 'init').and.returnValue(true);
    resizeSpy = spyOn(canvas,'setViewport').and.returnValue(true);
    calculateCanvasSizeSpy = spyOn(component, 'calculateCanvasSize').and.returnValue({width:1000, height:1000});
    spyOn(component.dataChangedEvent, 'emit');
    spyOn(component.inputRequiredEvent, 'emit');
    spyOn(component.notificationEvent, 'emit');
    spyOn(component.MEPCanvas, 'changeMode');
    spyOn(component.MEPCanvas, 'cancelRun');
    spyOn(component.MEPCanvas, 'hideAnnotations');
    spyOn(component.MEPCanvas, 'showAnnotations');
    spyOn(component.MEPCanvas, 'toggleShadows');
    spyOn(component.MEPCanvas, 'setPolarMode');
    spyOn(window.console, 'log');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize the canvas with some default values', () => {
    expect(initSpy).toHaveBeenCalled();
  });

  it('should respond to window resize events and call the canvas setViewport method', ()=>{
    component.onCanvasResize(null);
    expect(resizeSpy).toHaveBeenCalled();
    expect(calculateCanvasSizeSpy).toHaveBeenCalled();
  })

  it('should emit data callbacks from the canvas with a dataChangedEvent', ()=>{
    const callback :CanvasCallback = {
      type: CANVAS_CALLBACK_TYPE.data,
    name: CANVAS_CALLBACK.saveAnnotationsCallBack,
    data: ''};
    component.callbackDelegate(callback);
    expect(component.dataChangedEvent.emit).toHaveBeenCalled();
  })

  it('should emit input callbacks from the canvas with an inputRequiredEvent', ()=>{
    const callback :CanvasCallback = {
      type: CANVAS_CALLBACK_TYPE.input,
    name: CANVAS_CALLBACK.objectsSelectedCallBack,
    data: ''};
    component.callbackDelegate(callback);
    expect(component.inputRequiredEvent.emit).toHaveBeenCalled();
  })

  it('should emit notify callbacks from the canvas with a notificationEvent', ()=>{
    const callback :CanvasCallback = {
      type: CANVAS_CALLBACK_TYPE.notify,
    name: CANVAS_CALLBACK.notifyActionPreventedCallBack,
    data: ''};
    component.callbackDelegate(callback);
    expect(component.notificationEvent.emit).toHaveBeenCalled();
  })


  it('should process a mode command', ()=>{

    const mockModeCommand: CanvasCommand = {
      type: TOOL_TYPE.mode,
      command: COMMAND.setDrawingScale,
      commandArgs: 'args',
      category: TOOL_CATEGORY.commands,
      name: 'mockymock',
      cssIcon: 'far fa-meh'
    };

    component.processCommand(mockModeCommand);

    expect(component.MEPCanvas.changeMode).toHaveBeenCalled();
  })

  it('should process a toggle annotations hide command', ()=>{

    const mockModeCommand: CanvasCommand = {
      type: TOOL_TYPE.toggle,
      command: COMMAND.toggleAnnotations,
      commandArgs: 'args',
      category: TOOL_CATEGORY.commands,
      state: true,
      name: 'mockymock',
      cssIcon: 'far fa-meh'
    };

    component.processCommand(mockModeCommand);

    expect(component.MEPCanvas.hideAnnotations).toHaveBeenCalled();
  })

  it('should process a toggle annotations show command', ()=>{

    const mockModeCommand: CanvasCommand = {
      type: TOOL_TYPE.toggle,
      command: COMMAND.toggleAnnotations,
      commandArgs: 'args',
      category: TOOL_CATEGORY.commands,
      state: false,
      name: 'mockymock',
      cssIcon: 'far fa-meh'
    };

    component.processCommand(mockModeCommand);

    expect(component.MEPCanvas.showAnnotations).toHaveBeenCalled();
  })


  it('should process a toggle shadows command', ()=>{

    const mockModeCommand: CanvasCommand = {
      type: TOOL_TYPE.toggle,
      command: COMMAND.toggleShadows,
      commandArgs: 'args',
      category: TOOL_CATEGORY.commands,
      state: false,
      name: 'mockymock',
      cssIcon: 'far fa-meh',
      tool: null
    };

    component.processCommand(mockModeCommand);

    expect(component.MEPCanvas.toggleShadows).toHaveBeenCalled();
  })

  it('should process a toggle mode command', ()=>{

    const mockModeCommand: CanvasCommand = {
      type: TOOL_TYPE.toggle,
      command: COMMAND.toggleMode,
      commandArgs: 'args',
      category: TOOL_CATEGORY.commands,
      state: false,
      name: 'mockymock',
      cssIcon: 'far fa-meh',
      tool: null
    };

    component.processCommand(mockModeCommand);

    expect(component.MEPCanvas.changeMode).toHaveBeenCalled();
  })

  it('should process a toggle polar command', ()=>{

    const mockModeCommand: CanvasCommand = {
      type: TOOL_TYPE.toggle,
      command: COMMAND.togglePolar,
      commandArgs: 'args',
      category: TOOL_CATEGORY.commands,
      state: false,
      name: 'mockymock',
      cssIcon: 'far fa-meh',
      tool: null
    };

    component.processCommand(mockModeCommand);

    expect(component.MEPCanvas.setPolarMode).toHaveBeenCalled();
  })

  it('should log to console if command type is not handled', ()=>{

    const mockModeCommand: CanvasCommand = {
      type: TOOL_TYPE.state,
      command: COMMAND.togglePolar,
      commandArgs: 'args',
      category: TOOL_CATEGORY.commands,
      state: false,
      name: 'mockymock',
      cssIcon: 'far fa-meh',
      tool: null
    };

    component.processCommand(mockModeCommand);

    expect(window.console.log).toHaveBeenCalled();
  })

  it('should log to console if command is not handled', ()=>{

    const mockModeCommand: CanvasCommand = {
      type: TOOL_TYPE.toggle,
      command: COMMAND.changeToolProperties,
      commandArgs: 'args',
      category: TOOL_CATEGORY.commands,
      state: false,
      name: 'mockymock',
      cssIcon: 'far fa-meh',
      tool: null
    };

    component.processCommand(mockModeCommand);

    expect(window.console.log).toHaveBeenCalled();
  })

  it('should process a simple command', ()=>{

    const mockModeCommand: CanvasCommand = {
      type: TOOL_TYPE.simple,
      command: COMMAND.cancelRun,
      commandArgs: 'args',
      category: TOOL_CATEGORY.commands,
      name: 'mockymock',
      cssIcon: 'far fa-meh'
    };

    component.processCommand(mockModeCommand);

    expect(component.MEPCanvas.cancelRun).toHaveBeenCalled();
  })

});
