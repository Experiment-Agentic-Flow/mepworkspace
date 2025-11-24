import { inject, Injectable } from '@angular/core';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import {
  FabricAnnotation,
  FabricLengthTakeoffCircleAnnotation,
  FabricLengthTakeoffLineAnnotation,
  ObjectConnection,
  Point,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import Calculate from '../core/calculate';
import Connection from '../core/connection';
import { FabricAnnotationConverter } from '../core/fabric-annotation-converter';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';

@Injectable({
  providedIn: 'root',
})
export class LengthTakeoffProcessor {
  private readonly annotationsApi = inject(AnnotationsApi);
  private readonly calculate = inject(Calculate);
  private readonly connection = inject(Connection);
  private readonly fabricAnnotationConverter = inject(FabricAnnotationConverter);
  private readonly objectFactory = inject(ObjectFactory);
  private readonly utilities = inject(Utilities);

  createGroup(points: Point[]) {
    const circlesAndLines = this.createFromPoints(points);
    this.save(circlesAndLines);
  }

  private createFromPoints(points: Point[]) {
    const groupId = ObjectUtils.generateGuid();

    let line: FabricLengthTakeoffLineAnnotation;
    const circlesAndLines: FabricAnnotation[] = [];
    for (let index = 0; index < points.length; index++) {
      const currentPoint = points[index];

      const circle = this.objectFactory.buildCircle(
        {},
        currentPoint.x,
        currentPoint.y
      ) as FabricLengthTakeoffCircleAnnotation;
      circle.groupId = groupId;
      circle.groupType = AnnotationGroupType.lengthTakeoff;
      circle.ordinal = index * 2;
      circle.counted = false;

      this.utilities.setObjectSpecialStyle(circle);
      this.utilities.setObjectSelectionBehavior(circle);

      circlesAndLines.push(circle);

      // connect to previous line if not first point
      if (line) {
        this.attachTo('end', circle, line);
        line = undefined;
      }

      // create and connect to next line if not last point
      if (index !== points.length - 1) {
        const nextPoint = points[index + 1];
        const linePoints = [currentPoint.x, currentPoint.y, nextPoint.x, nextPoint.y];

        line = this.objectFactory.buildLine({}, linePoints) as FabricLengthTakeoffLineAnnotation;
        line.groupId = groupId;
        line.groupType = AnnotationGroupType.lengthTakeoff;
        line.ordinal = index * 2 + 1;

        const { length, rawLength } = this.calculate.getScaledLineLengths(line);
        line.length = length;
        line.rawLength = rawLength;

        this.utilities.setObjectSpecialStyle(line);
        this.utilities.setObjectSelectionBehavior(line);

        circlesAndLines.push(line);

        this.attachTo('start', circle, line);
      }
    }

    return circlesAndLines;
  }

  private attachTo(
    attach: 'start' | 'end',
    circle: FabricLengthTakeoffCircleAnnotation,
    line: FabricLengthTakeoffLineAnnotation
  ) {
    const connections: ObjectConnection[] = [{ attach, line }];
    this.connection.connect(circle, connections);
  }

  private save(circlesAndLines: FabricAnnotation[]) {
    const annotationGroupsFromFabric = this.fabricAnnotationConverter.toAnnotationGroups(circlesAndLines);
    this.annotationsApi.setPendingAnnotationGroups(annotationGroupsFromFabric);
    this.annotationsApi.commitPendingAnnotationGroupById(annotationGroupsFromFabric[0].id);
  }
}
