import Constants from '../config/constants';
import { UnitOfMeasure } from '@hcworkspace/shared/drawings/data-access';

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

  static invokeCalibrateWorkspaceCallback(data: CreateWorkspaceCallbackData) {
    this.invokeInput(Constants.CALLBACK.calibrateWorkspaceCallback, data);
  }

  static invokePresentCalibratedScaleCallBack(calculatedScale: {
    screenLength: number;
    screenUoM: UnitOfMeasure;
    drawingLength: number;
    drawingUoM: UnitOfMeasure;
  }) {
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
