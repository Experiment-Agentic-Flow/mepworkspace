import { Injectable } from '@angular/core';
import { Annotation, AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo } from './canvas/annotation.object.info';
import cloneDeep from 'lodash/cloneDeep';

@Injectable({
  providedIn: 'root',
})
export class AnnotationSerializer {
  /** Keys of temporary properties (like ones reset on load by setting special style) */
  private readonly TEMP_PROPERTY_KEYS: (keyof Annotation)[] = ['fill', 'stroke', 'strokeDashArray', 'vertexStroke'];

  /** Keys of properties common to every annotation in a group (only saved at group level on server document) */
  private readonly GROUP_PROPERTY_KEYS: (keyof AnnotationGroup)[] = [
    'detailScaleMultiplier',
    'workspaceId',
    'multiPageId',
    'subJobId',
    'totalIsoLength',
    'description',
    'customDescription',
  ];

  private readonly SELECTABLE_PROPERTY_KEY = 'selectable';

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
  groupRawShapes(rawShapes: string[], newTakeoffId?: string): Partial<AnnotationGroup> {
    const group: Partial<AnnotationGroup> = {};

    group.annotations = rawShapes.map((rawShape) => {
      const annotation = this.tryParseRawShape(rawShape);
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
        annotation.takeoffId = newTakeoffId;
      }

      // necessary for free hand highlighter
      if (annotation[this.PATH_PROPERTY_KEY]) {
        annotation.highlighterPath = JSON.stringify(annotation[this.PATH_PROPERTY_KEY]);
      }

      if (annotation[this.OBJECTS_PROPERTY_KEY]) {
        annotation.objects.forEach((object) => {
          if (object[this.PATH_PROPERTY_KEY]) {
            object[this.PATH_PROPERTY_KEY] = JSON.stringify(object[this.PATH_PROPERTY_KEY]);
          }
        });
      }

      return annotation;
    });

    return group;
  }

  /**
   * @returns annotations from the given group where each annotation contains the common group level properties
   */
  ungroup(group: AnnotationGroup) {
    const result = group.annotations.map((annotation) => {
      const annotationClone: Annotation = { ...annotation };
      this.GROUP_PROPERTY_KEYS.forEach((key) => {
        annotationClone[key] = group[key];
      });

      annotationClone.userName = group.user?.name;

      // necessary for free hand highlighter
      if (annotationClone.highlighterPath) {
        annotationClone[this.PATH_PROPERTY_KEY] = JSON.parse(annotationClone.highlighterPath);
      }

      annotationClone[this.SELECTABLE_PROPERTY_KEY] = !Boolean(annotationClone.locked);

      return annotationClone;
    });
    return result;
  }

  public getAnnotationObjectsAsAnnotationGroup(
    objects: (Annotation & { rawShape: string })[],
    activeDrawingId: string,
    estimateId: string,
    subJobId: string,
    existingGroup?: AnnotationGroup
  ): AnnotationGroup {
    const partialGroup = this.groupObjects(objects);
    let annotationGroup: AnnotationGroup;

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
        estimateLineItemId: objects[0].takeoffId,
        multiPageId: objects[0].multiPageId,
        subJobId,
        totalIsoLength: partialGroup?.annotations[1]?.isIsometric
          ? this.tryParseRawShape(objects[1].rawShape)?.totalIsoLength
          : null,
      } as AnnotationGroup;
    }
    return annotationGroup;
  }

  private tryParseRawShape(doc: string) {
    try {
      return JSON.parse(doc) as Annotation;
    } catch (err) {
      return null;
    }
  }
}
