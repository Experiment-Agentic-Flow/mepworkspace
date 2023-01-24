import { AnnotationsConstants, ObjectUtils } from '@hcworkspace/shared/estimating/annotations/util';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/canvas-framework/model';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveTool from '../+state/active-tool';
import Constants, { MODES } from '../config/constants';
import CallbackInvoker, { CancelRunCallBackData } from '../core/callback-invoker';
import { ObjectFactory } from '../core/object-factory';
import { AnnotationTool } from './tool.annotation';

/* To be refactored as a part of https://jira.trimble.tools/browse/HON-14546 */
export default class PointGroupDrawingCompareTool extends AnnotationTool {
  onMouseUp(event) {
    if (event.e.button !== 0 || ActiveMode.mode.name === MODES.pan) {
      return;
    }
    if (!ActiveCanvas.manualAlignStep){
      return;
    }

    const currentPoints = ActiveCanvas.canvas.getObjects();
    const pointsForThisStep = currentPoints
      .filter((point) => point.name === ActiveCanvas.manualAlignStep)
      .map((annotation) => {
        return { name: annotation.name, left: annotation.left, top: annotation.top };
      });

    if (pointsForThisStep.length < 2) {
      let pCoords: { x: number; y: number };

      pCoords = ActiveCanvas.canvas.getPointer(event.e);

      const svgPath = ActiveTool.tool.pointStyleSVG;

      fabric.loadSVGFromURL(svgPath, (objects) => {
        const point = ObjectFactory.buildPathGroup(this.options, objects, pCoords);
        point.scaleToWidth(25);
        point.scaleToHeight(25);
        point.name = ActiveCanvas.manualAlignStep;
        ActiveCanvas.canvas.add(point);
        pointsForThisStep.push({ name: point.name, top: point.top, left: point.left });
        
        CallbackInvoker.invoke({
          name: CANVAS_CALLBACK_NAME.getCurrentRunCallBack,
          type: 'notify',
          data: { manualAlignStep: ActiveCanvas.manualAlignStep, currentRun: pointsForThisStep },
        });
        ActiveCanvas.canvas.requestRenderAll();
      });
    }
  }

  getPointsInCurrentManualAlignStep(){
    const currentPoints = ActiveCanvas.canvas.getObjects();
    return currentPoints.filter((point) => point.name === ActiveCanvas.manualAlignStep);
  }

  isActive(): boolean {
    return super.isActive() && ActiveTool.tool.name === AnnotationsConstants.GROUP_TYPE.pointGroupDrawingCompare;
  }

  endRun() {
    // fire cancelRun to go via AnnotationToolsHandler which invokes all necessary callbacks
    ActiveCanvas.canvas.fire(Constants.EVENTS.cancelRun, { isExternal: false });
  }

  canUndo(){
    return this.getPointsInCurrentManualAlignStep().length > 0;
  }

  undoInRun() {
    const pointsForThisStep = this.getPointsInCurrentManualAlignStep();

    if (pointsForThisStep.length < 1) {
      return;
    }

    const lastPoint = pointsForThisStep.pop();
    if (lastPoint) {
      ActiveCanvas.canvas.remove(lastPoint);    
      ObjectUtils.destroy(lastPoint);
      this.options.ordinal = this.options.ordinal - 1;

      ActiveCanvas.canvas.requestRenderAll();
      //ActiveRun.run = this.objectsToSave;

      CallbackInvoker.invoke({
        name: CANVAS_CALLBACK_NAME.getCurrentRunCallBack,
        type: 'notify',
        data: { manualAlignStep: ActiveCanvas.manualAlignStep, currentRun: pointsForThisStep },
      });
    }
  }

  cancelRun(args: { isExternal?: boolean }): CancelRunCallBackData {
    ActiveCanvas.canvas.requestRenderAll();

    const data = {
      isExternal: args.isExternal,
      groupId: this.options.groupId,
    };

    this.resetToolState();

    return data;
  }

  protected getDefaultOptions() {
    return {
      groupId: '',
      groupType: AnnotationsConstants.GROUP_TYPE.pointGroupDrawingCompare,
      ordinal: 0,
      counted: true,
      decorationText: null,
      takeoffId: null,
      pointText: null,
    };
  }

  protected resetToolState() {
    super.resetToolState();
  }
}
