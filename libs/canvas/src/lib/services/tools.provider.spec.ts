import { TestBed } from '@angular/core/testing';
import { COMMAND } from '@hcworkspace/data-models/estimate-models';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { ToolsProvider } from './tools.provider';

describe('ToolsProvider', () => {
  let toolsProvider: ToolsProvider;
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [ToolsProvider],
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
      expect(canvasCommand.command).toEqual(COMMAND.togglePolar)
    });
  });
});
