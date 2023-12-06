import { ActionType, AnnotationGroupSaveObject, CrudOperation } from '@hcworkspace/shared/estimating/annotations/model';
import { PatternSearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { ScaleType, UnitOfMeasure } from '@hcworkspace/shared/estimating/drawing-scales/model';
import {
  CANVAS_CALLBACK_NAME,
  CANVAS_CALLBACK_TYPE,
  CanvasCallback,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import {
  CancelRunCallBackData,
  DeletePreventedCallbackData,
  ObjectsSelectedCallbackData,
  SaveAnnotationGroupsCallbackData,
  SaveWorkspaceCallbackData,
} from './callback.data';

export default class CallbackInvoker {
  static invoke = function (args: CanvasCallback) {
    console.log('callback handler not set.', args);
  };

  static invokeInput(name: CANVAS_CALLBACK_NAME, data = {}) {
    CallbackInvoker.invoke({
      type: CANVAS_CALLBACK_TYPE.input,
      name,
      data,
    });
  }

  static invokeNotify(name: CANVAS_CALLBACK_NAME, data = {}) {
    CallbackInvoker.invoke({
      type: CANVAS_CALLBACK_TYPE.notify,
      name,
      data,
    });
  }

  static invokeData(name: CANVAS_CALLBACK_NAME, action: CanvasCallback['action'], data: any) {
    CallbackInvoker.invoke({
      type: CANVAS_CALLBACK_TYPE.data,
      name,
      action,
      data,
    });
  }

  static invokeKeyboard(name: CANVAS_CALLBACK_NAME, data = {}) {
    CallbackInvoker.invoke({
      type: CANVAS_CALLBACK_TYPE.keyboard,
      name,
      data,
    });
  }

  static invokeLegend(name: CANVAS_CALLBACK_NAME, data = {}) {
    CallbackInvoker.invoke({
      type: CANVAS_CALLBACK_TYPE.legend,
      name,
      data,
    });
  }

  static invokeObjectsSelectedCallback(data: ObjectsSelectedCallbackData) {
    CallbackInvoker.invokeNotify(CANVAS_CALLBACK_NAME.objectsSelectedCallBack, data);
  }

  static invokeCancelRunCallback(data: CancelRunCallBackData) {
    this.invokeNotify(CANVAS_CALLBACK_NAME.cancelRunCallBack, data);
  }

  static invokeSaveAnnotationGroupsCallback(data: SaveAnnotationGroupsCallbackData) {
    this.invokeData(CANVAS_CALLBACK_NAME.saveAnnotationsCallBack, 'saveGroups', data);
  }

  static invokeDeleteLinkedViewsCallBack(groupId: string, partnerGroupId: string) {
    const data = [
      {
        annotationGroup: { id: groupId, annotations: [] },
        crudOperation: CrudOperation.delete,
        actionType: ActionType.linkedViewDelete,
      },
      {
        annotationGroup: { id: partnerGroupId, annotations: [] },
        crudOperation: CrudOperation.delete,
        actionType: ActionType.linkedViewDelete,
      },
    ] as AnnotationGroupSaveObject[];
    this.invokeData(CANVAS_CALLBACK_NAME.saveAnnotationsCallBack, 'deleteLinkedViews', data);
  }

  static invokeCreateWorkspaceCallback(data: SaveWorkspaceCallbackData) {
    this.invokeInput(CANVAS_CALLBACK_NAME.createWorkspaceCallback, data);
  }

  static invokeToggleForegroundCanvasCallback(visible: boolean) {
    CallbackInvoker.invoke({
      type: CANVAS_CALLBACK_TYPE.switchCanvas,
      name: CANVAS_CALLBACK_NAME.foregroundCanvasCallback,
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
    CallbackInvoker.invokeLegend(CANVAS_CALLBACK_NAME.toggleLegend);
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
}
