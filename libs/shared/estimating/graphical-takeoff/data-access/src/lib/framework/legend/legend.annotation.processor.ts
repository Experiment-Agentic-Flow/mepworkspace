import { Injectable } from '@angular/core';
import { AnnotationGroup, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';

@Injectable({
  providedIn: 'root',
})
export class LegendAnnotationProcessor {
  filterValidAnnotationGroups(annotationGroups: AnnotationGroup[]): AnnotationGroup[] {
    if (!annotationGroups || annotationGroups.length <= 0) {
      return [];
    }

    return annotationGroups.filter((group) => {
      const firstAnnotation = group.annotations[0];
      const isGroupTypeOk =
        firstAnnotation?.groupType === AnnotationGroupType.lengthTakeoff ||
        firstAnnotation?.groupType === AnnotationGroupType.manualCountTakeoff ||
        firstAnnotation?.groupType === AnnotationGroupType.autoCountTakeoff;

      const hasValidAnnotations = group.annotations.some((annotation) => !annotation.hidden);

      return isGroupTypeOk && hasValidAnnotations;
    });
  }
}
