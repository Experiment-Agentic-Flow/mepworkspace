import { inject, Injectable } from '@angular/core';
import {
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationPropertiesToUpdate,
  AnnotationType,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationQuantityProcessor } from './annotation-quantity.processor';
import { AnnotationSerializer } from './annotation.serializer';

@Injectable({ providedIn: 'root' })
export class AnnotationUpdateHelper {
  private annotationSerializer = inject(AnnotationSerializer);
  private annotationQuantityProcessor = inject(AnnotationQuantityProcessor);

  updateGroup_setProperties(group: AnnotationGroup, props: AnnotationPropertiesToUpdate) {
    if ('customDescription' in props) {
      group.customDescription = props.customDescription;
    }

    const annotationToUpdateIds = props.selectedAnnotationIds && [...props.selectedAnnotationIds];
    if (annotationToUpdateIds && annotationToUpdateIds.length > 1) {
      // if 2 or more annotations are selected, look to include lines previous to those points
      group.annotations.forEach((annotation) => {
        if (
          'connectionIds' in annotation &&
          Array.isArray(annotation.connectionIds) &&
          annotationToUpdateIds.includes(annotation.id)
        ) {
          const previousLineId = annotation.connectionIds.find((c) => c.attach === 'end')?.lineId;
          if (previousLineId) {
            annotationToUpdateIds.push(previousLineId);
          }
        } else if (annotation.type === AnnotationType.line && annotation.groupType === AnnotationGroupType.dimension) {
          annotationToUpdateIds.push(annotation.id);
        }
      });
    }

    group.annotations.forEach((annotation) => {
      if (annotationToUpdateIds && !annotationToUpdateIds.includes(annotation.id)) {
        return;
      }

      if ('baseStroke' in props) {
        annotation.baseStroke = props.baseStroke;
      }
      if ('strokeWidth' in props) {
        annotation.strokeWidth = props.strokeWidth;
      }
      if ('styleId' in props) {
        annotation.styleId = props.styleId;
      }
      if ('opacity' in props) {
        annotation.opacity = props.opacity;
      }
      if ('angle' in props) {
        annotation.angle = props.angle;
      }

      switch (annotation.type) {
        case AnnotationType.circle: {
          if ('baseVertexStroke' in props) {
            annotation.baseVertexStroke = props.baseVertexStroke;
          }
          if ('baseFill' in props) {
            annotation.baseFill = props.baseFill;
          }
          if ('radius' in props) {
            annotation.radius = props.radius;
            annotation.width = props.radius * 2;
            annotation.height = props.radius * 2;
          }

          if (
            annotation.groupType === AnnotationGroupType.arrow ||
            annotation.groupType === AnnotationGroupType.manualCountTakeoff ||
            annotation.groupType === AnnotationGroupType.autoCountTakeoff ||
            annotation.groupType === AnnotationGroupType.lengthTakeoff
          ) {
            if ('circleStyle' in props) {
              annotation.circleStyle = props.circleStyle;
            }
            if ('symbolPointId' in props) {
              annotation.symbolPointId = props.symbolPointId;
            }
          }

          if (
            annotation.groupType === AnnotationGroupType.manualCountTakeoff ||
            annotation.groupType === AnnotationGroupType.autoCountTakeoff ||
            annotation.groupType === AnnotationGroupType.lengthTakeoff
          ) {
            if ('pointTextColor' in props) {
              annotation.pointTextColor = props.pointTextColor;
            }
            if ('pointTextBackground' in props) {
              annotation.pointTextBackground = props.pointTextBackground;
            }
            if ('pointText' in props && (!props.styleId || annotation.counted || !props.pointText)) {
              annotation.pointText = props.pointText;
            }
          }
          break;
        }
        case AnnotationType.line: {
          if (
            annotation.groupType === AnnotationGroupType.lengthTakeoff ||
            annotation.groupType === AnnotationGroupType.dimension ||
            annotation.groupType === AnnotationGroupType.arrow
          ) {
            if ('baseStrokeDashArray' in props) {
              annotation.baseStrokeDashArray = props.baseStrokeDashArray;
            }
          }
          break;
        }
        case AnnotationType.note: {
          if ('baseFill' in props) {
            annotation.baseFill = props.baseFill;
          }
          if ('fontFamily' in props) {
            annotation.fontFamily = props.fontFamily;
          }
          if ('fontSize' in props) {
            annotation.fontSize = props.fontSize;
          }
          if ('fontWeight' in props) {
            annotation.fontWeight = props.fontWeight;
          }
          break;
        }
        case AnnotationType.triangle:
        case AnnotationType.polygon:
        case AnnotationType.polygonWorkspace:
        case AnnotationType.avoidanceArea:
        case AnnotationType.rectangle:
        case AnnotationType.rectangularWorkspace: {
          if ('baseVertexStroke' in props) {
            annotation.baseVertexStroke = props.baseVertexStroke;
          }
          if ('baseFill' in props) {
            annotation.baseFill = props.baseFill;
          }
          if ('baseStrokeDashArray' in props) {
            annotation.baseStrokeDashArray = props.baseStrokeDashArray;
          }
          break;
        }
      }
    });
  }

  updateGroup_setCircleCounted(group: AnnotationGroup, annotationIds: string[], counted: boolean) {
    group.annotations.forEach((annotation) => {
      if (
        annotationIds.includes(annotation.id) &&
        annotation.type === AnnotationType.circle &&
        (annotation.groupType === AnnotationGroupType.lengthTakeoff ||
          annotation.groupType === AnnotationGroupType.manualCountTakeoff ||
          annotation.groupType === AnnotationGroupType.autoCountTakeoff)
      ) {
        annotation.counted = counted;
      }
    });
  }

  updateGroup_setLineCounted(group: AnnotationGroup, annotationIds: string[], counted: boolean) {
    group.annotations.forEach((annotation) => {
      if (
        annotationIds.includes(annotation.id) &&
        annotation.type === AnnotationType.line &&
        annotation.groupType === AnnotationGroupType.lengthTakeoff
      ) {
        annotation.counted = counted;
      }
    });
  }

  updateGroup_setAdderOrElevation(
    group: AnnotationGroup,
    annotationIds: string[],
    adderOrElevation: 'adder' | 'elevation',
    value: number
  ) {
    group.annotations.forEach((annotation) => {
      if (annotationIds.includes(annotation.id) && annotation.groupType === AnnotationGroupType.lengthTakeoff) {
        if (adderOrElevation === 'adder') {
          if (annotation.type === AnnotationType.circle) {
            annotation.adder = value;
          }
        } else {
          annotation.elevation = value;
        }
      }
    });
  }

  afterUpdateGroup_updateMultiDrawingLink(group: AnnotationGroup) {
    if (!group.multiPageId) {
      return;
    }

    const annotations = this.annotationSerializer.ungroup(group);
    const qty = this.annotationQuantityProcessor.getQuantities(annotations);

    group.annotations.forEach((annotation) => {
      if ('multiDrawingLink' in annotation && annotation.multiDrawingLink) {
        annotation.multiDrawingLink.allCounts.forEach((count) => {
          if (count.groupId === group.id) {
            count.length = qty.countedLength;
            count.count = qty.countedCount;
            count.segment = qty.countedSegments;
          }
        });
      }
    });
  }
}
