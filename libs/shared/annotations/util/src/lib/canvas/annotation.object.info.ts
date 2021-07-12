import { Injectable } from '@angular/core';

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
      //case 'connectedLine': currently set pointGroup as non-takeoff to be able to save it.
      //case 'pointGroup': currently set pointGroup as non-takeoff to be able to save it.
      case 'searchResults':
        return true;
      default:
        return false;
    }
  }
}
