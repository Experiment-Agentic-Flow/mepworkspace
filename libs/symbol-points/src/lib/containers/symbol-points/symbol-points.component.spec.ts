import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SymbolPointsComponent } from './symbol-points.component';
import { CanvasModule, MEPCanvas, ToolsService, CanvasCommand, TOOL_TYPE, COMMAND, TOOL_CATEGORY, KEY_BINDING_ACTION } from '@hcworkspace/canvas';

describe('SymbolPointsComponent', () => {
  let component: SymbolPointsComponent;
  let fixture: ComponentFixture<SymbolPointsComponent>;

  let MEPCanvasStub = {
    init: () => true,
    setViewport: () => null,
    setActiveRevisionId: () => null,
    setActiveRevisionName: () => null,
    setDrawingDPI: () => null,
    setDrawingScale: () => null,
    setPosition: () => null,
    changeMode: () => null,
    changeTool: () => null,
    drawTestShape: () => null,
    setBackgroundImage: () => null,
    loadAnnotations: () => null,
    toggleShadows: () => null,
    setPolarMode: () => null,
    hideAnnotations: () => null,
    showAnnotations: () => null,
    cancelRun: () => null,
    clearAnnotations: () => null,
    rotateDrawing: () => null,
    loadDrawing: () => null,
    endRun: () => null
  };
  let toolsServiceStub: ToolsService;
  toolsServiceStub = <any>{
    buildSimpleCommand: ()=> { },
    buildAddTakeoffCommand: ()=> { },
    buildEndTakeoffCommand: () =>{},
    getTools: (licenseType, detached) => {
      let tools: Array<CanvasCommand> = [
        // View Tools
        {
          // Select Mode (default)
          id: '0',
          type: TOOL_TYPE.mode,
          command: COMMAND.changeMode,
          category: TOOL_CATEGORY.views,
          name: 'Select',
          tool: { name: 'select' },
          cssIcon: 'fa fa-mouse-pointer',
          svgIcon: null,
          enabled: true,
          default: true,
          active: true,
          allowAnnotations: true,
          hotkey: KEY_BINDING_ACTION.select,
          order: 0
        },
        {
          // Pan Mode
          id: '2',
          type: TOOL_TYPE.mode,
          command: COMMAND.changeMode,
          category: TOOL_CATEGORY.modes,
          name: 'Pan',
          tool: { name: 'pan' },
          cssIcon: 'fas fa-arrows-alt',
          svgIcon: null,
          enabled: true,
          default: false,
          active: false,
          allowAnnotations: false,
          hotkey: KEY_BINDING_ACTION.pan,
          order: 2
        }]
        return tools;
      }

  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [CanvasModule],
      declarations: [ SymbolPointsComponent ],
      providers: [
        { provide: MEPCanvas, useValue: MEPCanvasStub },
        { provide: ToolsService, useFactory: () => toolsServiceStub }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SymbolPointsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have a default canvas settings object', () => {
    expect(component.appSettings).toBeTruthy();
  });

  it('should have a function that creates a command to start drawing on the canvas', ()=>{
    const mockDrawCommand: CanvasCommand = {
      type: TOOL_TYPE.simple,
      command: COMMAND.changeTool,
      commandArgs: {name: 'connectedLine',
      style: {
        fill: '#000000',
        stroke: '#000000',
        vertexStroke: '#000000'
      }},
      category: TOOL_CATEGORY.commands,
      name: 'startDrawing',
      cssIcon: 'far fa-meh',

    };
    toolsServiceStub = TestBed.get(ToolsService);
    spyOn(toolsServiceStub, 'buildAddTakeoffCommand').and.returnValue(mockDrawCommand);
    spyOn(component, 'setActiveCommand');

    component.startDraw();
   expect(toolsServiceStub.buildAddTakeoffCommand).toHaveBeenCalled();
   expect(component.setActiveCommand).toHaveBeenCalled();
  })

  it('should have a function that creates a command to end drawing on the canvas', ()=>{
    const mockDrawCommand: CanvasCommand = {
      type: TOOL_TYPE.simple,
      command: COMMAND.endRun,
      commandArgs: null,
      category: TOOL_CATEGORY.commands,
      name: 'endDrawing',
      cssIcon: 'far fa-meh',

    };
    toolsServiceStub = TestBed.get(ToolsService);
    spyOn(toolsServiceStub, 'buildEndTakeoffCommand').and.returnValue(mockDrawCommand);
    spyOn(component, 'setActiveCommand');

    component.endDraw();
   expect(toolsServiceStub.buildEndTakeoffCommand).toHaveBeenCalled();
   expect(component.setActiveCommand).toHaveBeenCalled();
  })


});
