import { AnnotationObjectStyler, ObjectUtils } from '@hcworkspace/shared/annotations/util';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveTool from '../+state/active-tool';
import Constants, { MODES } from '../config/constants';
import Calculate from '../core/calculate';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import WorkspaceUtil from '../core/utilities.workspace';

/** Circle Tool
 *  Draws a simple circle with no connecting lines, circle area and Perimeter are calculated and displayed
 *
 *  canvas.manager.js init calls bindToolCircle
 *  set self.tool.name = 'circle' to activate
 *
 * Note: circle is saved in events.object.js onNewObjectAdded  (confusing I know) TODO: make less confusing
 *
 * Callbacks:
 *          self.CALLBACK.calibrationCompleteCallBack
 *          self.CALLBACK.presentCalibratedScaleCallBack
 */
export default class CircleTool {
  static bindToolCircle(annotationObjectStyler: AnnotationObjectStyler, workspaceUtil: WorkspaceUtil) {
    const utilitiesWorkspace = workspaceUtil;
    var options = {
      groupId: '',
      groupType: 'circle',
      detailScaleMultiplier: 0,
      workspaceId: '',
      circleStyle: Constants.CIRCLE_STYLES.circle,
    };

    var mouseState: any;
    var circle: any;
    var mouseStartCoord: any;
    var checkedDetailScale = false;
    var isCircle = function () {
      return 'circle' === ActiveTool.tool.name && ActiveMode.mode.name !== MODES.pan;
    };

    ActiveCanvas.foregroundCanvas.on('mouse:down', function (event) {
      if (isCircle()) {
        mouseStartCoord = ActiveCanvas.foregroundCanvas.getPointer(event.e);
        mouseState = 'down';
        options.groupId = ObjectUtils.generateGuid();
        circle = ObjectFactory.buildCircle(options, mouseStartCoord.x, mouseStartCoord.y);
        annotationObjectStyler.setSpecialStyle(circle);
        circle.setCoords();
        ActiveCanvas.foregroundCanvas.add(circle);

        if (!checkedDetailScale) {
          const detailScale = utilitiesWorkspace.getDetailScale(circle);
          circle.detailScaleMultiplier = detailScale.detailScaleMultiplier;
          circle.workspaceId = detailScale.workspaceId;
          options.detailScaleMultiplier = detailScale.detailScaleMultiplier;
          options.workspaceId = detailScale.workspaceId;
          checkedDetailScale = true;
        }
      }
    });

    ActiveCanvas.foregroundCanvas.on('mouse:move', function (event) {
      if (isCircle() && mouseState === 'down') {
        var coords = ActiveCanvas.foregroundCanvas.getPointer(event.e);
        var radius = Math.abs(mouseStartCoord.x - coords.x);
        Calculate.setCircleDimensions(circle, radius);

        Utilities.displayAreaAndPerimeter(circle);
        annotationObjectStyler.setSpecialStyle(circle);
        circle.setCoords();
        ActiveCanvas.foregroundCanvas.requestRenderAll();
      }
    });

    ActiveCanvas.foregroundCanvas.on('mouse:up', function (event) {
      if (isCircle()) {
        mouseState = 'up';
        if (circle) {
          // Remove object if mouse didn't move anywhere
          var coords = ActiveCanvas.foregroundCanvas.getPointer(event.e);
          if (coords.x === mouseStartCoord.x && coords.y === mouseStartCoord.y) {
            ActiveCanvas.foregroundCanvas.remove(circle);
          } else {
            circle.setCoords();
            ActiveCanvas.foregroundCanvas.fire(Constants.EVENTS.newObjectAdded, circle);
            circle = null;
            options.groupId = '';
            options.detailScaleMultiplier = 0;
            options.workspaceId = '';
            checkedDetailScale = false;
            ActiveCanvas.foregroundCanvas.remove(ActiveCanvas.circleAreaText);
            ActiveCanvas.foregroundCanvas.remove(ActiveCanvas.circleLengthText);
            Utilities.resetActiveTool();
          }
        }

        ActiveCanvas.foregroundCanvas.requestRenderAll();
      }
    });
  }
}
