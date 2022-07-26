
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/canvas-framework/model';
import CallbackHandler, { DeletePreventedCallbackData, SaveWorkspaceCallbackData } from './callback-handler';

describe('CallbackHandler', () => {
  beforeEach(() => {
    CallbackHandler.invoke = () => {};
  });

  describe('invokeInput', () => {
    it('should invoke with type="input"', () => {
      spyOn(CallbackHandler, 'invoke');
      const data = { da: 'ta' };

      CallbackHandler.invokeInput('testName', data);

      expect(CallbackHandler.invoke).toHaveBeenCalledWith({ type: 'input', name: 'testName', data });
    });
  });

  describe('invokeNotify', () => {
    it('should invoke with type="notify"', () => {
      spyOn(CallbackHandler, 'invoke');
      const data = { da: 'ta' };

      CallbackHandler.invokeNotify('testName', data);

      expect(CallbackHandler.invoke).toHaveBeenCalledWith({ type: 'notify', name: 'testName', data });
    });
  });

  describe('invokeCreateWorkspaceCallback', () => {
    it('should invoke createWorkspaceCallback', () => {
      spyOn(CallbackHandler, 'invokeInput');
      const data: SaveWorkspaceCallbackData = {
        workspace: { id: 'testWorkspaceId' },
        saveCallback: () => {},
        cancelCallback: () => {},
      };

      CallbackHandler.invokeCreateWorkspaceCallback(data);

      expect(CallbackHandler.invokeInput).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.createWorkspaceCallback, data);
    });
  });

  describe('invokeCalibrateWorkspaceCallback', () => {
    it('should invoke calibrateWorkspaceCallback', () => {
      spyOn(CallbackHandler, 'invokeInput');
      const data: SaveWorkspaceCallbackData = {
        workspace: { id: 'testWorkspaceId' },
        saveCallback: () => {},
        cancelCallback: () => {},
      };

      CallbackHandler.invokeCalibrateWorkspaceCallback(data);

      expect(CallbackHandler.invokeInput).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.calibrateWorkspaceCallback, data);
    });
  });

  describe('invokePresentCalibratedScaleCallBack', () => {
    it('should invoke presentCalibratedScaleCallBack', () => {
      spyOn(CallbackHandler, 'invokeNotify');
      const calculatedScale = { foo: 'bar' } as any;

      CallbackHandler.invokePresentCalibratedScaleCallBack(calculatedScale);

      expect(CallbackHandler.invokeNotify).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.presentCalibratedScaleCallBack, {
        calculatedScale,
      });
    });
  });

  describe('invokeToggleForegroundCanvasCallback', () => {
    [true, false].forEach((value) =>
      it(`should invoke invokeToggleForegroundCanvasCallback with ${value}`, () => {
        spyOn(CallbackHandler, 'invoke');

        CallbackHandler.invokeToggleForegroundCanvasCallback(value);

        const expectedArguments = {
          type: 'switchCanvas',
          name: 'foregroundCanvasCallback',
          data: { visibleForegroundCanvas: value },
        };

        expect(CallbackHandler.invoke).toHaveBeenCalledWith(expectedArguments as { type: null; name: null; data: {} });
      })
    );
  });

  describe('invokeDeleteAnnotationCallBack', () => {
    it('should invoke deleteAnnotationCallBack', () => {
      spyOn(CallbackHandler, 'invokeNotify');
      const data = { groupId: 'test-group-id' };

      CallbackHandler.invokeDeleteAnnotationCallBack(data);

      expect(CallbackHandler.invokeNotify).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.deleteAnnotationCallBack, data);
    });
  });

  describe('invokeDeletePrevented', () => {
    it('should invoke deletePreventedCallBack', () => {
      spyOn(CallbackHandler, 'invokeNotify');
      const data: DeletePreventedCallbackData = {
        object: { id: 'test-obj-id' },
        reason: 'cannotDeleteAnyMoreIndividualPoints',
      };

      CallbackHandler.invokeDeletePrevented(data);

      expect(CallbackHandler.invokeNotify).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.deletePreventedCallBack, data);
    });
  });
});
