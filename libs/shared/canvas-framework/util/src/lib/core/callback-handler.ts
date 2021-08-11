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

  static invokePresentCalibratedScaleCallBack(calculatedScale) {
    CallbackHandler.invoke({
      name: Constants.CALLBACK.presentCalibratedScaleCallBack,
      type: 'notify',
      data: { calculatedScale },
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
