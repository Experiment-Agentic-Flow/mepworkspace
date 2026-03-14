import { Injectable } from '@angular/core';
import {
  Annotation,
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationGroupWith,
  AnnotationType,
  CountTakeoffAnnotation,
  PENDING_MULTI_DRAWING_LINK_ID,
  TakeoffAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { FabricObject, FabricTakeoffAnnotation } from '@hcworkspace/shared/estimating/graphical-takeoff/model';

/**
 * Provides information about annotations, annotation groups or annotation objects (fabric canvas objects that represent annotations).
 *
 * @note This class's functions should have no side effects.
 */
@Injectable({
  providedIn: 'root',
})
export class AnnotationObjectInfo {
  supportConnectToEndpoint(selectedObject: any) {
    if (!selectedObject?.groupType || !selectedObject?.type || selectedObject?.isIsometric) {
      return false;
    }
    switch (selectedObject.groupType) {
      case AnnotationGroupType.lengthTakeoff: {
        return selectedObject.type === AnnotationType.circle;
      }
      case AnnotationGroupType.manualCountTakeoff:
      case AnnotationGroupType.autoCountTakeoff:
        return true;

      default:
        return false;
    }
  }

  supportSetEndpoint(selectedObject: { groupType: AnnotationGroupType }) {
    return (
      Boolean(selectedObject) &&
      [AnnotationGroupType.manualCountTakeoff, AnnotationGroupType.autoCountTakeoff].includes(selectedObject.groupType)
    );
  }

  isTakeoffType(annotation: Annotation): annotation is TakeoffAnnotation;
  isTakeoffType(annotation: FabricObject): annotation is FabricTakeoffAnnotation;
  isTakeoffType(annotation: Annotation | FabricObject): annotation is TakeoffAnnotation | FabricTakeoffAnnotation {
    if (!(annotation && 'groupType' in annotation)) {
      return false;
    }

    switch (annotation.groupType) {
      case AnnotationGroupType.areaTakeoff:
      case AnnotationGroupType.lengthTakeoff:
      case AnnotationGroupType.manualCountTakeoff:
      case AnnotationGroupType.autoCountTakeoff:
        return true;
      default:
        return false;
    }
  }

  isCountable(obj: { groupType?: string }) {
    if (!obj?.groupType) {
      return false;
    }

    const countableGroupTypes: string[] = [
      AnnotationGroupType.lengthTakeoff,
      AnnotationGroupType.manualCountTakeoff,
      AnnotationGroupType.autoCountTakeoff,
    ];
    return countableGroupTypes.includes(obj.groupType);
  }

  isLinked(annotation: Annotation) {
    return this.isTakeoffType(annotation) && Boolean(annotation.takeoffId);
  }

  canGroupBeLinkedWithEstimating(annotationGroup: AnnotationGroup, estimatingGroupType: AnnotationGroupType): boolean {
    // is enough to pass the first annotation from the group because all the annotations from a group have the same groupType
    return this.canBeLinkedWithEstimating(annotationGroup.annotations[0], estimatingGroupType);
  }

  canBeLinkedWithEstimating(annotation: Annotation, estimatingGroupType: AnnotationGroupType) {
    if (!annotation || this.isLinked(annotation)) {
      return false;
    }

    const { groupType } = annotation;

    switch (estimatingGroupType) {
      case AnnotationGroupType.lengthTakeoff: {
        return groupType === AnnotationGroupType.lengthTakeoff;
      }
      case AnnotationGroupType.manualCountTakeoff: {
        return (
          groupType === AnnotationGroupType.manualCountTakeoff || groupType === AnnotationGroupType.autoCountTakeoff
        );
      }
      case AnnotationGroupType.areaTakeoff: {
        return groupType === AnnotationGroupType.areaTakeoff;
      }
      default: {
        return false;
      }
    }
  }

  isMultiPageRun(group: AnnotationGroup): group is AnnotationGroupWith<'multiPageId'> {
    return Boolean(group && 'multiPageId' in group && group.multiPageId);
  }

  private getCountableAnnotationsByGroupTypes(annotations: Annotation[]) {
    const potentialCountedAnnotations = annotations.filter((annotation): annotation is CountTakeoffAnnotation => {
      return (
        annotation.groupType === AnnotationGroupType.manualCountTakeoff ||
        annotation.groupType === AnnotationGroupType.autoCountTakeoff
      );
    });
    return potentialCountedAnnotations;
  }

  getCountableAnnotationsForGroups(annotationGroups: AnnotationGroup[]) {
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
      case AnnotationGroupType.rectangularWorkspace.toLowerCase():
      case AnnotationGroupType.polygonWorkspace.toLowerCase():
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
      case AnnotationGroupType.areaTakeoff:
      case AnnotationGroupType.arrow:
      case AnnotationGroupType.autoCountTakeoff:
      case AnnotationGroupType.circle:
      case AnnotationGroupType.dimension:
      case AnnotationGroupType.freehandHighlighter:
      case AnnotationGroupType.pen:
      case AnnotationGroupType.image:
      case AnnotationGroupType.lengthTakeoff:
      case AnnotationGroupType.lineHighlighter:
      case AnnotationGroupType.linkedView:
      case AnnotationGroupType.manualCountTakeoff:
      case AnnotationGroupType.note:
      case AnnotationGroupType.polygon:
      case AnnotationGroupType.avoidanceArea:
      case AnnotationGroupType.polygonWorkspace:
      case AnnotationGroupType.rectangle:
      case AnnotationGroupType.rectangularWorkspace:
        return true;
      default:
        return false;
    }
  }

  static supportAddToRun(annotation: Annotation) {
    if (!annotation || !annotation.groupType) {
      return false;
    }

    switch (annotation.groupType.toLowerCase()) {
      case AnnotationGroupType.lengthTakeoff.toLowerCase():
      case AnnotationGroupType.manualCountTakeoff.toLowerCase():
      case AnnotationGroupType.autoCountTakeoff.toLowerCase():
      case AnnotationGroupType.pathway.toLowerCase():
        return true;
      default:
        return false;
    }
  }

  static supportAddPointToLine(annotation: Annotation) {
    if (!annotation || !annotation.type || !annotation.groupType) {
      return false;
    }

    const isLine =
      annotation.type === AnnotationType.line && annotation.groupType === AnnotationGroupType.lengthTakeoff;

    return !annotation.isIsometric && isLine;
  }

  supportSplit(obj: any, group: any[], subGroup: any[]) {
    if (!obj || !obj.groupType || !Array.isArray(group)) {
      return false;
    }

    if (this.haveNonPendingMultiDrawingLink(group)) {
      return false;
    }

    switch (obj.groupType.toLowerCase()) {
      case AnnotationGroupType.lengthTakeoff.toLowerCase():
        // Prevent split on first or last points in length run
        if (group[0].id === obj.id || group[group.length - 1].id === obj.id) {
          return false;
        }
        return !obj.isIsometric;
      case AnnotationGroupType.manualCountTakeoff.toLowerCase():
      case AnnotationGroupType.autoCountTakeoff.toLowerCase():
        // Prevent split if all points in group are selected
        return Array.isArray(subGroup) && subGroup.length > 0 && subGroup.length < group.length;
      default:
        return false;
    }
  }

  supportMerge(group: any[]) {
    if (!Array.isArray(group) || group.length < 1) {
      return false;
    }

    const isMultiPage = this.haveNonPendingMultiDrawingLink(group);
    if (isMultiPage) {
      return false;
    }

    const allowedTypes = [
      AnnotationGroupType.lengthTakeoff.toLowerCase(),
      AnnotationGroupType.manualCountTakeoff.toLowerCase(),
      AnnotationGroupType.autoCountTakeoff.toLowerCase(),
    ];

    return group.every((obj) => obj && allowedTypes.includes(obj.groupType.toLowerCase()));
  }

  supportIncludeInCount(annotation: Annotation) {
    const allowedTypes = [
      AnnotationGroupType.lengthTakeoff.toLowerCase(),
      AnnotationGroupType.manualCountTakeoff.toLowerCase(),
      AnnotationGroupType.autoCountTakeoff.toLowerCase(),
    ];
    return Boolean(
      annotation &&
        annotation.type !== AnnotationType.line &&
        allowedTypes.includes(annotation.groupType?.toLowerCase())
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

  haveNonPendingMultiDrawingLink(annotations: Annotation[]) {
    return Boolean(this.getNonPendingMultiDrawingLink(annotations));
  }

  private getNonPendingMultiDrawingLink(annotations: Annotation[]) {
    if (!Array.isArray(annotations)) {
      return undefined;
    }

    for (let annotation of annotations) {
      if (annotation && 'multiDrawingLink' in annotation) {
        const linkId = annotation.multiDrawingLink?.linkRevisionId;
        if (linkId && linkId !== PENDING_MULTI_DRAWING_LINK_ID) {
          return annotation.multiDrawingLink;
        }
      }
    }

    return undefined;
  }

  /**
   * @returns `undefined` if the group is not multi-page or if it does not have a valid multi-drawing link
   * @remarks If a multi-page run is cancelled, annotations have leftover multi-link properties. In this case, we
   * should the annotation group and its annotations as non-multi-page ones.
   */
  getValidMultiDrawingLink(group: AnnotationGroup) {
    return this.isMultiPageRun(group) ? this.getNonPendingMultiDrawingLink(group.annotations) : undefined;
  }
}
