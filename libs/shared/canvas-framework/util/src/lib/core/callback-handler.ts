import Constants from '../config/constants';

export default class CallbackHandler {
  static invoke = function (funcargs: any) {
    console.log('callback handler not set.');
  };

  static invokeInput(name, data) {
    CallbackHandler.invoke({
      type: 'input',
      name,
      data,
    });
  }

  static invokeCreateWorkspaceCallback(data: CreateWorkspaceCallbackData) {
    this.invokeInput(Constants.CALLBACK.createWorkspaceCallback, data);
  }

  static invokeCreateForegroundCanvasCallback(visible: boolean) {
    CallbackHandler.invoke({
      type: 'switchCanvas',
      name: 'foregroundCanvasCallback',
      data: { visibleForegroundCanvas: visible },
    });
  }

  static setCallbackHandler(handler: any) {
    this.invoke = handler;
  }

  //todo refactor to use standard callback invoke method

  static linkedViewInitialPointPlaced: any;
  static linkedViewSecondaryPointPlaced: any;
  static deleteRemoteAnnotationById: any;
}

export interface CreateWorkspaceCallbackData {
  workspace: any;
  saveCallback: () => void;
  cancelCallback: () => void;
}