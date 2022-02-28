import { Injectable } from '@angular/core';
import { Annotation, AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { AnnotationsConstants } from './config/annotation-constants';
import * as _ from 'lodash';
import { AnnotationSerializer } from './annotation.serializer';
const TYPE = AnnotationsConstants.TYPE;

@Injectable({
  providedIn: 'root',
})
export class AnnotationQuantityProcessor {
  constructor(private annotationSerializer: AnnotationSerializer) { }

  getGroupQuantities(annotationGroup: AnnotationGroup) {
    const annotations = this.annotationSerializer.ungroup(annotationGroup);
    console.log("getgrpquantities", annotationGroup, annotations);
    return this.getQuantities(annotations);
  }

  getQuantities(annotations: Annotation[]) {
    let totalCount = 0;
    let countedCount = 0;
    let totalLength = 0;
    let countedLength = 0;
    let totalSegments = 0;
    let countedSegments = 0;
    let hasAdders = false;
    const adderCounts: number[] = [];
    let i = 0;
    annotations = _.sortBy(annotations, 'ordinal'); //always count groups in an ordinal order
    for (let obj in annotations) {
      if (annotations.hasOwnProperty(obj)) {
        i++;
        const thisObject = annotations[obj];
        const hasLength = thisObject.length && thisObject.length > 0;
        let addCountedLength = hasLength && thisObject.groupType !== 'pointGroup';

        if (thisObject.groupType === 'connectedLine' && !thisObject.type.endsWith('line')) {
          addCountedLength = false;
        }

        if (addCountedLength && thisObject.counted === true) {
          totalLength += thisObject.length;
          countedLength += thisObject.length;
        }

        if (!thisObject.elevation) {
          thisObject.elevation = 0;
        }

        //only start counting elevation at the second circle
        if (i >= 2) {
          if (
            thisObject.type === 'circle' &&
            thisObject.groupType === 'connectedLine' &&
            thisObject.elevation !== undefined &&
            thisObject.elevation !== null
          ) {
            let delta = 0;
            if (annotations.length > 2 && i >= 2) {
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

        if (
          thisObject.type === 'circle' &&
          thisObject.groupType === 'connectedLine' &&
          thisObject.adder &&
          thisObject.adder > 0
        ) {
          hasAdders = true;
          if (adderCounts[thisObject.adder]) {
            adderCounts[thisObject.adder] += thisObject.adder;
          } else {
            adderCounts[thisObject.adder] = thisObject.adder;
          }

          totalLength += thisObject.adder;
          countedLength += thisObject.adder;
        }

        if (thisObject.type === 'circle') {
          totalCount++;
          if (thisObject.counted) {
            countedCount++;
          }
        }
        if (thisObject.type === 'line') {
          totalSegments++;
          if (thisObject.counted) {
            countedSegments++;
          }
        }
      }
    }

    if (annotations[1]?.isIsometric && annotations[1]?.groupType === 'connectedLine') {
      totalLength = annotations[1].totalIsoLength;
      countedLength = annotations[1].totalIsoLength;
    }

    return {
      totalCount,
      countedCount,
      totalSegments,
      countedSegments,
      totalLength,
      countedLength,
      adderCounts,
    };
  }
}
