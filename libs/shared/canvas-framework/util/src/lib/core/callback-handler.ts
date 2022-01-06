import Constants from '../config/constants';
import { PatternSearchArea } from '@hcworkspace/shared/autocount/model';
import { UnitOfMeasure } from '@hcworkspace/data-models/estimate-models';
import { ScaleType } from '@hcworkspace/data-models/estimate-models';

export default class CallbackHandler {
  static invoke = function (args: {
    type: 'input' | 'notify' | 'switchCanvas' | 'keyboard' | 'data';
    name: string;
    action?: 'save' | 'saveGroups';
    data?: any;
  }) {
    console.log('callback handler not set.', args);
  };

  static invokeInput(name, data = {}) {
    CallbackHandler.invoke({
      type: 'input',
      name,
      data,
    });
  }

  static invokeNotify(name: string, data = {}) {
    CallbackHandler.invoke({
      type: 'notify',
      name,
      data,
    });
  }

  static invokeCreateWorkspaceCallback(data: SaveWorkspaceCallbackData) {
    this.invokeInput(Constants.CALLBACK.createWorkspaceCallback, data);
  }

  static invokeToggleForegroundCanvasCallback(visible: boolean) {
    CallbackHandler.invoke({
      type: 'switchCanvas',
      name: 'foregroundCanvasCallback',
      data: { visibleForegroundCanvas: visible },
    });
  }

  static invokeCalibrateWorkspaceCallback(data: SaveWorkspaceCallbackData) {
    this.invokeInput(Constants.CALLBACK.calibrateWorkspaceCallback, data);
  }

  static invokeDeleteAnnotationCallBack(objToDelete) {
    this.invokeNotify(Constants.CALLBACK.deleteAnnotationCallBack, objToDelete);
  }

  static invokeUpdateCountCallBack(obj) { 
    this.invokeNotify(Constants.CALLBACK.updateCountCallback, obj);
  }

  static invokePresentCalibratedScaleCallBack(calculatedScale: {
    screenLength: number;
    screenUoM: UnitOfMeasure;
    drawingLength: number;
    drawingUoM: UnitOfMeasure;
    scaleType: ScaleType;
  }) {
    this.invokeNotify(Constants.CALLBACK.presentCalibratedScaleCallBack, { calculatedScale });
  }

  static setCallbackHandler(handler: any) {
    this.invoke = handler;
  }

  static invokeDeletePrevented(data: DeletePreventedCallbackData) {
    this.invokeNotify(Constants.CALLBACK.deletePreventedCallBack, data);
  }

  static invokePatternSearchArea(data: PatternSearchArea) {
    this.invokeNotify(Constants.CALLBACK.patternSearchAreaCallBack, data);
  }

  //todo refactor to use standard callback invoke method

  static linkedViewInitialPointPlaced: any;
  static linkedViewSecondaryPointPlaced: any;
  static deleteRemoteAnnotationById: any;
}

export interface DeletePreventedCallbackData {
  object: any;
  reason:
    | 'cannotDeleteLine'
    | 'cannotDeleteMultiDrawingLink'
    | 'cannotDeleteLastLinkedPoint'
    | 'cannotDeleteAnyMoreIndividualPoints';
}

export interface SaveWorkspaceCallbackData {
  workspace: any;
  saveCallback: () => void;
  cancelCallback: () => void;
}
