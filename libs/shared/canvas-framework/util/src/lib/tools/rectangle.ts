import { ObjectUtils } from '@hcworkspace/shared/annotations/util';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveTool from '../+state/active-tool';
import Constants from '../config/constants';
import Calculate from '../core/calculate';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import WorkspaceUtil from '../core/utilities.workspace';

/** Rectangle Tool
 *  Draws a simple rectangle with no connecting lines, rectangle area and Perimeter are calculated and displayed
 *
 *  canvas.manager.js init calls bindToolRectangle
 *  set self.tool.name = 'rectangle' to activate
 *
 * Note: rectangle is saved in events.object.js onNewObjectAdded  (confusing I know) TODO: make less confusing
 *
 */
export default class RectangleTool {
  static bindToolRectangle(workspaceUtil: WorkspaceUtil) {
    const utilitiesWorkspace = workspaceUtil;
    let mouseState: any;
    let rectangle: any;
    let mouseStartCoord: any;

    let options = {
      groupId: '',
      groupType: 'rectangle',
      detailScaleMultiplier: 0,
      workspaceId: '',
    };
    let checkedDetailScale = false;
    const isRectangle = function () {
      return ActiveTool.tool && 'rectangle' === ActiveTool.tool.name && ActiveMode.mode.name !== Constants.MODES.pan;
    };

    ActiveCanvas.foregroundCanvas.on('mouse:down', function (event) {
      if (isRectangle()) {
        mouseStartCoord = ActiveCanvas.foregroundCanvas.getPointer(event.e);
        mouseState = 'down';
        ActiveCanvas.foregroundCanvas.selection = false;
        options.groupId = ObjectUtils.generateGuid();
        rectangle = ObjectFactory.buildRectangle(options, mouseStartCoord.y, mouseStartCoord.x, 0, 0);
        Utilities.setObjectSpecialStyle(rectangle);
        rectangle.setCoords();
        ActiveCanvas.foregroundCanvas.add(rectangle);

        if (!checkedDetailScale) {
          const detailScale = utilitiesWorkspace.getDetailScale(rectangle);
          rectangle.detailScaleMultiplier = detailScale.detailScaleMultiplier;
          rectangle.workspaceId = detailScale.workspaceId;
          options.detailScaleMultiplier = detailScale.detailScaleMultiplier;
          options.workspaceId = detailScale.workspaceId;
          checkedDetailScale = true;
        }
      }
    });

    ActiveCanvas.foregroundCanvas.on('mouse:up', function (event) {
      if (isRectangle()) {
        mouseState = 'up';

        if (rectangle) {
          // Remove object if mouse didn't move anywhere
          const coords = ActiveCanvas.foregroundCanvas.getPointer(event.e);

          if (coords.x === mouseStartCoord.x && coords.y === mouseStartCoord.y) {
            ActiveCanvas.foregroundCanvas.remove(rectangle);
          } else {
            rectangle.setCoords();
            ActiveCanvas.foregroundCanvas.fire(Constants.EVENTS.newObjectAdded, rectangle);
            rectangle = null;
            options.detailScaleMultiplier = 0;
            options.workspaceId = '';
            checkedDetailScale = false;
            ActiveCanvas.foregroundCanvas.remove(ActiveCanvas.rectangleAreaText);
            ActiveCanvas.foregroundCanvas.remove(ActiveCanvas.rectangleLengthText);
            Utilities.resetActiveTool();
          }
        }
        //ActiveCanvas.foregroundCanvas.selection = true;
        ActiveCanvas.foregroundCanvas.requestRenderAll();
      }
    });

    ActiveCanvas.foregroundCanvas.on('mouse:move', function (event: any) {
      if (isRectangle() && mouseState === 'down') {
        // Resize object as mouse moves
        const coords = ActiveCanvas.foregroundCanvas.getPointer(event.e);

        let width = coords.x - mouseStartCoord.x;
        let height = coords.y - mouseStartCoord.y;
        let centerX, centerY;

        if (event.e.altKey) {
          centerX = mouseStartCoord.x;
          centerY = mouseStartCoord.y;
          width *= 2;
          height *= 2;
        } else {
          centerX = mouseStartCoord.x + 0.5 * width;
          centerY = mouseStartCoord.y + 0.5 * height;
        }

        rectangle.set('left', centerX).set('top', centerY);
        rectangle.setCoords();

        Calculate.setRectangleDimensions(rectangle, Math.abs(width), Math.abs(height));
        Utilities.displayAreaAndPerimeter(rectangle);
        ActiveCanvas.foregroundCanvas.requestRenderAll();
      }
    });
  }
}
