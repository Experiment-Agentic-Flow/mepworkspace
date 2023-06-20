import { ScaleType, UnitOfMeasure } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { PatternSearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { CANVAS_CALLBACK_NAME, CANVAS_CALLBACK_TYPE } from '@hcworkspace/shared/estimating/graphical-takeoff/model';

export default class CallbackInvoker {
  static invoke = function (args: {
    type: 'input' | 'notify' | 'switchCanvas' | 'keyboard' | 'data' | 'legend';
    name: string;
    action?: 'save' | 'saveGroups';
    data?: any;
  }) {
    console.log('callback handler not set.', args);
  };

  static invokeInput(name, data = {}) {
    CallbackInvoker.invoke({
      type: 'input',
      name,
      data,
    });
  }

  static invokeNotify(name: string, data = {}) {
    CallbackInvoker.invoke({
      type: 'notify',
      name,
      data,
    });
  }

  static invokeCancelRunCallback(data: CancelRunCallBackData) {
    this.invokeNotify(CANVAS_CALLBACK_NAME.cancelRunCallBack, data);
  }

  static invokeCreateWorkspaceCallback(data: SaveWorkspaceCallbackData) {
    this.invokeInput(CANVAS_CALLBACK_NAME.createWorkspaceCallback, data);
  }

  static invokeToggleForegroundCanvasCallback(visible: boolean) {
    CallbackInvoker.invoke({
      type: 'switchCanvas',
      name: 'foregroundCanvasCallback',
      data: { visibleForegroundCanvas: visible },
    });
  }

  static invokeCalibrateWorkspaceCallback(data: SaveWorkspaceCallbackData) {
    this.invokeInput(CANVAS_CALLBACK_NAME.calibrateWorkspaceCallback, data);
  }

  static invokeDeleteAnnotationCallBack(args: { groupId: string; takeoffId?: string }) {
    this.invokeNotify(CANVAS_CALLBACK_NAME.deleteAnnotationCallBack, args);
  }
  
  static invokeToggleLegendCallBack() {
    CallbackInvoker.invoke({
      type: CANVAS_CALLBACK_TYPE.legend,
      name: CANVAS_CALLBACK_NAME.toggleLegend,
    });
  }

  static invokePresentCalibratedScaleCallBack(calculatedScale: {
    screenLength: number;
    screenUoM: UnitOfMeasure;
    drawingLength: number;
    drawingUoM: UnitOfMeasure;
    scaleType: ScaleType;
  }) {
    this.invokeNotify(CANVAS_CALLBACK_NAME.presentCalibratedScaleCallBack, { calculatedScale });
  }

  static setCallbackHandler(handler: any) {
    this.invoke = handler;
  }

  static invokeDeletePrevented(data: DeletePreventedCallbackData) {
    this.invokeNotify(CANVAS_CALLBACK_NAME.deletePreventedCallBack, data);
  }

  static invokePatternSearchArea(data: PatternSearchArea) {
    this.invokeNotify(CANVAS_CALLBACK_NAME.patternSearchAreaCallBack, data);
  }

  static deleteRemoteAnnotationById: any;
}

export interface CancelRunCallBackData {
  isExternal?: boolean;
  groupId?: string;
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
