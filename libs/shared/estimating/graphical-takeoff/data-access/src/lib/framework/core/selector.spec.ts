import { FabricAnnotation } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import ActiveCanvas from '../+state/active-canvas';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock.spec';
import Selector from './selector';

describe('Selector', () => {
  describe('getGroupByObject()', function () {
    beforeEach(function () {
      spyOn(Selector, 'getObjectGroup');
    });

    it('should return object group for object with groupId', function () {
      const group = [];
      (Selector.getObjectGroup as jasmine.Spy).and.callFake(() => group);

      const result = Selector.getGroupByObject({ groupId: 'gid' });

      expect(Selector.getObjectGroup).toHaveBeenCalledWith('gid');
      expect(result).toBe(group);
    });

    it('should return array with the object itself', function () {
      const group = [];
      (Selector.getObjectGroup as jasmine.Spy).and.callFake(() => group);

      const obj = { groupId: null };
      const result = Selector.getGroupByObject(obj);

      expect(Selector.getObjectGroup).not.toHaveBeenCalled();
      expect(result).toEqual([obj]);
      expect(result[0]).toBe(obj);
    });
  });

  describe('getAnnotationsByWorkspaceId()', () => {
    beforeEach(() => {
      ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    });

    it('should return the annotations list which constains workspaceId', () => {
      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue([
        { workspaceId: 'workspaceId:1' },
        { workspaceId: 'workspaceId:2' },
      ] as FabricAnnotation[]);

      const result = Selector.getAnnotationsByWorkspaceId('workspaceId:1');
      expect(result).toEqual([{ workspaceId: 'workspaceId:1' }] as FabricAnnotation[]);
    });

    it('should return an empty annotations list', () => {
      (ActiveCanvas.canvas.getObjects as jasmine.Spy).and.returnValue([
        { workspaceId: 'workspaceId:1' },
        { workspaceId: 'workspaceId:2' },
      ] as any[]);

      const result = Selector.getAnnotationsByWorkspaceId('workspaceId:3');
      expect(result).toEqual([]);
    });
  });
});
