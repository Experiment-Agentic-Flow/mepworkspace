import ActiveCanvas from '../+state/active-canvas';
import sortBy from 'lodash/sortBy';

/**
 * Canvas object selection helpers
 * Query's canvas objects and returns objects by different ids
 */
export default class Selector {
  /**
   * returns the active object
   */
  static getActiveObject() {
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
    var objects = ActiveCanvas.canvas.getObjects() as any; //TODO FIX ANY
    var group = [];
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        if (objects[obj].groupId === groupId) {
          group.push(objects[obj]);
        }
      }
    }

    group = sortBy(group, 'ordinal'); //always return groups in an ordinal order
    return group;
  }

  /**
   * Returns group of objects by takeoffId
   * @param {takeoffId} id.
   */
  static getObjectsByTakeoffId(takeoffId: string) {
    var objects = ActiveCanvas.canvas.getObjects() as any;
    var group = [];
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        if (objects[obj].takeoffId === takeoffId) {
          group.push(objects[obj]);
        }
      }
    }
    return group;
  }

  /**
   * Returns groupId of object by id
   * @param {id} id.
   */
  static getObjectGroupIdById(id: string) {
    var objects = ActiveCanvas.canvas.getObjects() as any;

    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        if (objects[obj].id === id) {
          return objects[obj].groupId;
        }
      }
    }

    return null;
  }

  /**
   * Returns all takeoff of the provided types
   * @param {types} string[] array of types.
   */
  static getAllCountedTakeoffByGroupTypes(types: string[]) {
    var objects = ActiveCanvas.canvas.getObjects() as any;
    var group = [];

    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        if (objects[obj].type !== 'circleReview' && types.includes(objects[obj].groupType)) {
          group.push(objects[obj]);
        }
      }
    }

    return group;
  }

  /**
   * Returns a single object by id
   * @param {id} string id.
   */
  static getAnnotationById(id: string) {
    var objects = ActiveCanvas.canvas.getObjects() as any;
    for (var obj in objects) {
      if (objects.hasOwnProperty(obj)) {
        if (objects[obj].id === id) {
          return objects[obj];
        }
      }
    }

    return null;
  }

  static getAnnotationsByWorkspaceId(workspaceId: string) {
    const allObjects = ActiveCanvas.canvas.getObjects() as any[];

    return allObjects.filter((a) => a.workspaceId === workspaceId);
  }
}
