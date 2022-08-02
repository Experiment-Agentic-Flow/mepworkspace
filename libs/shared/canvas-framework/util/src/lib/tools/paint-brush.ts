import { ObjectUtils } from '@hcworkspace/shared/annotations/util';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/canvas-framework/model';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveRun from '../+state/active-run';
import ActiveTool from '../+state/active-tool';
import Constants, { MODES } from '../config/constants';
import CallbackHandler from '../core/callback-handler';
import DataSerializer from '../core/data-serializer';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';

export default class PaintBrushTool {
  static bindToolBrush(dataSerializer: DataSerializer) {
    const TYPE_BRUSH = 'brush';

    const options = {
      groupId: '',
      groupType: TYPE_BRUSH,
    };

    const objectsToSave: any[] = [];

    ActiveCanvas.canvas.on('mouse:up', createHandler(onMouseUp));
    ActiveCanvas.canvas.on('mouse:move', createHandler(onMouseMove));
    ActiveCanvas.canvas.on('path:created', createHandler(onPathCreated));
    ActiveCanvas.canvas.on('key:down', createHandler(onKeyDown));
    ActiveCanvas.canvas.on(Constants.EVENTS.endRun, createHandler(endRun));
    ActiveCanvas.canvas.on(Constants.EVENTS.cancelRun, createHandler(cancelRun));

    return;

    function onMouseUp() {
      if (ActiveCanvas.canvas.isDrawingMode === true && !ActiveMode.isPanning &&
        ActiveMode.mode.name !== MODES.pan) {
        ActiveCanvas.canvas.isDrawingMode = false;
      }
    }

    function onMouseMove() {
      if (ActiveCanvas.canvas.isDrawingMode === false && !ActiveMode.isPanning &&
        ActiveMode.mode.name !== MODES.pan) {
        ActiveCanvas.canvas.isDrawingMode = true;

        ActiveCanvas.canvas.freeDrawingBrush.color = ActiveTool.properties.stroke;
        ActiveCanvas.canvas.freeDrawingBrush.width = ActiveTool.properties.strokeWidth;
      }
    }

    function onPathCreated(event: any) {
      if (!options.groupId) {
        options.groupId = ObjectUtils.generateGuid();
      }

      const path = ObjectFactory.buildPath(event.path, options);
      objectsToSave.push(path);
      ActiveRun.run = objectsToSave;
      CallbackHandler.invoke({
        name: CANVAS_CALLBACK_NAME.getCurrentRunCallBack,
        type: 'notify',
        data: { currentRun: ActiveRun.run },
      });
    }

    function onKeyDown(e: any) {
      if (e.which === Constants.KEY_CODES.Enter) {
        endRun();
      } else if (e.which === Constants.KEY_CODES.Escape) {
        cancelRun({});
      }
    }

    function endRun() {
      dataSerializer.saveObjects(objectsToSave, {
        isNew: true,
        unCount: false,
        notify: false,
        context: null,
      });
      resetToolState();
    }

    function cancelRun(args: { isExternal?: boolean }) {
      objectsToSave.forEach((obj) => {
        ActiveCanvas.canvas.remove(objectsToSave[obj]);
      });

      resetToolState();

      CallbackHandler.invokeCancelRunCallback({
        isExternal: args.isExternal,
      });
    }

    function resetToolState() {
      options.groupId = '';
      objectsToSave.length = 0;
      Utilities.resetActiveTool();
    }

    /**
     * Creates event handler (function) for this tool.
     * @param {function} handler
     */
    function createHandler(handler: any) {
      return function (eventArg: any) {
        if (ActiveTool.tool && ActiveTool.tool.name === TYPE_BRUSH) {
          handler(eventArg);
        }
      };
    }
  }
}
