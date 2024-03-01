import { ComponentFixture, TestBed } from '@angular/core/testing';
import { KEY_BINDING_ACTION, KeyboardShortcuts } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { ActiveCanvasService, MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import {
  COMMAND,
  CanvasCommand,
  TOOL_CATEGORY,
  TOOL_TYPE,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { Hotkey, HotkeyModule, HotkeysService } from 'angular2-hotkeys';
import { DxTooltipModule } from 'devextreme-angular';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, NEVER, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ToolHotkeyService } from '../../services/tool-hotkey.service';
import { CanvasToolbarComponent } from './canvas-toolbar.component';

describe('CanvasToolbarComponent', () => {
  let component: CanvasToolbarComponent;
  let fixture: ComponentFixture<CanvasToolbarComponent>;
  let activeCanvasService: ActiveCanvasService;
  let hotkeysService: HotkeysService;
  let stateService: StateService;
  let toolHotkeyService: ToolHotkeyService;
  let selectTool;
  let panTool;
  let annotationTool;
  let autoCountTool;
  let polarModeTool;
  let pointTextTool;
  let debugTool;
  let crosshairTool;
  let renameDrawingTool;
  let toggleAnnotationsTool;

  beforeEach(async () => {
    activeCanvasService = MockService(ActiveCanvasService);
    activeCanvasService.annotationMode = new BehaviorSubject(MODES.select);
    activeCanvasService.activeTool$ = new BehaviorSubject(undefined);
    activeCanvasService.polarMode$ = of(false);
    activeCanvasService.pointText$ = of(false);
    activeCanvasService.isCrossHairEnabled$ = of(false);
    activeCanvasService.toggleAnnotations$ = EMPTY;

    hotkeysService = MockService(HotkeysService, {
      hotkeys: [{ description: 'Show / hide this help menu' } as Hotkey],
    });
    spyOnAllFunctions(hotkeysService);

    stateService = MockService(StateService);
    stateService.keyboardShortcuts$ = NEVER;
    stateService.selectedDrawing$ = NEVER;

    toolHotkeyService = MockService(ToolHotkeyService);
    spyOnAllFunctions(toolHotkeyService);

    await TestBed.configureTestingModule({
      declarations: [CanvasToolbarComponent],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        DxTooltipModule,
        HotkeyModule,
      ],
      providers: [
        { provide: ActiveCanvasService, useValue: activeCanvasService },
        { provide: HotkeysService, useValue: hotkeysService },
        { provide: StateService, useValue: stateService },
        { provide: ToolHotkeyService, useValue: toolHotkeyService },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CanvasToolbarComponent);
    component = fixture.componentInstance;
    component.tools = [
      {
        // Select Mode (default)
        id: '0',
        type: TOOL_TYPE.mode,
        command: COMMAND.toggleMode,
        category: TOOL_CATEGORY.views,
        name: 'Select',
        tool: { name: 'select' },
        svgIcon: null,
        enabled: true,
        default: true,
        active: true,
        state: true,
        allowAnnotations: true,
        hotkey: KEY_BINDING_ACTION.select,
        order: 0,
      },
      {
        // Pan Mode
        id: '2',
        type: TOOL_TYPE.mode,
        command: COMMAND.toggleMode,
        category: TOOL_CATEGORY.views,
        name: 'Pan',
        tool: { name: 'pan' },
        svgIcon: null,
        enabled: true,
        default: false,
        active: false,
        state: false,
        allowAnnotations: false,
        hotkey: KEY_BINDING_ACTION.pan,
        order: 2,
      },
      {
        id: '3',
        type: TOOL_TYPE.annotation,
        command: COMMAND.drawAnnotation,
        category: TOOL_CATEGORY.annotations,
        commandArgs: 'args',
        name: 'drawLine',
        tool: {
          name: 'drawLine',
        },
        state: false,
        enabled: true,
        active: false,
      },
      {
        id: '4',
        type: TOOL_TYPE.simple,
        command: COMMAND.toggleAutoCountResults,
        category: TOOL_CATEGORY.annotations,
        executeImmediately: true,
        name: 'autoCount',
        state: false,
        enabled: true,
        active: false,
      },
      {
        id: '5',
        type: TOOL_TYPE.toggle,
        command: COMMAND.togglePolar,
        category: TOOL_CATEGORY.modes,
        executeImmediately: true,
        name: 'polarMode',
        state: false,
        enabled: true,
        active: false,
      },
      {
        id: '6',
        type: TOOL_TYPE.toggle,
        command: COMMAND.togglePointText,
        category: TOOL_CATEGORY.modes,
        executeImmediately: true,
        name: 'pointText',
        state: false,
        enabled: true,
        active: false,
      },
      {
        id: '7',
        type: TOOL_TYPE.debug,
        command: COMMAND.toggleDebugTools,
        category: TOOL_CATEGORY.debug,
        executeImmediately: true,
        name: 'Debug Tools',
        state: false,
        enabled: true,
        active: false,
      },
      {
        id: '8',
        type: TOOL_TYPE.toggle,
        command: COMMAND.toggleCrosshair,
        category: TOOL_CATEGORY.modes,
        executeImmediately: true,
        name: 'Crosshair Tools',
        state: false,
        enabled: true,
        active: false,
      },
      {
        id: '9',
        type: TOOL_TYPE.drawing,
        command: COMMAND.renameCurrentDrawing,
        category: TOOL_CATEGORY.drawing,
        executeImmediately: true,
        name: 'Rename Drawing',
        enabled: true,
        active: false,
        state: false,
      },
      {
        id: '10',
        type: TOOL_TYPE.toggle,
        command: COMMAND.toggleAnnotations,
        category: TOOL_CATEGORY.modes,
        executeImmediately: true,
        name: 'toggle annotations',
        state: false,
        enabled: true,
        active: false,
      },
    ];

    selectTool = component.tools[0];
    panTool = component.tools[1];
    annotationTool = component.tools[2];
    autoCountTool = component.tools[3];
    polarModeTool = component.tools[4];
    pointTextTool = component.tools[5];
    debugTool = component.tools[6];
    crosshairTool = component.tools[7];
    renameDrawingTool = component.tools[8];
    toggleAnnotationsTool = component.tools[9];

    spyOn(component.toolSelectedEvent, 'emit');
    spyOn(component, 'filterTools').and.callThrough();
    spyOn(component, 'activateTool').and.callThrough();
    spyOn(window.console, 'log');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should change orientation if input stackVertical is true', () => {
    component.stackVertical = true;

    component.ngOnInit();

    expect(component.orientationClass).toBe('btn-group-vertical');
  });

  it('should change orientation to be btn-group if input stackVertical is false', () => {
    component.stackVertical = false;

    component.ngOnInit();

    expect(component.orientationClass).toBe('btn-group');
  });

  it('should filter tool list if filter string provided', () => {
    component.filter = TOOL_CATEGORY.views;
    component.ngOnInit();
    expect(component.filterTools).toHaveBeenCalled();
  });

  it('should bind hotkeys if keybindings provided', () => {
    (toolHotkeyService.getHotkeyBindingFromTool as jasmine.Spy).and.callFake(((tool, keybindings) => {
      return keybindings[tool.hotkey];
    }) as ToolHotkeyService['getHotkeyBindingFromTool']);
    const keyboardShortcuts = {
      [KEY_BINDING_ACTION.pan]: 'p',
      [KEY_BINDING_ACTION.select]: 's',
    } as KeyboardShortcuts;
    stateService.keyboardShortcuts$ = of(keyboardShortcuts);

    component.ngOnInit();

    const hotkeyAddCalls = (toolHotkeyService.addOrReplaceHotkey as jasmine.Spy).calls.all();
    expect(hotkeyAddCalls.length).toBe(2);

    const selectHotkey = hotkeyAddCalls[0].args[0] as Hotkey;
    selectHotkey.callback({} as KeyboardEvent, '');
    expect(component.activateTool).toHaveBeenCalledWith(selectTool);
    expect(selectHotkey.combo).toEqual([keyboardShortcuts[KEY_BINDING_ACTION.select]]);
    expect(selectHotkey.description).toEqual((selectTool as CanvasCommand).name);

    const panHotkey = hotkeyAddCalls[1].args[0] as Hotkey;
    panHotkey.callback({} as KeyboardEvent, '');
    expect(component.activateTool).toHaveBeenCalledWith(panTool);
    expect(panHotkey.combo).toEqual([keyboardShortcuts[KEY_BINDING_ACTION.pan]]);
    expect(panHotkey.description).toEqual((panTool as CanvasCommand).name);
  });

  it('should not prevent bubbling if the keybindings are Ctrl + V', () => {
    (toolHotkeyService.getHotkeyBindingFromTool as jasmine.Spy).and.callFake(((tool, keybindings) => {
      return keybindings[tool.hotkey];
    }) as ToolHotkeyService['getHotkeyBindingFromTool']);
    const keyboardShortcuts = {
      [KEY_BINDING_ACTION.pan]: 'p',
      [KEY_BINDING_ACTION.select]: 's',
    } as KeyboardShortcuts;
    stateService.keyboardShortcuts$ = of(keyboardShortcuts);

    component.ngOnInit();

    const hotkeyAddCalls = (toolHotkeyService.addOrReplaceHotkey as jasmine.Spy).calls.all();
    expect(hotkeyAddCalls.length).toBe(2);

    const ctrlVHotkey = hotkeyAddCalls[0].args[0] as Hotkey;
    const ctrlVEvent = { code: 'KeyV', ctrlKey: true, returnValue: undefined } as KeyboardEvent;
    ctrlVHotkey.callback(ctrlVEvent as KeyboardEvent, '');
    expect(ctrlVEvent.returnValue).toBeUndefined();

    const otherHotkey = hotkeyAddCalls[0].args[0] as Hotkey;
    const otherEvent = { code: 'KeyM', ctrlKey: false, returnValue: undefined } as KeyboardEvent;
    otherHotkey.callback(otherEvent as KeyboardEvent, '');
    expect(otherEvent.returnValue).toBe(false);
  });

  it('should not try to bind if keybinding is not provided', () => {
    (toolHotkeyService.getHotkeyBindingFromTool as jasmine.Spy).and.callFake(((tool, keybindings) => {
      return keybindings[tool.hotkey];
    }) as ToolHotkeyService['getHotkeyBindingFromTool']);
    const keyboardShortcuts = {
      [KEY_BINDING_ACTION.select]: 's',
      // will not provide [KEY_BINDING_ACTION.pan]: 'p',
    } as KeyboardShortcuts;
    stateService.keyboardShortcuts$ = of(keyboardShortcuts);

    component.ngOnInit();

    const hotkeyAddCalls = (toolHotkeyService.addOrReplaceHotkey as jasmine.Spy).calls.all();
    expect(hotkeyAddCalls.length).toBe(1); // tried to bind a single one

    const selectHotkey = hotkeyAddCalls[0].args[0] as Hotkey;
    expect(selectHotkey.combo).toEqual([keyboardShortcuts[KEY_BINDING_ACTION.select]]);
  });

  it('should not bind hotkeys if no keybindings provided', () => {
    stateService.keyboardShortcuts$ = NEVER;

    component.ngOnInit();

    expect(toolHotkeyService.addOrReplaceHotkey).not.toHaveBeenCalled();
  });

  it('should call activateTool() when component is readOnly but tool command is included in readOnlyExceptCommands input parameter', () => {
    (toolHotkeyService.getHotkeyBindingFromTool as jasmine.Spy).and.callFake(((tool, keybindings) => {
      return keybindings[tool.hotkey];
    }) as ToolHotkeyService['getHotkeyBindingFromTool']);
    const keyboardShortcuts = {
      [KEY_BINDING_ACTION.nextDrawing]: 'nextDrawing',
    } as KeyboardShortcuts;
    stateService.keyboardShortcuts$ = of(keyboardShortcuts);

    const nextDrawingTool = {
      id: 'nextDrawing',
      type: TOOL_TYPE.drawing,
      category: TOOL_CATEGORY.drawing,
      command: COMMAND.nextDrawing,
      executeImmediately: true,
      name: 'Next Drawing',
      enabled: true,
      invisible: true,
      hotkey: KEY_BINDING_ACTION.nextDrawing,
    };

    component.tools = [nextDrawingTool];
    component.readOnly = true;
    component.readOnlyExceptCommands = [COMMAND.nextDrawing];

    component.ngOnInit();

    const nextDrawingHotKey = (toolHotkeyService.addOrReplaceHotkey as jasmine.Spy).calls.mostRecent()
      .args[0] as Hotkey;
    nextDrawingHotKey.callback({} as KeyboardEvent, '');

    expect(component.activateTool).toHaveBeenCalledOnceWith(nextDrawingTool);
  });

  describe('activateTool()', () => {
    describe('toggle tool', () => {
      it('should build active tool and emit', () => {
        const mockCommand: CanvasCommand = {
          type: TOOL_TYPE.toggle,
          category: TOOL_CATEGORY.commands,
          state: false, // gets toggled to true
          name: 'name',
          id: 'aaa',
        };
        const mockActiveTool: CanvasCommand = { ...mockCommand, state: false, name: 'name' };

        component.activateTool(mockCommand);

        expect(component.toolSelectedEvent.emit).toHaveBeenCalledWith(mockActiveTool);
      });

      it('should blur tool button', () => {
        const mockCommand: CanvasCommand = {
          type: TOOL_TYPE.toggle,
          category: TOOL_CATEGORY.commands,
          state: false, // gets toggled to true
          name: 'name',
          id: 'aaa',
        };
        const toolButton = { blur() {} } as HTMLElement;
        spyOn(document, 'getElementById').and.returnValue(toolButton);
        spyOn(toolButton, 'blur');

        component.activateTool(mockCommand);

        expect(toolButton.blur).toHaveBeenCalled();
      });

      it('should not blur tool button because tool button does not exist', () => {
        const mockCommand: CanvasCommand = {
          type: TOOL_TYPE.toggle,
          category: TOOL_CATEGORY.commands,
          state: false, // gets toggled to true
          name: 'name',
          id: 'aaa',
        };

        const toolButton = { blur() {} } as HTMLElement;
        spyOn(document, 'getElementById').and.returnValue(undefined);
        spyOn(toolButton, 'blur');

        component.activateTool(mockCommand);

        expect(toolButton.blur).not.toHaveBeenCalled();
      });
    });

    describe('other tool', () => {
      it('should set local ID and emit', () => {
        const mockCommand: CanvasCommand = {
          type: TOOL_TYPE.annotation,
          category: TOOL_CATEGORY.commands,
          id: 'bbb',
        };

        component.activateTool(mockCommand);
        expect(component.toolSelectedEvent.emit).toHaveBeenCalledWith({ ...mockCommand });
      });
    });
  });

  describe('onChanges', () => {
    it('should set tools using filterTools() if there is a filter', () => {
      component.filter = TOOL_CATEGORY.annotations;

      component.ngOnChanges();

      expect(component.tools.length).toBe(2);
      expect(component.tools[0].id).toBe('3');
      expect(component.filterTools).toHaveBeenCalledWith(TOOL_CATEGORY.annotations);
    });
  });

  describe('ngOnDestroy', () => {
    it('should unbind the hotkeys for each tool that defines a hotkey', () => {
      const hotkey1 = new Hotkey('', () => true, undefined, 'test-tool-1');
      const hotkey2 = new Hotkey('', () => true, undefined, 'test-tool-2');
      const hotkey3 = new Hotkey('', () => true, undefined, 'test-tool-3');
      hotkeysService.hotkeys = [hotkey1, hotkey2, hotkey3];
      component.tools = [
        {
          category: TOOL_CATEGORY.annotations,
          type: TOOL_TYPE.annotation,
          name: 'test-tool-1',
          hotkey: KEY_BINDING_ACTION.addToRun,
        },
        {
          category: TOOL_CATEGORY.annotations,
          type: TOOL_TYPE.annotation,
          name: 'test-tool-2',
          hotkeysCombo: [KEY_BINDING_ACTION.disconnect, KEY_BINDING_ACTION.uncount],
        },
        {
          category: TOOL_CATEGORY.annotations,
          type: TOOL_TYPE.annotation,
          name: 'test-tool-3',
        },
      ];

      component.ngOnDestroy();

      expect(hotkeysService.remove).toHaveBeenCalledWith(hotkey1);
      expect(hotkeysService.remove).toHaveBeenCalledWith(hotkey2);
      expect(hotkeysService.remove).not.toHaveBeenCalledWith(hotkey3);
    });
  });
});
