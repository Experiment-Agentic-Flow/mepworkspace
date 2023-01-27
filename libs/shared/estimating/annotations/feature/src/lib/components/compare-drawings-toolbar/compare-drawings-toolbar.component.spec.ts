import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ToolHotkeyService, ToolsProvider, ToolsService } from '@hcworkspace/shared/canvas-framework/feature';
import { CanvasCommand, COMMAND, TOOL_CATEGORY, TOOL_TYPE } from '@hcworkspace/shared/canvas-framework/model';
import { ManualAlignStep } from '@hcworkspace/shared/estimating/annotations/model';
import { KeyboardShortcuts, KEY_BINDING_ACTION } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { TranslocoEvents, TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { Hotkey, HotkeysService } from 'angular2-hotkeys';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { CompareDrawingsToolbarComponent } from './compare-drawings-toolbar.component';

describe('CompareDrawingsToolbarComponent', () => {
  let component: CompareDrawingsToolbarComponent;
  let fixture: ComponentFixture<CompareDrawingsToolbarComponent>;
  let toolsProvider: ToolsProvider;
  let stateService: StateService;
  let toolsService: ToolsService;
  let toolHotkeyService: ToolHotkeyService;
  let translocoService: TranslocoService;
  let hotkeysService: HotkeysService;

  const keyboardShortcuts = {
    [KEY_BINDING_ACTION.undo]: 'u',
  } as KeyboardShortcuts;

  beforeEach(async () => {
    toolsService = MockService(ToolsService);
    stateService = <any>{
      keyboardShortcuts$: of(keyboardShortcuts)
    };
   
    toolsProvider = <any>{
      get undo(): CanvasCommand {
        return {
          id: 'undo',
          type: TOOL_TYPE.simple,
          category: TOOL_CATEGORY.modes,
          command: COMMAND.undo,
          executeImmediately: true,
          name: 'undo',
          enabled: true,
          active: false,
          state: false,
          invisible: true,
          hotkey: KEY_BINDING_ACTION.undo,
        };
      }
    }

    toolHotkeyService = MockService(ToolHotkeyService);
    spyOnAllFunctions(toolHotkeyService);

    translocoService = MockService(TranslocoService);
    
    hotkeysService = MockService(HotkeysService, {
      hotkeys: [{ description: 'Show / hide this help menu' } as Hotkey]
    });
    spyOnAllFunctions(hotkeysService);


    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.forRoot()],
      declarations: [CompareDrawingsToolbarComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ToolsService, useFactory: () => toolsService },
        { provide: HotkeysService, useValue: hotkeysService },
        { provide: StateService, useFactory: () => stateService },
        { provide: ToolHotkeyService, useFactory: () =>  toolHotkeyService},
        { provide: ToolsProvider, useFactory: () =>  toolsProvider},
      ],
    }).compileComponents();

  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    it('should set the tools collection', () => {
      expect(component.tools).toEqual([toolsProvider.undo]);
    });
  });


  describe('ngOnInit', () => {
    it('should populate the names of the drawings to be compared', () => {
      component.originalDrawingName = 'original';
      component.revisedDrawingName = 'revised';
      const expected = 'original vs. revised';

      component.ngOnInit();
      fixture.detectChanges();
      const drawings = fixture.debugElement.nativeElement.querySelector('p');

      expect(drawings.textContent).toContain(expected);
      expect(component.drawingNamesText).toBe(expected);
    });

    it('should call bindKeys passing in the tools to bind and the keys to bind them to', () => {
      spyOn(component,"bindKeys").and.returnValue();

      component.ngOnInit();
     

      expect(component.bindKeys).toHaveBeenCalledWith(component.tools,{
        [KEY_BINDING_ACTION.undo]: 'u',
      });
    });
  });

  describe('activateTool', () => {
    it('should emit the active tool', () => {
      spyOn(component.toolSelectedEvent,"emit");
      const tool = {
          id: 'undo',
          type: TOOL_TYPE.simple,
          category: TOOL_CATEGORY.modes,
          command: COMMAND.undo,
          executeImmediately: true,
          name: 'undo',
          enabled: true,
          active: false,
          state: false,
          invisible: true,
          hotkey: KEY_BINDING_ACTION.undo,
      };

      component.activateTool(tool);

      expect(component.toolSelectedEvent.emit).toHaveBeenCalledWith(tool);
    });
  });

  describe('bindKeys', () => {
    it(`should translate the first hotkey description if it is 'Show / hide this help menu'`, () => {
      const hotkeyService: HotkeysService = TestBed.inject(HotkeysService);
      hotkeyService.hotkeys = [{ description: 'Show / hide this help menu' } as Hotkey];
      const tools = [{
        id: 'undo',
        type: TOOL_TYPE.simple,
        category: TOOL_CATEGORY.modes,
        command: COMMAND.undo,
        executeImmediately: true,
        name: 'undo',
        enabled: true,
        active: false,
        state: false,
        invisible: true,
        hotkey: KEY_BINDING_ACTION.undo,
      }];
      const keyboardShortcuts = {
        [KEY_BINDING_ACTION.undo]: 'u',
      } as KeyboardShortcuts;

      component.bindKeys(tools,keyboardShortcuts);

      expect(hotkeyService.hotkeys[0].description).toContain('takeoff.footer.showOrHideHelpMenu');
    });

    it(`should bind the tool to its hot key`, () => {
      (toolHotkeyService.getHotkeyBindingFromTool as jasmine.Spy).and.callFake(((tool, keybindings) => {
        return keybindings[tool.hotkey];
      }) as ToolHotkeyService['getHotkeyBindingFromTool']);
      const keyboardShortcuts = {
        [KEY_BINDING_ACTION.undo]: 'u',
      } as KeyboardShortcuts;

      const undoTool = {
        id: 'undo',
        type: TOOL_TYPE.simple,
        category: TOOL_CATEGORY.modes,
        command: COMMAND.undo,
        executeImmediately: true,
        name: 'undo',
        enabled: true,
        active: false,
        state: false,
        invisible: true,
        hotkey: KEY_BINDING_ACTION.undo,
      }
      const tools = [undoTool];
      const hotkeyAddCalls = (toolHotkeyService.addOrReplaceHotkey as jasmine.Spy).calls.all();
      spyOn(component, 'activateTool');

      component.bindKeys(tools,keyboardShortcuts);

      const selectHotkey = hotkeyAddCalls[0].args[0] as Hotkey;
      selectHotkey.callback({} as KeyboardEvent, '');

      expect(hotkeyAddCalls.length).toBe(1);
      expect(component.activateTool).toHaveBeenCalledWith(undoTool);
      expect(selectHotkey.combo).toEqual([keyboardShortcuts[KEY_BINDING_ACTION.undo]]);
      expect(selectHotkey.description).toEqual((undoTool as CanvasCommand).name);
    });

    it('should not try to bind if keybinding is not provided', () => {
      (toolHotkeyService.getHotkeyBindingFromTool as jasmine.Spy).and.callFake(((tool, keybindings) => {
        return keybindings[tool.hotkey];
      }) as ToolHotkeyService['getHotkeyBindingFromTool']);
      const keyboardShortcuts = {
        [KEY_BINDING_ACTION.select]: 's',
        // will not provide [KEY_BINDING_ACTION.undo]: 'u',
      } as KeyboardShortcuts;
      const undoTool = {
        id: 'undo',
        type: TOOL_TYPE.simple,
        category: TOOL_CATEGORY.modes,
        command: COMMAND.undo,
        executeImmediately: true,
        name: 'undo',
        enabled: true,
        active: false,
        state: false,
        invisible: true,
        hotkey: KEY_BINDING_ACTION.undo,
      }
      const tools = [undoTool];
      const hotkeyAddCalls = (toolHotkeyService.addOrReplaceHotkey as jasmine.Spy).calls.all();

      component.bindKeys(tools,keyboardShortcuts);
      
      expect(hotkeyAddCalls.length).toBe(0); 
    });
  });

  describe('onCancel()', () => {
    it('should cancel drawing compare if not performing manual alignment', () => {
      spyOn(component.cancelDrawingCompareMode, 'emit');
      component.isInManualAlignMode = false;
      component.onCancel();
      expect(component.cancelDrawingCompareMode.emit).toHaveBeenCalled();
    });

    it('should cancel manual alignment mode if performing manual alignment', () => {
      spyOn(component.manualAlignCancel, 'emit');
      component.isInManualAlignMode = true;
      component.onCancel();
      expect(component.manualAlignCancel.emit).toHaveBeenCalled();
    });
  });

  it('should activate manual align mode on click of manual align button', () => {
    spyOn(component.activateManualAlignMode, 'emit');
    component.beginManualAlignment();
    expect(component.activateManualAlignMode.emit).toHaveBeenCalled();
  });

  it('should emit manualAlignNext event when Next button clicked while in manual align mode', () => {
    spyOn(component.manualAlignNext, 'emit');
    component.onManualAlignNext();
    expect(component.manualAlignNext.emit).toHaveBeenCalled();
  });

  it('should NOT show the left-hand drawing 1 name when not manually aligning', () => {
    const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
    const component = fixture.componentInstance;

    component.isInManualAlignMode = false;
    component.manualAlignStep = ManualAlignStep.step1;
    fixture.detectChanges();

    const element = fixture.debugElement.query(By.css('#drawing1Div'));
    expect(element).toBeFalsy();
  });

  it('should NOT show the left-hand drawing 2 name when not manually aligning', () => {
    const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
    const component = fixture.componentInstance;

    component.isInManualAlignMode = false;
    component.manualAlignStep = ManualAlignStep.step2;
    fixture.detectChanges();

    const element = fixture.debugElement.query(By.css('#drawing2Div'));
    expect(element).toBeFalsy();
  });

  it('should show the left-hand drawing 1 name when on manual align step 1', () => {
    const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
    const component = fixture.componentInstance;

    component.isInManualAlignMode = true;
    component.manualAlignStep = ManualAlignStep.step1;
    fixture.detectChanges();

    const element = fixture.debugElement.query(By.css('#drawing1Div'));
    expect(element).toBeTruthy();
  });

  it('should show the left-hand drawing 2 name when on manual align step 2', () => {
    const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
    const component = fixture.componentInstance;

    component.isInManualAlignMode = true;
    component.manualAlignStep = ManualAlignStep.step2;
    fixture.detectChanges();

    const element = fixture.debugElement.query(By.css('#drawing2Div'));
    expect(element).toBeTruthy();
  });

  describe('onExit', () => {
    it('should emit cancelDrawingCompareMode', () => {
      spyOn(component.cancelDrawingCompareMode, 'emit');

      component.onExit();

      expect(component.cancelDrawingCompareMode.emit).toHaveBeenCalled();
    });
  });

  describe('onSaveOverlay', () => {
    it('should emit saveOverlay', () => {
      spyOn(component.saveOverlay, 'emit');

      component.onSaveOverlay();

      expect(component.saveOverlay.emit).toHaveBeenCalled();
    });
  });

  describe('onCopyAllAnnotations', () => {
    it('should emit copyAllAnnotations', () => {
      spyOn(component.copyAllAnnotations, 'emit');
      component.onCopyAllAnnotations();
      expect(component.copyAllAnnotations.emit).toHaveBeenCalled();
    });
  });

  describe('cancel Button', () => {
    it('should show the cancel button if saveOverlays is not enabled when not in manual align mode', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = false;
      component.saveOverlaysEnabled = false;

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#cancelButton'));
      expect(element).toBeTruthy();
    });

    it('should not show the cancel button if saveOverlays is enabled when not in manual align mode', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = false;
      component.saveOverlaysEnabled = true;

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#cancelButton'));
      expect(element).toBeFalsy();
    });

    it('should show the cancel button if in manual align mode', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = true;
      component.saveOverlaysEnabled = true;

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#cancelButton'));
      expect(element).toBeTruthy();
    });
  });

  describe('exit Button', () => {
    it('should show the exit button if saveOverlays is enabled when not in manual align mode', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = false;
      component.saveOverlaysEnabled = true;

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#exitButton'));
      expect(element).toBeTruthy();
    });

    it('should not show the exit button if saveOverlays is not enabled', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = false;
      component.saveOverlaysEnabled = false;

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#exitButton'));
      expect(element).toBeFalsy();
    });

    it('should not show the exit button if saveOverlays is enabled when in manual align mode', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = true;
      component.saveOverlaysEnabled = true;

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#exitButton'));
      expect(element).toBeFalsy();
    });
  });

  describe('save overlay drawing names text', () => {
    it('should show the text on the left side of the screen if saveOverlays is enabled when not in manual align mode', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = false;
      component.saveOverlaysEnabled = true;
      component.drawingNamesText = 'Test Text';

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#saveOverlayDrawingNamesText'));
      expect(element).toBeTruthy();
    });

    it('should not show the text on the left side of the screen if saveOverlays is not enabled', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = false;
      component.saveOverlaysEnabled = false;
      component.drawingNamesText = 'Test Text';

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#saveOverlayDrawingNamesText'));
      expect(element).toBeFalsy();
    });

    it('should not show the text on the left side of the screen if saveOverlays is enabled when in manual align mode', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = true;
      component.saveOverlaysEnabled = true;
      component.drawingNamesText = 'Test Text';

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#saveOverlayDrawingNamesText'));
      expect(element).toBeFalsy();
    });
  });

  describe('manual align Button', () => {
    it('should not show the manualAlign button if in manual align mode', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = true;
      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#manualAlignButton'));
      expect(element).toBeFalsy();
    });

    it('should show the manualAlign button in dark gray if saveOverlays is enabled when not in manual align mode', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = false;
      component.saveOverlaysEnabled = true;

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#manualAlignButton'));
      expect(element).toBeTruthy();
      expect(element.classes['tertiary-color']).toBeTruthy();
      expect(element.classes['secondary-color']).toBeFalsy();
    });

    it('should show the manualAlign button in light gray if saveOverlays is not enabled when not in manual align mode', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = false;
      component.saveOverlaysEnabled = false;

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#manualAlignButton'));
      expect(element).toBeTruthy();
      expect(element.classes['tertiary-color']).toBeFalsy();
      expect(element.classes['secondary-color']).toBeTruthy();
    });
  });

  describe('saveOverlayButton', () => {
    it('should show the saveOverlay button if saveOverlays is enabled when not in manual align mode', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = false;
      component.saveOverlaysEnabled = true;

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#saveOverlayButton'));
      expect(element).toBeTruthy();
    });

    it('should not show the saveOverlay button if saveOverlays is not enabled', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = false;
      component.saveOverlaysEnabled = false;

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#saveOverlayButton'));
      expect(element).toBeFalsy();
    });

    it('should not show the saveOverlay button if saveOverlays is enabled when in manual align mode', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = true;
      component.saveOverlaysEnabled = true;

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#saveOverlayButton'));
      expect(element).toBeFalsy();
    });
  });

  describe('drawing names text', () => {
    it('should show the text on the right side of the screen if saveOverlays is not enabled when not in manual align mode', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = false;
      component.saveOverlaysEnabled = false;
      component.drawingNamesText = 'Test Text';

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#drawingNamesText'));
      expect(element).toBeTruthy();
    });

    it('should not show the text on the right side of the screen if saveOverlays is enabled', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = false;
      component.saveOverlaysEnabled = true;
      component.drawingNamesText = 'Test Text';

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#drawingNamesText'));
      expect(element).toBeFalsy();
    });

    it('should not show the text on the right side of the screen if saveOverlays is not enabled when in manual align mode', () => {
      const fixture = TestBed.createComponent(CompareDrawingsToolbarComponent);
      const component = fixture.componentInstance;
      component.isInManualAlignMode = true;
      component.saveOverlaysEnabled = false;
      component.drawingNamesText = 'Test Text';

      fixture.detectChanges();

      const element = fixture.debugElement.query(By.css('#drawingNamesText'));
      expect(element).toBeFalsy();
    });
  });

  describe('ngOnDestroy()', () => {
    it('should unbind the hotkeys for each tool that defines a hotkey', () => {
      const hotkey1 = new Hotkey('', () => true, undefined, 'test-tool-1');
      const hotkey2 = new Hotkey('', () => true, undefined, 'test-tool-2');
      const hotkey3 = new Hotkey('', () => true, undefined, 'test-tool-3');
      hotkeysService.hotkeys = [hotkey1, hotkey2, hotkey3];
      component.tools = [
        {
          category: TOOL_CATEGORY.modes,
          type: TOOL_TYPE.simple,
          name: 'test-tool-1',
          hotkey: KEY_BINDING_ACTION.undo,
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
