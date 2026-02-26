import { Injectable } from '@angular/core';
import {
  AnnotationGroup,
  AnnotationWith,
  TakeoffAnnotationGroup,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo, AnnotationQuantityProcessor } from '@hcworkspace/shared/estimating/annotations/util';
import { Measurement } from '@hcworkspace/shared/estimating/measurements/model';

@Injectable({ providedIn: 'root' })
export class MeasurementsMapper {
  constructor(
    private readonly annotationObjectInfo: AnnotationObjectInfo,
    private readonly annotationQuantityProcessor: AnnotationQuantityProcessor
  ) {}

  /**
   * Returns measurements for every given annotation group that is of type takeoff:
   * - annotation groups that are not of type takeoff are ignored;
   * - if there are multiple annotation groups from the same multi-page run, a single measurement is returned the run.
   */
  fromAnnotationGroups(annotationGroups: AnnotationGroup[], workspaceNamesById: Record<string, string>): Measurement[] {
    const measurements: Measurement[] = [];

    annotationGroups.forEach((group) => {
      if (!this.isTakeoffGroup(group)) {
        return;
      }

      const measurementId = ('multiPageId' in group && group.multiPageId) || group.id;
      if (measurements.find((m) => m.id === measurementId)) {
        return;
      }

      const drawingIds = group.annotations
        .find((annotation): annotation is AnnotationWith<'multiDrawingLink'> =>
          Boolean('multiDrawingLink' in annotation && annotation.multiDrawingLink)
        )
        ?.multiDrawingLink.allCounts.map((count) => count.revisionId) || [group.drawingId];

      const qty = this.annotationQuantityProcessor.getMeasurementQuantities(group);

      measurements.push({
        annotationDescription: group.customDescription,
        area: qty.totalArea,
        count: qty.countedCount,
        drawingIds,
        groupType: group.annotations[0].groupType,
        id: measurementId,
        isLinked: Boolean(group.estimateLineItemId),
        itemDescription: group.description,
        layerId: group.annotations[0].layerId,
        length: qty.totalLength,
        userName: group.user?.name,
        workspaceNames: group.workspaceId ? [workspaceNamesById[group.workspaceId]] : [],
      });
    });

    return measurements;
  }

  private isTakeoffGroup(group: AnnotationGroup): group is TakeoffAnnotationGroup {
    return this.annotationObjectInfo.isTakeoffType(group.annotations[0]);
  }
}
