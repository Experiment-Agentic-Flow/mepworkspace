import { TestBed } from '@angular/core/testing';
import { KEY_BINDING_ACTION } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import {
  COMMAND,
  CanvasCommand,
  TOOL_CATEGORY,
  TOOL_TYPE,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { StateService } from '../application-services/state.service';
import { ToolsProvider } from './tools.provider';

describe('ToolsProvider', () => {
  let toolsProvider: ToolsProvider;
  let stateService: StateService;

  beforeEach(() => {
    stateService = <any>{
      selectNextDrawing() {},
      selectPreviousDrawing() {},
      selectPreviouslySelectedDrawing() {},
      selectNextSelectedDrawing() {},
    };
    spyOnAllFunctions(stateService);

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      providers: [
        ToolsProvider,
        { provide: StateService, useFactory: () => stateService },
      ],
    });

    toolsProvider = TestBed.inject(ToolsProvider);
  });

  describe('AutoCount', () => {
    it('should define the pattern search tool source as the id of the tool', () => {
      const tool = toolsProvider.autoCountSearch;
      expect(tool.tool.source).toEqual(tool.id);
    });
  });

  describe('Custom SymbolPoint', () => {
    it('should define the pattern search tool source as the id of the tool', () => {
      const tool = toolsProvider.customSymbolPoint;
      expect(tool.tool.source).toEqual(tool.id);
    });
  });

  describe('rectangleWorkspace', () => {
    it('should define a style label', () => {
      const tool = toolsProvider.rectangularWorkspaceAnnotation;
      expect(tool.tool.style.label).toBeTruthy();
    });
  });

  describe('polygonWorkspace', () => {
    it('should define a style label', () => {
      const tool = toolsProvider.polygonWorkspaceAnnotation;
      expect(tool.tool.style.label).toBeTruthy();
    });
  });

  describe('polar', () => {
    it('should define COMMAND.togglePolar', () => {
      const canvasCommand = toolsProvider.polar;
      expect(canvasCommand.command).toEqual(COMMAND.togglePolar);
    });
  });

  describe('pointText', () => {
    it('should define COMMAND.togglePointText', () => {
      const canvasCommand = toolsProvider.pointText;
      expect(canvasCommand.command).toEqual(COMMAND.togglePointText);
    });
  });

  describe('debugTool', () => {
    it('should define COMMAND.toggleDebugTools', () => {
      const canvasCommand = toolsProvider.debugTool;
      expect(canvasCommand.command).toEqual(COMMAND.toggleDebugTools);
    });
  });

  describe('crosshairTool', () => {
    it('should define COMMAND.toggleCrosshair', () => {
      const crosshairTool = toolsProvider.crosshair;
      expect(crosshairTool.command).toEqual(COMMAND.toggleCrosshair);
    });
  });

  describe('copy', () => {
    it('should define COMMAND.copy', () => {
      const canvasCommand = toolsProvider.copy;
      expect(canvasCommand.command).toEqual(COMMAND.copy);
    });
  });

  describe('paste', () => {
    it('should define COMMAND.paste', () => {
      const canvasCommand = toolsProvider.paste;
      expect(canvasCommand.command).toEqual(COMMAND.paste);
    });
  });

  describe('undo', () => {
    it('should define COMMANDundo', () => {
      const canvasCommand = toolsProvider.undo;
      expect(canvasCommand.command).toEqual(COMMAND.undo);
    });
  });

  describe('disconnect', () => {
    it('should define COMMAND.disconnect', () => {
      const canvasCommand = toolsProvider.disconnect;
      expect(canvasCommand.command).toEqual(COMMAND.toggleDisconnect);
    });
  });

  describe('uncount', () => {
    it('should define COMMAND.uncount', () => {
      const canvasCommand = toolsProvider.uncount;
      expect(canvasCommand.command).toEqual(COMMAND.toggleUncounted);
    });
  });

  describe('nextDrawing', () => {
    it('should call selectNextDrawing', () => {
      const canvasCommand = toolsProvider.nextDrawing;
      canvasCommand.callback();
      expect(stateService.selectNextDrawing).toHaveBeenCalledTimes(1);
    });
  });

  describe('previousDrawing', () => {
    it('should call selectPreviousDrawing', () => {
      const canvasCommand = toolsProvider.previousDrawing;
      canvasCommand.callback();
      expect(stateService.selectPreviousDrawing).toHaveBeenCalledTimes(1);
    });
  });

  describe('previouslySelectedDrawing', () => {
    it('should call selectPreviouslySelectedDrawing', () => {
      const canvasCommand = toolsProvider.previouslySelectedDrawing;
      canvasCommand.callback();
      expect(stateService.selectPreviouslySelectedDrawing).toHaveBeenCalledTimes(1);
    });
  });

  describe('nextSelectedDrawing', () => {
    it('should call selectNextSelectedDrawing', () => {
      const canvasCommand = toolsProvider.nextSelectedDrawing;
      canvasCommand.callback();
      expect(stateService.selectNextSelectedDrawing).toHaveBeenCalledTimes(1);
    });
  });

  describe('renameCurrentDrawing', () => {
    it('should define COMMAND.renameCurrentDrawing', () => {
      const canvasCommand = toolsProvider.renameCurrentDrawing;
      expect(canvasCommand.command).toEqual(COMMAND.renameCurrentDrawing);
    });
  });

  describe('manualRenameCurrentDrawing', () => {
    let canvasCommand: CanvasCommand;
    beforeEach(() => {
      canvasCommand = toolsProvider.manualRenameCurrentDrawing;
    });

    it('should define id', () => {
      expect(canvasCommand.id).toEqual('canvasManualRenameCurrentDrawing');
    });

    it('should define type', () => {
      expect(canvasCommand.type).toEqual(TOOL_TYPE.drawing);
    });

    it('should define command', () => {
      expect(canvasCommand.command).toEqual(COMMAND.manualRenameCurrentDrawing);
    });

    it('should define category', () => {
      expect(canvasCommand.category).toEqual(TOOL_CATEGORY.drawing);
    });

    it('should define executeImmediately', () => {
      expect(canvasCommand.executeImmediately).toBeTruthy();
    });

    it('should define canvas tool enabled', () => {
      expect(canvasCommand.enabled).toBeTruthy();
    });

    it('should not visible in the canvas toolbar', () => {
      expect(canvasCommand.invisible).toBeTruthy();
    });

    it('should not active in the canvas toolbar', () => {
      expect(canvasCommand.active).toBeFalsy();
    });

    it('should define keyboard shortcut', () => {
      expect(canvasCommand.hotkey).toEqual(KEY_BINDING_ACTION.renameDrawing);
    });
  });

  describe('measurementSummary', () => {
    it('should define COMMAND.measurementSummary', () => {
      const canvasCommand = toolsProvider.measurementSummary;
      expect(canvasCommand.id).toEqual('canvasMeasurementSummary');
      expect(canvasCommand.type).toEqual(TOOL_TYPE.drawing);
      expect(canvasCommand.command).toEqual(COMMAND.measurementSummary);
      expect(canvasCommand.category).toEqual(TOOL_CATEGORY.drawing);
      expect(canvasCommand.enabled).toEqual(true);
      expect(canvasCommand.active).toEqual(false);
      expect(canvasCommand.state).toEqual(false);
    });
  });

  describe('toggleAnnotations', () => {
    it('should define COMMAND.toggleAnnotations', () => {
      const canvasCommand = toolsProvider.toggleAnnotations;
      expect(canvasCommand.command).toEqual(COMMAND.toggleAnnotations);
      expect(canvasCommand.type).toEqual(TOOL_TYPE.toggle);
      expect(canvasCommand.category).toEqual(TOOL_CATEGORY.modes);
      expect(canvasCommand.svgIcon).toEqual('/assets/estimation/images/show-annotations.svg');
      expect(canvasCommand.offSvgIcon).toEqual('/assets/estimation/images/hide-annotations.svg');
    });
  });

  describe('downloadActiveDrawing', () => {
    it('should define COMMAND.downloadActiveDrawing', () => {
      const canvasCommand = toolsProvider.downloadActiveDrawing;
      expect(canvasCommand.id).toEqual('canvasDownloadActiveDrawing');
      expect(canvasCommand.type).toEqual(TOOL_TYPE.drawing);
      expect(canvasCommand.command).toEqual(COMMAND.downloadActiveDrawing);
      expect(canvasCommand.category).toEqual(TOOL_CATEGORY.drawing);
      expect(canvasCommand.enabled).toEqual(true);
      expect(canvasCommand.active).toEqual(false);
      expect(canvasCommand.state).toEqual(false);
    });
  });

  describe('addImage', () => {
    it('should define COMMAND.addImage', () => {
      const canvasCommand = toolsProvider.addImage;
      expect(canvasCommand.id).toEqual('canvasAddImage');
      expect(canvasCommand.type).toEqual(TOOL_TYPE.annotation);
      expect(canvasCommand.command).toEqual(COMMAND.addImage);
      expect(canvasCommand.category).toEqual(TOOL_CATEGORY.annotations);
      expect(canvasCommand.enabled).toEqual(true);
      expect(canvasCommand.active).toEqual(false);
      expect(canvasCommand.state).toEqual(false);
    });
  });

  describe('combineTools', () => {
    it('should return a tool that combines ids, names, commands and hotkeys', () => {
      const result = toolsProvider.combineTools([
        {
          id: 'foo',
          type: TOOL_TYPE.toggle,
          category: TOOL_CATEGORY.commands,
          name: 'The Foo',
          command: 'fooCmd' as COMMAND,
          hotkey: 'fooHotkey' as KEY_BINDING_ACTION,
        },
        {
          id: 'bar',
          type: TOOL_TYPE.toggle,
          category: TOOL_CATEGORY.commands,
          name: 'The Bar',
          command: 'barCmd' as COMMAND,
          hotkey: 'barHotkey' as KEY_BINDING_ACTION,
        },
      ]);

      expect(result.id).toEqual('combo_foo_bar');
      expect(result.name).toEqual('The Foo + The Bar');
      expect(result.command).not.toBeDefined();
      expect(result.commandsCombo).toEqual(['fooCmd' as COMMAND, 'barCmd' as COMMAND]);
      expect(result.hotkey).not.toBeDefined();
      expect(result.hotkeysCombo).toEqual(['fooHotkey' as KEY_BINDING_ACTION, 'barHotkey' as KEY_BINDING_ACTION]);
    });

    it('should return a tool that has a consistent type, category and other properties', () => {
      const result = toolsProvider.combineTools([
        {
          type: TOOL_TYPE.toggle,
          category: TOOL_CATEGORY.commands,
          invisible: true,
        },
        {
          type: TOOL_TYPE.toggle,
          category: TOOL_CATEGORY.commands,
          invisible: true,
        },
      ]);

      expect(result.type).toBe(TOOL_TYPE.toggle);
      expect(result.category).toBe(TOOL_CATEGORY.commands);
      expect(result.invisible).toBe(true);
    });
  });
});
