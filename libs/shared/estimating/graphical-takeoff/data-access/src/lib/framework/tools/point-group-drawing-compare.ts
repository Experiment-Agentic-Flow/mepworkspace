import { AnnotationsConstants, ObjectUtils } from '@hcworkspace/shared/estimating/annotations/util';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveTool from '../+state/active-tool';
import Constants, { MODES } from '../config/constants';
import CallbackInvoker, { CancelRunCallBackData } from '../core/callback-invoker';
import { ObjectFactory } from '../core/object-factory';
import { AnnotationTool } from './tool.annotation';
import ActiveRun from '../+state/active-run';

/* To be refactored as a part of https://jira.trimble.tools/browse/HON-14546 */
export default class PointGroupDrawingCompareTool extends AnnotationTool {
  onMouseUp(event) {
    if (event.e.button !== 0 || ActiveMode.mode.name === MODES.pan) {
      return;
    }
    if (!ActiveCanvas.manualAlignStep){
      return;
    }
   
    const pointsForThisStep = this.getPointsInCurrentManualAlignStep();

    if (pointsForThisStep.length < 2) {
      let pCoords: { x: number; y: number };

      pCoords = this.canvas.getPointer(event.e);

      const svgPath = ActiveTool.tool.pointStyleSVG;

      fabric.loadSVGFromURL(svgPath, (objects) => {
        const point = ObjectFactory.buildPathGroup(this.options, objects, pCoords);
        point.scaleToWidth(25);
        point.scaleToHeight(25);
        point.name = ActiveCanvas.manualAlignStep;
        this.canvas.add(point);
        pointsForThisStep.push(point);       

        //Only set active run to the current points on the current manual align step, this is so activerun.run.length can be used on undo
        ActiveRun.run = pointsForThisStep;
        
        CallbackInvoker.invoke({
          name: CANVAS_CALLBACK_NAME.getCurrentRunCallBack,
          type: 'notify',
          data: { manualAlignStep: ActiveCanvas.manualAlignStep, currentRun: ActiveRun.run },
        });
        this.canvas.requestRenderAll();
      });
    }
  }

  private getPointsInCurrentManualAlignStep(){
    const currentPoints = this.canvas.getObjects();
    return currentPoints.filter((point) => point.name === ActiveCanvas.manualAlignStep);
  }

  isActive(): boolean {
    return super.isActive() && ActiveTool.tool.name === AnnotationsConstants.GROUP_TYPE.pointGroupDrawingCompare;
  }

  endRun() {
    this.cancelRun({ isExternal: false });
  }

  undoInRun() {
    const pointsForThisStep = this.getPointsInCurrentManualAlignStep();

    if (pointsForThisStep.length < 1) {
      return;
    }

    const lastPoint = pointsForThisStep.pop();
    if (lastPoint) {
      this.canvas.remove(lastPoint);    
      ObjectUtils.destroy(lastPoint);
      this.canvas.requestRenderAll();
      ActiveRun.run = pointsForThisStep;

      CallbackInvoker.invoke({
        name: CANVAS_CALLBACK_NAME.getCurrentRunCallBack,
        type: 'notify',
        data: { manualAlignStep: ActiveCanvas.manualAlignStep, currentRun: ActiveRun.run  },
      });
    }
  }

  cancelRun(args: { isExternal?: boolean }): CancelRunCallBackData {
    this.canvas.requestRenderAll();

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
