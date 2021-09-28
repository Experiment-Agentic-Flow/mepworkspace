import { Point } from 'fabric/fabric-impl';
import ActiveCanvas from '../+state/active-canvas';
import { ActiveKeys } from '../+state/active-keys';
import ActiveMode from '../+state/active-mode';
import ActiveRun from '../+state/active-run';
import Config from '../config/config';
import Constants from '../config/constants';
import Utilities from '../core/utilities';

export default class PanMode {
  static bindPanMode() {
    var mouseDown = false;

    var isPatternSearch = function () {
      return 'Auto Count' === ActiveMode.mode.name;
    };

    var canPan = function (event: any) {
      let button = -1;
      if (event.e && event.e.button) button = event.e.button;

      let allowed =
        !isPatternSearch() &&
        !event.target?.selectable &&
        (!ActiveRun.inProgress ||
          ActiveKeys.keys.activeCode === Constants.KEY_CODES.spacebar ||
          button === 1 ||
          ActiveMode.mode.name === Constants.MODES.pan);
      return allowed;
    };

    var panKey = function (key: number) {
      var panKeys = [37, 38, 39, 40];
      var allowed = panKeys.includes(key);
      return allowed;
    };

    function onMouseDownBefore(event) {
      if (canPan(event) && !mouseDown) {
        Utilities.setCursors(Constants.CURSORS.panning, Constants.CURSORS.panning);
        mouseDown = true;
        ActiveCanvas.canvas.selection = false;
        ActiveCanvas.canvas.requestRenderAll();
      }
    }

    ActiveCanvas.canvas.on('mouse:down:before', onMouseDownBefore);
    ActiveCanvas.foregroundCanvas.on('mouse:down:before', onMouseDownBefore);

    function onMouseMove(event: any) {
      if (mouseDown) {
        var delta = new fabric.Point(event.e.movementX, event.e.movementY);
        ActiveCanvas.canvas.relativePan(delta);
        ActiveCanvas.foregroundCanvas.relativePan(delta);
        ActiveCanvas.canvas.requestRenderAll();
        ActiveCanvas.foregroundCanvas.requestRenderAll();
      }
    }

    ActiveCanvas.canvas.on('mouse:move', onMouseMove);
    ActiveCanvas.foregroundCanvas.on('mouse:move', onMouseMove);

    function onKeyDown(event: any) {
      if (panKey(event.keyCode)) {
        var delta: Point;

        switch (event.keyCode) {
          case 39: //pan left on right arrow
            delta = new fabric.Point(-Config.PANSTEP * ActiveCanvas.canvas.getZoom(), 0);
            break;
          case 40: //pan up on down arrow
            delta = new fabric.Point(0, -Config.PANSTEP * ActiveCanvas.canvas.getZoom());
            break;

          case 37: //pan right on left arrow
            delta = new fabric.Point(Config.PANSTEP * ActiveCanvas.canvas.getZoom(), 0);
            break;

          case 38: //pan down on up arrow
            delta = new fabric.Point(0, Config.PANSTEP * ActiveCanvas.canvas.getZoom());
            break;

          default:
            delta = new fabric.Point(0, 0);
            break;
        }

        ActiveCanvas.canvas.relativePan(delta);
        ActiveCanvas.foregroundCanvas.relativePan(delta);
        ActiveCanvas.canvas.requestRenderAll();
        ActiveCanvas.foregroundCanvas.requestRenderAll();
      }
    }

    ActiveCanvas.canvas.on('key:down', onKeyDown);
    ActiveCanvas.foregroundCanvas.on('key:down', onKeyDown);

    function onMouseUp(event: any) {
      if (mouseDown) {
        if (ActiveMode.mode.name === Constants.MODES.pan) {
          Utilities.setCursors(Constants.CURSORS.default, Constants.CURSORS.default);
        } else if (ActiveRun.inProgress) {
          Utilities.setCursors(Constants.CURSORS.activeTool, Constants.CURSORS.activeTool);
        } else {
          Utilities.setCursors(Constants.CURSORS.default, Constants.CURSORS.hover);
        }

        ActiveCanvas.canvas.selection = true;
        if (event.e.button === 2) {
          Utilities.setCursors(Constants.CURSORS.panning, Constants.CURSORS.panning);
        } else {
          mouseDown = false;
        }
      }
    }

    ActiveCanvas.canvas.on('mouse:up', onMouseUp);
    ActiveCanvas.foregroundCanvas.on('mouse:up', onMouseUp);

    function onPanCancelled() {
      mouseDown = false;
      Utilities.setCursors(Constants.CURSORS.default, Constants.CURSORS.default);
    }

    ActiveCanvas.canvas.on('pan:cancelled', onPanCancelled);
    ActiveCanvas.foregroundCanvas.on('pan:cancelled', onPanCancelled);

    function onMouseWheel(event: any) {
      const delta = event.e.wheelDelta ? event.e.wheelDelta / 10 : event.e.detail ? -event.e.detail : 0;

      let zoom = ActiveCanvas.canvas.getZoom() + delta / 100;

      if (zoom > 5) zoom = 5;
      if (zoom < 0.1) zoom = 0.1;
      let point = new fabric.Point(event.e.offsetX, event.e.offsetY);
      ActiveCanvas.canvas.zoomToPoint(point, zoom);
      ActiveCanvas.foregroundCanvas.zoomToPoint(point, zoom);
      ActiveCanvas.canvas.requestRenderAll();
      ActiveCanvas.foregroundCanvas.requestRenderAll();
      event.e.preventDefault();
      event.e.stopPropagation();
    }

    ActiveCanvas.canvas.on('mouse:wheel', onMouseWheel);
    ActiveCanvas.foregroundCanvas.on('mouse:wheel', onMouseWheel);
  }
}
