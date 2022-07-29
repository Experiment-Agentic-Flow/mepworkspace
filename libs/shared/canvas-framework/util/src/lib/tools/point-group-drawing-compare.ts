import { AnnotationsConstants } from '@hcworkspace/shared/annotations/util';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/canvas-framework/model';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveTool from '../+state/active-tool';
import { MODES } from '../config/constants';
import CallbackHandler from '../core/callback-handler';
import DataSerializer from '../core/data-serializer';
import Decoration from '../core/decoration';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { PolarUtils } from '../core/utilities.polar';
import PointGroupTool from './point-group';

/* To be refactored as a part of https://jira.trimble.tools/browse/HON-14546 */
export default class PointGroupDrawingCompareTool extends PointGroupTool {
  constructor(dataSerializer: DataSerializer, utilities: Utilities, decoration: Decoration) {
    super(dataSerializer, utilities, decoration);
  }

  onMouseUp(event) {
    if (event.e.button !== 0 || ActiveMode.mode.name === MODES.pan) {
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

      if (this.objectsToSave.length > 0 && PolarUtils.polarCountEnabled) {
        const previousPoint = this.objectsToSave[this.objectsToSave.length - 1];
        pCoords = PolarUtils.getPointerOrPolarCoords(event.e, previousPoint.left, previousPoint.top);
      } else {
        pCoords = ActiveCanvas.canvas.getPointer(event.e);
      }

      const svgPath = ActiveTool.tool.pointStyleSVG;

      fabric.loadSVGFromURL(svgPath, (objects) => {
        const point = ObjectFactory.buildPathGroup(this.options, objects, pCoords);
        point.scaleToWidth(25);
        point.scaleToHeight(25);
        point.name = ActiveCanvas.manualAlignStep;
        ActiveCanvas.canvas.add(point);
        pointsForThisStep.push({ name: point.name, top: point.top, left: point.left });
        CallbackHandler.invoke({
          name: CANVAS_CALLBACK_NAME.getCurrentRunCallBack,
          type: 'notify',
          data: { manualAlignStep: ActiveCanvas.manualAlignStep, currentRun: pointsForThisStep },
        });
        ActiveCanvas.canvas.requestRenderAll();
      });
    }
  }

  onKeyDown() {}

  isActive(): boolean {
    return (
      // TODO: if PointGroupDrawingCompareTool does not extend PointGroupTool (HON-17331) this can
      // call super.isActive() for the conditions related to panning (which should apply to all tools)
      !ActiveMode.isPanning &&
      ActiveMode.mode.name !== MODES.pan &&
      ActiveTool.tool.name === AnnotationsConstants.GROUP_TYPE.pointGroupDrawingCompare
    );
  }
}
