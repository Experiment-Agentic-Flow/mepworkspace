import { ObjectUtils } from '@hcworkspace/shared/annotations/util';
import { fabric } from 'fabric';
import ActiveCanvas from '../+state/active-canvas';
import ActiveTool from '../+state/active-tool';
import Config from '../config/config';
import Constants, { TOOLS } from '../config/constants';
import Calculate from '../core/calculate';
import CallbackHandler from '../core/callback-handler';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';

export default class PatternSearchTool {
  static bindModePatternSearch() {
    var mouseState: any;
    var rectangle: any;
    var mouseStartCoord: any;

    var isPatternSearch = function () {
      return TOOLS.autoCount === ActiveTool.tool.name;
    };

    var options = {
      groupId: '',
      groupType: 'searchBox',
      detailScaleMultiplier: null,
      workspaceId: '',
      baseStrokeDashArray: [4, 4],
      strokeWidth: 2,
    };
    ActiveCanvas.foregroundCanvas.on('mouse:down', function (event) {
      if (isPatternSearch() && event.button !== 2) {
        ActiveCanvas.foregroundCanvas.remove(rectangle);
        mouseStartCoord = ActiveCanvas.foregroundCanvas.getPointer(event.e);
        mouseState = 'down';
        options.groupId = ObjectUtils.generateGuid();
        rectangle = ObjectFactory.buildRectangle(options, mouseStartCoord.y, mouseStartCoord.x, 0, 0);
        Utilities.setObjectSpecialStyle(rectangle);
        rectangle.setCoords();
        ActiveCanvas.foregroundCanvas.add(rectangle);
      }
    });

    ActiveCanvas.foregroundCanvas.on('mouse:move', function (event: any) {
      if (isPatternSearch() && mouseState === 'down') {
        // Resize object as mouse moves
        var coords = ActiveCanvas.foregroundCanvas.getPointer(event.e);

        var width = coords.x - mouseStartCoord.x;
        var height = coords.y - mouseStartCoord.y;

        var centerX, centerY;
        if (event.e.altKey) {
          centerX = mouseStartCoord.x;
          centerY = mouseStartCoord.y;
          width *= 2;
          height *= 2;
        } else {
          centerX = mouseStartCoord.x + 0.5 * width;
          centerY = mouseStartCoord.y + 0.5 * height;
        }
        Calculate.setRectangleDimensions(rectangle, Math.abs(width), Math.abs(height));
        rectangle.set('left', centerX).set('top', centerY);
        rectangle.setCoords();
        ActiveCanvas.foregroundCanvas.requestRenderAll();
      }
    });

    ActiveCanvas.foregroundCanvas.on('mouse:up', function (event: any) {
      if (isPatternSearch() && event.button !== 2) {
        Utilities.clearSelection();

        var objectFound = false;
        var object = {} as any;
        var clickPoint = new fabric.Point(event.e.offsetX, event.e.offsetY);
        object.clickPoint = clickPoint;

        mouseState = 'up';
        ActiveCanvas.foregroundCanvas.forEachObject(function (obj) {
          if (!objectFound && obj.containsPoint(clickPoint)) {
            objectFound = true;
            object = obj;
            object.clickPoint = clickPoint;
          } else {
            object.clickPoint = clickPoint;
          }
        });

        if (object.type === 'rectangleWorkspace') {
          object.width = object.width * object.scaleX;
          object.height = object.height * object.scaleY;
          Calculate.setRectangleDimensions(object, Math.abs(object.width), Math.abs(object.height));
        }

        const { patternHeight, patternWidth, patternX, patternY } = calculatePatternArea(object);

        CallbackHandler.invokePatternSearchArea({
          canvasHeight: object.height,
          canvasWidth: object.width,
          canvasX: object.left,
          canvasY: object.top,
          patternHeight,
          patternWidth,
          patternX,
          patternY,
        });

        ActiveCanvas.foregroundCanvas.clear();
        Utilities.resetActiveTool();
      }
    });

    function calculatePatternArea(object: fabric.Rect) {
      const img = ActiveCanvas.canvas.backgroundImage as fabric.Image;

      const RASTER_IMAGE_DPI = 150; // assuming PNG image used for pattern search uses a DPI of 150
      const vectorRasterDpiRatio = RASTER_IMAGE_DPI / Config.DRAWING_DPI;

      let unsetX = object.left - img.left;
      if (img.originX === 'center') {
        unsetX += img.width / 2;
      }
      const patternX = unsetX * vectorRasterDpiRatio;

      let unsetY = object.top - img.top;
      if (img.originY === 'center') {
        unsetY += img.height / 2;
      }
      // flip Y coord because for pattern search the origin of an image is bottom left (Y axis is inverted)
      const patternY = (img.height - unsetY) * vectorRasterDpiRatio;

      const patternHeight = object.height * vectorRasterDpiRatio;
      const patternWidth = object.width * vectorRasterDpiRatio;

      return { patternHeight, patternWidth, patternX, patternY };
    }
  }
}
