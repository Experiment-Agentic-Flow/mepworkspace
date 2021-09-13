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

  static supportAddToRun(obj){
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
}
