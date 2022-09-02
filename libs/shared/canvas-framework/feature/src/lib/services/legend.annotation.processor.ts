import { Injectable } from '@angular/core';
import { Annotation } from '@hcworkspace/shared/annotations/model';
import sortBy from 'lodash/sortBy';

@Injectable({
  providedIn: 'root',
})
export class LegendAnnotationProcessor {
  /**
   * Groups annotations based on column identifiers
   */
  groupAnnotations(annotations: Annotation[]) {
    if (!annotations || annotations.length <= 0) {
      return [];
    }

    const annotationGroups: Annotation[][] = [];

    annotations = annotations.filter((obj) => {
      const isGroupTypeOk =
        obj.groupType === 'connectedLine' || obj.groupType === 'pointGroup' || obj.groupType === 'searchResults'; // TODO: group type const

      return isGroupTypeOk && obj.takeoffId && obj.groupId && !obj.hidden;
    });

    if (annotations.length <= 0) {
      return [];
    }

    annotations = sortBy(annotations, ['takeoffId', 'groupId', 'userName']);

    let annotationGroup = [annotations[0]];

    let lastTakeoff = annotations[0].takeoffId;
    let lastGroup = annotations[0].groupId;
    let lastUser = annotations[0].userName;

    const groupChangeDetected = (annotation: Annotation) => {
      return lastTakeoff != annotation.takeoffId || lastGroup != annotation.groupId || lastUser != annotation.userName;
    };

    for (let i = 1; i < annotations.length; i++) {
      const annotation = annotations[i];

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
