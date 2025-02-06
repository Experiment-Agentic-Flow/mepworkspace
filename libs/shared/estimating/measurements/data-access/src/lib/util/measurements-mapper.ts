import { Injectable } from '@angular/core';
import {
  AnnotationGroup,
  AnnotationWith,
  Measurement,
  TakeoffAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo, AnnotationQuantityProcessor } from '@hcworkspace/shared/estimating/annotations/util';

@Injectable({ providedIn: 'root' })
export class MeasurementsMapper {
  constructor(
    private readonly annotationObjectInfo: AnnotationObjectInfo,
    private readonly annotationQuantityProcessor: AnnotationQuantityProcessor
  ) {}

  fromAnnotationGroups(annotationGroups: AnnotationGroup[]): Measurement[] {
    const measurements: Measurement[] = [];

    annotationGroups.forEach((group) => {
      if (!this.isTakeoffGroup(group)) {
        return;
      }

      const measurementId = group.multiPageId || group.id;
      if (measurements.find((m) => m.id === measurementId)) {
        return;
      }

      const drawingIds = group.annotations
        .find((annotation): annotation is AnnotationWith<'multiDrawingLink'> =>
          Boolean('multiDrawingLink' in annotation && annotation.multiDrawingLink)
        )
        ?.multiDrawingLink.allCounts.map((count) => count.revisionId) || [group.drawingId];

      const qty = this.annotationQuantityProcessor.getGroupQuantities(group);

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
      });
    });

    return measurements;
  }

  private isTakeoffGroup(group: AnnotationGroup): group is AnnotationGroup<TakeoffAnnotation> {
    return this.annotationObjectInfo.isTakeoffType(group.annotations[0]);
  }
}
