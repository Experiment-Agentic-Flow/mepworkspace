import { Injectable } from '@angular/core';
import {
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationType,
  DrawingCount,
  UngroupedAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { groupBy, sortBy } from 'lodash';
import { AnnotationSerializer } from './annotation.serializer';
import { AnnotationObjectInfo } from './canvas/annotation.object.info';

@Injectable({
  providedIn: 'root',
})
export class AnnotationQuantityProcessor {
  constructor(
    private annotationSerializer: AnnotationSerializer,
    private annotationObjectInfo: AnnotationObjectInfo
  ) {}

  getGroupQuantities(annotationGroup: AnnotationGroup, includePendingRun = false): Quantities {
    const multiDrawingLink = this.annotationObjectInfo.getValidMultiDrawingLink(annotationGroup);
    if (multiDrawingLink) {
      const multiPageQuantities = this.getGroupQuantitiesFromAllCounts(multiDrawingLink.allCounts);

      if (!includePendingRun) {
        return multiPageQuantities;
      }

      const annotations = this.annotationSerializer.ungroup(annotationGroup);
      const currentRunQuantities = this.getQuantities(annotations);

      return {
        totalCount: multiPageQuantities.totalCount + currentRunQuantities.totalCount,
        countedCount: multiPageQuantities.countedCount + currentRunQuantities.countedCount,
        totalSegments: multiPageQuantities.totalSegments + currentRunQuantities.totalSegments,
        countedSegments: multiPageQuantities.countedSegments + currentRunQuantities.countedSegments,
        totalLength: Number((multiPageQuantities.totalLength + currentRunQuantities.totalLength).toFixed(2)),
        countedLength: Number((multiPageQuantities.countedLength + currentRunQuantities.countedLength).toFixed(2)),
        totalArea: multiPageQuantities.totalArea + currentRunQuantities.totalArea,
      };
    } else {
      const annotations = this.annotationSerializer.ungroup(annotationGroup);
      return this.getQuantities(annotations);
    }
  }

  private getGroupQuantitiesFromAllCounts(allCounts: DrawingCount[]): Quantities {
    let totalCount = 0;
    let countedCount = 0;
    let totalLength = 0;
    let countedLength = 0;
    let totalSegments = 0;
    let totalArea = 0;
    let countedSegments = 0;

    const drawingCountsByGroupId = groupBy(allCounts, 'groupId');
    Object.keys(drawingCountsByGroupId).forEach((groupId) => {
      const groupedDrawingCounts = drawingCountsByGroupId[groupId];
      const drawingCount = groupedDrawingCounts[0];
      countedCount += drawingCount.count;
      totalCount += drawingCount.count;

      countedSegments += drawingCount.segment;
      totalSegments += drawingCount.segment;

      countedLength += drawingCount.length;
      totalLength += drawingCount.length;
    });

    return {
      totalCount,
      countedCount,
      totalSegments,
      countedSegments,
      totalLength,
      countedLength,
      totalArea,
    };
  }

  getQuantities(annotations: UngroupedAnnotation[]): Quantities {
    let totalCount = 0;
    let countedCount = 0;
    let totalLength = 0;
    let countedLength = 0;
    let totalSegments = 0;
    let totalArea = 0;
    let countedSegments = 0;
    annotations = sortBy(annotations, 'ordinal'); //always count groups in an ordinal order
    annotations.forEach((annotation, i) => {
      const isCountGroup =
        annotation.groupType === AnnotationGroupType.manualCountTakeoff ||
        annotation.groupType === AnnotationGroupType.autoCountTakeoff;
      const isConnectedLine = annotation.groupType === AnnotationGroupType.lengthTakeoff;

      const isCircle = annotation.type === AnnotationType.circle;
      const isLine = annotation.type === AnnotationType.line;

      const isConnectedLinePoint = isCircle && isConnectedLine;

      if (annotation.groupType === AnnotationGroupType.dimension && annotation.type === AnnotationType.line) {
        totalLength += annotation.length;
        countedLength += annotation.length;
      } else if (annotation.groupType === AnnotationGroupType.rectangle) {
        totalLength += annotation.length;
        countedLength += annotation.length;
      } else if (annotation.groupType === AnnotationGroupType.areaTakeoff) {
        totalLength += annotation.length;
        countedLength += annotation.length;
      } else if (
        'length' in annotation &&
        annotation.length > 0 &&
        annotation.groupType !== AnnotationGroupType.manualCountTakeoff &&
        annotation.groupType !== AnnotationGroupType.autoCountTakeoff &&
        !(annotation.groupType === AnnotationGroupType.lengthTakeoff && annotation.type === AnnotationType.circle) &&
        'counted' in annotation &&
        annotation.counted
      ) {
        totalLength += annotation.length;
        countedLength += annotation.length;
      }

      if (annotation.groupType === AnnotationGroupType.lengthTakeoff && annotation.type === AnnotationType.circle) {
        //only start counting elevation at the second circle
        if (i >= 2) {
          if (annotations.length > 2) {
            const currentElevation = annotation.elevation || 0;
            const previousCircle = annotations[i - 2];
            const previousElevation = ('elevation' in previousCircle && previousCircle.elevation) || 0;

            const delta = Math.abs(currentElevation - previousElevation);

            totalLength += delta;
            countedLength += delta;
            if (annotation.counted) {
              //if point is at an elevation change it counts as 2
              if (delta > 0) {
                countedCount++; //elevation change points count as 2
              }
            }
          }
          //otherwise first point elevation doesn't get added
        }

        if (annotation.adder && annotation.adder > 0) {
          totalLength += annotation.adder;
          countedLength += annotation.adder;
        }
      }

      const isCounted = 'counted' in annotation && annotation.counted;
      if (isCircle) {
        totalCount++;
        if (isCounted) {
          countedCount++;
        }
      }
      if (isLine) {
        totalSegments++;
        if (isCounted) {
          countedSegments++;
        }
      }

      if (!isConnectedLinePoint && !isCountGroup && 'area' in annotation && annotation.area > 0) {
        totalArea += annotation.area;
      }
    });

    if (annotations[1]?.totalIsoLength && annotations[1]?.groupType === 'connectedLine') {
      totalLength = annotations[1].totalIsoLength;
      countedLength = annotations[1].totalIsoLength;
    }

    return {
      totalCount,
      countedCount,
      totalSegments,
      countedSegments,
      totalLength: Number(totalLength.toFixed(2)),
      countedLength: Number(countedLength.toFixed(2)),
      totalArea: Number(totalArea.toFixed(2)),
    };
  }

  areQuantitiesEqual(a: Quantities, b: Quantities) {
    return (
      a.totalCount === b.totalCount &&
      a.countedCount === b.countedCount &&
      a.totalSegments === b.totalSegments &&
      a.countedSegments === b.countedSegments &&
      a.totalLength === b.totalLength &&
      a.countedLength === b.countedLength &&
      a.totalArea === b.totalArea
    );
  }
}

export interface Quantities {
  totalCount: number;
  countedCount: number;
  totalSegments: number;
  countedSegments: number;
  totalLength: number;
  countedLength: number;
  totalArea: number;
}
