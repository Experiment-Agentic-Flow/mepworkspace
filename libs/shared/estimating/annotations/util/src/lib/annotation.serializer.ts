import { Injectable } from '@angular/core';
import {
  Annotation,
  AnnotationGroup,
  AnnotationGroupProps,
  FreehandHighlighterAnnotation,
  LegacyAnnotation,
  UngroupedAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import cloneDeep from 'lodash/cloneDeep';
import { CommonTakeoffAnnotationProps } from '../../../model/src/lib/server/annotation-domain/annotations/common-annotation-props';
import { AnnotationObjectInfo } from './canvas/annotation.object.info';

@Injectable({
  providedIn: 'root',
})
export class AnnotationSerializer {
  /** Keys of temporary properties (like ones reset on load by setting special style) */
  private readonly TEMP_PROPERTY_KEYS: (keyof LegacyAnnotation)[] = [
    'fill',
    'stroke',
    'strokeDashArray',
    'vertexStroke',
  ];

  /** Keys of properties common to every annotation in a group (only saved at group level on server document) */
  private readonly GROUP_PROPERTY_KEYS: (keyof AnnotationGroupProps)[] = [
    'detailScaleMultiplier',
    'workspaceId',
    'multiPageId',
    'subJobId',
    'totalIsoLength',
    'description',
    'customDescription',
  ];

  /**
   * the path property of fabric.Path annotation
   */
  private readonly PATH_PROPERTY_KEY = 'path';
  private readonly OBJECTS_PROPERTY_KEY = 'objects';

  constructor(private annotationObjectInfo: AnnotationObjectInfo) {}

  serializeObject(obj) {
    let rawShape = JSON.stringify(obj);
    const shape = JSON.parse(rawShape);
    const coords = this.annotationObjectInfo.getAbsoluteCoords(obj);
    shape.left = coords.left;
    shape.top = coords.top;
    rawShape = JSON.stringify(shape);

    return {
      id: obj.id,
      userId: obj.userId,
      jobId: obj.jobId,
      jobName: obj.jobName,
      userName: obj.userName,
      groupId: obj.groupId,
      groupType: obj.groupType,
      takeoffId: obj.takeoffId,
      takeoffItem: obj.takeoffItem,
      workspaceId: obj.workspaceId,
      label: obj.label,
      locked: obj.locked,
      ordinal: obj.ordinal,
      rawShape,
      type: obj.type,
      apprentice: obj.apprentice,
      counted: obj.counted,
      elevation: obj.elevation,
      adder: obj.adder,
      totalIsoLength: obj.totalIsoLength,
      length: obj.length,
      rawLength: obj.rawLength,
      detailScale: obj.detailScale,
      area: obj.area,
      isIsometric: obj.isIsometric,
      hidden: obj.hidden,
      baseStroke: obj.baseStroke,
      baseVertexStroke: obj.baseVertexStroke,
      baseFill: obj.baseFill,
      baseStrokeDashArray: obj.baseStrokeDashArray,
      circleStyle: obj.circleStyle,
      symbolPointId: obj.symbolPointId,
      radius: obj.radius,
      fill: obj.fill,
      styleId: obj.styleId,
      layer: obj.layer,
      layerId: obj.layerId,
      industry: obj.industry,
      multiDrawingLink: obj.multiDrawingLink,
      linkedView: obj.linkedView,
      searchId: obj.searchId,
      opacity: obj.opacity,
      pointText: obj.pointText,
      multiPageId: obj.multiPageId,
      subJobId: obj.subJobId,
    };
  }

  /**
   * Creates a partial annotation group from the given objects containing raw shapes (serialized fabric objects).
   * @param newTakeoffId if given, sets the takeoffId of every annotation
   */
  groupObjects(objects: { rawShape: string }[], newTakeoffId?: string): Partial<AnnotationGroup> {
    const rawShapes = objects.map((obj) => obj.rawShape);
    return this.groupRawShapes(rawShapes, newTakeoffId);
  }

  /**
   * Creates a partial annotation group from the given raw shapes (serialized fabric objects).
   * @param newTakeoffId if given, sets the takeoffId of every annotation
   */
  groupRawShapes<TAnnotation extends Annotation = Annotation>(
    rawShapes: string[],
    newTakeoffId?: string
  ): Partial<AnnotationGroup<TAnnotation>> {
    const group: Partial<AnnotationGroup<TAnnotation>> = {};

    group.annotations = rawShapes.map((rawShape) => {
      const annotation = this.tryParseRawShape<TAnnotation>(rawShape);
      if (!annotation) {
        return null;
      }

      if (annotation.angle && !isNaN(annotation.angle)) {
        annotation.angle %= 360;
      }

      this.TEMP_PROPERTY_KEYS.forEach((key) => {
        delete annotation[key];
      });

      this.GROUP_PROPERTY_KEYS.forEach((key: string) => {
        group[key] = annotation[key];
        delete annotation[key];
      });

      // trim falsy
      Object.keys(annotation).forEach((key) => {
        if (!annotation[key] && annotation[key] !== 0) {
          delete annotation[key];
        }
      });

      if (newTakeoffId) {
        (annotation as CommonTakeoffAnnotationProps).takeoffId = newTakeoffId;
      }

      if (annotation.path) {
        (annotation as FreehandHighlighterAnnotation).highlighterPath = JSON.stringify(annotation.path);
      }

      return annotation;
    });

    return group;
  }

  /**
   * @returns annotations from the given group where each annotation contains the common group level properties
   */
  ungroup<TAnnotation extends Annotation = Annotation>(group: AnnotationGroup<TAnnotation>) {
    const result = group.annotations.map((annotation) => {
      const annotationClone = {
        customDescription: group.customDescription,
        description: group.description,
        detailScaleMultiplier: group.detailScaleMultiplier,
        multiPageId: group.multiPageId,
        subJobId: group.subJobId,
        totalIsoLength: group.totalIsoLength,
        workspaceId: group.workspaceId,
        userName: group.user?.name,
        ...annotation,
        selectable: !annotation.locked,
      } as UngroupedAnnotation<TAnnotation>;

      // necessary for free hand highlighter
      if ('highlighterPath' in annotation && annotation.highlighterPath) {
        annotationClone.path = JSON.parse(annotation.highlighterPath);
      }

      return annotationClone;
    });
    return result;
  }

  getAnnotationObjectsAsAnnotationGroup<TAnnotation extends Annotation = Annotation>(
    objects: (UngroupedAnnotation<TAnnotation> & { rawShape: string })[],
    activeDrawingId: string,
    estimateId: string,
    subJobId: string,
    existingGroup?: AnnotationGroup
  ): AnnotationGroup<TAnnotation> {
    const partialGroup = this.groupObjects(objects);
    let annotationGroup: AnnotationGroup<TAnnotation>;

    if (existingGroup) {
      const groupClone = cloneDeep(existingGroup);
      annotationGroup = {
        ...groupClone,
        ...partialGroup,
      };
    } else {
      annotationGroup = {
        ...partialGroup,
        id: objects[0].groupId,
        drawingId: activeDrawingId,
        estimateId,
        estimateLineItemId: (objects[0] as CommonTakeoffAnnotationProps).takeoffId,
        multiPageId: objects[0].multiPageId,
        subJobId,
        totalIsoLength: partialGroup?.annotations[1]?.isIsometric
          ? this.tryParseRawShape(objects[1].rawShape)?.totalIsoLength
          : null,
      } as AnnotationGroup<TAnnotation>;
    }
    return annotationGroup;
  }

  private tryParseRawShape<TAnnotation extends Annotation = Annotation>(doc: string) {
    try {
      return JSON.parse(doc) as UngroupedAnnotation<TAnnotation>;
    } catch (err) {
      return null;
    }
  }
}
