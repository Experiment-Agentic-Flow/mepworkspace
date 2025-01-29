import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  COMMAND,
  CanvasCommand,
  TOOL_CATEGORY,
  TOOL_TYPE,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { Hotkey, HotkeyModule, HotkeysService } from 'angular2-hotkeys';
import { DxTooltipModule } from 'devextreme-angular';
import { MockService } from 'ng-mocks';
import { NEVER } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ToolHotkeyService } from '../../services/tool-hotkey.service';
import { CanvasToolbarComponent } from './canvas-toolbar.component';

describe('CanvasToolbarComponent', () => {
  let component: CanvasToolbarComponent;
  let fixture: ComponentFixture<CanvasToolbarComponent>;
  let hotkeysService: HotkeysService;
  let stateService: StateService;
  let toolHotkeyService: ToolHotkeyService;

  beforeEach(async () => {
    hotkeysService = MockService(HotkeysService, {
      hotkeys: [{ description: 'Show / hide this help menu' } as Hotkey],
    });
    spyOnAllFunctions(hotkeysService);

    stateService = MockService(StateService);
    stateService.keyboardShortcuts$ = NEVER;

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
    ];

    jest.spyOn(component.toolSelectedEvent, 'emit').mockImplementation(() => {});
    jest.spyOn(component, 'activateTool');
    jest.spyOn(window.console, 'log').mockImplementation(() => {});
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

  describe('activateTool()', () => {
    describe('toggle tool', () => {
      it('should build active tool and emit', () => {
        const mockCommand: CanvasCommand = {
          type: TOOL_TYPE.debug,
          category: TOOL_CATEGORY.debug,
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
          type: TOOL_TYPE.debug,
          category: TOOL_CATEGORY.debug,
          state: false, // gets toggled to true
          name: 'name',
          id: 'aaa',
        };
        const toolButton = { blur() {} } as HTMLElement;
        jest.spyOn(document, 'getElementById').mockReturnValue(toolButton);
        jest.spyOn(toolButton, 'blur').mockImplementation(() => {});

        component.activateTool(mockCommand);

        expect(toolButton.blur).toHaveBeenCalled();
      });

      it('should not blur tool button because tool button does not exist', () => {
        const mockCommand: CanvasCommand = {
          type: TOOL_TYPE.debug,
          category: TOOL_CATEGORY.debug,
          state: false, // gets toggled to true
          name: 'name',
          id: 'aaa',
        };

        const toolButton = { blur() {} } as HTMLElement;
        jest.spyOn(document, 'getElementById').mockReturnValue(undefined);
        jest.spyOn(toolButton, 'blur').mockImplementation(() => {});

        component.activateTool(mockCommand);

        expect(toolButton.blur).not.toHaveBeenCalled();
      });
    });

    describe('other tool', () => {
      it('should set local ID and emit', () => {
        const mockCommand: CanvasCommand = {
          type: TOOL_TYPE.debug,
          category: TOOL_CATEGORY.debug,
          id: 'bbb',
        };

        component.activateTool(mockCommand);
        expect(component.toolSelectedEvent.emit).toHaveBeenCalledWith({ ...mockCommand });
      });
    });
  });
});
