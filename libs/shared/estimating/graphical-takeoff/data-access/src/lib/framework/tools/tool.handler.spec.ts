import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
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

    TestBed.configureTestingModule({
      providers: [{ provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade }],
    });
  });

  function createTool<T extends BaseTestTool>(Tool: new () => T): T {
    return TestBed.runInInjectionContext(() => new Tool());
  }

  it('should set default options initially', () => {
    class TestTool extends BaseTestTool {
      getDefaultOptions() {
        return { foo: 'bar' };
      }
      getOptions() {
        return this.options;
      }
    }

    const tool = createTool(TestTool);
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

      const tool = createTool(TestTool);
      expect(tool.resetDirtyOptions()).toEqual({ foo: 'bar' });
    });

    it('should reset active tool', () => {
      class TestTool extends BaseTestTool {
        reset() {
          this.resetToolState();
        }
      }

      const tool = createTool(TestTool);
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

      const tool = createTool(TestTool);
      const canvas = { id: 'helloIAmACanvas' } as any;

      tool.initialize(canvas);

      expect(tool.getCanvas()).toBe(canvas);
    });
  });

  describe('isActive', () => {
    it('should return true if isPanning is false and active mode is not pan', () => {
      ActiveMode.isPanning = false;
      const tool = createTool(BaseTestTool);

      expect(tool.isActive()).toBeTruthy();
    });

    it('should return false if isPanning is false and active mode is pan', () => {
      ActiveMode.isPanning = false;
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasMode').mockReturnValue(MODES.pan);
      const tool = createTool(BaseTestTool);

      expect(tool.isActive()).toBeFalsy();
    });

    it('should return false if isPanning is true and active mode is not pan', () => {
      ActiveMode.isPanning = true;
      const tool = createTool(BaseTestTool);

      expect(tool.isActive()).toBeFalsy();
    });

    it('should return false if isPanning is true and active mode is pan', () => {
      ActiveMode.isPanning = true;
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasMode').mockReturnValue(MODES.pan);
      const tool = createTool(BaseTestTool);

      expect(tool.isActive()).toBeFalsy();
    });
  });
});
