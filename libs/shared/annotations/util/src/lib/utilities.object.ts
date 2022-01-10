import { Guid } from 'guid-typescript';
import { AnnotationsConstants } from './config/annotation-constants';

export class ObjectUtils {
  static destroy(obj) {
    if (!obj) {
      return;
    }

    if (obj.decorations) {
      obj.removeDecorations();
    }
    ObjectUtils.remove(obj);
  }

  static remove(obj: fabric.Object, canvas = obj.canvas) {
    canvas?.remove(obj);
    return canvas;
  }

  /**
   * @param obj
   * @returns
   */
  static getObjectsOfObject(obj: any) {
    if (!obj) {
      return [];
    }

    if (Array.isArray(obj)) {
      return obj;
    }

    if (obj.getObjects && obj.groupType !== AnnotationsConstants.GROUP_TYPE.legend) {
      return obj.getObjects() || [];
    }

    return [obj];
  }

  static generateGuid() {
    const guid = Guid.create().toString();

    return guid;
  }

  static deepEqual(object1, object2): boolean {
    if (!object1 || !object2) {
      return false;
    }
    const keys1 = Object.keys(object1);
    const keys2 = Object.keys(object2);
    if (keys1.length !== keys2.length) {
      return false;
    }
    for (const key of keys1) {
      const val1 = object1[key];
      const val2 = object2[key];
      const areObjects = this.isObject(val1) && this.isObject(val2);
      if (
        areObjects && !this.deepEqual(val1, val2) ||
        !areObjects && val1 !== val2
      ) {
        return false;
      }
    }
    return true;
  }

  private static isObject(object): boolean {
    return object != null && typeof object === 'object';
  }


}
