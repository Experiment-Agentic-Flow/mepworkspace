import { TestBed } from '@angular/core/testing';
import { KEY_BINDING_ACTION } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import {
  COMMAND,
  CanvasCommand,
  PatternSearchTool,
  TOOL_CATEGORY,
  TOOL_TYPE,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { ToolsProvider } from './tools.provider';

describe('ToolsProvider', () => {
  let toolsProvider: ToolsProvider;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [ToolsProvider],
    });

    toolsProvider = TestBed.inject(ToolsProvider);
  });

  describe('AutoCount', () => {
    it('should define the pattern search tool source as the id of the tool', () => {
      const tool = toolsProvider.autoCountSearch;
      expect((tool.tool as PatternSearchTool).source).toEqual(tool.id);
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
});
