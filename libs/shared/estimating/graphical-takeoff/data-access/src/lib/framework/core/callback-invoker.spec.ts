import { CANVAS_CALLBACK_NAME, CANVAS_CALLBACK_TYPE } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import CallbackInvoker from './callback-invoker';
import { DeletePreventedCallbackData } from './callback.data';

describe('CallbackInvoker', () => {
  beforeEach(() => {
    CallbackInvoker.invoke = () => {};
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
});
