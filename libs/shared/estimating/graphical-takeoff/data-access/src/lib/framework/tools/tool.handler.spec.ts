import { signal } from '@angular/core';
import { CancelRunData } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import ActiveMode from '../+state/active-mode';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import { CanvasToolHandler } from './tool.handler';

describe('CanvasToolHandler', () => {
  class BaseTestTool extends CanvasToolHandler {
    cancelRun(args: { isExternal?: boolean }): CancelRunData {
      return {};
    }
    protected getDefaultOptions() {
      return {};
    }
  }

  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;

  beforeEach(() => {
    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasMode() {
        return signal(MODES.select);
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);
  });

  it('should set default options initially', () => {
    class TestTool extends BaseTestTool {
      getDefaultOptions() {
        return { foo: 'bar' };
      }
      getOptions() {
        return this.options;
      }
    }

    const tool = new TestTool(sharedGraphicalTakeoffFacade);
    expect(tool.getOptions()).toEqual({ foo: 'bar' });
  });

  describe('resetToolState()', () => {
    it('should reset options', () => {
      class TestTool extends BaseTestTool {
        getDefaultOptions() {
          return { foo: 'bar' };
        }
        resetDirtyOptions() {
          this.options = { foo: 'notbar' };
          this.resetToolState();
          return this.options;
        }
      }

      const tool = new TestTool(sharedGraphicalTakeoffFacade);
      expect(tool.resetDirtyOptions()).toEqual({ foo: 'bar' });
    });

    it('should reset active tool', () => {
      class TestTool extends BaseTestTool {
        reset() {
          this.resetToolState();
        }
      }

      const tool = new TestTool(sharedGraphicalTakeoffFacade);
      tool.reset();
      expect(sharedGraphicalTakeoffFacade.resetActiveTool).toHaveBeenCalled();
    });
  });

  describe('initialize()', () => {
    it('should set tool.canvas to given canvas', () => {
      class TestTool extends BaseTestTool {
        getCanvas() {
          return this.canvas;
        }
      }

      const tool = new TestTool(sharedGraphicalTakeoffFacade);
      const canvas = { id: 'helloIAmACanvas' } as any;

      tool.initialize(canvas);

      expect(tool.getCanvas()).toBe(canvas);
    });
  });

  describe('isActive', () => {
    it('should return true if isPanning is false and active mode is not pan', () => {
      ActiveMode.isPanning = false;
      const tool = new BaseTestTool(sharedGraphicalTakeoffFacade);

      expect(tool.isActive()).toBeTruthy();
    });

    it('should return false if isPanning is false and active mode is pan', () => {
      ActiveMode.isPanning = false;
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasMode').mockReturnValue(MODES.pan);
      const tool = new BaseTestTool(sharedGraphicalTakeoffFacade);

      expect(tool.isActive()).toBeFalsy();
    });

    it('should return false if isPanning is true and active mode is not pan', () => {
      ActiveMode.isPanning = true;
      const tool = new BaseTestTool(sharedGraphicalTakeoffFacade);

      expect(tool.isActive()).toBeFalsy();
    });

    it('should return false if isPanning is true and active mode is pan', () => {
      ActiveMode.isPanning = true;
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasMode').mockReturnValue(MODES.pan);
      const tool = new BaseTestTool(sharedGraphicalTakeoffFacade);

      expect(tool.isActive()).toBeFalsy();
    });
  });
});
