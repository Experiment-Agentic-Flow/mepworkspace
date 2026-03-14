import { FabricObject, FabricObjectWith } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { sortBy } from 'lodash';
import ActiveCanvas from '../+state/active-canvas';

/**
 * Canvas object selection helpers
 * Query's canvas objects and returns objects by different ids
 */
export default class Selector {
  static getActiveObject(): FabricObject | FabricObject[] {
    var obj = ActiveCanvas.canvas.getActiveObjects() || ActiveCanvas.canvas.getActiveObject();
    return obj ? obj : null;
  }

  static getGroupByObject(obj) {
    if (!obj.groupId) {
      return [obj];
    }
    return this.getObjectGroup(obj.groupId);
  }

  /**
   * Returns a group of objects by id in ordinal order.
   */
  static getObjectGroup(groupId: string) {
    const objects = ActiveCanvas.canvas.getObjects();
    let group = objects.filter((obj): obj is FabricObjectWith<'groupId'> => {
      return 'groupId' in obj && obj.groupId === groupId;
    });

    return sortBy(group, 'ordinal'); //always return groups in an ordinal order
  }

  /**
   * Returns group of objects by takeoffId
   * @param {takeoffId} id.
   */
  static getObjectsByTakeoffId(takeoffId: string) {
    const objects = ActiveCanvas.canvas.getObjects();
    const group = objects.filter((obj): obj is FabricObjectWith<'takeoffId'> => {
      return 'takeoffId' in obj && obj.takeoffId === takeoffId;
    });
    return sortBy(group, 'ordinal'); //always return groups in an ordinal order;
  }

  static getObjectsByGroupOrMultiPageId(id: string) {
    const objects = ActiveCanvas.canvas.getObjects();
    const group = objects.filter((obj): obj is FabricObjectWith<'multiPageId'> => {
      return ('multiPageId' in obj && obj.multiPageId === id) || ('groupId' in obj && obj.groupId === id);
    });
    return sortBy(group, 'ordinal'); //always return groups in an ordinal order;
  }

  static getAnnotationsByWorkspaceId(workspaceId: string) {
    const allObjects = ActiveCanvas.canvas.getObjects();
    const annotations = allObjects.filter((a): a is FabricObjectWith<'workspaceId'> => {
      return 'workspaceId' in a && a.workspaceId === workspaceId;
    });
    return sortBy(annotations, 'ordinal'); //always return groups in an ordinal order;
  }
}
