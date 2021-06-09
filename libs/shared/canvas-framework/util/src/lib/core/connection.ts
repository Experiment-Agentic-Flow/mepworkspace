import Calculate from './calculate';

/** The Connection class enables the user to connect one or more objects together
 * so that they move in tandem with each other
 * option mirror property allows two objects to move in tandem but with their orientations mirrored
 * To use:
 * pass the object you want to connect things too and an array of connection objects to self.connections.connect
 * object is a standard fabric object
 * connection is an array of connection objects
 * [{
 *  attach: "start" | "end" what part of the line are we connecting too
 *  line: canvas line object,
 *  mirrorObj: canvas object
 *  }
 * ]
 *
 * Example:
 * var connections = [{ attach: "end", line: myFirstLine }, { attach: "start", line: mySecondLine }];
 *       Connections.connect(myCircle, connections);
 *
 * myCircle will now have the following methods updateConnections and removeConnection
 * call those methods to update the location of any connections on myCircle or remove the connection by id
 *
 * connecting an object creates a connectionIds array that is serialized
 * when saving the object
 *
 * bindConnectedObjects in uses this connectionId array to reconnect objects on load
 *
 * Functions:
 * connect
 * creates 2 new functions on the object
 * updateConnections: call to update the position of any connected objects
 * removeConnection: removes the connection by id
 */
export interface ObjectConnection {
  attach: 'start' | 'end';
  line: any;
  mirrorObj?: any;
}

export interface ObjectConnectionIds {
  attach: 'start' | 'end';
  lineId: string;
  mirrorObjId?: string;
}

export default class Connection {
  static connect(object: any, connections: ObjectConnection[]) {
    object.connections = object.connections || [];
    object.connectionIds = object.connectionIds || [];

    object.connections = object.connections.concat(connections);

    const existingIdx = object.connectionIds.findIndex((x: { lineId: string }) => x.lineId === connections[0].line.id);
    if (existingIdx < 0) {
      object.connectionIds = object.connectionIds.concat(processConnections(connections));
    }

    function processConnections(connections: ObjectConnection[]) {
      var connectionIds: Array<ObjectConnectionIds> = [];
      connections.forEach((element) => {
        var connectionId: ObjectConnectionIds = {
          attach: element.attach,
          lineId: element.line.id,
          mirrorObjId: element.mirrorObj ? element.mirrorObj.id : null,
        };

        connectionIds.push(connectionId);
      });

      return connectionIds;
    }

    object.updateConnections =
      object.updateConnections ||
      function (ignoreLength: boolean) {
        //ignore length calculations
        for (var idx in object.connections) {
          var left = object.left;
          var top = object.top;

          if (object.connections[idx].attach === 'end') object.connections[idx].line.set({ x2: left, y2: top });
          else object.connections[idx].line.set({ x1: left, y1: top });

          object.connections[idx].line.setCoords();

          if (!ignoreLength) {
            const lineLengths = Calculate.getScaledLineLengths(object.connections[idx].line);
            object.connections[idx].line.length = lineLengths.length;
            object.connections[idx].line.rawLength = lineLengths.rawLength;
          }

          if (object.connections[idx].mirrorObj) {
            var line = object.connections[idx].line;
            var mirrorObj = object.connections[idx].mirrorObj;
            var angle = Calculate.lineAngle(line.x1, line.y1, line.x2, line.y2);

            var angleAdj = object.type === 'triangle' || mirrorObj.type === 'triangle' ? 90 : 0;
            object.angle = angle + angleAdj;
            mirrorObj.angle = object.angle;
          }

          if (object.connections[idx].line.decorations) {
            object.connections[idx].line.updateDecorations(true);
            object.connections[idx].line.showDecorations(true);
          }
        }
      };

    object.removeConnection =
      object.removeConnection ||
      function (id: string) {
        object.connections = object.connections.filter((objs: { line: { id: string } }) => objs.line.id !== id);
        object.connectionIds = object.connectionIds.filter((objs: { lineId: string }) => objs.lineId !== id);
      };
  }

  /**
   * Binds connected object references to given objects that specify connected object ids.
   * @param objects Array of potentially connected objects (should contain both the
   * objects to be connected and the objects to connect to).
   */
  static bindConnectedObjects(objects: any[]) {
    objects.forEach((obj) => {
      if (!Array.isArray(obj.connectionIds)) {
        return;
      }

      obj.connectionIds.forEach((connectionId) => {
        const line = objects.find((o) => o.id === connectionId.lineId);
        if (!line) {
          return;
        }

        const mirrorObj = connectionId.mirrorObjId && objects.find((o) => o.id === connectionId.mirrorObjId);

        const connection: ObjectConnection = {
          attach: connectionId.attach,
          line,
          mirrorObj,
        };
        Connection.connect(obj, [connection]);
        obj.updateConnections(true);
      });
    });
  }
}
