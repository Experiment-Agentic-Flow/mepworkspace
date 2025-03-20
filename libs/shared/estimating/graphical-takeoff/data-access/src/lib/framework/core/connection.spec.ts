import { TestBed } from '@angular/core/testing';
import { ObjectConnectionIds } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from '@hcworkspace/shared/estimating/annotations/util';
import {
  ConnectableLine,
  ConnectedObject,
  FabricDimensionAnnotation,
  FabricDimensionLineAnnotation,
  FabricDimensionVertexAnnotation,
  FabricLengthTakeoffAnnotation,
  FabricLengthTakeoffCircleAnnotation,
  FabricLengthTakeoffLineAnnotation,
  ObjectConnection,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import Calculate from './calculate';
import Connection from './connection';

describe('Connection', () => {
  let annotationObjectInfo: AnnotationObjectInfo;
  let calculate: Calculate;
  let connection: Connection;

  beforeEach(() => {
    annotationObjectInfo = MockService(AnnotationObjectInfo);
    spyOnAllFunctions(annotationObjectInfo);

    calculate = MockService(Calculate);
    spyOnAllFunctions(calculate);
    (calculate.getScaledLineLengths as jest.Mock).mockReturnValue({ length: 1, rawLength: 1 });

    annotationObjectInfo.getAbsoluteCoordsOffset = jest.fn().mockReturnValue({
      left: 0,
      top: 0,
    });

    connection = TestBed.configureTestingModule({
      providers: [
        { provide: AnnotationObjectInfo, useValue: annotationObjectInfo },
        { provide: Calculate, useValue: calculate },
      ],
    }).inject(Connection);
  });

  describe('disconnect', () => {
    it('should not throw if given object does not have connections', () => {
      expect(() => Connection.disconnect({}, 'line-id')).not.toThrow();
    });

    it('if connection is not set, it should still delete a set connection id', () => {
      const connectionId1: ObjectConnectionIds = { attach: 'start', lineId: 'line1-id' };
      const connectionId2: ObjectConnectionIds = { attach: 'end', lineId: 'line2-id' };
      const connectionIds: ObjectConnectionIds[] = [connectionId1, connectionId2];
      const obj = { connectionIds };

      const result = Connection.disconnect(obj, 'line1-id');

      expect(result).toBeFalsy();
      expect(obj.connectionIds).toBe(connectionIds);
      expect(obj.connectionIds).toEqual([connectionId2]);
    });

    it('if connection id is not set, it should still delete a set connection', () => {
      const connection1: ObjectConnection = { attach: 'start', line: { id: 'line1-id' } as ConnectableLine };
      const connection2: ObjectConnection = { attach: 'end', line: { id: 'line2-id' } as ConnectableLine };
      const connections: ObjectConnection[] = [connection1, connection2];
      const obj = { connections };

      const result = Connection.disconnect(obj, 'line1-id');

      expect(result).toBe(connection1);
      expect(obj.connections).toBe(connections);
      expect(obj.connections).toEqual([connection2]);
    });

    it('should remove both connection and connection id if set', () => {
      const connectionId1: ObjectConnectionIds = { attach: 'start', lineId: 'line1-id' };
      const connectionId2: ObjectConnectionIds = { attach: 'end', lineId: 'line2-id' };
      const connectionIds: ObjectConnectionIds[] = [connectionId1, connectionId2];
      const connection1: ObjectConnection = { attach: 'start', line: { id: 'line1-id' } as ConnectableLine };
      const connection2: ObjectConnection = { attach: 'end', line: { id: 'line2-id' } as ConnectableLine };
      const connections: ObjectConnection[] = [connection1, connection2];
      const obj = { connectionIds, connections };

      const result = Connection.disconnect(obj, 'line1-id');

      expect(result).toBe(connection1);
      expect(obj.connections).toEqual([connection2]);
      expect(obj.connectionIds).toEqual([connectionId2]);
    });

    it('should not remove connection or connection id if not found by id', () => {
      const connectionId1: ObjectConnectionIds = { attach: 'start', lineId: 'line1-id' };
      const connectionId2: ObjectConnectionIds = { attach: 'end', lineId: 'line2-id' };
      const connectionIds: ObjectConnectionIds[] = [connectionId1, connectionId2];
      const connection1: ObjectConnection = { attach: 'start', line: { id: 'line1-id' } as ConnectableLine };
      const connection2: ObjectConnection = { attach: 'end', line: { id: 'line2-id' } as ConnectableLine };
      const connections: ObjectConnection[] = [connection1, connection2];
      const obj = { connectionIds, connections };

      const result = Connection.disconnect(obj, 'line3-id');

      expect(result).toBeFalsy();
      expect(obj.connections).toBe(connections);
      expect(obj.connections).toEqual([connection1, connection2]);
      expect(obj.connectionIds).toBe(connectionIds);
      expect(obj.connectionIds).toEqual([connectionId1, connectionId2]);
    });
  });

  describe('bindConnectedObjects', () => {
    beforeEach(() => {
      jest.spyOn(connection, 'connect').mockImplementation();
    });

    it('should connect circle to line by lineId', () => {
      const circle = {
        id: 'circleId0',
        connectionIds: [{ attach: 'start', lineId: 'lineId0' }],
      } as FabricLengthTakeoffCircleAnnotation;
      const line = { id: 'lineId0' } as FabricLengthTakeoffLineAnnotation;
      const objects = [
        circle,
        { id: 'somethingElse0' },
        line,
        { id: 'somethingElse1' },
        { id: 'somethingElse2' },
      ] as FabricLengthTakeoffAnnotation[];

      connection.bindConnectedObjects([...objects]);

      expect(jest.spyOn(connection, 'connect').mock.calls.length).toBe(1);
      expect(connection.connect).toHaveBeenCalledWith(circle, [{ attach: 'start', line, mirrorObj: undefined }], false);
    });

    it('should not attempt to connect if line is not found by lineId', () => {
      const objects: { id: string; connectionIds?: ObjectConnectionIds[]; updateConnections?: Function }[] = [
        { id: 'circleId0', connectionIds: [{ attach: 'start', lineId: 'lineId0' }] },
        { id: 'somethingElse0' },
        { id: 'somethingElse1' },
        { id: 'somethingElse2' },
      ];

      connection.bindConnectedObjects([...objects]);

      expect(connection.connect).not.toHaveBeenCalled();
    });

    it('should connect with mirrorObj by mirrorObjId', () => {
      const objects: { id: string; connectionIds?: ObjectConnectionIds[]; updateConnections?: Function }[] = [
        { id: 'circleId0', connectionIds: [{ attach: 'start', lineId: 'lineId0', mirrorObjId: 'mirrorId0' }] },
        { id: 'somethingElse0' },
        { id: 'lineId0' },
        { id: 'somethingElse1' },
        { id: 'mirrorId0' },
        { id: 'somethingElse2' },
      ];
      const circle = objects[0];
      const mirrorObj = objects[4];

      connection.bindConnectedObjects([...objects]);

      expect(connection.connect).toHaveBeenCalledWith(circle, [expect.objectContaining({ mirrorObj })], false);
    });

    it('should still attempt to connect if mirrorObj is not found by mirrorObjId', () => {
      const vertex = {
        id: 'circleId0',
        connectionIds: [{ attach: 'start', lineId: 'lineId0', mirrorObjId: 'mirrorId0' }],
      } as FabricDimensionVertexAnnotation;
      const line = { id: 'lineId0' } as FabricDimensionLineAnnotation;
      const objects = [
        vertex,
        { id: 'somethingElse0' },
        line,
        { id: 'somethingElse1' },
        { id: 'somethingElse2' },
      ] as FabricDimensionAnnotation[];

      connection.bindConnectedObjects([...objects]);

      expect(connection.connect).toHaveBeenCalledWith(vertex, [{ attach: 'start', line, mirrorObj: undefined }], false);
    });

    it('should remove not found connections', () => {
      const circle = {
        id: 'circleId0',
        connectionIds: [
          { attach: 'start', lineId: 'lineId0' },
          { attach: 'end', lineId: 'lineId1' },
        ],
        updateConnections: (_: boolean) => {},
      } as FabricLengthTakeoffCircleAnnotation;
      const line = { id: 'lineId0' } as FabricLengthTakeoffLineAnnotation;
      const objects = [circle, line] as FabricLengthTakeoffAnnotation[];

      connection.bindConnectedObjects([...objects]);

      expect(jest.spyOn(connection, 'connect').mock.calls.length).toBe(1);
      expect(connection.connect).toHaveBeenCalledWith(circle, [{ attach: 'start', line, mirrorObj: undefined }], false);
      expect(circle.connectionIds.length).toEqual(0); // how was connectionId previously 1?
    });
  });

  describe('connect', () => {
    beforeEach(() => {
      annotationObjectInfo.getAbsoluteCoords = jest.fn().mockReturnValue({ left: 15, top: 20 });
    });

    it('should set left and top for start attach', () => {
      const line = {
        x1: 0,
        y1: 0,
        set: function (x1, y1) {
          Object.assign(this, x1, y1);
        },
        setCoords: function () {},
      } as ConnectableLine;

      const connections: ObjectConnection[] = [{ attach: 'start', line }];

      const objects: {
        id: string;
        connections: ObjectConnection[];
      }[] = [
        {
          id: 'circleId0',
          connections: [],
        },
      ];

      jest.spyOn(connections[0].line, 'set');
      jest.spyOn(connections[0].line, 'setCoords');

      connection.connect(objects[0], connections);

      expect(line.set).toHaveBeenCalledWith({ x1: 15, y1: 20 });
    });

    it('should set left and top for end attach', () => {
      const line = {
        x2: 0,
        y2: 0,
        set: function (x2, y2) {
          Object.assign(this, x2, y2);
        },
        setCoords: function () {},
      } as ConnectableLine;

      const connections: ObjectConnection[] = [{ attach: 'end', line }];

      const objects: {
        id: string;
        connections: ObjectConnection[];
      }[] = [
        {
          id: 'circleId0',
          connections: [],
        },
      ];

      jest.spyOn(connections[0].line, 'set');
      jest.spyOn(connections[0].line, 'setCoords');

      connection.connect(objects[0], connections);

      expect(line.set).toHaveBeenCalledWith({ x2: 15, y2: 20 });
    });
  });

  describe('isLineFullyConnectedToObjects', () => {
    it('should return true if given objects include both "start" and "end" connections for given line', () => {
      const line = { id: 'line' } as ObjectConnection['line'];
      const objects: Partial<ConnectedObject>[] = [
        { connections: [{ line, attach: 'start' }] },
        { connections: [{ line, attach: 'end' }] },
      ];

      const result = connection.isLineFullyConnectedToObjects(line, objects);

      expect(result).toBe(true);
    });

    it('should return false if given objects include "start", but not "end" connections for given line', () => {
      const line = { id: 'line' } as ObjectConnection['line'];
      const objects: Partial<ConnectedObject>[] = [{ connections: [{ line, attach: 'start' }] }];

      const result = connection.isLineFullyConnectedToObjects(line, objects);

      expect(result).toBe(false);
    });

    it('should return false if given objects include "end", but not "start" connections for given line', () => {
      const line = { id: 'line' } as ObjectConnection['line'];
      const objects: Partial<ConnectedObject>[] = [{ connections: [{ line, attach: 'end' }] }];

      const result = connection.isLineFullyConnectedToObjects(line, objects);

      expect(result).toBe(false);
    });

    it('should return false if given objects do not include connections for given line', () => {
      const line = { id: 'line' } as ObjectConnection['line'];
      const objects: Partial<ConnectedObject>[] = [
        { connections: [{ line, attach: 'start' }] },
        { connections: [{ line, attach: 'end' }] },
      ];

      const result = connection.isLineFullyConnectedToObjects({ id: 'different-line' } as ConnectableLine, objects);

      expect(result).toBe(false);
    });
  });

  describe('isLineConnectedToObject', () => {
    it('should return true if object is connected to line with attachment "start"', () => {
      const line = { id: 'line' } as ObjectConnection['line'];
      const obj: Partial<ConnectedObject> = { connections: [{ line, attach: 'start' }] };

      const result = connection.isLineConnectedToObject(line, obj, 'start');

      expect(result).toBe(true);
    });

    it('should return true if object is connected to line with attachment "end"', () => {
      const line = { id: 'line' } as ObjectConnection['line'];
      const obj: Partial<ConnectedObject> = { connections: [{ line, attach: 'end' }] };

      const result = connection.isLineConnectedToObject(line, obj, 'end');

      expect(result).toBe(true);
    });

    it('should return false if object is connected to line with attachment "start" but "end" is checked', () => {
      const line = { id: 'line' } as ObjectConnection['line'];
      const obj: Partial<ConnectedObject> = { connections: [{ line, attach: 'start' }] };

      const result = connection.isLineConnectedToObject(line, obj, 'end');

      expect(result).toBe(false);
    });

    it('should return false if object is connected to line with attachment "end" but "start" is checked', () => {
      const line = { id: 'line' } as ObjectConnection['line'];
      const obj: Partial<ConnectedObject> = { connections: [{ line, attach: 'end' }] };

      const result = connection.isLineConnectedToObject(line, obj, 'start');

      expect(result).toBe(false);
    });

    it('should return false if object is not connected to line', () => {
      const line = { id: 'line' } as ObjectConnection['line'];
      const obj: Partial<ConnectedObject> = { connections: [{ line, attach: 'start' }] };

      const result = connection.isLineConnectedToObject({ id: 'different-line' } as ConnectableLine, obj, 'start');

      expect(result).toBe(false);
    });

    it('should return false if object does not have connections', () => {
      const line = { id: 'line' } as ObjectConnection['line'];
      const obj: Partial<ConnectedObject> = {
        /* no connections */
      };

      const result = connection.isLineConnectedToObject(line, obj, 'start');

      expect(result).toBe(false);
    });
  });
});
