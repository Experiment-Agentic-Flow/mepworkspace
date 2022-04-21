import { TestBed } from '@angular/core/testing';
import { CANVAS_OBJECT_GROUP_TYPE } from '@hcworkspace/data-models/estimate-models';
import { ToolsProvider } from './tools.provider';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TOOLS } from '@hcworkspace/shared/canvas-framework/util';
import { COMMAND, TOOL_CATEGORY, TOOL_TYPE } from '@hcworkspace/shared/canvas-framework/model';

describe('ToolsProvider', () => {
  let toolsProvider: ToolsProvider;
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [ToolsProvider, { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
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
        active: false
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

});
