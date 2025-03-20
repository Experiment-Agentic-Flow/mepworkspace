import { Injectable } from '@angular/core';
import {
  Annotation,
  AnnotationGroup,
  AnnotationGroupProps,
  CommonTakeoffAnnotationProps,
  FreehandHighlighterAnnotation,
  LegacyAnnotation,
  TakeoffAnnotation,
  UngroupedAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { cloneDeep } from 'lodash';
import { AnnotationObjectInfo } from './canvas/annotation.object.info';

export type SerializedAnnotationObject = Partial<UngroupedAnnotation> & { rawShape: string };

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
    'sourceName',
    'order',
  ];

  private readonly ALLOWED_NULL_PROPERTIES: (keyof LegacyAnnotation)[] = ['baseStrokeDashArray'];

  constructor(private annotationObjectInfo: AnnotationObjectInfo) {}

  serializeObject(obj): SerializedAnnotationObject {
    let rawShape = JSON.stringify(obj);
    const shape = JSON.parse(rawShape);
    const coords = this.annotationObjectInfo.getAbsoluteCoords(obj);
    shape.left = coords.left;
    shape.top = coords.top;
    rawShape = JSON.stringify(shape);

    return {
      adder: obj.adder,
      area: obj.area,
      baseFill: obj.baseFill,
      baseStroke: obj.baseStroke,
      baseStrokeDashArray: obj.baseStrokeDashArray,
      baseVertexStroke: obj.baseVertexStroke,
      circleStyle: obj.circleStyle,
      counted: obj.counted,
      detailScale: obj.detailScale,
      elevation: obj.elevation,
      groupId: obj.groupId,
      groupType: obj.groupType,
      hidden: obj.hidden,
      id: obj.id,
      isIsometric: obj.isIsometric,
      label: obj.label,
      layerId: obj.layerId,
      length: obj.length,
      linkedView: obj.linkedView,
      locked: obj.locked,
      multiDrawingLink: obj.multiDrawingLink,
      multiPageId: obj.multiPageId,
      opacity: obj.opacity,
      ordinal: obj.ordinal,
      pointText: obj.pointText,
      radius: obj.radius,
      rawLength: obj.rawLength,
      rawShape,
      sourceName: obj.sourceName,
      styleId: obj.styleId,
      subJobId: obj.subJobId,
      symbolPointId: obj.symbolPointId,
      takeoffId: obj.takeoffId,
      totalIsoLength: obj.totalIsoLength,
      type: obj.type,
      userId: obj.userId,
      userName: obj.userName,
      workspaceId: obj.workspaceId,
    };
  }

  /**
   * Creates a partial annotation group from the given objects containing raw shapes (serialized fabric objects).
   * @param newTakeoffId if given, sets the takeoffId of every annotation
   */
  groupObjects<TAnnotation extends Annotation = Annotation>(
    objects: { rawShape: string }[],
    newTakeoffId?: string
  ): Partial<AnnotationGroup<TAnnotation>> {
    const rawShapes = objects.map((obj) => obj.rawShape);
    return this.groupRawShapes<TAnnotation>(rawShapes, newTakeoffId);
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

      this.groupAnnotation(annotation, group);

      if (newTakeoffId) {
        (annotation as CommonTakeoffAnnotationProps).takeoffId = newTakeoffId;
      }

      return annotation;
    });

    return group;
  }

  /**
   * Creates a partial annotation group from the given ungrouped annotations (serialized fabric objects).
   * @param annotations the ungrouped annotations to be grouped
   */
  group<TAnnotation extends Annotation = Annotation>(
    annotations: UngroupedAnnotation<TAnnotation>[]
  ): Partial<AnnotationGroup<TAnnotation>> {
    const group: Partial<AnnotationGroup<TAnnotation>> = {
      id: annotations?.[0]?.groupId,
      drawingId: annotations?.[0]?.drawingId,
      estimateLineItemId: (annotations?.[0] as TakeoffAnnotation)?.takeoffId,
    };

    group.annotations = annotations?.map((annotation) => {
      if (!annotation) {
        return null;
      }

      const clonedAnnotation = cloneDeep(annotation);
      this.groupAnnotation(clonedAnnotation, group);
      return clonedAnnotation;
    });

    return group;
  }

  /**
   * @returns annotations from the given group where each annotation contains the common group level properties
   */
  ungroup<TAnnotation extends Annotation = Annotation>(
    group: AnnotationGroup<TAnnotation>
  ): UngroupedAnnotation<TAnnotation>[] {
    const result = group.annotations.map((annotation) => {
      const annotationGroupProps: AnnotationGroupProps = {
        customDescription: group.customDescription,
        description: group.description,
        detailScaleMultiplier: group.detailScaleMultiplier,
        multiPageId: group.multiPageId,
        subJobId: group.subJobId,
        totalIsoLength: group.totalIsoLength,
        workspaceId: group.workspaceId,
        sourceName: group.sourceName,
        order: group.order,
      };

      const annotationClone = {
        ...annotationGroupProps,
        ...annotation,
      } as UngroupedAnnotation<TAnnotation>;

      if (group.user) {
        annotationClone.userName = group.user.name;
        annotationClone.userId = group.user.id;
      }

      const highlighterPath = (annotation as FreehandHighlighterAnnotation).highlighterPath;
      if (highlighterPath) {
        annotationClone.path = JSON.parse(highlighterPath);
      }

      return annotationClone;
    });
    return result;
  }

  getAnnotationObjectsAsAnnotationGroup<TAnnotation extends Annotation = Annotation>(
    objects: SerializedAnnotationObject[],
    activeDrawingId: string,
    estimateId: string,
    subJobId: string,
    existingGroup?: AnnotationGroup<TAnnotation>
  ): AnnotationGroup<TAnnotation> {
    const partialGroup = this.groupObjects<TAnnotation>(objects);
    partialGroup.totalIsoLength = partialGroup?.annotations[1]?.isIsometric
      ? this.tryParseRawShape(objects[1].rawShape)?.totalIsoLength
      : null;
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
        estimateLineItemId: (objects[0] as TakeoffAnnotation).takeoffId,
        multiPageId: objects[0].multiPageId,
        subJobId,
      } as AnnotationGroup<TAnnotation>;
    }
    return annotationGroup;
  }

  private groupAnnotation<TAnnotation extends Annotation = Annotation>(
    annotation: UngroupedAnnotation<TAnnotation>,
    group: Partial<AnnotationGroup<TAnnotation>>
  ) {
    group.sourceName = annotation.sourceName;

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

    if (!group.user) {
      group.user = { name: annotation.userName, id: annotation.userId };
    }

    // trim falsy
    Object.keys(annotation).forEach((key) => {
      if (
        !annotation[key] &&
        annotation[key] !== 0 &&
        !this.ALLOWED_NULL_PROPERTIES.includes(key as keyof LegacyAnnotation)
      ) {
        delete annotation[key];
      }
    });

    if (annotation.path) {
      (annotation as FreehandHighlighterAnnotation).highlighterPath = JSON.stringify(annotation.path);
    }
  }

  private tryParseRawShape<TAnnotation extends Annotation = Annotation>(doc: string) {
    try {
      return JSON.parse(doc) as UngroupedAnnotation<TAnnotation>;
    } catch (err) {
      return null;
    }
  }
}
