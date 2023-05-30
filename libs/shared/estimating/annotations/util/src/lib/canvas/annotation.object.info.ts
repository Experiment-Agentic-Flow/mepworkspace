import { Injectable } from '@angular/core';
import { Annotation, AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationsConstants } from '../config/annotation-constants';
const { GROUP_TYPE } = AnnotationsConstants;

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

  isCountable(obj: { groupType?: string }) {
    if (!obj?.groupType) {
      return false;
    }

    const countableGroupTypes = [
      AnnotationsConstants.GROUP_TYPE.connectedLine,
      AnnotationsConstants.GROUP_TYPE.pointGroup,
      AnnotationsConstants.GROUP_TYPE.searchResults,
    ];
    return countableGroupTypes.includes(obj.groupType);
  }

  isLinked(obj: Annotation) {
    return this.isTakeoffType(obj) && Boolean(obj.takeoffId);
  }

  canBeLinkedWithEstimating(obj: Annotation, estimatingGroupType: string) {
    if (!obj || this.isLinked(obj)) {
      return false;
    }

    const { groupType } = obj;

    switch (estimatingGroupType) {
      case GROUP_TYPE.connectedLine: {
        return groupType === GROUP_TYPE.connectedLine;
      }
      case GROUP_TYPE.pointGroup: {
        return groupType === GROUP_TYPE.pointGroup || groupType === GROUP_TYPE.searchResults;
      }
      case GROUP_TYPE.areaAnnotation: {
        return groupType === GROUP_TYPE.areaAnnotation;
      }
      default: {
        return false;
      }
    }
  }

  canGroupBeLinkedWithEstimating(
    annotationGroup: AnnotationGroup,
    estimatingGroupType: 'connectedLine' | 'pointGroup' | 'areaAnnotation'
  ): boolean {
    // is enough to pass the first annotaion from the group because all the annotations from a group have the same groupType
    return this.canBeLinkedWithEstimating(annotationGroup.annotations[0], estimatingGroupType);
  }

  isMultiPageRun(obj: AnnotationGroup) {
    return obj?.multiPageId ? true : false;
  }

  private isPotentialCount(annotation: Annotation): boolean {
    const potentialCountGroupTypes = [
      AnnotationsConstants.GROUP_TYPE.pointGroup,
      AnnotationsConstants.GROUP_TYPE.searchResults,
    ];
    return potentialCountGroupTypes.includes(annotation.groupType);
  }

  private getCountableAnnotationsByGroupTypes(annotations: Annotation[]): Annotation[] {
    const potentialCountedAnnotations = [];

    annotations.forEach((annotation) => {
      if (annotation.type !== AnnotationsConstants.TYPE.circleReview && this.isPotentialCount(annotation)) {
        potentialCountedAnnotations.push(annotation);
      }
    });

    return potentialCountedAnnotations;
  }

  public getCountableAnnotationsForGroups(annotationGroups: AnnotationGroup[]) {
    const annotations: Annotation[] = [];
    annotationGroups.forEach((annotationGroup) => {
      annotations.push(...annotationGroup.annotations);
    });
    return this.getCountableAnnotationsByGroupTypes(annotations);
  }

  isWorkspace(obj: { groupType: string }) {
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

  supportsLock(obj: { groupType: string }) {
    if (!obj?.groupType) {
      return false;
    }

    switch (obj.groupType) {
      case GROUP_TYPE.areaAnnotation:
      case GROUP_TYPE.arrow:
      case GROUP_TYPE.circle:
      case GROUP_TYPE.connectedLine:
      case GROUP_TYPE.connectedPolygon:
      case GROUP_TYPE.dimensionLine:
      case GROUP_TYPE.highlighter:
      case GROUP_TYPE.highlighterLine:
      case GROUP_TYPE.linkedView:
      case GROUP_TYPE.pointGroup:
      case GROUP_TYPE.polygonWorkspace:
      case GROUP_TYPE.rectangle:
      case GROUP_TYPE.rectangleWorkspace:
      case GROUP_TYPE.searchResults:
      case GROUP_TYPE.stickyNote:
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

  static supportAddPointToLine(obj) {
    if (!obj || !obj.type || !obj.groupType) {
      return false;
    }

    const isLine =
      obj.type === AnnotationsConstants.TYPE.line && obj.groupType === AnnotationsConstants.GROUP_TYPE.connectedLine;

    return !obj.isIsometric && isLine;
  }

  supportSplit(obj, group, subGroup) {
    if (!obj || !obj.groupType || !Array.isArray(group)) {
      return false;
    }

    if (this.haveMultipageLink(group)) {
      return false;
    }

    switch (obj.groupType.toLowerCase()) {
      case AnnotationsConstants.GROUP_TYPE.connectedLine.toLowerCase():
        // Prevent split on first or last points in length run
        if (group[0].id === obj.id || group[group.length - 1].id === obj.id) {
          return false;
        }
        return !obj.isIsometric;
      case AnnotationsConstants.GROUP_TYPE.pointGroup.toLowerCase():
      case AnnotationsConstants.GROUP_TYPE.searchResults.toLowerCase():
        // Prevent split if all points in group are selected
        return Array.isArray(subGroup) && subGroup.length > 0 && subGroup.length < group.length;
      default:
        return false;
    }
  }

  supportMerge(group) {
    if (!Array.isArray(group) || group.length < 1) {
      return false;
    }

    const isMultipage = this.haveMultipageLink(group);
    if (isMultipage) {
      return false;
    }

    const allowedTypes = [
      AnnotationsConstants.GROUP_TYPE.connectedLine.toLowerCase(),
      AnnotationsConstants.GROUP_TYPE.pointGroup.toLowerCase(),
      AnnotationsConstants.GROUP_TYPE.searchResults.toLowerCase(),
    ];

    return group.every((obj) => obj && allowedTypes.includes(obj.groupType.toLowerCase()));
  }

  supportIncludeInCount(obj: Annotation) {
    const allowedTypes = [
      AnnotationsConstants.GROUP_TYPE.connectedLine.toLowerCase(),
      AnnotationsConstants.GROUP_TYPE.pointGroup.toLowerCase(),
      AnnotationsConstants.GROUP_TYPE.searchResults.toLowerCase(),
    ];
    return Boolean(
      obj && obj.type !== AnnotationsConstants.TYPE.line && allowedTypes.includes(obj.groupType?.toLowerCase())
    );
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

  haveMultipageLink(objects) {
    return (
      Array.isArray(objects) &&
      objects.some((obj) => {
        const linkId = obj?.multiDrawingLink?.linkRevisionId;
        return linkId && linkId !== 'PENDING';
      })
    );
  }

  isValidMultiPageRun(obj: AnnotationGroup) {
    // if multi page run is cancelled, annotation groups and annotation have leftover multilink properties
    // in this case, we should treat the annotation group and its annotations as non-multipage ones

    return this.isMultiPageRun(obj) && this.haveMultipageLink(obj.annotations);
  }
}
