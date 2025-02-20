import {
  CANVAS_CALLBACK_NAME,
  CANVAS_CALLBACK_TYPE,
  CanvasCallback,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { DeletePreventedCallbackData } from './callback.data';

export default class CallbackInvoker {
  static invoke = function (args: CanvasCallback) {
    console.log('callback handler not set.', args);
  };

  static invokeNotify(name: CANVAS_CALLBACK_NAME, data = {}) {
    CallbackInvoker.invoke({
      type: CANVAS_CALLBACK_TYPE.notify,
      name,
      data,
    });
  }

  static invokeDeleteAnnotationCallBack(args: { groupId: string; takeoffId?: string }) {
    this.invokeNotify(CANVAS_CALLBACK_NAME.deleteAnnotationCallBack, args);
  }

  static setCallbackHandler(handler: any) {
    this.invoke = handler;
  }

  static invokeDeletePrevented(data: DeletePreventedCallbackData) {
    this.invokeNotify(CANVAS_CALLBACK_NAME.deletePreventedCallBack, data);
  }
}
