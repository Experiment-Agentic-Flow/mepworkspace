import { TestBed } from '@angular/core/testing';
import { COMMAND } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { CanvasCommandBuilder } from './canvas-command.builder';

describe('CanvasCommandBuilder', () => {
  let canvasCommandBuilder: CanvasCommandBuilder;

  beforeEach(() => {
    canvasCommandBuilder = TestBed.inject(CanvasCommandBuilder);
  });

  describe('buildSimpleCommand', () => {
    it('should return a command', () => {
      const command = canvasCommandBuilder.buildSimpleCommand(COMMAND.resetActiveTool, null);
      expect(command).toBeDefined();
    });
  });
});
