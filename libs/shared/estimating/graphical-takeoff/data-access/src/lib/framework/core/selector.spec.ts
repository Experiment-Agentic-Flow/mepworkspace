import { FabricAnnotation } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import ActiveCanvas from '../+state/active-canvas';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import Selector from './selector';

describe('Selector', () => {
  describe('getGroupByObject()', function () {
    beforeEach(function () {
      jest.spyOn(Selector, 'getObjectGroup');
    });

    it('should return object group for object with groupId', function () {
      const group = [];
      Selector.getObjectGroup = jest.fn().mockImplementation(() => group);

      const result = Selector.getGroupByObject({ groupId: 'gid' });

      expect(Selector.getObjectGroup).toHaveBeenCalledWith('gid');
      expect(result).toBe(group);
    });

    it('should return array with the object itself', function () {
      const group = [];
      Selector.getObjectGroup = jest.fn().mockImplementation(() => group);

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

    it('should return the annotations list which contains workspaceId', () => {
      ActiveCanvas.canvas.getObjects = jest
        .fn()
        .mockReturnValue([{ workspaceId: 'workspaceId:1' }, { workspaceId: 'workspaceId:2' }] as FabricAnnotation[]);

      const result = Selector.getAnnotationsByWorkspaceId('workspaceId:1');
      expect(result).toEqual([{ workspaceId: 'workspaceId:1' }] as FabricAnnotation[]);
    });

    it('should return an empty annotations list', () => {
      ActiveCanvas.canvas.getObjects = jest
        .fn()
        .mockReturnValue([{ workspaceId: 'workspaceId:1' }, { workspaceId: 'workspaceId:2' }] as any[]);

      const result = Selector.getAnnotationsByWorkspaceId('workspaceId:3');
      expect(result).toEqual([]);
    });
  });

  describe('getObjectsByGroupOrMultiPageId()', () => {
    beforeEach(() => {
      ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    });

    it('should return the annotations list which contains multiPageId', () => {
      ActiveCanvas.canvas.getObjects = jest
        .fn()
        .mockReturnValue([{ multiPageId: 'multiPageId:1' }, { multiPageId: 'multiPageId:2' }] as FabricAnnotation[]);

      const result = Selector.getObjectsByGroupOrMultiPageId('multiPageId:1');
      expect(result).toEqual([{ multiPageId: 'multiPageId:1' }] as FabricAnnotation[]);
    });

    it('should return the annotations list which contains groupId', () => {
      ActiveCanvas.canvas.getObjects = jest
        .fn()
        .mockReturnValue([{ groupId: 'groupId:1' }, { groupId: 'groupId:2' }] as FabricAnnotation[]);

      const result = Selector.getObjectsByGroupOrMultiPageId('groupId:1');
      expect(result).toEqual([{ groupId: 'groupId:1' }] as FabricAnnotation[]);
    });

    it('should return an empty annotations list', () => {
      ActiveCanvas.canvas.getObjects = jest
        .fn()
        .mockReturnValue([{ multiPageId: 'multiPageId:1' }, { multiPageId: 'multiPageId:2' }] as any[]);

      const result = Selector.getObjectsByGroupOrMultiPageId('multiPageId:3');
      expect(result).toEqual([]);
    });
  });
});
