import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { ToolbarComponent } from './toolbar.component';
import { DxTooltipModule } from 'devextreme-angular';
import { HotkeyModule, HotkeysService } from 'angular2-hotkeys';
import { TOOL_CATEGORY, KEY_BINDING_ACTION, TOOL_TYPE, COMMAND, CanvasCommand } from '@hcworkspace/data-models/estimate-models';
import { SimpleChange } from '@angular/core';


describe('ToolbarComponent', () => {
  let component: ToolbarComponent;
  let fixture: ComponentFixture<ToolbarComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ToolbarComponent ],
      imports: [DxTooltipModule, HotkeyModule],
      providers: [{ provide: HotkeysService, useFactory: () => ({ add: () => {}, remove: () => {} }) }]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ToolbarComponent);
    component = fixture.componentInstance;
    component.orientation = 'vertical';
    component.filter = TOOL_CATEGORY.views;
    const bindings = {};
    bindings[KEY_BINDING_ACTION.pan] = 'p';
    bindings[KEY_BINDING_ACTION.select] = 's';
    bindings[KEY_BINDING_ACTION.count] = 'c';
    bindings[KEY_BINDING_ACTION.length] = 'l';
    bindings[KEY_BINDING_ACTION.polygon] = 'a';
    bindings[KEY_BINDING_ACTION.search] = 'f';
    bindings[KEY_BINDING_ACTION.disconnect] = 'g';
    bindings[KEY_BINDING_ACTION.uncount] = 'Shift';
    bindings[KEY_BINDING_ACTION.adder] = 'Space';
    bindings[KEY_BINDING_ACTION.polar] = 'Control';
    component.keybindings = bindings;
    component.tools = [      {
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
    },
    {
      id: '3',
      type: TOOL_TYPE.annotation,
      command: COMMAND.changeTool,
      commandArgs: 'args',
      category: TOOL_CATEGORY.commands,
      name: 'drawLine',
      cssIcon: 'far fa-meh'
    }];

    spyOn(component.toolSelectedEvent, 'emit');
    spyOn(component, 'filterTools').and.callThrough();
    spyOn(component, 'bindKeys').and.callThrough();
    spyOn(component, 'resetToolState').and.callThrough();
    spyOn(window.console, 'log');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should change orientation if input matches vertical', () => {
    expect(component.orientationClass).toBe('btn-group-vertical');
  });

  it('should filter tool list if filter string provided', ()=>{
    expect(component.filterTools).toHaveBeenCalled();
  })

  it('should bind hotkeys if keybindings provided', ()=>{
    expect(component.bindKeys).toHaveBeenCalled();
  })

  it('should reset tool state', ()=>{

    const mockCommand: CanvasCommand = {
      type: TOOL_TYPE.toggle,
      command: COMMAND.setDrawingScale,
      commandArgs: 'args',
      category: TOOL_CATEGORY.commands,
      name: 'setDrawingScale',
      cssIcon: 'far fa-meh'
    };
    component.resetToolState(mockCommand);
    expect(component.localActiveToolId).toBe(null);
    expect(component.activeTool).toBe(null);
  })

  it('should reset tool state if activeCommand input changes and a localactivetool is set', () => {

    component.localActiveToolId = '3';
    const mockCommand: CanvasCommand = {
      type: TOOL_TYPE.annotation,
      command: COMMAND.changeTool,
      commandArgs: 'args',
      category: TOOL_CATEGORY.commands,
      name: 'drawLine',
      cssIcon: 'far fa-meh'
    };
    component.activeCommand = mockCommand;

    component.ngOnChanges({
      activeCommand: new SimpleChange(null, component.activeCommand, true)
    });
    fixture.detectChanges();
    expect(component.resetToolState).toHaveBeenCalled();
  });

  it('should reset tool state if end or cancel run commands are received', () => {

    component.localActiveToolId = '3';
    const mockCommand: CanvasCommand = {
      type: TOOL_TYPE.annotation,
      command: COMMAND.endRun,
      commandArgs: 'args',
      category: TOOL_CATEGORY.commands,
      name: 'end run',
      cssIcon: 'far fa-meh'
    };
    component.activeCommand = mockCommand;

    component.ngOnChanges({
      activeCommand: new SimpleChange(null, component.activeCommand, true)
    });
    fixture.detectChanges();
    expect(component.resetToolState).toHaveBeenCalled();
    expect(window.console.log).toHaveBeenCalledWith('runEndedOrCanceled');
  });

  it('should handle change tool changes', () => {
    component.filter = TOOL_CATEGORY.modes;
    const mockCommand: CanvasCommand = {
      type: TOOL_TYPE.toggle,
      command: COMMAND.changeTool,
      commandArgs: 'args',
      category: TOOL_CATEGORY.commands,
      name: 'setDrawingScale',
      cssIcon: 'far fa-meh'
    };
    component.activeCommand = mockCommand;

    component.ngOnChanges({
      activeCommand: new SimpleChange(null, component.activeCommand, true)
    });
    fixture.detectChanges();
    expect(window.console.log).toHaveBeenCalledWith('toolchanged');
  });

  describe('activateTool()', ()=>{

    describe('toggle tool', ()=>{

      it('should build active tool based on true state and emit', ()=>{
        const mockCommand: CanvasCommand = {
          type: TOOL_TYPE.toggle,
          category: TOOL_CATEGORY.commands,
          state: true, // gets toggled to false
          offName: "offname",
          offCssIcon: "offcss"
        };
        const mockActiveTool: CanvasCommand = { ...mockCommand, state: false, name: "offname", cssIcon: "offcss" };
  
        component.activateTool(mockCommand, null);

        expect(component.localActiveToolId).toBeNull();
        expect(component.toolSelectedEvent.emit).toHaveBeenCalledWith(mockActiveTool);
      });

      it('should build active tool based on false state and emit', ()=>{
        const mockCommand: CanvasCommand = {
          type: TOOL_TYPE.toggle,
          category: TOOL_CATEGORY.commands,
          state: false, // gets toggled to true
          onName: "onname",
          onCssIcon: "oncss",
          id: "aaa"
        };
        const mockActiveTool: CanvasCommand = {...mockCommand, state: true, name: "onname", cssIcon: "oncss" };
  
        component.activateTool(mockCommand, null);

        expect(component.localActiveToolId).toEqual("aaa");
        expect(component.toolSelectedEvent.emit).toHaveBeenCalledWith(mockActiveTool);
      });

    });

    describe('other tool', ()=>{
      it('should set local ID and emit', ()=>{
        const mockCommand: CanvasCommand = {
          type: TOOL_TYPE.annotation,
          category: TOOL_CATEGORY.commands,
          id: "bbb"
        };

        component.activateTool(mockCommand, null);

        expect(component.localActiveToolId).toEqual("bbb");
        expect(component.toolSelectedEvent.emit).toHaveBeenCalledWith({...mockCommand});
      });
    });

  });

  describe('resetToolState()', ()=>{

    it('should toggle tool based on true state and reset active tool', ()=>{
      const mockCommand: CanvasCommand = {
        type: TOOL_TYPE.toggle,
        category: TOOL_CATEGORY.commands,
        state: true, // gets toggled to false
        offName: "offname",
        offCssIcon: "offcss"
      };

      component.resetToolState(mockCommand);

      expect(component.activeTool).toBeNull();
      expect(component.localActiveToolId).toBeNull();
      expect(mockCommand.state).toEqual(false);
      expect(mockCommand.name).toEqual("offname");
      expect(mockCommand.cssIcon).toEqual("offcss");
    });

    it('should toggle tool based on false state and reset active tool', ()=>{
      const mockCommand: CanvasCommand = {
        type: TOOL_TYPE.toggle,
        category: TOOL_CATEGORY.commands,
        state: false, // gets toggled to true
        onName: "onname",
        onCssIcon: "oncss"
      };

      component.resetToolState(mockCommand);

      expect(component.activeTool).toBeNull();
      expect(component.localActiveToolId).toBeNull();
      expect(mockCommand.state).toEqual(true);
      expect(mockCommand.name).toEqual("onname");
      expect(mockCommand.cssIcon).toEqual("oncss");
    });

  });

});
