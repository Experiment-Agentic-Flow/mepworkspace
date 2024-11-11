import { CANVAS_CALLBACK_NAME, CANVAS_CALLBACK_TYPE } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import CallbackInvoker from './callback-invoker';
import { DeletePreventedCallbackData, SaveWorkspaceCallbackData } from './callback.data';

describe('CallbackInvoker', () => {
  beforeEach(() => {
    CallbackInvoker.invoke = () => {};
  });

  describe('invokeInput', () => {
    it('should invoke with type="input"', () => {
      jest.spyOn(CallbackInvoker, 'invoke');
      const data = { da: 'ta' };

      CallbackInvoker.invokeInput('testName' as CANVAS_CALLBACK_NAME, data);

      expect(CallbackInvoker.invoke).toHaveBeenCalledWith({
        type: CANVAS_CALLBACK_TYPE.input,
        name: 'testName' as CANVAS_CALLBACK_NAME,
        data,
      });
    });
  });

  describe('invokeNotify', () => {
    it('should invoke with type="notify"', () => {
      jest.spyOn(CallbackInvoker, 'invoke');
      const data = { da: 'ta' };

      CallbackInvoker.invokeNotify('testName' as CANVAS_CALLBACK_NAME, data);

      expect(CallbackInvoker.invoke).toHaveBeenCalledWith({
        type: CANVAS_CALLBACK_TYPE.notify,
        name: 'testName' as CANVAS_CALLBACK_NAME,
        data,
      });
    });
  });

  describe('invokeCreateWorkspaceCallback', () => {
    it('should invoke createWorkspaceCallback', () => {
      jest.spyOn(CallbackInvoker, 'invokeInput');
      const data: SaveWorkspaceCallbackData = {
        workspace: { id: 'testWorkspaceId' },
        saveCallback: () => {},
        cancelCallback: () => {},
      };

      CallbackInvoker.invokeCreateWorkspaceCallback(data);

      expect(CallbackInvoker.invokeInput).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.createWorkspaceCallback, data);
    });
  });

  describe('invokeCalibrateWorkspaceCallback', () => {
    it('should invoke calibrateWorkspaceCallback', () => {
      jest.spyOn(CallbackInvoker, 'invokeInput');
      const data: SaveWorkspaceCallbackData = {
        workspace: { id: 'testWorkspaceId' },
        saveCallback: () => {},
        cancelCallback: () => {},
      };

      CallbackInvoker.invokeCalibrateWorkspaceCallback(data);

      expect(CallbackInvoker.invokeInput).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.calibrateWorkspaceCallback, data);
    });
  });

  describe('invokePresentCalibratedScaleCallBack', () => {
    it('should invoke presentCalibratedScaleCallBack', () => {
      jest.spyOn(CallbackInvoker, 'invokeNotify');
      const calculatedScale = { foo: 'bar' } as any;

      CallbackInvoker.invokePresentCalibratedScaleCallBack(calculatedScale);

      expect(CallbackInvoker.invokeNotify).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.presentCalibratedScaleCallBack, {
        calculatedScale,
      });
    });
  });

  describe('invokeToggleForegroundCanvasCallback', () => {
    [true, false].forEach((value) =>
      it(`should invoke invokeToggleForegroundCanvasCallback with ${value}`, () => {
        jest.spyOn(CallbackInvoker, 'invoke');

        CallbackInvoker.invokeToggleForegroundCanvasCallback(value);

        const expectedArguments = {
          type: CANVAS_CALLBACK_TYPE.switchCanvas,
          name: CANVAS_CALLBACK_NAME.foregroundCanvasCallback,
          data: { visibleForegroundCanvas: value },
        };

        expect(CallbackInvoker.invoke).toHaveBeenCalledWith(expectedArguments);
      })
    );
  });

  describe('invokeDeleteAnnotationCallBack', () => {
    it('should invoke deleteAnnotationCallBack', () => {
      jest.spyOn(CallbackInvoker, 'invokeNotify');
      const data = { groupId: 'test-group-id' };

      CallbackInvoker.invokeDeleteAnnotationCallBack(data);

      expect(CallbackInvoker.invokeNotify).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.deleteAnnotationCallBack, data);
    });
  });

  describe('invokeDeletePrevented', () => {
    it('should invoke deletePreventedCallBack', () => {
      jest.spyOn(CallbackInvoker, 'invokeNotify');
      const data: DeletePreventedCallbackData = {
        object: { id: 'test-obj-id' },
        reason: 'cannotDeleteAnyMoreIndividualPoints',
      };

      CallbackInvoker.invokeDeletePrevented(data);

      expect(CallbackInvoker.invokeNotify).toHaveBeenCalledWith(CANVAS_CALLBACK_NAME.deletePreventedCallBack, data);
    });
  });

  describe('invokeToggleLegendCallBack', () => {
    it('should call CallbackInvoker.invoke with toggleLegend', () => {
      jest.spyOn(CallbackInvoker, 'invoke');

      CallbackInvoker.invokeToggleLegendCallBack();

      expect(CallbackInvoker.invoke).toHaveBeenCalledWith({
        type: CANVAS_CALLBACK_TYPE.legend,
        name: CANVAS_CALLBACK_NAME.toggleLegend,
        data: {},
      });
    });
  });
});
