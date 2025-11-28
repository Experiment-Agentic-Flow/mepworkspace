import { Injectable } from '@angular/core';
import {
  Annotation,
  AnnotationGroup,
  AnnotationGroupProps,
  LegacyAnnotation,
  TakeoffAnnotation,
  UngroupedAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { cloneDeep } from 'lodash';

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
        estimateId: group.estimateId,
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

      return annotationClone;
    });
    return result;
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
  }
}
