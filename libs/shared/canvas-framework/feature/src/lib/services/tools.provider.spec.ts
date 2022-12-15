import { TestBed } from '@angular/core/testing';
import {
  CANVAS_OBJECT_GROUP_TYPE,
  COMMAND,
  TOOL_CATEGORY,
  TOOL_TYPE
} from '@hcworkspace/shared/canvas-framework/model';
import { KEY_BINDING_ACTION } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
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
      imports: [TranslocoTestingModule],
      providers: [
        ToolsProvider,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useFactory: () => stateService },
      ],
    });

    toolsProvider = TestBed.inject(ToolsProvider);
  });

  describe('rectangleWorkspace', () => {
    it('should define a style label', () => {
      const tool = toolsProvider.rectangleWorkspace;
      expect(tool.tool.style.label).toBeTruthy();
    });
  });

  describe('polygonWorkspace', () => {
    it('should define a style label', () => {
      const tool = toolsProvider.polygonWorkspace;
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

  describe('searchResults', () => {
    it('should get search results command', () => {
      const command = toolsProvider.searchResults;
      expect(command).toEqual({
        id: 'canvasToolSearchResults',
        type: TOOL_TYPE.annotation,
        command: COMMAND.drawAnnotation,
        category: TOOL_CATEGORY.annotations,
        executeImmediately: false,
        name: 'en.takeoff.footer.searchResults',
        tool: {
          name: CANVAS_OBJECT_GROUP_TYPE.searchResults,
          isAddition: false,
          groupId: '',
        },
      });
    });
  });

  describe('linkedView', () => {
    it('should get linked view command', () => {
      const canvasCommand = toolsProvider.linkedView;

      expect(canvasCommand).toEqual({
        id: 'canvasLinkedView',
        type: TOOL_TYPE.annotation,
        command: COMMAND.drawAnnotation,
        category: TOOL_CATEGORY.annotations,
        executeImmediately: true,
        name: 'en.takeoff.footer.linkedView',
        tool: {
          name: CANVAS_OBJECT_GROUP_TYPE.linkedView,
          pointStyleSVG: '/assets/estimation/images/play2.svg',
        },
        cssIcon: 'ticons ticons-link',
        enabled: true,
        active: false,
      });
    });
  });

  describe('linkedPointGroup', () => {
    it('should use existing pointGroup tool and draw annotations', () => {
      const canvasCommand = toolsProvider.linkedPointGroup;
      expect(canvasCommand.command).toEqual(COMMAND.drawAnnotation);
      expect(canvasCommand.tool.name).toEqual(CANVAS_OBJECT_GROUP_TYPE.pointGroup);
    });
  });

  describe('linkedConnectedLine', () => {
    it('should use existing connectedLine tool and draw annotations', () => {
      const canvasCommand = toolsProvider.linkedConnectedLine;
      expect(canvasCommand.command).toEqual(COMMAND.drawAnnotation);
      expect(canvasCommand.tool.name).toEqual(CANVAS_OBJECT_GROUP_TYPE.connectedLine);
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
      expect(canvasCommand.cssIcon).toEqual('ticons ticons-eye_visibility_off');
      expect(canvasCommand.offCssIcon).toEqual('ticons ticons-eye_visibility');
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

  describe('render PDF on canvas', () => {
    it('should define COMMAND.renderPDFOnCanvas', () => {
      const canvasCommand = toolsProvider.renderPDFOnCanvas;
      expect(canvasCommand.id).toEqual('renderPDFOnCanvas');
      expect(canvasCommand.type).toEqual(TOOL_TYPE.toggle);
      expect(canvasCommand.command).toEqual(COMMAND.renderPDFOnCanvas);
      expect(canvasCommand.category).toEqual(TOOL_CATEGORY.debug);
      expect(canvasCommand.enabled).toEqual(true);
      expect(canvasCommand.active).toEqual(false);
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
