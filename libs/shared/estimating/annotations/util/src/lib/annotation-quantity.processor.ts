import { Injectable } from '@angular/core';
import { Annotation, AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import groupBy from 'lodash/groupBy';
import sortBy from 'lodash/sortBy';
import { AnnotationSerializer } from './annotation.serializer';
import { AnnotationObjectInfo } from './canvas/annotation.object.info';
import { AnnotationsConstants } from './config/annotation-constants';

@Injectable({
  providedIn: 'root',
})
export class AnnotationQuantityProcessor {
  constructor(private annotationSerializer: AnnotationSerializer, private annotationObjectInfo: AnnotationObjectInfo) {}

  getGroupQuantities(annotationGroup: AnnotationGroup, includePendingRun = false): Quantities {
    // if multi page run is cancelled, annotation groups and annotation have leftover multilink properties
    // in this case, we should treat the annotation group and its annotations as non-multipage ones
    if (
      this.annotationObjectInfo.isMultiPageRun(annotationGroup) &&
      AnnotationObjectInfo.haveMultipageLink(annotationGroup.annotations)
    ) {
      const multiPageQuantities = this.getGroupQuantitiesFromAllCounts(annotationGroup);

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

  private getGroupQuantitiesFromAllCounts(annotationGroup: AnnotationGroup): Quantities {
    let totalCount = 0;
    let countedCount = 0;
    let totalLength = 0;
    let countedLength = 0;
    let totalSegments = 0;
    let totalArea = 0;
    let countedSegments = 0;

    const allCounts = annotationGroup.annotations.find((annotation) => annotation.multiDrawingLink).multiDrawingLink
      .allCounts;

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

  getQuantities(annotations: Annotation[]): Quantities {
    let totalCount = 0;
    let countedCount = 0;
    let totalLength = 0;
    let countedLength = 0;
    let totalSegments = 0;
    let totalArea = 0;
    let countedSegments = 0;
    annotations = sortBy(annotations, 'ordinal'); //always count groups in an ordinal order
    annotations.forEach((thisObject, i) => {
      const isCountGroup =
        thisObject.groupType === AnnotationsConstants.GROUP_TYPE.pointGroup ||
        thisObject.groupType === AnnotationsConstants.GROUP_TYPE.searchResults;
      const isConnectedLine = thisObject.groupType === AnnotationsConstants.GROUP_TYPE.connectedLine;

      const isCircle = thisObject.type === AnnotationsConstants.TYPE.circle;
      const isLine = thisObject.type === AnnotationsConstants.TYPE.line;

      const isConnectedLinePoint = isCircle && isConnectedLine;

      const hasLength = thisObject.length && thisObject.length > 0;
      let addCountedLength = hasLength && !isCountGroup;
      if (isConnectedLine && !thisObject.type.endsWith('line')) {
        addCountedLength = false;
      }

      if (addCountedLength && thisObject.counted === true) {
        totalLength = totalLength + thisObject.length;
        countedLength += thisObject.length;
      }

      if (!thisObject.elevation) {
        thisObject.elevation = 0;
      }

      //only start counting elevation at the second circle
      if (i >= 2) {
        if (isConnectedLinePoint && thisObject.elevation !== undefined && thisObject.elevation !== null) {
          let delta = 0;
          if (annotations.length > 2) {
            delta = Math.abs(thisObject.elevation - annotations[i - 2].elevation);
          } else {
            // first point elevation doesn't get added
          }
          totalLength += delta;
          if (thisObject.counted) {
            countedLength += delta;
            //if point is at an elevation change it counts as 2
            if (delta > 0) {
              countedCount++; //elevation change points count as 2
            }
          }
        }
      }

      if (isConnectedLinePoint && thisObject.adder && thisObject.adder > 0) {
        totalLength += thisObject.adder;
        countedLength += thisObject.adder;
      }

      if (isCircle) {
        totalCount++;
        if (thisObject.counted) {
          countedCount++;
        }
      }
      if (isLine) {
        totalSegments++;
        if (thisObject.counted) {
          countedSegments++;
        }
      }

      if (!isConnectedLinePoint && !isCountGroup && thisObject.area > 0) {
        totalArea += thisObject.area;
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

interface Quantities {
  totalCount: number;
  countedCount: number;
  totalSegments: number;
  countedSegments: number;
  totalLength: number;
  countedLength: number;
  totalArea: number;
}
