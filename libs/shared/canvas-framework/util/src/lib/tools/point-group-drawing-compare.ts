import { AnnotationsConstants } from '@hcworkspace/shared/annotations/util';
import _ from 'lodash';
import ActiveMode from '../+state/active-mode';
import ActiveRun from '../+state/active-run';
import ActiveTool from '../+state/active-tool';
import Constants, { MODES } from '../config/constants';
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
    let pCoords: { x: number; y: number };

    if (this.objectsToSave.length > 0 && PolarUtils.polarCountEnabled) {
      const previousPoint = this.objectsToSave[this.objectsToSave.length - 1];
      pCoords = PolarUtils.getPointerOrPolarCoords(event.e, previousPoint.left, previousPoint.top);
    } else {
      pCoords = this.canvas.getPointer(event.e);
    }

    const svgPath = ActiveTool.tool.pointStyleSVG;

    fabric.loadSVGFromURL(svgPath, (objects) => {
      const point = ObjectFactory.buildPathGroup(this.options, objects, pCoords);
      point.scaleToWidth(25);
      point.scaleToHeight(25);

      this.canvas.add(point);
      this.objectsToSave.push(point);
      ActiveRun.run = this.objectsToSave;
      CallbackHandler.invoke({
        name: Constants.CALLBACK.getCurrentRunCallBack,
        type: 'notify',
        data: { currentRun: this.dataSerializer.serializeAllObjects(ActiveRun.run) },
      });
      this.canvas.requestRenderAll();
    });
  }

  onKeyDown(event) {

  }

  isActive(): boolean {
    return ActiveTool.tool.name === AnnotationsConstants.GROUP_TYPE.pointGroupDrawingCompare;
  }
}
