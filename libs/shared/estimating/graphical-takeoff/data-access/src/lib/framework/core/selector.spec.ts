import { FabricObject } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import ActiveCanvas from '../+state/active-canvas';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import Selector from './selector';

describe('Selector', () => {
  beforeEach(() => {
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
  });

  describe('getActiveObject()', () => {
    it('should return active objects when present', () => {
      const activeObjects = [{ id: 'a' } as FabricObject, { id: 'b' } as FabricObject];
      jest.spyOn(ActiveCanvas.canvas, 'getActiveObjects').mockReturnValue(activeObjects);
      jest.spyOn(ActiveCanvas.canvas, 'getActiveObject').mockReturnValue({ id: 'single' } as FabricObject);

      const result = Selector.getActiveObject();

      expect(result).toBe(activeObjects);
    });

    it('should return active object when no active objects', () => {
      const activeObject = { id: 'single' } as FabricObject;
      jest.spyOn(ActiveCanvas.canvas, 'getActiveObjects').mockReturnValue(null);
      jest.spyOn(ActiveCanvas.canvas, 'getActiveObject').mockReturnValue(activeObject);

      const result = Selector.getActiveObject();

      expect(result).toBe(activeObject);
    });

    it('should return null when no active selection', () => {
      jest.spyOn(ActiveCanvas.canvas, 'getActiveObjects').mockReturnValue(null);
      jest.spyOn(ActiveCanvas.canvas, 'getActiveObject').mockReturnValue(null);

      const result = Selector.getActiveObject();

      expect(result).toBeNull();
    });
  });

  describe('getGroupByObject()', function () {
    it('should return object group for object with groupId', function () {
      const group = [];
      jest.spyOn(ActiveCanvas.canvas, 'getObjects').mockReturnValue(group);

      const result = Selector.getGroupByObject({ groupId: 'gid' });

      expect(ActiveCanvas.canvas.getObjects).toHaveBeenCalled();
      expect(result).toEqual([]);
    });

    it('should return array with the object itself', function () {
      const obj = { groupId: null };
      const result = Selector.getGroupByObject(obj);

      expect(ActiveCanvas.canvas.getObjects).not.toHaveBeenCalled();
      expect(result).toEqual([obj]);
      expect(result[0]).toBe(obj);
    });
  });

  describe('getObjectGroup()', () => {
    it('should return group sorted by ordinal', () => {
      jest.spyOn(ActiveCanvas.canvas, 'getObjects').mockImplementation(() => {
        const a = [
          { groupId: 'gid', ordinal: 3 },
          { groupId: 'gid', ordinal: 1 },
          { groupId: 'gid', ordinal: 2 },
        ] as FabricObject[];

        return a;
      });

      const result = Selector.getObjectGroup('gid');
      expect(result).toEqual([
        { groupId: 'gid', ordinal: 1 },
        { groupId: 'gid', ordinal: 2 },
        { groupId: 'gid', ordinal: 3 },
      ]);
    });

    it('should return empty array when no objects match', () => {
      jest
        .spyOn(ActiveCanvas.canvas, 'getObjects')
        .mockReturnValue([{ groupId: 'gid-1', ordinal: 1 }] as FabricObject[]);

      const result = Selector.getObjectGroup('gid-2');

      expect(result).toEqual([]);
    });
  });

  describe('getAnnotationsByWorkspaceId()', () => {
    it('should return the annotations list which contains workspaceId', () => {
      jest
        .spyOn(ActiveCanvas.canvas, 'getObjects')
        .mockReturnValue([{ workspaceId: 'workspaceId:1' }, { workspaceId: 'workspaceId:2' }] as FabricObject[]);

      const result = Selector.getAnnotationsByWorkspaceId('workspaceId:1');
      expect(result).toEqual([{ workspaceId: 'workspaceId:1' }] as FabricObject[]);
    });

    it('should return annotations sorted by ordinal', () => {
      jest.spyOn(ActiveCanvas.canvas, 'getObjects').mockReturnValue([
        { workspaceId: 'workspaceId:1', ordinal: 3 },
        { workspaceId: 'workspaceId:1', ordinal: 1 },
        { workspaceId: 'workspaceId:1', ordinal: 2 },
      ] as FabricObject[]);

      const result = Selector.getAnnotationsByWorkspaceId('workspaceId:1');

      expect(result).toEqual([
        { workspaceId: 'workspaceId:1', ordinal: 1 },
        { workspaceId: 'workspaceId:1', ordinal: 2 },
        { workspaceId: 'workspaceId:1', ordinal: 3 },
      ]);
    });

    it('should return an empty annotations list', () => {
      jest
        .spyOn(ActiveCanvas.canvas, 'getObjects')
        .mockReturnValue([{ workspaceId: 'workspaceId:1' }, { workspaceId: 'workspaceId:2' }] as any[]);

      const result = Selector.getAnnotationsByWorkspaceId('workspaceId:3');
      expect(result).toEqual([]);
    });
  });

  describe('getObjectsByGroupOrMultiPageId()', () => {
    it('should return the annotations list which contains multiPageId', () => {
      jest
        .spyOn(ActiveCanvas.canvas, 'getObjects')
        .mockReturnValue([{ multiPageId: 'multiPageId:1' }, { multiPageId: 'multiPageId:2' }] as FabricObject[]);

      const result = Selector.getObjectsByGroupOrMultiPageId('multiPageId:1');
      expect(result).toEqual([{ multiPageId: 'multiPageId:1' }] as FabricObject[]);
    });

    it('should return the annotations list which contains groupId', () => {
      jest
        .spyOn(ActiveCanvas.canvas, 'getObjects')
        .mockReturnValue([{ groupId: 'groupId:1' }, { groupId: 'groupId:2' }] as FabricObject[]);

      const result = Selector.getObjectsByGroupOrMultiPageId('groupId:1');
      expect(result).toEqual([{ groupId: 'groupId:1' }]);
    });

    it('should return objects sorted by ordinal', () => {
      jest.spyOn(ActiveCanvas.canvas, 'getObjects').mockReturnValue([
        { multiPageId: 'multiPageId:1', ordinal: 2 },
        { groupId: 'multiPageId:1', ordinal: 3 },
        { multiPageId: 'multiPageId:1', ordinal: 1 },
      ] as FabricObject[]);

      const result = Selector.getObjectsByGroupOrMultiPageId('multiPageId:1');

      expect(result).toEqual([
        { multiPageId: 'multiPageId:1', ordinal: 1 },
        { multiPageId: 'multiPageId:1', ordinal: 2 },
        { groupId: 'multiPageId:1', ordinal: 3 },
      ]);
    });

    it('should return an empty annotations list', () => {
      jest
        .spyOn(ActiveCanvas.canvas, 'getObjects')
        .mockReturnValue([{ multiPageId: 'multiPageId:1' }, { multiPageId: 'multiPageId:2' }] as FabricObject[]);

      const result = Selector.getObjectsByGroupOrMultiPageId('multiPageId:3');
      expect(result).toEqual([]);
    });
  });

  describe('getObjectsByTakeoffId()', () => {
    it('should return takeoff objects sorted by ordinal', () => {
      jest.spyOn(ActiveCanvas.canvas, 'getObjects').mockReturnValue([
        { takeoffId: 'takeoffId:1', ordinal: 2 },
        { takeoffId: 'takeoffId:1', ordinal: 1 },
        { takeoffId: 'takeoffId:1', ordinal: 3 },
      ] as FabricObject[]);

      const result = Selector.getObjectsByTakeoffId('takeoffId:1');

      expect(result).toEqual([
        { takeoffId: 'takeoffId:1', ordinal: 1 },
        { takeoffId: 'takeoffId:1', ordinal: 2 },
        { takeoffId: 'takeoffId:1', ordinal: 3 },
      ]);
    });

    it('should return empty array when no takeoff objects match', () => {
      jest
        .spyOn(ActiveCanvas.canvas, 'getObjects')
        .mockReturnValue([{ takeoffId: 'takeoffId:1', ordinal: 1 }] as FabricObject[]);

      const result = Selector.getObjectsByTakeoffId('takeoffId:2');

      expect(result).toEqual([]);
    });
  });
});
