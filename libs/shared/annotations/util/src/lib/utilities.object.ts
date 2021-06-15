import { AnnotationsConstants } from './config/annotation-constants';

export class ObjectUtils {
  static destroy(obj) {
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
    var d = new Date().getTime();
    var uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = (d + Math.random() * 16) % 16 | 0;
      d = Math.floor(d / 16);
      return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
    });
    return uuid;
  }
}
