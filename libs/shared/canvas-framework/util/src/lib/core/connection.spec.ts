import Connection, { ObjectConnectionIds } from './connection';

describe('Connection', () => {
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

      expect(Connection.connect).toHaveBeenCalledWith(circle, [
        jasmine.objectContaining({ mirrorObj })
      ]);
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
