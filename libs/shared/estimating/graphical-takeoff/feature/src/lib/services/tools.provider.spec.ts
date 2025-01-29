import { TestBed } from '@angular/core/testing';
import { COMMAND } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { ToolsProvider } from './tools.provider';

describe('ToolsProvider', () => {
  let toolsProvider: ToolsProvider;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ToolsProvider],
    });

    toolsProvider = TestBed.inject(ToolsProvider);
  });

  describe('debugTool', () => {
    it('should define COMMAND.toggleDebugTools', () => {
      const canvasCommand = toolsProvider.debugTool;
      expect(canvasCommand.command).toEqual(COMMAND.toggleDebugTools);
    });
  });
});
