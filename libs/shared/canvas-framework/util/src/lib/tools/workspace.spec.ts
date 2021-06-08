import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock.spec';
import Constants from '../config/constants';
import CallbackHandler, { CreateWorkspaceCallbackData } from '../core/callback-handler';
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

    spyOn(CallbackHandler, 'invokeCreateWorskpaceCallback');

    spyOn(Utilities, 'resetActiveTool');
  });

  describe('endWorkspaceRun()', () => {
    class TestTool extends BaseWorkspaceTool {
      testEndRun(obj?) {
        this.endWorkspaceRun(obj);
      }
    }

    let subject: TestTool;
    beforeEach(() => {
      subject = new TestTool();
      subject.initialize(canvas);
    });

    it('should reset tool state', () => {
      subject.testEndRun();

      expect(Utilities.resetActiveTool).toHaveBeenCalled();
    });

    describe('create workspace callback', () => {
      it('should be invoked with given workspace', () => {
        const workspace = { id: 'workspaceId' };

        subject.testEndRun(workspace);

        expect(CallbackHandler.invokeCreateWorskpaceCallback).toHaveBeenCalled();
        const data = (CallbackHandler.invokeCreateWorskpaceCallback as jasmine.Spy).calls.mostRecent()
          .args[0] as CreateWorkspaceCallbackData;
        expect(data.workspace).toBe(workspace);
      });

      describe('saveCallback', () => {
        it('should fire "custom:newObjectAdded"', () => {
          const workspace = { id: 'workspaceId' };

          subject.testEndRun(workspace);
          const data = (CallbackHandler.invokeCreateWorskpaceCallback as jasmine.Spy).calls.mostRecent()
            .args[0] as CreateWorkspaceCallbackData;

          data.saveCallback();

          expect(canvas.fire).toHaveBeenCalledWith(Constants.EVENTS.newObjectAdded, workspace);
        });
      });

      describe('cancelCallback', () => {
        it('should remove workspace', () => {
          const workspace = { id: 'workspaceId' };

          subject.testEndRun(workspace);
          const data = (CallbackHandler.invokeCreateWorskpaceCallback as jasmine.Spy).calls.mostRecent()
            .args[0] as CreateWorkspaceCallbackData;

          data.cancelCallback();

          expect(canvas.remove).toHaveBeenCalledWith(workspace);
          expect(canvas.remove).toHaveBeenCalledBefore(canvas.requestRenderAll as jasmine.Spy);
        });
      });
    });
  });
});
