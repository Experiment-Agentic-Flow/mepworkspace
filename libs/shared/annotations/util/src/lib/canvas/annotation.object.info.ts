import { Injectable } from '@angular/core';
import { AnnotationsConstants } from '../config/annotation-constants';

/**
 * Provides information about annotation objects (fabric canvas objects that represent annotations).
 *
 * @note This class's functions should have no side effects.
 */
@Injectable({
  providedIn: 'root',
})
export class AnnotationObjectInfo {
  isTakeoffType(obj: { groupType?: string }) {
    if (!obj?.groupType) {
      return false;
    }

    switch (obj.groupType) {
      case 'areaAnnotation':
      case 'connectedLine':
      case 'pointGroup':
      case 'searchResults':
        return true;
      default:
        return false;
    }
  }

  static isWorkspace(obj: { groupType: string }) {
    if (!obj || !obj.groupType) {
      return false;
    }

    switch (obj.groupType.toLowerCase()) {
      case AnnotationsConstants.GROUP_TYPE.rectangleWorkspace.toLowerCase():
      case AnnotationsConstants.GROUP_TYPE.polygonWorkspace.toLowerCase():
        return true;
      default:
        return false;
    }
  }

  static supportAddToRun(obj) {
    if (!obj || !obj.groupType) {
      return false;
    }

    switch (obj.groupType.toLowerCase()) {
      case AnnotationsConstants.GROUP_TYPE.pointGroup.toLowerCase():
      case AnnotationsConstants.GROUP_TYPE.connectedLine.toLowerCase():
      case AnnotationsConstants.GROUP_TYPE.searchResults.toLowerCase():
        return true;
      default:
        return false;
    }
  }

  static supportSplit(clickedObject, selectedObjects, group) {
    if (!clickedObject || !clickedObject.groupType) {
      return false;
    }

    if (AnnotationObjectInfo.haveMultipageLink(clickedObject)){
      return false;
    }

    switch (clickedObject.groupType.toLowerCase()) {
      case AnnotationsConstants.GROUP_TYPE.pointGroup.toLowerCase():
        if (!group || !selectedObjects) {
          return false;
        }

        // Prevent split if all points in group are selected
        if (selectedObjects.length === group.length) {
          return false;
        }
        return true;
      case AnnotationsConstants.GROUP_TYPE.connectedLine.toLowerCase():
        if (!group) {
          return false;
        }
        // Prevent split on first or last points in length run
        if (clickedObject.type === AnnotationsConstants.TYPE.circle && [group[0].id, group[group.length - 1].id].includes(clickedObject.id)) {
          return false;
        }
        return true;
      case AnnotationsConstants.GROUP_TYPE.searchResults.toLowerCase():
        return true;
      default:
        return false;
    }
  }

  /**
   * @param {{left:number,top:number}} obj
   */
  getAbsoluteCoords(obj: any) {
    let left = 0;
    let top = 0;
    
    if (obj) {
      const offset = this.getAbsoluteCoordsOffset(obj);
      left = obj.left + offset.left;
      top = obj.top + offset.top;
    }
    return { left, top };
  }

  getAbsoluteCoordsOffset(obj: any) {
    let left = 0;
    let top = 0;

    if (obj && obj.group) {
      left = obj.group.left;
      top = obj.group.top;
    }
    return { left, top };
  }

  static haveMultipageLink(objects) {
    return Array.isArray(objects)
        && objects.some(obj => obj && obj.multiDrawingLink && obj.multiDrawingLink.linkRevisionId !== 'PENDING');
  }
}
