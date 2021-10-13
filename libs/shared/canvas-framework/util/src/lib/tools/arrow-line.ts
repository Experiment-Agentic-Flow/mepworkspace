import { ObjectUtils } from '@hcworkspace/shared/annotations/util';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveTool from '../+state/active-tool';
import Constants from '../config/constants';
import Calculate from '../core/calculate';
import Connection, { ObjectConnection } from '../core/connection';
import DataSerializer from '../core/data-serializer';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';

export default class ArrowLineTool {
  static bindToolArrowLine(_connection: Connection, _dataSerializer: DataSerializer) {
    var isArrowline = function () {
      return 'arrowLine' === ActiveTool.tool.name && ActiveMode.mode.name !== Constants.MODES.pan;
    };

    var options = {
      groupId: '',
      groupType: 'arrow',
    };

    var runStarted = false;
    var line: any;
    var arrow: any;
    var circle: any;
    var objectsToSave: any[] = [];

    ActiveCanvas.foregroundCanvas.on('mouse:up', function (event: any) {
      if (isArrowline() && event.e.button === 0) {
        if (runStarted) {
          runStarted = false;
          options.groupId = '';
          _dataSerializer.saveObjects(objectsToSave, { isNew: true, unCount: false, notify: false, context: null });
          objectsToSave.length = 0;
          Utilities.resetActiveTool();
          return;
        } else {
          runStarted = true;
          var pointer = ActiveCanvas.foregroundCanvas.getPointer(event.e);
          options.groupId = ObjectUtils.generateGuid();

          line = ObjectFactory.buildLine(options, [pointer.x, pointer.y, pointer.x, pointer.y]);
          arrow = ObjectFactory.buildTriangle(options, -45, 20, 20);
          circle = ObjectFactory.buildCircle(options, line.x2, line.y2);

          const connectionStart: ObjectConnection[] = [{ attach: 'start', line: line, mirrorObj: arrow }];
          const connectionEnd: ObjectConnection[] = [{ attach: 'end', line: line, mirrorObj: circle }];

          _connection.connect(circle, connectionStart);

          _connection.connect(arrow, connectionEnd);

          ActiveCanvas.foregroundCanvas.add(line);
          ActiveCanvas.foregroundCanvas.add(circle);
          ActiveCanvas.foregroundCanvas.add(arrow);

          objectsToSave.push(arrow);
          objectsToSave.push(circle);
          objectsToSave.push(line);
        }
      }
    });

    ActiveCanvas.foregroundCanvas.on('mouse:move', function (event) {
      if (isArrowline()) {
        if (!runStarted) {
          return;
        }

        var pointer = ActiveCanvas.foregroundCanvas.getPointer(event.e);

        line.set({
          x2: pointer.x,
          y2: pointer.y,
          scaleX: 1,
          scaleY: 1,
        });

        arrow.set({
          left: pointer.x,
          top: pointer.y,
          scaleX: 1,
          scaleY: 1,
        });

        var angle = Calculate.lineAngle(line.x1, line.y1, line.x2, line.y2);
        arrow.angle = angle + 90;
        arrow.setCoords();
        line.setCoords();
        ActiveCanvas.foregroundCanvas.requestRenderAll();
      }
    });
  }
}
