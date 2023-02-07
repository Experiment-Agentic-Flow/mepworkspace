import { Injectable } from '@angular/core';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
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

export type ConnectedObject = {
  connections: ObjectConnection[];
  connectionIds: ObjectConnectionIds[];
  updateConnections: (ignoreLength: boolean) => void;
  removeConnection: (lineId: string) => void;
};

@Injectable({
  providedIn: 'root',
})
export default class Connection {
  constructor(private annotationObjectInfo: AnnotationObjectInfo) {}

  connect(object: Partial<ConnectedObject>, connections: ObjectConnection[], ignoreLengths = false) {
    object.connections = object.connections || [];
    object.connectionIds = object.connectionIds || [];

    object.connections = object.connections.concat(connections);

    const existingIdx = object.connectionIds.findIndex((x) => x.lineId === connections[0].line.id);
    if (existingIdx < 0) {
      object.connectionIds = object.connectionIds.concat(processConnections(connections));
    }

    function processConnections(connections: ObjectConnection[]) {
      const connectionIds: Array<ObjectConnectionIds> = [];
      connections.forEach((element) => {
        const connectionId: ObjectConnectionIds = {
          attach: element.attach,
          lineId: element.line.id,
          mirrorObjId: element.mirrorObj ? element.mirrorObj.id : null,
        };

        connectionIds.push(connectionId);
      });

      return connectionIds;
    }

    object.updateConnections ||= (ignoreLength: boolean) => {
      this.updateConnections(object, ignoreLength);
    };

    object.removeConnection ||= (lineId: string) => {
      Connection.disconnect(object, lineId);
    };

    object.updateConnections(ignoreLengths);
  }

  private updateConnections(object, ignoreLength) {
    const { left, top } = this.annotationObjectInfo.getAbsoluteCoords(object);

    const connections = object.connections as ObjectConnection[];
    connections.forEach((connection) => {
      if (connection.attach === 'end') {
        connection.line.set({ x2: left, y2: top });
      } else {
        connection.line.set({ x1: left, y1: top });
      }

      connection.line.setCoords();

      if (!ignoreLength) {
        const lineLengths = Calculate.getScaledLineLengths(connection.line);
        connection.line.length = lineLengths.length;
        connection.line.rawLength = lineLengths.rawLength;
      }

      if (connection.mirrorObj) {
        const line = connection.line;
        const mirrorObj = connection.mirrorObj;
        const angle = Calculate.lineAngle(line.x1, line.y1, line.x2, line.y2);

        const angleAdj = object.type === 'triangle' || mirrorObj.type === 'triangle' ? 90 : 0;
        object.angle = angle + angleAdj;
        mirrorObj.angle = object.angle;
      }

      if (connection.line.decorations) {
        connection.line.updateDecorations(true);
        connection.line.showDecorations(true);
      }
    });
  }

  /**
   * @returns disconnected line if line with the given id was connected to the given object, falsy otherwise
   */
  static disconnect(
    object: { connections?: ObjectConnection[]; connectionIds?: ObjectConnectionIds[] },
    lineId: string
  ) {
    this.removeObjectConnectionId(object, lineId);
    const removedConnection = this.removeObjectConnection(object, lineId);
    return removedConnection;
  }

  private static removeObjectConnectionId(object: { connectionIds?: ObjectConnectionIds[] }, lineId: string) {
    const connectionIds = object.connectionIds;
    if (!Array.isArray(connectionIds)) {
      return;
    }

    const indexOfId = connectionIds.findIndex((x) => x.lineId === lineId);
    if (indexOfId < 0) {
      return;
    }

    connectionIds.splice(indexOfId, 1);
  }

  private static removeObjectConnection(object: { connections?: ObjectConnection[] }, lineId: string) {
    const connections = object.connections;
    if (!Array.isArray(connections)) {
      return;
    }

    const indexOfObj = connections.findIndex((x) => x.line?.id === lineId);
    const lineObj = connections[indexOfObj];
    if (!lineObj) {
      return;
    }

    connections.splice(indexOfObj, 1);
    return lineObj;
  }

  /**
   * Binds connected object references to given objects that specify connected object ids.
   * @param objects Array of potentially connected objects (should contain both the
   * objects to be connected and the objects to connect to).
   */
  bindConnectedObjects(objects: any[]) {
    objects.forEach((obj) => {
      if (!Array.isArray(obj.connectionIds)) {
        return;
      }

      const connectionIds = [...obj.connectionIds];
      obj.connectionIds = [];
      connectionIds.forEach((connectionId) => {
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
        this.connect(obj, [connection]);
        obj.updateConnections(true);
      });
    });
  }

  /**
   * @returns true if given objects include both start and end connections for the given line
   */
  isLineFullyConnectedToObjects(line: ObjectConnection['line'], objects: Partial<ConnectedObject>[]) {
    const attachments: ObjectConnection['attach'][] = ['start', 'end'];
    return attachments.every((attach) => {
      return objects.some((obj) => this.isLineConnectedToObject(line, obj, attach));
    });
  }

  isLineConnectedToObject(
    line: ObjectConnection['line'],
    obj: Partial<ConnectedObject>,
    attach: ObjectConnection['attach']
  ) {
    return Boolean(
      obj.connections?.some((connection) => {
        return connection.attach === attach && connection.line === line;
      })
    );
  }
}
