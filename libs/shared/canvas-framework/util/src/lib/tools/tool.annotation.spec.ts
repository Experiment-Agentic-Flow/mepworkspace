import { MockService } from 'ng-mocks';
import ActiveMode from '../+state/active-mode';
import { MODES } from '../config/constants';
import Utilities from '../core/utilities';
import { AnnotationTool } from './tool.annotation';

describe('AnnotationTool', () => {
  class BaseTestTool extends AnnotationTool {
    protected getDefaultOptions() {
      return {};
    }
  }

  let utilities: Utilities;

  beforeEach(() => {
    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);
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

    const tool = new TestTool(utilities);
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

      const tool = new TestTool(utilities);
      expect(tool.resetDirtyOptions()).toEqual({ foo: 'bar' });
    });

    it('should reset active tool', () => {
      class TestTool extends BaseTestTool {
        reset() {
          this.resetToolState();
        }
      }

      const tool = new TestTool(utilities);
      tool.reset();
      expect(utilities.resetActiveTool).toHaveBeenCalled();
    });
  });

  describe('initialize()', () => {
    it('should set tool.canvas to given canvas', () => {
      class TestTool extends BaseTestTool {
        getCanvas() {
          return this.canvas;
        }
      }

      const tool = new TestTool(utilities);
      const canvas = { id: 'helloIAmACanvas' } as any;

      tool.initialize(canvas);

      expect(tool.getCanvas()).toBe(canvas);
    });
  });

  describe('isActive', () => {
    it('should return true if isPanning is false and active mode is not pan', () => {
      ActiveMode.isPanning = false;
      ActiveMode.mode.name = MODES.select;
      const tool = new BaseTestTool(utilities);

      expect(tool.isActive()).toBeTruthy();
    });

    it('should return false if isPanning is false and active mode is pan', () => {
      ActiveMode.isPanning = false;
      ActiveMode.mode.name = MODES.pan;
      const tool = new BaseTestTool(utilities);

      expect(tool.isActive()).toBeFalsy();
    });

    it('should return false if isPanning is true and active mode is not pan', () => {
      ActiveMode.isPanning = true;
      ActiveMode.mode.name = MODES.select;
      const tool = new BaseTestTool(utilities);

      expect(tool.isActive()).toBeFalsy();
    });

    it('should return false if isPanning is true and active mode is pan', () => {
      ActiveMode.isPanning = true;
      ActiveMode.mode.name = MODES.pan;
      const tool = new BaseTestTool(utilities);

      expect(tool.isActive()).toBeFalsy();
    });
  });
});
