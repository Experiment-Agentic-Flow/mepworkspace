import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveRun from '../+state/active-run';
import ActiveTool from '../+state/active-tool';
import Config from '../config/config';
import Constants from '../config/constants';
import Calculate from '../core/calculate';
import CallbackHandler from '../core/callback-handler';
import Connection, { ObjectConnection } from '../core/connection';
import DataSerializer from '../core/data-serializer';
import Decoration from '../core/decoration';
import ObjectFactory from '../core/object-factory';
import Utilities from '../core/utilities';
import { PolarUtilties } from '../core/utilities.polar';

/** DimensionLine Tool
 *  Tool that measures between 2 points
 *
 *  canvas.manager.js init calls bindToolDimensionLine
 *  set ActiveTool.name = 'dimensionLine' to activate
 *  it will use canvas scale for the measurement unless first point is placed inside a workspace with a different scale
 *
 */
export default class DimensionLineTool {
  static bindToolDimensionLine() {
    const options = resetOptions();

    let runStarted = false;
    let checkedDetailScale = false;
    let line;
    let endVertex;
    let startVertex;
    const objectsToSave = [];

    const canvas = ActiveCanvas.canvas;

    canvas.on('mouse:up', createHandler(onMouseUp));
    canvas.on('mouse:move', createHandler(onMouseMove));
    canvas.on('key:down', createHandler(onKeyDown));
    canvas.on(Constants.EVENTS.cancelRun, createHandler(cancelRun));

    return;

    function onMouseUp(event) {
      if (event.e.button !== 0) {
        return;
      }

      if (runStarted) {
        DataSerializer.saveObjects(objectsToSave, { isNew: true, unCount: false, notify: false, context: null });

        resetToolState();
        canvas.requestRenderAll();
        return;
      }

      runStarted = true;
      const pointer = ActiveCanvas.canvas.getPointer(event.e);
      options.groupId = Utilities.generateGuid();

      line = ObjectFactory.buildLine(options, [pointer.x, pointer.y, pointer.x, pointer.y]);
      const lengthText = Decoration.drawLengthText('');
      Decoration.attach(line, lengthText, true);

      options.lineEnding = 'doubleLine';
      options.ordinal = 0;
      startVertex = ObjectFactory.buildAmorphousVertex(options, line.x2, line.y2);

      options.ordinal = 2;
      endVertex = ObjectFactory.buildAmorphousVertex(options, line.x1, line.y1);

      const connectionStart: ObjectConnection[] = [{ attach: 'start', line: line, mirror: true, mirrorObj: endVertex }];
      const connectionEnd: ObjectConnection[] = [{ attach: 'end', line: line, mirror: true, mirrorObj: startVertex }];

      Connection.connect(startVertex, connectionStart);

      Connection.connect(endVertex, connectionEnd);

      ActiveCanvas.canvas.add(line);
      ActiveCanvas.canvas.add(startVertex);
      ActiveCanvas.canvas.add(endVertex);

      objectsToSave.push(line);
      objectsToSave.push(startVertex);
      objectsToSave.push(endVertex);

      if (!checkedDetailScale) {
        const detailScale = Utilities.getDetailScale(startVertex);

        [options, line, startVertex, endVertex, ...objectsToSave].forEach((o) => {
          o.detailScaleMultiplier = detailScale.detailScaleMultiplier;
          o.workspaceId = detailScale.workspaceId;
        });

        checkedDetailScale = true;
      }
    }

    function onMouseMove(event) {
      if (!runStarted) {
        return;
      }

      const pCoords = PolarUtilties.getPointerOrPolarCoords(event.e, line.x1, line.x2);

      line.set({
        x2: pCoords.x,
        y2: pCoords.y,
        scaleX: 1,
        scaleY: 1,
      });

      endVertex.set({
        left: pCoords.x,
        top: pCoords.y,
        scaleX: 1,
        scaleY: 1,
      });

      const rawLength = Calculate.lineLength(line.x1, line.y1, pCoords.x, pCoords.y);
      let calcLength = 0;
      if (options.detailScaleMultiplier) {
        calcLength = rawLength * options.detailScaleMultiplier;
      } else {
        calcLength = rawLength * Config.SCALEMULTIPLIER;
      }

      calcLength = Math.round(calcLength * 1e2) / 1e2;
      line.rawLength = rawLength;
      line.length = calcLength;

      if (line.decorations) {
        line.updateDecorations(true);
        line.showDecorations(true);
      }

      const angle = Calculate.lineAngle(line.x1, line.y1, line.x2, line.y2);
      startVertex.angle = angle;
      endVertex.angle = angle;
      line.setCoords();
      endVertex.setCoords();
      ActiveCanvas.canvas.requestRenderAll();
    }

    function onKeyDown(e) {
      if (e.which === Constants.KEY_CODES.Escape) {
        cancelRun();
      }
    }

    function cancelRun(external = false) {
      external = external === true;

      ActiveRun.inProgress = false;

      objectsToSave.forEach((obj) => {
        if (obj.decorations) {
          obj.removeDecorations();
        }
        canvas.remove(obj);
      });

      resetToolState();
      canvas.requestRenderAll();

      CallbackHandler.invoke({
        name: Constants.CALLBACK.cancelRunCallBack,
        type: 'notify',
        data: { external },
      });
    }

    function resetToolState() {
      runStarted = false;
      objectsToSave.length = 0;

      resetOptions(options);

      checkedDetailScale = false;
      Utilities.resetActiveTool();
    }

    function resetOptions(options = {}) {
      return Object.assign(options, {
        groupId: '',
        groupType: 'dimensionLine',
        ordinal: 1,
        lineEnding: '',
        detailScaleMultiplier: null,
        workspaceId: '',
      });
    }

    /**
     * Creates event handler (function) for this tool.
     */
    function createHandler(handler: (args?) => void) {
      return function (eventArg) {
        if (ActiveTool.tool?.name === 'dimensionLine' && ActiveMode.mode?.name !== Constants.MODES.pan) {
          handler(eventArg);
        }
      };
    }
  }
}
