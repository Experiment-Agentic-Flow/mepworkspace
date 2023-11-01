import { MiscFabricGroupType } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { Guid } from 'guid-typescript';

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

    if (obj.getObjects && obj.groupType !== MiscFabricGroupType.legend) {
      return obj.getObjects() || [];
    }

    return [obj];
  }

  static generateGuid() {
    const guid = Guid.create().toString();

    return guid;
  }
}
