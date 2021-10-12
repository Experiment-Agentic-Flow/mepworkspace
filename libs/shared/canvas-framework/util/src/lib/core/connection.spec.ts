import Connection, { ObjectConnection, ObjectConnectionIds } from './connection';

describe('Connection', () => {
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
      const connection1: ObjectConnection = { attach: 'start', line: { id: 'line1-id' } };
      const connection2: ObjectConnection = { attach: 'end', line: { id: 'line2-id' } };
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
      const connection1: ObjectConnection = { attach: 'start', line: { id: 'line1-id' } };
      const connection2: ObjectConnection = { attach: 'end', line: { id: 'line2-id' } };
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
      const connection1: ObjectConnection = { attach: 'start', line: { id: 'line1-id' } };
      const connection2: ObjectConnection = { attach: 'end', line: { id: 'line2-id' } };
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
      spyOn(Connection, 'connect').and.callFake((obj) => {
        obj.updateConnections = jasmine.createSpy('obj.updateConnections');
      });
    });

    it('should connect circle to line by lineId', () => {
      const objects: { id: string; connectionIds?: ObjectConnectionIds[]; updateConnections?: Function }[] = [
        { id: 'circleId0', connectionIds: [{ attach: 'start', lineId: 'lineId0' }] },
        { id: 'somethingElse0' },
        { id: 'lineId0' },
        { id: 'somethingElse1' },
        { id: 'somethingElse2' },
      ];
      const circle = objects[0];
      const line = objects[2];

      Connection.bindConnectedObjects([...objects]);

      expect((Connection.connect as jasmine.Spy).calls.count()).toBe(1);
      expect(Connection.connect).toHaveBeenCalledWith(circle, [{ attach: 'start', line, mirrorObj: undefined }]);
      expect(circle.updateConnections).toHaveBeenCalledWith(true);
    });

    it('should not attempt to connect if line is not found by lineId', () => {
      const objects: { id: string; connectionIds?: ObjectConnectionIds[]; updateConnections?: Function }[] = [
        { id: 'circleId0', connectionIds: [{ attach: 'start', lineId: 'lineId0' }] },
        { id: 'somethingElse0' },
        { id: 'somethingElse1' },
        { id: 'somethingElse2' },
      ];

      Connection.bindConnectedObjects([...objects]);

      expect(Connection.connect).not.toHaveBeenCalled();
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

      Connection.bindConnectedObjects([...objects]);

      expect(Connection.connect).toHaveBeenCalledWith(circle, [jasmine.objectContaining({ mirrorObj })]);
    });

    it('should still attempt to connect if mirrorObj is not found by mirrorObjId', () => {
      const objects: { id: string; connectionIds?: ObjectConnectionIds[]; updateConnections?: Function }[] = [
        { id: 'circleId0', connectionIds: [{ attach: 'start', lineId: 'lineId0', mirrorObjId: 'mirrorId0' }] },
        { id: 'somethingElse0' },
        { id: 'lineId0' },
        { id: 'somethingElse1' },
        { id: 'somethingElse2' },
      ];
      const circle = objects[0];
      const line = objects[2];

      Connection.bindConnectedObjects([...objects]);

      expect(Connection.connect).toHaveBeenCalledWith(circle, [{ attach: 'start', line, mirrorObj: undefined }]);
    });
  });
});
