import { Point } from 'fabric/fabric-impl';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import Config from '../config/config';
import { CURSORS, MODES, MOUSE_EVENT_BUTTONS } from '../config/constants';
import Utilities from '../core/utilities';

export default class PanMode {
  static bindPanMode() {
    var mouseDown = false;

    var canPan = function (event: any) {
      return event.e?.button === MOUSE_EVENT_BUTTONS.middle || ActiveMode.mode.name === MODES.pan;
    };

    var panKey = function (key: number) {
      var panKeys = [37, 38, 39, 40];
      var allowed = panKeys.includes(key);
      return allowed;
    };

    function onMouseDownBefore(event) {
      if (canPan(event) && !mouseDown) {
        Utilities.setCursors(CURSORS.panning, CURSORS.panning);
        mouseDown = true;
        ActiveCanvas.canvas.requestRenderAll();
      }
    }

    ActiveCanvas.canvas.on('mouse:down:before', onMouseDownBefore);
    ActiveCanvas.foregroundCanvas.on('mouse:down:before', onMouseDownBefore);

    function onMouseMove(event: any) {
      if (mouseDown) {
        var delta = new fabric.Point(event.e.movementX, event.e.movementY);
        relativePan(delta);
      }
    }

    ActiveCanvas.canvas.on('mouse:move', onMouseMove);
    ActiveCanvas.foregroundCanvas.on('mouse:move', onMouseMove);

    function onKeyDown(event: any) {
      if (panKey(event.keyCode)) {
        var delta: Point;

        const step = Config.PANSTEP * ActiveCanvas.backgroundCanvas.getZoom();

        switch (event.keyCode) {
          case 39: //pan left on right arrow
            delta = new fabric.Point(-step, 0);
            break;
          case 40: //pan up on down arrow
            delta = new fabric.Point(0, -step);
            break;

          case 37: //pan right on left arrow
            delta = new fabric.Point(step, 0);
            break;

          case 38: //pan down on up arrow
            delta = new fabric.Point(0, step);
            break;

          default:
            return;
        }

        relativePan(delta);
      }
    }

    ActiveCanvas.canvas.on('key:down', onKeyDown);
    ActiveCanvas.foregroundCanvas.on('key:down', onKeyDown);

    function onMouseUp(event: any) {
      if (mouseDown) {
        if (event.e.button === MOUSE_EVENT_BUTTONS.right) {
          Utilities.setCursors(CURSORS.panning, CURSORS.panning);
        } else {
          Utilities.resetCursorForActiveMode();
          mouseDown = false;
        }
      }
    }

    ActiveCanvas.canvas.on('mouse:up', onMouseUp);
    ActiveCanvas.foregroundCanvas.on('mouse:up', onMouseUp);

    function onPanCancelled() {
      mouseDown = false;
      Utilities.resetCursorForActiveMode();
    }

    ActiveCanvas.canvas.on('pan:cancelled', onPanCancelled);
    ActiveCanvas.foregroundCanvas.on('pan:cancelled', onPanCancelled);

    function onMouseWheel(event: any) {
      const delta = event.e.wheelDelta ? event.e.wheelDelta / 10 : event.e.detail ? -event.e.detail : 0;

      let zoom = ActiveCanvas.backgroundCanvas.getZoom() + delta / 100;

      if (zoom > 5) zoom = 5;
      if (zoom < 0.1) zoom = 0.1;
      let point = new fabric.Point(event.e.offsetX, event.e.offsetY);
      zoomToPoint(point, zoom);
      event.e.preventDefault();
      event.e.stopPropagation();
    }

    ActiveCanvas.canvas.on('mouse:wheel', onMouseWheel);
    ActiveCanvas.foregroundCanvas.on('mouse:wheel', onMouseWheel);

    function relativePan(point: fabric.Point) {
      // TODO: move to ActiveCanvas

      ActiveCanvas.backgroundCanvas.relativePan(point);
      ActiveCanvas.backgroundCanvas.requestRenderAll();
      ActiveCanvas.canvas.requestRelativePan(point);
      ActiveCanvas.canvas.requestRenderAll();
      ActiveCanvas.foregroundCanvas.relativePan(point);
      ActiveCanvas.foregroundCanvas.requestRenderAll();
    }

    function zoomToPoint(point: fabric.Point, zoom: number) {
      // TODO: move to ActiveCanvas

      ActiveCanvas.backgroundCanvas.zoomToPoint(point, zoom);
      ActiveCanvas.backgroundCanvas.requestRenderAll();
      ActiveCanvas.canvas.requestZoomToPoint(point, zoom);
      ActiveCanvas.canvas.requestRenderAll();
      ActiveCanvas.foregroundCanvas.zoomToPoint(point, zoom);
      ActiveCanvas.foregroundCanvas.requestRenderAll();
    }
  }
}
