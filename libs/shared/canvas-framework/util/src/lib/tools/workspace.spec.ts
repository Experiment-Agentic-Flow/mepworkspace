import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import Constants from '../config/constants';
import Utilities from '../core/utilities';
import WorkspaceTool from './workspace';

describe('WorkspaceTool', () => {
  class BaseWorkspaceTool extends WorkspaceTool {
    isActive(): boolean {
      return false;
    }
    protected getDefaultOptions() {
      return {};
    }
  }

  let canvas: fabric.Canvas;
  beforeEach(() => {
    canvas = FabricCanvasMock.getCanvas();
    spyOn(Utilities, 'resetActiveTool');
  });

  describe('endWorkspaceRun()', () => {
    class TestTool extends BaseWorkspaceTool {
      testEndRun(obj?) {
        this.endWorkspaceRun(obj);
      }
    }

    it('should reset tool state', () => {
      const tool = new TestTool();
      tool.initialize(canvas);

      tool.testEndRun();

      expect(Utilities.resetActiveTool).toHaveBeenCalled();
    });

    it('fire "custom:newObjectAdded"', () => {
      const tool = new TestTool();
      tool.initialize(canvas);
      const workspace = { id: 'workspaceId' };

      tool.testEndRun(workspace);

      expect(canvas.fire).toHaveBeenCalledWith(Constants.EVENTS.newObjectAdded, workspace);
    });
  });
});
