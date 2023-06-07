import { Injectable } from '@angular/core';
import {
  Annotation,
  AnnotationGroupType,
  AutoCountTakeoffAnnotation,
  CountTakeoffAnnotation,
  LengthTakeoffAnnotation,
  UngroupedAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import sortBy from 'lodash/sortBy';

type AnnotationValidForLegend = UngroupedAnnotation<
  LengthTakeoffAnnotation | CountTakeoffAnnotation | AutoCountTakeoffAnnotation
>;

@Injectable({
  providedIn: 'root',
})
export class LegendAnnotationProcessor {
  /**
   * Groups annotations based on column identifiers
   */
  groupAnnotations(annotations: UngroupedAnnotation[]) {
    if (!annotations || annotations.length <= 0) {
      return [];
    }

    const annotationGroups: UngroupedAnnotation[][] = [];

    let validAnnotations = annotations.filter((obj): obj is AnnotationValidForLegend => {
      const isGroupTypeOk =
        obj.groupType === AnnotationGroupType.lengthTakeoff ||
        obj.groupType === AnnotationGroupType.countTakeoff ||
        obj.groupType === AnnotationGroupType.autoCountTakeoff;

      return isGroupTypeOk && obj.takeoffId && obj.groupId && !obj.hidden;
    });

    if (validAnnotations.length <= 0) {
      return [];
    }

    validAnnotations = sortBy(validAnnotations, ['takeoffId', 'groupId', 'userName']);

    const firstAnnotation = validAnnotations[0];

    let annotationGroup = [firstAnnotation];

    let lastTakeoff = firstAnnotation.takeoffId;
    let lastGroup = firstAnnotation.groupId;
    let lastUser = firstAnnotation.userName;

    const groupChangeDetected = (annotation: AnnotationValidForLegend) => {
      return lastTakeoff != annotation.takeoffId || lastGroup != annotation.groupId || lastUser != annotation.userName;
    };

    for (let i = 1; i < validAnnotations.length; i++) {
      const annotation = validAnnotations[i];

      //new takeoff or group type or user name detected
      if (groupChangeDetected(annotation)) {
        //add current group to annotation groups, and reset it afterwards
        annotationGroups.push(annotationGroup);

        lastTakeoff = annotation.takeoffId;
        lastGroup = annotation.groupId;
        lastUser = annotation.userName;

        annotationGroup = [];
      }

      annotationGroup.push(annotation);
    }
    annotationGroups.push(annotationGroup);

    return annotationGroups;
  }
}
