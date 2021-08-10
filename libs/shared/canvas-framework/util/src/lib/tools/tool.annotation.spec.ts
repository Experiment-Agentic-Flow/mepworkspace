import Utilities from '../core/utilities';
import { AnnotationTool } from './tool.annotation';

describe('AnnotationTool', () => {
  class BaseTestTool extends AnnotationTool {
    isActive(): boolean {
      return false;
    }
    protected getDefaultOptions() {
      return {};
    }
  }

  beforeEach(() => {
    spyOn(Utilities, 'resetActiveTool');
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

    const tool = new TestTool();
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

      const tool = new TestTool();
      expect(tool.resetDirtyOptions()).toEqual({ foo: 'bar' });
    });

    it('should reset active tool', () => {
      class TestTool extends BaseTestTool {
        reset() {
          this.resetToolState();
        }
      }

      const tool = new TestTool();
      tool.reset();
      expect(Utilities.resetActiveTool).toHaveBeenCalled();
    });
  });

  describe('initialize()', () => {
    it('should set tool.canvas to given canvas', () => {
      class TestTool extends BaseTestTool {
        getCanvas() {
          return this.canvas;
        }
      }

      const tool = new TestTool();
      const canvas = { id: 'helloIAmACanvas' } as any;

      tool.initialize(canvas);

      expect(tool.getCanvas()).toBe(canvas);
    });
  });
});
